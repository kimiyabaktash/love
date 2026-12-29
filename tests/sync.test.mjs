import test from 'node:test'
import assert from 'node:assert/strict'
import { createDataSource } from '../core/data.js'
import { createMemoryStore } from '../core/services/local-store.js'
import { createFakeDrive } from '../core/services/drive.js'
import { syncRound, batchName } from '../core/services/sync-protocol.js'
import { coupleKeyFrom, coupleIdentity, newRecoveryKey } from '../core/services/crypto.js'
import { tick, receive } from '../core/lib/hlc.js'

let now = Date.parse('2026-01-01T00:00:00Z')
const clock = () => new Date(now += 1000)

async function pair() {
  const recovery = newRecoveryKey()
  const key = await coupleKeyFrom(recovery), id = await coupleIdentity(recovery)
  const shared = { files: [], folders: {} }
  const mk = self => {
    const data = createDataSource(createMemoryStore(), null, clock)
    data.setProfile({ self, names: { a: 'A', b: 'B' } })
    data.setCouple(id.coupleId)
    const mediaStore = new Map()
    const media = { get: async i => mediaStore.get(i) || null, put: async (i, b) => { mediaStore.set(i, b) } }
    const drive = createFakeDrive(shared)
    return { data, mediaStore, sync: () => syncRound({ data, drive, key, folder: id.folder, media }) }
  }
  return { a: mk('a'), b: mk('b'), shared, key }
}
const both = async (x, y) => { await x.sync(); await y.sync(); await x.sync() }

test('hlc orders events and survives a clock running backwards', () => {
  const t1 = tick('', 5000, 'd1'), t2 = tick(t1, 1000, 'd1')
  assert.ok(t2 > t1)
  assert.ok(receive(t2, tick('', 9000, 'd2'), 1000, 'd1') > tick('', 9000, 'd2'))
})

test('records created offline on both devices converge', async () => {
  const { a, b } = await pair()
  a.data.add('dreams', { title: 'سفر' })
  b.data.add('dreams', { title: 'خانه' })
  await both(a, b)
  const titles = d => d.data.list('dreams').map(r => r.title).sort()
  assert.deepEqual(titles(a), ['خانه', 'سفر'])
  assert.deepEqual(titles(b), titles(a))
})

test('different fields edited at once merge without a conflict', async () => {
  const { a, b } = await pair()
  const r = a.data.add('events', { title: 'شام', note: '' })
  await both(a, b)
  a.data.update('events', r.id, { title: 'شام بیرون' })
  b.data.update('events', r.id, { note: 'ساعت ۸' })
  await both(a, b)
  for (const d of [a, b]) {
    assert.deepEqual([d.data.get('events', r.id).title, d.data.get('events', r.id).note], ['شام بیرون', 'ساعت ۸'])
    assert.equal(d.data.conflicts().length, 0)
  }
})

test('same field edited at once keeps both versions and resolves everywhere', async () => {
  const { a, b } = await pair()
  const r = a.data.add('letters', { title: 'نامه', text: 'اول' })
  await both(a, b)
  a.data.update('letters', r.id, { text: 'نسخه A' })
  b.data.update('letters', r.id, { text: 'نسخه B' })
  await both(a, b)
  const va = a.data.get('letters', r.id).text, vb = b.data.get('letters', r.id).text
  assert.equal(va, vb, 'same winner on both devices')
  for (const d of [a, b]) {
    const [c] = d.data.conflicts()
    assert.ok(c && c.field === 'text')
    assert.deepEqual([c.current, c.other.value].sort(), ['نسخه A', 'نسخه B'])
  }
  const loser = a.data.conflicts()[0].other.value
  a.data.resolveConflict('letters', r.id, 'text', 'other')
  await both(a, b)
  for (const d of [a, b]) { assert.equal(d.data.get('letters', r.id).text, loser); assert.equal(d.data.conflicts().length, 0) }
})

test('an edit concurrent with a delete wins and asks', async () => {
  const { a, b } = await pair()
  const r = a.data.add('tasks', { title: 'خرید', done: false })
  await both(a, b)
  a.data.remove('tasks', r.id)
  b.data.update('tasks', r.id, { done: true })
  await both(a, b)
  for (const d of [a, b]) {
    assert.ok(d.data.get('tasks', r.id), 'record kept')
    assert.equal(d.data.conflicts()[0].field, 'deleted')
  }
  b.data.resolveConflict('tasks', r.id, 'deleted', 'other')
  await both(a, b)
  for (const d of [a, b]) assert.equal(d.data.get('tasks', r.id), null)
})

test('a plain delete propagates', async () => {
  const { a, b } = await pair()
  const r = a.data.add('dreams', { title: 'x' })
  await both(a, b)
  b.data.remove('dreams', r.id)
  await both(a, b)
  assert.equal(a.data.get('dreams', r.id), null)
  assert.equal(a.data.conflicts().length, 0)
})

