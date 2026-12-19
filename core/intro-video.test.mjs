import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source = readFileSync(new URL('./intro-video.js', import.meta.url), 'utf8')
const window = {}
runInNewContext(source, {window, UsVault: {seal: async () => 'sealed', open: async () => new ArrayBuffer(0)}, Blob})
const {upload, queue} = window.UsIntroVideo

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
