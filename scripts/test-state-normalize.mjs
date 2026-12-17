// Malformed-fixture tests for state normalization + mood helpers.
// Compiles src/state-normalize.ts to a temp dir, then exercises it with the
// shapes legacy/synced data can take. Run: node scripts/test-state-normalize.mjs
import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'normalize-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/state-normalize.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const m = await import(join(out, 'state-normalize.js'))

const malformed = {
  moods: [
    null, 'junk', 42, [],
    { id: 7, owner: 'Ramin', emoji: { x: 1 }, label: null, note: ['a'], createdAt: 'not-a-date' },
    { creator: 'Ramin', emoji: '😘', label: 'در فکر تو', note: 5, createdAt: Date.now() },
    { userId: 'Kimia', label: 'عاشق و خوشحال', createdAt: new Date().toISOString() },
    { owner: 'Kimia', label: { nested: true }, createdAt: null },
  ],
  dreams: [{ title: 3, done: 'true', doneAt: 'garbage' }, null],
  memories: [{ title: null, photos: 'not-array' }, { photos: [1, 'data:x', null] }],
  music: [{ title: {}, artist: 2, mood: null, memory: [], link: 9 }],
  events: [{ title: 'x', date: '2026-13-40', startAt: 123 }],
  workEvents: [{ date: null, startTime: 9, endTime: '25:99', owner: 'Ramin' }],
  letters: [{ title: [], body: {}, author: 'Ramin', date: 'bad', unlockAt: 'also-bad' }],
  accountExpenses: [{ title: 'x', amount: '1,250.5', currency: 'EUR', date: null }],
  shoppingItems: [{ price: 'abc', bought: 1 }],
  trips: [{ budget: '500', checklist: 'nope', experiences: [{ text: 1, done: 'true', amount: '3' }, null] }],
  sharedMedia: [{ kimiaRating: '9', raminRating: -2, kind: 'x', status: 'y' }],
  quizCustomQuestions: [{ optionsFa: 'nope', optionsEn: [1, 'a'] }],
  quizResponses: { pack: { q1: { Kimia: '2', Ramin: 'x' }, q2: 'junk' }, bad: 5 },
  relationshipLogs: [{ feeling: {}, gratitude: 1, plan: null }],
  disputes: [{ topic: 1, status: 'weird' }],
  wheelItems: 'not-array',
  deletedDreamIds: [1, 'a', null],
  syncMeta: { modified: { moods: { a: '123', b: 'x' } }, deleted: 'junk', fields: { x: 5, y: 'z' } },
}
const s = m.normalizeState(malformed, [{ id: 'w', category: 'surprise', text: 't' }])
assert.equal(s.moods.length, 4, 'mood records preserved, junk dropped')
for (const mood of s.moods) {
  assert.equal(typeof mood.id, 'string'); assert.equal(typeof mood.emoji, 'string')
  assert.equal(typeof mood.label, 'string'); assert.equal(typeof mood.note, 'string')
  assert.ok(['Kimia', 'Ramin'].includes(mood.owner))
  assert.ok(mood.createdAt === '' || Number.isFinite(new Date(mood.createdAt).getTime()))
}
assert.equal(s.moods[1].owner, 'Ramin'); assert.equal(s.moods[1].note, '5')
assert.equal(s.dreams[0].done, true); assert.equal(s.memories[0].photos.length, 0)
assert.deepEqual(s.memories[1].photos, ['data:x'])
assert.equal(s.accountExpenses[0].amount, 1250.5); assert.equal(s.accountExpenses[0].currency, 'تومان')
assert.equal(s.trips[0].budget, 500); assert.equal(s.trips[0].checklist.length, 0)
assert.equal(s.trips[0].experiences[0].amount, 3)
assert.equal(s.sharedMedia[0].kimiaRating, 5); assert.equal(s.sharedMedia[0].raminRating, 0)
assert.equal(s.wheelItems[0].id, 'w'); assert.deepEqual(s.deletedDreamIds, ['1', 'a'])
assert.equal(s.quizResponses.pack.q1.Kimia, 2)
assert.equal(s.syncMeta.modified.moods.a, 123); assert.equal(s.syncMeta.fields.x, 5)

// Mood render helpers must never throw on malformed input.
for (const view of ['day', 'week', 'month', 'year']) {
  const trend = m.buildMoodTrend(malformed.moods, view)
  assert.ok(trend.length > 0)
  for (const p of trend) for (const v of [p.kimia, p.ramin])
    assert.ok(v === null || (Number.isFinite(v) && v >= 0 && v <= 100))
}
const range = m.moodPeriodRange('week')
const summary = m.summarizeMoodRange(malformed.moods, range)
assert.equal(summary.length, 2)
assert.equal(m.formatMoodDate('garbage', 'fa'), 'بدون تاریخ')
assert.equal(m.formatMoodDate(null, 'en'), 'No date')
assert.ok(m.formatMoodDate(Date.now(), 'fa').length > 0)
assert.equal(m.moodScore({}), 3); assert.equal(m.moodScore('در فکر تو'), 4)
assert.deepEqual(m.normalizeMoods('junk'), []); assert.deepEqual(m.normalizeMoods(null), [])

// Period cycles: malformed entries coerced/dropped, valid preserved.
const cycles = m.normalizePeriodCycles([
  null, { startDate: 'bad' }, { startDate: '2026-12-01', endDate: null, pmsDays: '7' },
  { id: 3, startDate: '2026-11-03', endDate: '2026-11-08', pmsDays: 99 },
])
assert.equal(cycles.length, 2); assert.equal(cycles[0].pmsDays, 14); assert.equal(cycles[1].pmsDays, 7)
assert.deepEqual(m.normalizePeriodCycles('junk'), [])
assert.deepEqual(m.normalizePeriodCycles({ a: 1 }), [])

// One-off meeting exception (moved date + city) survives normalization,
// so a moved meeting is still moved after reload/sync.
const withException = m.normalizeState({ workEvents: [{
  id: 'w1', date: '2026-12-14', owner: 'Kimia', startTime: '16:00', endTime: '18:00',
  note: 'کلاس', createdAt: '2026-12-14T00:00:00.000Z',
  recurrence: { weekdays: [1], exceptions: {
    '2026-12-21': { startTime: '17:00', endTime: '19:00', note: 'جلسه', movedTo: '2026-12-23', timeZone: 'America/Regina' },
    'bad-key': { movedTo: 'not-a-date', timeZone: 42 },
  } },
}] }, [])
assert.equal(withException.workEvents[0].recurrence.exceptions['2026-12-21'].movedTo, '2026-12-23')
assert.equal(withException.workEvents[0].recurrence.exceptions['2026-12-21'].timeZone, 'America/Regina')
assert.equal(withException.workEvents[0].recurrence.exceptions['bad-key'], undefined)

// 1.0.356.0 careIdeas seed once; empty stored list stays empty.
assert.equal(m.normalizeState({}).careIdeas.length, 6, 'care ideas seeded when field absent')
assert.deepEqual(m.normalizeState({ careIdeas: [] }).careIdeas, [], 'deleted-all care ideas do not reseed')
assert.equal(m.normalizeState({ careIdeas: [{ id: 'x', text: 'ایده‌ی من' }, { id: 'y', text: '' }] }).careIdeas.length, 1)
console.log('state-normalize malformed-fixture tests: all passed')
