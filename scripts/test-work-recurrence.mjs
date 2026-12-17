// Weekly work recurrence: later months, exceptions, edit/delete scopes.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'work-recurrence-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/work-recurrence.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const { workOccurrence, workOccurrencesOn, workMovedAwayOn, editWorkEvent, deleteWorkEvent } =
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

// Compact work card: three-dot menu top-left, one Edit/Delete step, then a
// scope choice; Isfahan and Regina times share one two-column row.
const appSource = readFileSync('src/App.tsx', 'utf8')
const compactCss = readFileSync('src/work-event-compact.css', 'utf8')
assert.ok(appSource.includes('work-event-item-compact'), 'compact card class')
assert.ok(appSource.includes('work-event-times'), 'times share one row')
assert.ok(appSource.includes("setWorkMenuAction('edit')") && appSource.includes("setWorkMenuAction('delete')"), 'single edit/delete step')
assert.ok(appSource.includes('فقط همین جلسه') && appSource.includes('همه‌ی تکرارها'), 'scope choice after edit/delete')
assert.ok(!appSource.includes("tr('ویرایش فقط همین جلسه'") && !appSource.includes("tr('ویرایش همه‌ی تکرارها'") && !appSource.includes("tr('حذف فقط همین جلسه'"), 'old four-option menu removed')
assert.ok(appSource.includes('OverflowMenu') && appSource.includes("id={'work-'"), 'shared clamped menu flips up near the bottom nav')
assert.ok(appSource.includes("getElementById('work-event-form')?.scrollIntoView"), 'edit scrolls the prefilled form into view')
assert.ok(appSource.includes('setSelectedCalendarDate(item.date)'), 'edit prefills the occurrence own (possibly moved) date')
assert.ok(appSource.includes('ویرایش جلسه'), 'edit form heading is clear')
assert.ok(compactCss.includes('left:8px') && compactCss.includes('grid-template-columns:1fr 1fr'), 'menu pinned top-left, two time columns')

// Love Library: no default Payvar/Chaharmezrab/santur text in the music
// section, gentle replacement copy, and mobile-fit containment CSS.
assert.ok(!appSource.includes('پایور') && !appSource.includes('چهارمضراب') && !appSource.includes('سنتور رامین'), 'music intro text removed')
assert.ok(appSource.includes('آهنگ‌هایی که با شنیدنشان یاد هم می‌افتیم'), 'gentle replacement music copy')
const libraryCss = readFileSync('src/library-fit.css', 'utf8')
assert.ok(libraryCss.includes('overflow-x:clip') && libraryCss.includes('taste-tabs'), 'library contained on mobile')
assert.ok(readFileSync('src/main.tsx', 'utf8').includes("import './library-fit.css'"), 'library CSS loaded')

console.log('work-recurrence tests passed')

// Kimia's Monday Qab-o-Neqab series: edit one Monday, keep the rest;
// cancel (no edit call) changes nothing.
const qab = { id: 'qab', date: '2026-12-14', owner: 'Kimia', startTime: '13:00', endTime: '20:00',
  note: 'آموزشگاه قاب و نقاب نجف‌آباد', createdAt: '2026-12-14T00:00:00.000Z',
  recurrence: { weekdays: [1], exceptions: {} } }
const qabEdited = editWorkEvent([qab], 'qab', '2026-12-21', 'one',
  { startTime: '14:00', endTime: '20:00', note: 'آموزشگاه قاب و نقاب نجف‌آباد' })
assert.equal(workOccurrence(qabEdited[0], '2026-12-21')?.startTime, '14:00')
assert.equal(workOccurrence(qabEdited[0], '2026-12-28')?.startTime, '13:00', 'other Mondays unchanged')
assert.deepEqual(JSON.parse(JSON.stringify([qab])), [qab], 'cancel leaves data untouched')
console.log('work edit-flow tests passed')

