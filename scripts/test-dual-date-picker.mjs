import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const outDir = mkdtempSync(join(tmpdir(), 'dual-date-test-'))
const bundle = join(outDir, 'date-calendar.mjs')
execFileSync(join(process.cwd(), 'node_modules/.bin/esbuild'), [
  'src/date-calendar.ts', '--bundle', '--platform=node', '--format=esm', `--outfile=${bundle}`,
], { stdio: 'inherit' })
const cal = await import(pathToFileURL(bundle).href)
const appSource = readFileSync('src/App.tsx', 'utf8')
const pickerSource = readFileSync('src/DualDatePicker.tsx', 'utf8')

// Known conversions, including Nowruz and leap Esfand boundaries.
const known = [
  ['2026-12-14', { year: 1405, month: 9, day: 23 }],
  ['2024-03-20', { year: 1403, month: 1, day: 1 }],
  ['2025-03-20', { year: 1403, month: 12, day: 30 }],
  ['2025-03-21', { year: 1404, month: 1, day: 1 }],
  ['2020-03-20', { year: 1399, month: 1, day: 1 }],
  ['2021-03-21', { year: 1400, month: 1, day: 1 }],
  ['2024-02-29', { year: 1402, month: 12, day: 10 }],
  ['2023-12-31', { year: 1402, month: 10, day: 10 }],
  ['2024-01-01', { year: 1402, month: 10, day: 11 }],
]
for (const [iso, jalaali] of known) {
  assert.deepEqual(cal.isoToJalaali(iso), jalaali, iso)
  assert.equal(cal.jalaaliToIso(jalaali), iso, JSON.stringify(jalaali))
}
assert.equal(cal.isJalaaliLeapYear(1399), true)
assert.equal(cal.isJalaaliLeapYear(1403), true)
assert.equal(cal.isJalaaliLeapYear(1404), false)
assert.equal(cal.jalaaliMonthLength(1403, 12), 30)
assert.equal(cal.jalaaliMonthLength(1404, 12), 29)
assert.equal(cal.gregorianMonthLength(2024, 2), 29)
assert.equal(cal.gregorianMonthLength(2025, 2), 28)

// Round-trip every day across several years, including leap years and
// month/year boundaries. Storage remains the same ISO Gregorian date.
let iso = '2019-01-01'
for (let i = 0; i < 365 * 10; i++) {
  assert.equal(cal.jalaaliToIso(cal.isoToJalaali(iso)), iso, iso)
  iso = cal.addIsoDays(iso, 1)
}
assert.equal(iso, '2028-12-29')
for (let year = 1395; year <= 1415; year++) {
  for (let month = 1; month <= 12; month++) {
    for (const day of [1, cal.jalaaliMonthLength(year, month)]) {
      const parts = { year, month, day }
      assert.deepEqual(cal.isoToJalaali(cal.jalaaliToIso(parts)), parts)
    }
  }
}

// Weekday calculation does not depend on the device timezone.
assert.equal(cal.weekdayOfIso('2026-12-14'), 1) // Monday
assert.equal(cal.weekdayOfIso('2024-03-20'), 3) // Wednesday

// Defaults: Kimia Jalaali, Ramin Gregorian; a saved switch wins per profile.
assert.equal(cal.defaultCalendarForProfile('Kimia'), 'jalaali')
assert.equal(cal.defaultCalendarForProfile('Ramin'), 'gregorian')
const storage = new Map()
const fakeStorage = { getItem: (key) => storage.get(key) ?? null }
assert.equal(cal.storedCalendarForProfile('Kimia', fakeStorage), 'jalaali')
assert.equal(cal.storedCalendarForProfile('Ramin', fakeStorage), 'gregorian')
storage.set(cal.datePickerStorageKey('Kimia'), 'gregorian')
storage.set(cal.datePickerStorageKey('Ramin'), 'jalaali')
assert.equal(cal.storedCalendarForProfile('Kimia', fakeStorage), 'gregorian')
assert.equal(cal.storedCalendarForProfile('Ramin', fakeStorage), 'jalaali')
assert.match(pickerSource, /localStorage\.setItem\(datePickerStorageKey\(profile\), nextMode\)/)
assert.match(pickerSource, /storedCalendarForProfile\(profile\)/)

// Both calendars are displayed together in the field and modal preview.
const dualFa = cal.formatDualDate('2026-12-14', 'jalaali', 'fa')
assert.match(dualFa.primary, /آذر/)
assert.match(dualFa.secondary, /دسامبر/)
const dualEn = cal.formatDualDate('2026-12-14', 'gregorian', 'en')
assert.equal(dualEn.primary, '14 December 2026')
assert.equal(dualEn.secondary, '23 Azar 1405')
assert.match(pickerSource, /dual-date-trigger-text/)
assert.match(pickerSource, /dual-date-preview/)
assert.match(pickerSource, /شمسی/)
assert.match(pickerSource, /میلادی/)
assert.match(pickerSource, /امروز/)
assert.match(pickerSource, /لغو/)
assert.match(pickerSource, /تأیید/)
assert.match(pickerSource, /پاک‌کردن/)