test('a retried upload after a lost acknowledgement is not doubled', async () => {
  const { a, b, shared } = await pair()
  a.data.add('dreams', { title: 'یک' })
  const staged = a.data.stageBatch()
  await a.sync() // first attempt "lost" before ack: stageBatch keeps the same seq, so the file name repeats
  const names = shared.files.map(f => f.name).filter(n => n === batchName(a.data.syncMeta().deviceId, staged.seq))
  assert.equal(names.length, 1)
  await b.sync()
  assert.equal(b.data.list('dreams').length, 1)
})

test('applying the same batch twice changes nothing', async () => {
  const { a, b } = await pair()
  a.data.add('dreams', { title: 'یک' })
  await both(a, b)
  const before = JSON.stringify(b.data.state.dreams)
  await b.sync()
  assert.equal(JSON.stringify(b.data.state.dreams), before)
})

test('a damaged file stops that device without losing later data', async () => {
  const { a, b, shared } = await pair()
  a.data.add('dreams', { title: 'یک' })
  await a.sync()
  shared.files.at(-1).bytes[20] ^= 0xff
  const report = await b.sync()
  assert.equal(report.corrupt, 1)
  assert.equal(b.data.list('dreams').length, 0)
  assert.equal(b.data.syncMeta().seen[a.data.syncMeta().deviceId] || 0, 0, 'not marked as read')
})

test('a newer protocol version is not applied', async () => {
  const { a, b, shared, key } = await pair()
  const { sealJson } = await import('../core/services/crypto.js')
  const dev = 'dev_future'
  shared.files.push({ id: 'zz', name: batchName(dev, 1), parent: Object.values(shared.folders)[0] || (await b.sync(), Object.values(shared.folders)[0]), bytes: await sealJson(key, { v: 99, device: dev, seq: 1, ops: [] }) })
  const report = await b.sync()
  assert.equal(report.outdated, true)
})

test('shared names and cycle permissions travel, local prefs do not', async () => {
  const { a, b } = await pair()
  a.data.setPref('careShare', { status: true, daily: false, history: false })
  a.data.setPref('calendar', 'gregorian')
  a.data.setProfile({ self: 'a', names: { a: 'آ', b: 'B' } })
  await both(a, b)
  assert.equal(b.data.state.prefs.careShare.status, true)
  assert.equal(b.data.state.prefs.calendar, 'shamsi')
  assert.equal(b.data.state.profile.names.a, 'آ')
  assert.equal(b.data.state.profile.self, 'b')
})

test('records made before linking are seeded once', async () => {
  const { a, b } = await pair()
  a.data.add('dreams', { title: 'قدیمی' })
  a.data.seed(); a.data.seed()
  await both(a, b)
  assert.equal(b.data.list('dreams').length, 1)
})

test('media is encrypted, uploaded once and restored on the other device', async () => {
  const { a, b, shared } = await pair()
  a.mediaStore.set('m_1', new Blob([new Uint8Array([1, 2, 3])], { type: 'image/webp' }))
  a.data.add('memories', { title: 'عکس', media: [{ id: 'm_1', type: 'image/webp' }] })
  await both(a, b)
  await a.sync()
  assert.equal(shared.files.filter(f => f.name === 'media~m_1.bin').length, 1)
  const blob = b.mediaStore.get('m_1')
  assert.equal(blob.type, 'image/webp')
  assert.deepEqual([...new Uint8Array(await blob.arrayBuffer())], [1, 2, 3])
})

test('nothing readable is uploaded', async () => {
  const { a, shared } = await pair()
  a.data.add('letters', { title: 'رازِ ما', text: 'secret-words' })
  await a.sync()
  for (const f of shared.files) assert.ok(!Buffer.from(f.bytes).toString('utf8').includes('secret-words'))
})

test('google sign-in alone gives both devices the same couple key', async () => {
  const { obtainCoupleKey } = await import('../core/services/couple-key.js')
  const shared = { files: [], folders: {} }
  const k1 = await obtainCoupleKey(createFakeDrive(shared))
  const k2 = await obtainCoupleKey(createFakeDrive(shared))
  assert.equal(k1, k2)
  assert.equal(shared.files.filter(f => f.name === 'couple-key.json').length, 1)
})

test('two devices creating the key at once settle on the oldest', async () => {
  const { obtainCoupleKey } = await import('../core/services/couple-key.js')
  const shared = { files: [], folders: {} }
  const [k1, k2] = await Promise.all([obtainCoupleKey(createFakeDrive(shared)), obtainCoupleKey(createFakeDrive(shared))])
  assert.equal(k1, k2)
})
