import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')
const modules = { poems: { HAFEZ_FALS: [] } }
const Kimia = { define(key, init) { init(modules[key] = {}, id => modules[id]) } }
for (const file of ['core/lib/presence', 'core/lib/sync-merge', 'tabs/calendar/care-support', 'tabs/mood/mood-unified', 'tabs/mood/sky-model', 'tabs/home/fal-records', 'tabs/memories/album-covers', 'core/lib/state-normalize'])
  runInNewContext(read(file + '.js'), { Kimia, URL, crypto })
const { sharedSkySentence, starScale, weekConstellation, nightQuestionOf } = modules['tabs/mood/sky-model']
const { normalizeState, moodRecordScore } = modules['lib/state-normalize']

test('shared sky sentence follows both partners feelings', () => {
  assert.equal(sharedSkySentence(['دلتنگِ آغوشتم'], ['همش تو فکرم هستی']).key, 'missing')
  assert.match(sharedSkySentence(['دلتنگِ آغوشتم'], ['دلتنگِ آغوشتم']).fa, /هر دو ستاره دلتنگ/)
  assert.equal(sharedSkySentence(['ذوق دارم'], ['خوشحال و خندانم']).key, 'joy')
  assert.equal(sharedSkySentence(['دلم گرفته'], ['خسته و خواب‌آلودم']).key, 'care')
  assert.equal(sharedSkySentence(['دلم گرفته'], ['خوبم']).key, 'support')
  assert.equal(sharedSkySentence(['دلتنگِ آغوشتم'], ['خوبم']).key, 'longing')
  assert.equal(sharedSkySentence(['دلم آرومه شکر'], ['خوبم']).key, 'calm')
  assert.equal(sharedSkySentence(['خوبم'], []).key, 'waiting')
  assert.equal(sharedSkySentence([], []).key, 'empty')
  assert.ok(sharedSkySentence(['ذوق دارم'], ['ذوق دارم']).en.length > 0)
})

test('heart-star grows with energy and dims without a check-in', () => {
  assert.ok(starScale(5, true).size > starScale(1, true).size)
  assert.ok(starScale(5, true).glow > starScale(2, true).glow)
  assert.equal(starScale(undefined, true).level, 3)
  assert.equal(starScale(4, false).dim, true)
  assert.equal(starScale(4, true).dim, false)
})

test('week constellation picks the best day and survives empty data', () => {
  const at = (day, hour = 12) => new Date(2026, 11, day, hour).toISOString()
  const records = [
    { owner: 'Kimia', labels: ['دلم گرفته'], energyLevel: 1, createdAt: at(19) },
    { owner: 'Ramin', labels: ['خوبم'], energyLevel: 3, createdAt: at(19) },
    { owner: 'Kimia', labels: ['ذوق دارم'], energyLevel: 5, createdAt: at(21) },
    { owner: 'Ramin', labels: ['خوشحال و خندانم'], energyLevel: 5, createdAt: at(21) },
    // older same-day record must not replace the latest one
    { owner: 'Kimia', labels: ['عصبانی‌ام'], energyLevel: 1, createdAt: at(21, 8) }
  ]
  const week = weekConstellation(records, '2026-12-21', moodRecordScore)
  assert.equal(week.days.length, 7)
  assert.equal(week.hasData, true)
  assert.equal(week.bestDate, '2026-12-21')
  assert.equal(week.days.at(-1).best, true)
  assert.equal(week.days[0].value, null)
  const empty = weekConstellation([], '2026-12-21', moodRecordScore)
  assert.equal(empty.hasData, false)
  assert.equal(empty.bestDate, null)
})

test('nightly question is deterministic per date', () => {
  assert.deepEqual(nightQuestionOf('2026-12-21'), nightQuestionOf('2026-12-21'))
  assert.ok(nightQuestionOf('2026-12-21').fa.length > 0)
  assert.ok(nightQuestionOf('2026-12-22').en.length > 0)
})

test('sky collections normalize safely', () => {
  const state = normalizeState({
    moods: [{ id: 'm1', owner: 'Kimia', labels: ['خوبم'], createdAt: '2026-12-21T10:00:00.000Z', needDoneAt: '2026-12-21T12:00:00.000Z', needDoneBy: 'Ramin' }],
    moodMeteors: [
      { id: 'a', from: 'Ramin', to: 'Kimia', createdAt: '2026-12-21T11:00:00.000Z' },
      { id: 'b', from: 'Kimia', to: 'Kimia', createdAt: '2026-12-21T12:00:00.000Z' },
      { id: 'c', from: 'Kimia', to: 'Ramin', createdAt: 'not-a-date' }
    ],
    moodNightAnswers: [
      { id: 'n1', date: '2026-12-21', owner: 'Kimia', text: 'اول', createdAt: '2026-12-21T20:00:00.000Z', updatedAt: '2026-12-21T20:00:00.000Z' },
      { id: 'n2', date: '2026-12-21', owner: 'Kimia', text: 'ویرایش‌شده', createdAt: '2026-12-21T21:00:00.000Z', updatedAt: '2026-12-21T21:00:00.000Z' },
      { id: 'n3', date: 'bad', owner: 'Ramin', text: 'x', createdAt: '2026-12-21T21:00:00.000Z' }
    ]
  })
  assert.equal(state.moods[0].needDoneBy, 'Ramin')
  assert.deepEqual(state.moodMeteors.map(m => m.id), ['a'])
  assert.equal(state.moodNightAnswers.length, 1)
  assert.equal(state.moodNightAnswers[0].text, 'ویرایش‌شده')
})
