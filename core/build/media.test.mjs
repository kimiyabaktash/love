import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {createContext, runInContext} from 'node:vm'
import {chunks} from './tab-scripts.mjs'

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')
const ctx = createContext({crypto, Blob, TextEncoder, TextDecoder, Uint8Array, DataView, structuredClone, atob, btoa, confirm: () => true})
ctx.window = ctx
for (const name of ['media', 'vault', 'backup', 'drive', 'onboarding', 'cloud']) runInContext(read('core/' + name + '.js'), ctx)
const {UsMedia: media, UsVault: vault, UsCloud: cloud, KimiaDrive: drive} = ctx
const photo = seed => 'data:image/webp;base64,' + Buffer.alloc(3000, seed).toString('base64')
const pair = {id: 'pair', self: 'woman', woman: 'آوا', man: 'سام'}
const state = (...photos) => ({moods: [], memories: [{id: 'm', title: 'سفر', photos}], stickerSheets: [{id: 's', image: photo(9)}]})

function driveApi() {
  const files = [], api = {files, uploads: {media: 0, snapshot: 0}, downloads: 0,
    list: async kind => files.filter(f => f.kind === kind),
    download: async id => { api.downloads++; return files.find(f => f.id === id).body },
    create: async (kind, body, appProperties = {}) => {
      api.uploads[kind]++
      const id = 'file' + files.length
      files.push({id, kind, body, appProperties})
      return id
    }}
  return api
}
function device(keys) {
  const rows = new Map()
  return {keys, rows, read: async key => rows.get(key), write: async (key, value) => { rows.set(key, value) }, assertCurrent: async () => {}}
}

test('splitting and joining restores every photo exactly, sharing repeated ones', async () => {
  const source = state(photo(1), photo(2), photo(1))
  const parts = await media.resolve(media.split(source), text => vault.digest(new Blob([text])))
  assert.equal(parts.refs.size, 3)
  assert.ok(JSON.stringify(parts.slim).length < 600)
  const texts = new Map([...parts.refs].map(([text, ref]) => [ref.usMedia, text]))
  assert.equal(JSON.stringify(media.join(parts.slim, texts)), JSON.stringify(source))
  texts.delete([...texts.keys()][0])
  assert.throws(() => media.join(parts.slim, texts)) // never a silently missing photo
})

test('a queued save keeps the state as it was when it was requested', () => {
  const source = {moods: [{id: 'a', note: 'قبل'}]}
  const {slim} = media.split(source)
  source.moods[0].note = 'بعد'
  assert.equal(slim.moods[0].note, 'قبل')
})

test('photos go to Drive once; a later edit uploads only a small snapshot', async () => {
  const secret = vault.recovery()
  const first = device((await vault.create(secret)).bundle), second = device((await vault.create(secret)).bundle)
  const api = driveApi()
  const before = state(photo(1), photo(2))
  const head = await cloud.publish(api, first, pair, before, null)
  assert.deepEqual(api.uploads, {media: 3, snapshot: 1})
  assert.ok(api.files.at(-1).body.size < 3000)
  assert.ok(!(await api.files[0].body.text()).includes('base64')) // encrypted
  const received = await cloud.read(api, second.keys, pair, null, second)
  assert.ok(drive.equal(received.data, before))
  // The other device adds one photo without re-uploading the first ones.
  const after = state(photo(1), photo(2), photo(3))
  const next = await cloud.publish(api, second, pair, after, received.head)
  assert.deepEqual(api.uploads, {media: 4, snapshot: 2})
  assert.ok(drive.equal((await cloud.read(api, first.keys, pair, head, first)).data, after))
  // An unchanged revision is not downloaded again.
  second.rows.set('drive-baseline', after)
  api.downloads = 0
  assert.ok(drive.equal((await cloud.read(api, second.keys, pair, next, second)).data, after))
  assert.equal(api.downloads, 0)
})

test('an interrupted photo upload publishes nothing and resumes; a lost photo stops the read', async () => {
  const first = device((await vault.create(vault.recovery())).bundle), api = driveApi()
  const create = api.create
  api.create = async (...args) => { if (api.uploads.media === 2) throw Error('offline'); return create(...args) }
  await assert.rejects(cloud.publish(api, first, pair, state(photo(1), photo(2)), null))
  assert.equal(api.uploads.snapshot, 0)
  api.create = create
  await cloud.publish(api, first, pair, state(photo(1), photo(2)), null)
  assert.equal(api.uploads.media, 3)
  const lost = api.files.find(f => f.kind === 'media')
  lost.body = new Blob(['damaged'])
  await assert.rejects(cloud.read(api, first.keys, pair, null))
})

test('state comparison matches canonical JSON semantics', () => {
  assert.ok(drive.equal({a: 1, b: undefined}, {a: 1}))
  assert.ok(drive.equal({a: 1, b: [2]}, {b: [2], a: 1}))
  assert.ok(!drive.equal({a: [1, 2]}, {a: [2, 1]}))
  assert.ok(!drive.equal({a: null}, {}))
  assert.ok(!drive.equal([], {}))
  assert.ok(!drive.equal(null, {}))
})

test('every tab file is shipped in a bundle and the page starts from three parts', () => {
  const page = read('index.html')
  assert.doesNotMatch(page, /<script defer|type="module"|%BUILD%/)
  const build = read('core/bundle/base.js').match(/KimiaBuild="([a-f0-9]+)"/)[1]
  assert.ok(page.includes('.js?v=' + build))
  for (const name of Object.keys(chunks)) {
    const bundle = read('core/bundle/' + (name === 'home' ? 'app' : 'tab-' + name) + '.js')
    for (const file of chunks[name]) assert.ok(bundle.includes(read(file)), file)
  }
  assert.equal(readdirSync(new URL('../bundle/', import.meta.url)).length, 3 + Object.keys(chunks).length - 1 + 6)
})
