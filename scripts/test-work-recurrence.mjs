// Weekly work recurrence: later months, exceptions, edit/delete scopes.
import { execFileSync } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'work-recurrence-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/work-recurrence.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const { workOccurrence, workOccurrencesOn, editWorkEvent, deleteWorkEvent } =
  await import(join(out, 'work-recurrence.js'))

// Monday 2026-12-14, no end date: must appear in later Gregorian and
// Persian months, not only in the starting month.
const series = {
  id: 'weekly-1', date: '2026-12-14', owner: 'Kimia',
  startTime: '16:00', endTime: '18:00', note: 'کلاس', createdAt: '2026-12-14T00:00:00.000Z',
  recurrence: { weekdays: [1], exceptions: {} },
}
assert.equal(workOccurrence(series, '2026-12-14')?.note, 'کلاس')
assert.equal(workOccurrence(series, '2027-01-04')?.occurrenceDate, '2027-01-04', 'next Gregorian month')
assert.equal(workOccurrence(series, '2027-02-15')?.occurrenceDate, '2027-02-15', 'later month')
assert.equal(workOccurrence(series, '2027-12-13')?.occurrenceDate, '2027-12-13', 'a year later')
assert.equal(workOccurrence(series, '2027-01-05'), null, 'non-selected weekday stays empty')
assert.equal(workOccurrencesOn([series, series], '2027-01-04').length, 1, 'same series is not duplicated')

// Legacy record whose weekday list was lost still repeats on its start day.
const legacy = { ...series, id: 'legacy', recurrence: { weekdays: [], exceptions: {} } }
assert.equal(workOccurrence(legacy, '2027-03-01')?.id, 'legacy', 'legacy empty weekdays repaired')

// Explicit end date is honoured, invalid end-before-start is ignored.
const bounded = { ...series, recurrence: { weekdays: [1], until: '2027-01-11', exceptions: {} } }
assert.ok(workOccurrence(bounded, '2027-01-11'))
assert.equal(workOccurrence(bounded, '2027-01-18'), null)

// Edit only one meeting: exception wins that week, series stays intact.
let events = editWorkEvent([series], 'weekly-1', '2027-01-04', 'one',
  { startTime: '17:00', endTime: '19:00', note: 'جلسه‌ی جابه‌جا' })
assert.equal(workOccurrence(events[0], '2027-01-04')?.note, 'جلسه‌ی جابه‌جا')
assert.equal(workOccurrence(events[0], '2027-01-11')?.note, 'کلاس')
assert.equal(events[0].note, 'کلاس')

// Edit all repeats: base values and end mode change, exception is preserved.
events = editWorkEvent(events, 'weekly-1', '2027-01-04', 'all',
  { startTime: '15:00', endTime: '17:00', note: 'کلاس تازه', weekdays: [1], until: undefined })
assert.equal(workOccurrence(events[0], '2027-02-15')?.note, 'کلاس تازه')
assert.equal(workOccurrence(events[0], '2027-01-04')?.note, 'جلسه‌ی جابه‌جا', 'single edit preserved')

// Delete only one meeting, then delete the whole series.
events = deleteWorkEvent(events, 'weekly-1', '2027-02-15', 'one')
assert.equal(workOccurrence(events[0], '2027-02-15'), null)
assert.ok(workOccurrence(events[0], '2027-02-22'), 'other repeats remain')
assert.deepEqual(deleteWorkEvent(events, 'weekly-1', '2027-02-22', 'all'), [], 'all repeats deleted')

// A plain meeting can be edited/deleted through the same menu operations.
const single = { ...series, id: 'single', recurrence: undefined }
const editedSingle = editWorkEvent([single], 'single', '2026-12-14', 'all',
  { startTime: '10:00', endTime: '11:00', note: 'جلسه' })
assert.equal(editedSingle[0].note, 'جلسه')
assert.deepEqual(deleteWorkEvent(editedSingle, 'single', '2026-12-14', 'all'), [])

console.log('work-recurrence tests passed')
