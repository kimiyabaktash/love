import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const outDir = mkdtempSync(join(tmpdir(), 'period-care-test-'))
const bundle = join(outDir, 'period-care.mjs')
execFileSync(join(process.cwd(), 'node_modules/.bin/esbuild'), [
  'src/period-care.ts',
  '--bundle',
  '--platform=node',
  '--format=esm',
  `--outfile=${bundle}`,
], { stdio: 'inherit' })
const care = await import(pathToFileURL(bundle).href)
const appSource = readFileSync('src/App.tsx', 'utf8')
const careSource = readFileSync('src/care-support.ts', 'utf8')

// 1.0.356.0 unified «حال دل ما»: feelings are chosen with stickers behind
// a button (Kimiya: «یه دکمه باشه میزنیم روش این باز بشه بجای پیشنهاد ها»);
// no «پیشنهادها» panels or free-text mood input remain.
assert.ok(!appSource.includes('showFeelingSuggestions') && !appSource.includes('showHelpSuggestions'))
assert.ok(!appSource.includes('پیشنهادها'))
assert.ok(appSource.includes('انتخاب حس با استیکر') && appSource.includes('mood-sticker-panel'))
assert.ok(!appSource.includes('حست را بنویس…'))
// Extra explanatory copy stays out of the period section; selected
// suggestions are removable chips, not long summary sentences.
for (const removed of [
  'اول با جمله‌ی خودت بنویس',
  'حس امروزت را خودت بنویس',
  'انرژی‌بخش امروزت را خودت بنویس',
  'از پیشنهادها انتخاب کرده‌ای',
  'هر چندتا که به حالت نزدیک است انتخاب کن',
  'هر چندتا که امروز به دلت می‌نشیند انتخاب کن',
  'اگر پریودت امروز یا چند روز زودتر/دیرتر از پیش‌بینی شروع شده',
  'برای دوره‌ای که قبلاً تمام شده، شروع و پایانش را وارد کن',
  'پیش‌فرض PMS پنج روز است',
  'قلب روی نوار، جای تقریبی تاریخ انتخاب‌شده',
  'همه‌ی این عددها احتمالی و فقط بر اساس ثبت‌های توست',
  'cycle-history-summary',
]) assert.ok(!appSource.includes(removed), `extra period copy removed: ${removed}`)
assert.match(appSource, /care-selected-chips/)
assert.match(appSource, /care-selected-chip/)
assert.match(appSource, /toggleSuggestion\(old,value\)/)
assert.match(appSource, /toggleSuggestion\(old,f\)/)
assert.match(appSource, /فقط فاز امروز؛ تاریخ‌ها روی گوشی تو می‌ماند/)
assert.match(appSource, /عددها تخمینی و بر اساس ثبت‌های توست/)
const periodCss = readFileSync('src/period-care-v2.css', 'utf8')
assert.match(periodCss, /\.care-selected-chip\{/)
assert.match(periodCss, /padding-bottom:192px/)
assert.match(periodCss, /scroll-margin-bottom:190px/)
assert.match(appSource, /aria-expanded=\{stickerPanelOpen\}/)

// Manual text and selected suggestions coexist in the saved/shared log shape.
let feelings = care.toggleSuggestion([], 'خسته‌ام')
feelings = care.toggleSuggestion(feelings, 'دلتنگم')
feelings = care.toggleSuggestion(feelings, 'خسته‌ام')
assert.deepEqual(feelings, ['دلتنگم'])
assert.match(careSource, /careLogFeelings[\s\S]*customFeeling/)
assert.match(careSource, /careLogHelps[\s\S]*customHelp/)
assert.match(appSource, /unifiedFieldsFromCareLog\(careLogLocal\)/)

// One combined entry section with two clear paths replaces the separate
// actual-start and manual-period accordions.
assert.match(appSource, /ثبت و اصلاح دوره/)
assert.match(appSource, /شروع واقعی این دوره/)
assert.match(appSource, /ثبت دوره‌ی گذشته/)
assert.doesNotMatch(appSource, /<summary><b>\{tr\('شروع واقعی پریود/)
assert.doesNotMatch(appSource, /<summary><b>\{tr\('ثبت دستی یک دوره/)

const base = [
  { id: 'a', startDate: '2026-10-01', endDate: '2026-10-05', pmsDays: 5, createdAt: '2026-10-01T00:00:00.000Z' },
  { id: 'b', startDate: '2026-10-28', endDate: '2026-11-02', pmsDays: 4, createdAt: '2026-10-28T00:00:00.000Z' },
  { id: 'c', startDate: '2026-11-25', endDate: '2026-11-30', pmsDays: 6, createdAt: '2026-11-25T00:00:00.000Z' },
]

// Past-period validation is non-destructive for overlap, duplicates, future
// dates, reversed ranges and implausibly long ranges.
for (const [candidate, error] of [
  [{ id: 'x', startDate: '2026-11-29', endDate: '2026-12-03', pmsDays: 5, createdAt: '' }, 'overlap'],
  [{ id: 'x', startDate: '2026-11-25', endDate: '2026-11-29', pmsDays: 5, createdAt: '' }, 'duplicate-start'],
  [{ id: 'x', startDate: '2026-12-20', endDate: '2026-12-24', pmsDays: 5, createdAt: '' }, 'future-date'],
  [{ id: 'x', startDate: '2026-12-10', endDate: '2026-12-09', pmsDays: 5, createdAt: '' }, 'end-before-start'],
  [{ id: 'x', startDate: '2026-12-01', endDate: '2026-12-20', pmsDays: 5, createdAt: '' }, 'too-long'],
]) {
  const result = care.upsertPeriodCycle(base, candidate, { today: '2026-12-14' })
  assert.equal(result.ok, false)
  assert.equal(result.error, error)
  assert.deepEqual(result.cycles, base)
}

// Editing a history row preserves its id/createdAt and rejects overlap.
const edited = care.upsertPeriodCycle(base, { ...base[1], startDate: '2026-10-27', endDate: '2026-11-01' }, { today: '2026-12-14' })
assert.equal(edited.ok, true)
assert.equal(edited.cycle.id, 'b')
assert.equal(edited.cycle.createdAt, base[1].createdAt)
const badEdit = care.upsertPeriodCycle(base, { ...base[1], startDate: '2026-11-24', endDate: '2026-11-29' }, { today: '2026-12-14' })
assert.equal(badEdit.ok, false)
assert.equal(badEdit.error, 'overlap')
assert.deepEqual(badEdit.cycles, base)

// Actual-start correction shifts the nearby predicted cycle, preserves bleed
// length/PMS/id, is idempotent for the same date, and refuses a destructive
// overlap instead of deleting another cycle.
const corrected = care.correctActualPeriodStart(base, '2026-11-27', {
  today: '2026-12-14', fallbackBleedDays: 5, newId: 'new', createdAt: '2026-12-14T00:00:00.000Z',
})
assert.equal(corrected.ok, true)
assert.equal(corrected.cycle.id, 'c')
assert.equal(corrected.cycle.endDate, '2026-12-02')
assert.equal(corrected.cycle.pmsDays, 6)
const same = care.correctActualPeriodStart(base, '2026-11-25', {
  today: '2026-12-14', fallbackBleedDays: 5, newId: 'new', createdAt: '',
})
assert.equal(same.ok, true)
assert.equal(same.changed, false)
const closeCycles = [
  { id: 'prev', startDate: '2026-11-16', endDate: '2026-11-21', pmsDays: 5, createdAt: '' },
  { id: 'latest', startDate: '2026-11-25', endDate: '2026-11-30', pmsDays: 5, createdAt: '' },
]
const destructive = care.correctActualPeriodStart(closeCycles, '2026-11-21', {
  today: '2026-12-14', fallbackBleedDays: 5, newId: 'new', createdAt: '',
})
assert.equal(destructive.ok, false)
assert.equal(destructive.error, 'overlap')
assert.deepEqual(destructive.cycles, closeCycles)

// Details statistics and phase map are derived from records only.
const stats = care.cycleStats(base)
assert.equal(stats.averageCycleLength, 28) // intervals 27 and 28, rounded
assert.deepEqual(stats.usualCycleRange, { min: 27, max: 28 })
assert.equal(stats.averageBleedLength, 6)
assert.equal(stats.forecastStart, '2026-12-23')
assert.deepEqual(stats.likelyStartWindow, { start: '2026-12-22', end: '2026-12-23' })
// Ovulation window: estimated day is 14 days before the predicted next
// start, shown with two days before and one day after (4 days total).
assert.deepEqual(care.ovulationWindowForNextStart('2026-12-23'), { day: '2026-12-09', start: '2026-12-07', end: '2026-12-10' })
assert.equal(care.ovulationWindowForNextStart(null), null)
assert.equal(care.ovulationWindows(base, stats.forecastStart).length, 3)
const segments = care.cyclePhaseSegments(stats, 6)
assert.deepEqual(segments.map((segment) => segment.key), ['period', 'calm', 'ovulation', 'calm', 'pms'])
assert.equal(segments.find((segment) => segment.key === 'ovulation').days, care.OVULATION_WINDOW_DAYS)
assert.equal(segments.filter((segment) => segment.key === 'calm').reduce((sum, segment) => sum + segment.days, 0), 12)
assert.ok(Math.abs(segments.reduce((sum, segment) => sum + segment.percent, 0) - 100) < 0.001)
// Hiding ovulation restores the exact previous three segments.
assert.deepEqual(care.cyclePhaseSegments(stats, 6, false).map((segment) => segment.days), [6, 16, 6])
assert.ok(care.selectedCycleMarkerPercent('2026-11-27', stats) > 0)
assert.equal(care.selectedCycleMarkerPercent('2026-01-01', stats), null)

// History is newest-first, marks latest/current, computes duration and the
// cycle length to the next start, and the UI pages it five at a time.
const rows = care.periodHistoryRows(base, '2026-11-27')
assert.deepEqual(rows.map((row) => row.cycle.id), ['c', 'b', 'a'])
assert.equal(rows[0].isLatest, true)
assert.equal(rows[0].isCurrent, true)
assert.equal(rows[0].duration, 6)
assert.equal(rows[1].cycleLengthToNext, 28)
assert.match(appSource, /historyVisibleCount, setHistoryVisibleCount\] = useState\(5\)/)
assert.match(appSource, /نمایش دوره‌های قدیمی‌تر/)
assert.match(appSource, /cycle-history-menu/)
assert.match(appSource, /ویرایش دوره/)
assert.match(appSource, /حذف دوره/)
assert.match(appSource, /renderPeriodHistory\(true\)/)
assert.match(appSource, /careShare\?\.shareHistory&&renderPeriodHistory\(false\)/)

console.log('period care tests passed')

// A new day starts blank: yesterday's selections never show as today's,
// while a same-day saved log is preserved.
const careOut = join(outDir, 'care-support.mjs')
execFileSync(join(process.cwd(), 'node_modules/.bin/esbuild'), [
  'src/care-support.ts', '--bundle', '--platform=node', '--format=esm', `--outfile=${careOut}`,
], { stdio: 'inherit' })
const support = await import(pathToFileURL(careOut).href)
const yesterdayLog = { date: '2026-12-16', feelings: ['درد دارم'], customFeeling: '', energy: 'معمولی', helps: ['استراحت و سکوت'], customHelp: '', wish: 'باهام حرف بزنه', updatedAt: '2026-12-16T10:00:00.000Z' }
const freshLog = support.careLogForToday(yesterdayLog, '2026-12-17')
assert.deepEqual(freshLog.feelings, [])
assert.deepEqual(freshLog.helps, [])
assert.equal(freshLog.energy, '')
assert.equal(freshLog.wish, '')
assert.equal(freshLog.date, '2026-12-17')
assert.deepEqual(support.careLogForToday(yesterdayLog, '2026-12-16'), yesterdayLog)
assert.match(appSource, /careLogForToday\(/)
assert.match(appSource, /پاک کردن انتخاب‌های امروز/)
assert.match(appSource, /careShare\.log\.date===careToday/)

// Model 2 wiring: status cards, quick start with confirm + undo, phase bar
// under the calendar (not in the details collapsible), ovulation toggle.
assert.match(appSource, /period-status-cards/)
assert.match(appSource, /period-quick-start/)
assert.match(appSource, /window\.confirm\(tr\('شروع پریود در این تاریخ ثبت شود؟/)
assert.match(appSource, /setPeriodUndo\(previousCycles\)/)
assert.match(appSource, /undoActualStart/)
assert.match(appSource, /period-phase-under-calendar/)
assert.ok(appSource.indexOf('period-phase-under-calendar') < appSource.indexOf("calendarTab==='period' && <div"))
assert.match(appSource, /نمایش تخمک‌گذاری/)
assert.ok(!appSource.includes('تخمک‌گذاری 💚') && appSource.includes('OvulationHeart'), 'ovulation label without emoji, SVG heart marker')
assert.match(appSource, /cycle-ovulation-day/)
assert.ok(!appSource.includes('dot-ovulation') && !appSource.includes('legend-ovulation'), 'no green ovulation dot anywhere')
// Ramin sees ovulation only under its own separate consent (1.0.345).
assert.match(appSource, /ovulationVisible = profile === 'Kimia' \? showOvulation : !!data\.careShare\?\.shareOvulation/) // 1.0.345: separate ovulation consent for Ramin
// The gentle card carries the کنارتم text, never an empty pink card.
assert.match(appSource, /period-gentle-message[\s\S]*کنارتم 💗/)
const model2Css = readFileSync('src/period-model2.css', 'utf8')
assert.match(model2Css, /period-phase-segment\.ovulation\{background:linear-gradient\(90deg,#bbf7d0,#86efac\)\}/)
assert.match(model2Css, /period-entry-tabs button\.active\{background:linear-gradient\(135deg,#ec4899,#f472b6\)!important\}/)
assert.match(model2Css, /cycle-date-fields\{display:grid!important;grid-template-columns:1fr!important/)
// Bar palette: period pink / ovulation green / PMS purple preserved;
// normal days white since 1.0.350.0 at Kimiya's request, legend dot too.
assert.match(periodCss, /period-phase-segment\.period\{background:linear-gradient\(90deg,#f472b6,#ec4899\)/)
assert.match(periodCss, /period-phase-segment\.calm\{background:#ffffff/)
assert.match(periodCss, /\.period-phase-map\{border:1\.5px solid #f9a8d4;border-radius:16px;background:linear-gradient\(150deg,#fff5f9,#ffe4f0\)/, 'cycle bar card pale pink, not white')
assert.doesNotMatch(periodCss, /period-phase-segment\.calm\{background:linear-gradient/)
assert.match(periodCss, /legend-calm\{background:#ffffff;border:1px solid/)
assert.match(periodCss, /period-phase-segment\.pms\{background:linear-gradient\(90deg,#c4b5fd,#a78bfa\)/)
console.log('period model 2 tests passed')

// Exact repair scenario (26 Azar screenshot): a real period recently ended,
// an accidental actual-start today messes the calendar, and repair restores
// the prior dates/forecast without deleting the real cycle.
const realCycles = [
  { id: 'prev', startDate: '2026-11-14', endDate: '2026-11-19', pmsDays: 5, createdAt: '' },
  { id: 'real', startDate: '2026-12-10', endDate: '2026-12-15', pmsDays: 5, createdAt: '' },
]
const messed = care.correctActualPeriodStart(realCycles, '2026-12-17', {
  today: '2026-12-17', fallbackBleedDays: 6, newId: 'accidental', createdAt: '',
})
assert.equal(messed.ok, true)
// The nearby real cycle was moved to today, so repair must offer editing
// it back — never deletion of the real cycle.
assert.deepEqual(care.accidentalStartRepair(messed.cycles, '2026-12-17'), {
  kind: 'edit', cycle: messed.cycles.find((cycle) => cycle.id === 'real'),
})
const repaired = care.upsertPeriodCycle(messed.cycles,
  { ...messed.cycles.find((cycle) => cycle.id === 'real'), startDate: '2026-12-10', endDate: '2026-12-15' },
  { today: '2026-12-17', allowFuture: true })
assert.equal(repaired.ok, true)
assert.deepEqual(repaired.cycles, realCycles)
assert.equal(care.cycleStats(repaired.cycles).forecastStart, care.cycleStats(realCycles).forecastStart)
assert.equal(care.accidentalStartRepair(repaired.cycles, '2026-12-17'), null)
// Separate accidental record next to a recent real cycle: safe to remove,
// and removing it restores the exact prior history (no PMS sandwich).
const withAccidental = [...realCycles,
  { id: 'accidental', startDate: '2026-12-17', endDate: '2026-12-21', pmsDays: 5, createdAt: '' }]
assert.equal(care.accidentalStartRepair(withAccidental, '2026-12-17').kind, 'remove')
assert.deepEqual(withAccidental.filter((cycle) => cycle.id !== 'accidental'), realCycles)
assert.match(appSource, /period-repair-card/)
assert.match(appSource, /حذف شروع اشتباهی امروز/)
assert.match(appSource, /اصلاح تاریخ‌های این دوره/)
assert.ok(!appSource.includes('cycle-history-direct-edit'), 'cycle edit only inside ⋮ menu')
assert.match(appSource, /scrollIntoView/)
assert.match(appSource, /forecastAfterLatest/)
// 1.0.356.0 editable gentle ideas + no period closed-app notification UI.
assert.ok(appSource.includes('renderCareIdeas') && appSource.includes('care-ideas-menu') && appSource.includes('افزودن ایده') && appSource.includes('بازگرداندن ایده‌های پیش‌فرض'), 'care ideas editable via ⋮')
assert.ok(!appSource.includes('enableCareNotifications') && !appSource.includes('فعال کردن اعلان کنارتم') && !appSource.includes('اعلان با اپ بسته'), 'no period notification button/explanation')
assert.ok(appSource.includes('renderSupportMessages') && appSource.includes("careShare.phase === 'pms'") && appSource.includes('SUPPORT_MESSAGE_PRESETS'), 'PMS support messages, consent-gated')
assert.ok(appSource.includes('supportMessages') && appSource.includes('پیام حمایتی برای کیمیا'), 'support messages synced records in حال دل ما')
console.log('period repair tests passed')