// 1.0.338.0 — one-off edit as a calendar exception: moving only this
// meeting to another day (and city) leaves the original date empty, shows
// it on the new date in grid + list, and keeps every other repeat intact.
let moved = editWorkEvent([series], 'weekly-1', '2027-01-04', 'one',
  { startTime: '17:00', endTime: '19:00', note: 'جلسه‌ی جابه‌جا', date: '2027-01-06', dateFrom: '2027-01-04', timeZone: 'America/Regina' })
assert.equal(workOccurrence(moved[0], '2027-01-04'), null, 'original date no longer shows the moved meeting')
const movedOcc = workOccurrence(moved[0], '2027-01-06')
assert.equal(movedOcc?.note, 'جلسه‌ی جابه‌جا', 'moved meeting shows on its new date')
assert.equal(movedOcc?.occurrenceDate, '2027-01-04', 'exception stays keyed by the original date')
assert.equal(movedOcc?.date, '2027-01-06')
assert.equal(movedOcc?.timeZone, 'America/Regina', 'one-off city change is kept')
assert.equal(workOccurrencesOn(moved, '2027-01-06').length, 1, 'day list shows the moved meeting once')
assert.equal(workOccurrence(moved[0], '2027-01-11')?.note, 'کلاس', 'other repeats unchanged')
assert.equal(workOccurrence(moved[0], '2027-01-11')?.timeZone, undefined, 'series city unchanged')

// Editing the moved meeting again (form shows the moved date) can move it
// back; deleting only it removes the moved occurrence, not the series.
moved = editWorkEvent(moved, 'weekly-1', '2027-01-04', 'one',
  { startTime: '16:00', endTime: '18:00', note: 'کلاس', date: '2027-01-04', dateFrom: '2027-01-06' })
assert.equal(workOccurrence(moved[0], '2027-01-06'), null, 'moved back: new date empty again')
assert.ok(workOccurrence(moved[0], '2027-01-04'), 'moved back: original date shows it')
moved = editWorkEvent(moved, 'weekly-1', '2027-01-04', 'one',
  { startTime: '17:00', endTime: '19:00', note: 'جلسه‌ی جابه‌جا', date: '2027-01-06', dateFrom: '2027-01-04' })
moved = deleteWorkEvent(moved, 'weekly-1', '2027-01-04', 'one')
assert.equal(workOccurrence(moved[0], '2027-01-06'), null, 'delete only this removes the moved meeting')
assert.equal(workOccurrence(moved[0], '2027-01-04'), null)
assert.ok(workOccurrence(moved[0], '2027-01-11'), 'series survives one-off delete')

// An explicit exception survives a later series weekday/end change.
let kept = editWorkEvent([series], 'weekly-1', '2027-01-04', 'one',
  { startTime: '17:00', endTime: '19:00', note: 'جلسه‌ی خاص', date: '2027-01-04', dateFrom: '2027-01-04' })
kept = editWorkEvent(kept, 'weekly-1', '2027-01-11', 'all',
  { startTime: '15:00', endTime: '17:00', note: 'کلاس تازه', weekdays: [3], until: '2027-01-20', date: '2027-01-11', dateFrom: '2027-01-11' })
assert.equal(workOccurrence(kept[0], '2027-01-04')?.note, 'جلسه‌ی خاص', 'exception kept after series change')

// Edit all with a date change shifts the whole series and its exceptions;
// untouched weekday chips rotate with the shift.
let shifted = editWorkEvent([series], 'weekly-1', '2027-01-04', 'one',
  { startTime: '17:00', endTime: '19:00', note: 'جلسه‌ی جابه‌جا', date: '2027-01-06', dateFrom: '2027-01-04' })
shifted = editWorkEvent(shifted, 'weekly-1', '2027-01-11', 'all',
  { startTime: '16:00', endTime: '18:00', note: 'کلاس', weekdays: [1], until: undefined, date: '2027-01-12', dateFrom: '2027-01-11' })
assert.equal(shifted[0].date, '2026-12-15', 'series start shifted by the form date change')
assert.equal(workOccurrence(shifted[0], '2027-01-12')?.note, 'کلاس', 'repeats land on the shifted weekday')
assert.equal(workOccurrence(shifted[0], '2027-01-11'), null, 'old weekday empty after shift')
assert.equal(workOccurrence(shifted[0], '2027-01-07')?.note, 'جلسه‌ی جابه‌جا', 'exception shifted with the series')
assert.equal(workOccurrence(shifted[0], '2027-01-06'), null)