// Month grids and navigation.
assert.equal(cal.calendarMonthCells('jalaali', 1403, 12).length, 30)
assert.equal(cal.calendarMonthCells('jalaali', 1404, 12).length, 29)
assert.equal(cal.calendarMonthCells('gregorian', 2024, 2).length, 29)
assert.deepEqual(cal.shiftCalendarMonth(1405, 12, 1), { year: 1406, month: 1 })
assert.deepEqual(cal.shiftCalendarMonth(2026, 1, -1), { year: 2025, month: 12 })
assert.equal(cal.clampIsoDate('2026-12-14', '2026-12-15'), '2026-12-15')
assert.equal(cal.clampIsoDate('2026-12-14', undefined, '2026-12-13'), '2026-12-13')

// Coverage: no native date input remains in the app UI, and the main forms
// all use the reusable dual picker.
assert.doesNotMatch(appSource, /type="date"/)
for (const label of [
  'تاریخ کار یا جلسه', 'تاریخ پایان تکرار', 'تاریخ رویداد',
  'تاریخ واقعی شروع', 'تاریخ شروع', 'تاریخ پایان',
  'تاریخ خاطره', 'تاریخ باز شدن نامه', 'تاریخ شروع سفر (اختیاری)',
  'تاریخ پایان سفر (اختیاری)', 'تاریخ هزینه',
]) assert.ok(appSource.includes(label), label)
assert.ok((appSource.match(/<DualDatePicker/g) ?? []).length >= 13)

// Model 2 colours chosen by Kimia (1.0.339.0): vivid but lighter than the
// burnt 1.0.338.0 surfaces. Work tangerine #F97316->#FB923C, period pink
// #EC4899->#F472B6, white bold text; burnt values must be gone. The
// selected picker day was invisible because the hover/focus rule had
// higher specificity than .selected and whitened its background while
// the text stayed white; hover must now exclude the selected day.
const pickerCss = readFileSync('src/dual-date-picker.css', 'utf8')
for (const pair of ['--dual-strong:#f97316;--dual-strong-2:#fb923c', '--dual-strong:#ec4899;--dual-strong-2:#f472b6'])
  assert.ok(pickerCss.includes(pair), `model 2 gradient ${pair}`)
for (const burnt of ['#c94f04', '#9a3412', '#be185d', '#c2410c'])
  assert.ok(!pickerCss.includes(burnt), `burnt colour ${burnt} removed from picker`)
assert.ok(pickerCss.includes('.dual-date-grid button.selected{background:linear-gradient(135deg,var(--dual-strong),var(--dual-strong-2));color:#fff'), 'selected day uses model 2 gradient')
assert.ok(pickerCss.includes('.dual-date-grid button:not(.selected):hover:not(:disabled)'), 'hover cannot whiten the selected day')
assert.ok(!pickerCss.includes('.dual-date-grid button:hover'), 'no unscoped hover rule over selected day')
assert.ok(pickerCss.includes('.dual-date-grid{touch-action:pan-y}'), 'picker swipe keeps vertical scroll free')
assert.ok(pickerCss.includes('.dual-date-trigger-text strong{font-size:13.5px;color:var(--dual-ink)}'), 'selected date text is explicit ink')
assert.ok(pickerCss.includes(':root[data-theme="dark"] .dual-date-grid button.selected{background:linear-gradient(135deg,var(--dual-strong),var(--dual-strong-2));color:#fff'), 'dark selected day stays filled')
// Swipe changes month in the picker: left = next, right = previous.
const pickerTsx = readFileSync('src/DualDatePicker.tsx', 'utf8')
assert.ok(pickerTsx.includes('moveMonth(dx < 0 ? 1 : -1)'), 'picker swipe left=next right=previous')
assert.ok(pickerTsx.includes('{...swipeHandlers}'), 'picker grid carries swipe handlers')
// Main calendar model 2 + white bold selected numbers; the generic
// today+selected dark-text rule in calendar-blue must stay scoped to
// the events palette so it cannot darken period/work selected numbers.
const vividCss = readFileSync('src/calendar-vivid.css', 'utf8')
for (const grad of ['linear-gradient(120deg,#F97316,#FB923C)', 'linear-gradient(120deg,#EC4899,#F472B6)'])
  assert.ok(vividCss.includes(grad), `model 2 vivid ${grad}`)
for (const burnt of ['#C94F04', '#9A3412', '#D81B60', '#AD1457', '#C2185B', '#BF5700'])
  assert.ok(!vividCss.includes(burnt), `burnt colour ${burnt} removed from vivid calendar`)
const blueCss = readFileSync('src/calendar-blue.css', 'utf8')
assert.ok(!blueCss.includes('[class*="calendar-palette-"] .calendar-day.is-today.selected'), 'today+selected dark text scoped to events only')
const workCompactCss = readFileSync('src/work-event-compact.css', 'utf8')
assert.ok(workCompactCss.includes('background:linear-gradient(120deg,#F97316,#FB923C)!important'), 'work form button model 2')
assert.ok(!workCompactCss.includes('#C94F04'), 'burnt work button removed')

console.log('dual date picker tests passed')
