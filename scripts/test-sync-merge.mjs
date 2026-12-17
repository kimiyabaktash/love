// Merge-safety tests: nothing missing on one side is dropped, newer edit wins,
// explicit newer tombstone deletes, older tombstone does not.
import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'
const out = mkdtempSync(join(tmpdir(), 'merge-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/lib/sync-merge.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out, '--rootDir', 'src'], { stdio: 'inherit' })
const { mergeStates } = await import(join(out, 'lib/sync-merge.js'))
const base = { moods: [], dreams: [], memories: [] }
const local = { ...base, memories: [{ id: 'a', title: 'local-new' }, { id: 'only-local', title: 'L' }],
  syncMeta: { modified: { memories: { a: 200, 'only-local': 100 } }, deleted: {}, fields: {} } }
const remote = { ...base, memories: [{ id: 'a', title: 'remote-old' }, { id: 'only-remote', title: 'R' }],
  syncMeta: { modified: { memories: { a: 100, 'only-remote': 100 } }, deleted: {}, fields: {} } }
let m = mergeStates(local, remote)
assert.deepEqual(m.memories.map(x => x.id).sort(), ['a', 'only-local', 'only-remote'], 'union kept')
assert.equal(m.memories.find(x => x.id === 'a').title, 'local-new', 'newer local wins')
m = mergeStates(remote, local)
assert.equal(m.memories.find(x => x.id === 'a').title, 'local-new', 'newer wins either direction')
const deleted = { ...base, memories: [], syncMeta: { modified: {}, deleted: { memories: { a: 300 } }, fields: {} } }
assert.ok(!mergeStates(local, deleted).memories.some(x => x.id === 'a'), 'newer tombstone deletes')
const oldDelete = { ...base, memories: [], syncMeta: { modified: {}, deleted: { memories: { a: 50 } }, fields: {} } }
assert.ok(mergeStates(local, oldDelete).memories.some(x => x.id === 'a'), 'older tombstone cannot delete newer edit')
assert.equal(mergeStates(local, null), local, 'empty remote keeps local untouched')
console.log('sync-merge tests passed')