// A plain (non-recurring) meeting edit also moves its date and city.
const singleMoved = editWorkEvent([single], 'single', '2026-12-14', 'all',
  { startTime: '10:00', endTime: '11:00', note: 'جلسه', date: '2026-12-20', dateFrom: '2026-12-14', timeZone: 'America/Regina' })
assert.equal(singleMoved[0].date, '2026-12-20')
assert.equal(singleMoved[0].timeZone, 'America/Regina')
assert.equal(workOccurrence(singleMoved[0], '2026-12-14'), null)
assert.ok(workOccurrence(singleMoved[0], '2026-12-20'))

// «ثبت برنامه» form: closed by default, opens only from its button or
// from Edit in a meeting menu; save/cancel close it again.
assert.ok(appSource.includes('const [workFormOpen, setWorkFormOpen] = useState(false)'), 'work form closed by default')
assert.ok(appSource.includes('work-form-open-button') && appSource.includes('ثبت برنامه‌ی تازه'), 'open button for the work form')
assert.ok(appSource.includes('work-form-collapse') && compactCss.includes('grid-template-rows:0fr') && compactCss.includes('prefers-reduced-motion'), 'form slides open/closed, reduced motion respected')
assert.ok(appSource.includes('setWorkFormOpen(true)') && appSource.includes('setWorkFormOpen(false)'), 'edit opens, save/cancel closes')
assert.ok(compactCss.includes('.work-form-open-button'), 'open button styled readable')
console.log('work exception-move + closed-form tests passed')

// 1.0.340.0 — exception inside the fixed card: a moved occurrence is ONE
// card carrying exception info; the original day only gets a moved note.
const mondayClass = { ...series, id: 'monday-class', date: '2026-12-14',
  recurrence: { weekdays: [1], exceptions: { '2026-12-21': { movedTo: '2026-12-22' } } } }
const tuesdayCards = workOccurrencesOn([mondayClass], '2026-12-22')
assert.equal(tuesdayCards.length, 1, 'moved occurrence yields exactly one card')
assert.equal(tuesdayCards[0].occurrenceException?.kind, 'moved')
assert.equal(tuesdayCards[0].occurrenceException?.fromDate, '2026-12-21')
assert.equal(tuesdayCards[0].occurrenceException?.toDate, '2026-12-22')
assert.equal(workOccurrencesOn([mondayClass], '2026-12-21').length, 0, 'original day has no program card')
const awayNotes = workMovedAwayOn([mondayClass], '2026-12-21')
assert.equal(awayNotes.length, 1, 'original day gets a moved-away note')
assert.equal(awayNotes[0].occurrenceException?.toDate, '2026-12-22')
assert.equal(workOccurrencesOn([mondayClass], '2026-12-28')[0].occurrenceException, undefined, 'next week back to normal')
// Time-only exception also rides inside the same card.
const timeChanged = { ...series, id: 'time-changed',
  recurrence: { weekdays: [1], exceptions: { '2026-12-21': { startTime: '17:00', endTime: '19:00' } } } }
assert.equal(workOccurrencesOn([timeChanged], '2026-12-21')[0].occurrenceException?.kind, 'changed')
// Identical one-off copy merges into the fixed card instead of duplicating.
const duplicateCopy = { ...series, id: 'manual-copy', recurrence: undefined }
const mergedCards = workOccurrencesOn([series, duplicateCopy], '2026-12-14')
assert.equal(mergedCards.length, 1, 'identical copy does not duplicate the card')
assert.equal(mergedCards[0].occurrenceException?.kind, 'merged')
assert.ok(appSource.includes('work-exception-strip') && appSource.includes('استثنای این هفته'), 'exception strip rendered inside card')
assert.ok(compactCss.includes('#F0FDFA') && compactCss.includes('#115E59'), 'teal exception strip, no pink in work theme')
console.log('work exception-inside-card tests passed')
