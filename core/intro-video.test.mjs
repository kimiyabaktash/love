import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source = readFileSync(new URL('./intro-video.js', import.meta.url), 'utf8')
const window = {}
runInNewContext(source, {window, UsVault: {seal: async () => 'sealed', open: async () => new ArrayBuffer(0)}, Blob})
const {upload, queue, album, markSeen, seenIds, removeOne, dueUnseen, gateOpen} = window.UsIntroVideo

test('an intro film is always saved as play-once, never every entry', async () => {
  let saved
  const api = {create: async (kind, sealed, props) => { saved = props; return props }}
  const file = {type: 'video/mp4', size: 10, arrayBuffer: async () => new ArrayBuffer(1)}
  await upload(api, {shared: {}}, {self: 'woman'}, file, {repeat: 'every'})
  assert.equal(saved.repeat, 'once')
  assert.equal(saved.from, 'woman')
})

test('the partner queue only holds due films from the other partner', async () => {
  const files = [
    {id: '1', createdTime: '2026-01-01', appProperties: {from: 'woman', repeat: 'every'}},
    {id: '2', createdTime: '2026-01-02', appProperties: {from: 'woman', showAt: '2999-01-01T00:00:00Z'}},
    {id: '3', createdTime: '2026-01-03', appProperties: {from: 'man'}},
  ]
  const api = {list: async () => files}
  const due = await queue(api, {self: 'man'})
  assert.deepEqual(due.map(f => f.id), ['1'])
})

test('seen is recorded in Drive so the film plays exactly once, even on a new device', async () => {
  const records = [
    {id: 'film1', createdTime: '2026-01-01', appProperties: {from: 'woman'}},
  ]
  const api = {
    list: async () => records,
    create: async (kind, sealed, props) => { records.push({id: 'seen1', createdTime: '2026-01-02', appProperties: props}); return 'seen1' },
  }
  await markSeen(api, {shared: {}}, {self: 'man'}, 'film1')
  assert.deepEqual([...await seenIds(api, {self: 'man'})], ['film1'])
  // The seen record itself is neither queued as a film nor shown in the album.
  assert.deepEqual((await queue(api, {self: 'woman'})).map(f => f.id), [])
  assert.deepEqual((await album(api, {self: 'man'})).map(f => f.id), ['film1'])
})

test('deleting a film removes it from the album and the entry queue', async () => {
  const records = [
    {id: 'film1', createdTime: '2026-01-01', appProperties: {from: 'woman'}},
    {id: 'film2', createdTime: '2026-01-02', appProperties: {from: 'woman'}},
  ]
  const api = {
    list: async () => records,
    create: async (kind, sealed, props) => { records.push({id: 'del1', createdTime: '2026-01-03', appProperties: props}); return 'del1' },
  }
  await removeOne(api, {shared: {}}, {self: 'man'}, 'film1')
  assert.deepEqual((await album(api, {self: 'man'})).map(f => f.id), ['film2'])
  assert.deepEqual((await queue(api, {self: 'man'})).map(f => f.id), ['film2'])
})

test('film loading gate opens only for a due unseen film', async () => {
  const pair = {self: 'man'}
  const base = {pair, driveSession: true, pendingIds: [], seenIds: [], queueLength: 0}
  // No film registered: checking alone never gates the tabs.
  assert.equal(gateOpen(base), false)
  // Film registered but not due yet: queue hides it, so nothing pending.
  const future = [{id: 'f1', createdTime: '2026-01-01', appProperties: {from: 'woman', showAt: '2999-01-01T00:00:00Z'}}]
  const notDue = dueUnseen(await queue({list: async () => future}, pair), new Set())
  assert.deepEqual(notDue, [])
  assert.equal(gateOpen({...base, pendingIds: notDue.map(f => f.id)}), false)
  // Film due but already seen: no gate.
  const due = [{id: 'f2', createdTime: '2026-01-01', appProperties: {from: 'woman'}}]
  assert.deepEqual(dueUnseen(await queue({list: async () => due}, pair), new Set(['f2'])), [])
  assert.equal(gateOpen({...base, pendingIds: ['f2'], seenIds: ['f2']}), false)
  // Film due and unseen: gate while it downloads and while it waits.
  const unseen = dueUnseen(await queue({list: async () => due}, pair), new Set())
  assert.deepEqual(unseen.map(f => f.id), ['f2'])
  assert.equal(gateOpen({...base, pendingIds: unseen.map(f => f.id)}), true)
  assert.equal(gateOpen({...base, queueLength: 1}), true)
  // Without a Drive session the gate never traps the user.
  assert.equal(gateOpen({...base, driveSession: false, pendingIds: ['f2']}), false)
})
