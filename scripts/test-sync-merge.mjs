// Merge-safety tests: nothing missing on one side is dropped, newer edit wins,
// explicit newer tombstone deletes, older tombstone does not.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'
const out = mkdtempSync(join(tmpdir(), 'merge-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/sync-merge.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out], { stdio: 'inherit' })
const { mergeStates, stampChanges } = await import(join(out, 'sync-merge.js'))
const presence = await import(join(out, 'presence.js'))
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

// 1.0.353.0 presence: merge keeps newest per person, never older.
const pLocal = { ...base, presence: { Kimia: '2026-12-17T10:00:00Z', Ramin: '2026-12-17T09:00:00Z' } }
const pRemote = { ...base, presence: { Kimia: '2026-12-17T08:00:00Z', Ramin: '2026-12-17T11:00:00Z' } }
assert.deepEqual(mergeStates(pLocal, pRemote).presence,
  { Kimia: '2026-12-17T10:00:00Z', Ramin: '2026-12-17T11:00:00Z' })
assert.deepEqual(mergeStates(pRemote, pLocal).presence,
  { Kimia: '2026-12-17T10:00:00Z', Ramin: '2026-12-17T11:00:00Z' })
assert.deepEqual(presence.mergePresence({ Kimia: 'bad' }, undefined), {})
// Presence alone never stamps as a user edit (no sync-loop/unsaved spam).
const stamped = stampChanges(pLocal, { ...pLocal, presence: { Kimia: '2026-12-17T12:00:00Z' } }, 999)
assert.equal(stamped.syncMeta, undefined)
// 1.0.356.0 careIdeas: deleted default does not resurrect; edited wins.
const ideaLocal = { ...base, careIdeas: [{ id: 'care-idea-1', text: 'edited' }], syncMeta: { modified: { careIdeas: { 'care-idea-1': 200 } }, deleted: { careIdeas: { 'care-idea-2': 300 } }, fields: {} } }
const ideaRemote = { ...base, careIdeas: [{ id: 'care-idea-1', text: 'default' }, { id: 'care-idea-2', text: 'default2' }], syncMeta: { modified: {}, deleted: {}, fields: {} } }
const ideaMerged = mergeStates(ideaLocal, ideaRemote)
assert.deepEqual(ideaMerged.careIdeas.map(x => x.id), ['care-idea-1'], 'deleted care idea stays deleted')
assert.equal(ideaMerged.careIdeas[0].text, 'edited', 'edited care idea wins')
const appSource = readFileSync('src/App.tsx', 'utf8')
assert.ok(appSource.includes('hashSyncState') && appSource.includes('presence: _presence'), 'presence excluded from unsaved hash')
assert.ok(appSource.includes("tr('آنلاین','Online')") && appSource.includes('presence-dot'), 'آنلاین label with green dot')
assert.ok(appSource.includes("tr('آخرین بار','Last seen')"), 'last-seen wording')
// Relative formatting + online freshness.
const nowMs = new Date('2026-12-17T12:00:00').getTime()
assert.equal(presence.isOnlinePresence('2026-12-17T11:58:00', nowMs), true)
assert.equal(presence.isOnlinePresence('2026-12-17T11:40:00', nowMs), false)
assert.equal(presence.lastSeenText('2026-12-17T11:55:00', nowMs, true), '۵ دقیقه پیش')
assert.match(presence.lastSeenText('2026-12-17T08:30:00', nowMs, true), /^امروز ساعت/)
assert.match(presence.lastSeenText('2026-12-16T21:00:00', nowMs, true), /^دیروز ساعت/)
assert.equal(presence.lastSeenText(undefined, nowMs, true), 'هنوز ثبت نشده')
console.log('presence tests passed')

console.log('sync-merge tests passed')
