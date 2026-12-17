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

// Readable selected-date text in every picker accent (1.0.338.0): filled
// surfaces use the strong gradient whose white text is >= 4.5:1 at both
// ends, the field text is explicit ink, and dark mode keeps the selected
// day filled instead of washing it out.
const pickerCss = readFileSync('src/dual-date-picker.css', 'utf8')
const luminance = (hex) => {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
}
const whiteContrast = (hex) => 1.05 / (luminance(hex) + 0.05)
const strongPairs = [...pickerCss.matchAll(/--dual-strong:(#[0-9a-f]{6});--dual-strong-2:(#[0-9a-f]{6})/g)]
assert.ok(strongPairs.length >= 7, 'every accent defines a strong gradient')
for (const [, a, b] of strongPairs) {
  assert.ok(whiteContrast(a) >= 4.5, `white on ${a} is ${whiteContrast(a).toFixed(2)}:1`)
  assert.ok(whiteContrast(b) >= 4.5, `white on ${b} is ${whiteContrast(b).toFixed(2)}:1`)
}
assert.ok(pickerCss.includes('.dual-date-grid button.selected{background:linear-gradient(135deg,var(--dual-strong),var(--dual-strong-2));color:#fff'), 'selected day uses strong gradient')
assert.ok(pickerCss.includes('.dual-date-trigger-text strong{font-size:13.5px;color:var(--dual-ink)}'), 'selected date text is explicit ink')
assert.ok(pickerCss.includes(':root[data-theme="dark"] .dual-date-grid button.selected{background:linear-gradient(135deg,var(--dual-strong),var(--dual-strong-2));color:#fff'), 'dark selected day stays filled')
assert.ok(pickerCss.includes(':root[data-theme="dark"] .dual-date-trigger-text :is(strong,small){color:#fff}'), 'dark field text readable')
// Main calendar selected day (period pink / work orange) white text too.
const vividCss = readFileSync('src/calendar-vivid.css', 'utf8')
for (const hex of ['#D81B60', '#AD1457', '#C94F04', '#9A3412', '#C2185B', '#BF5700'])
  assert.ok(whiteContrast(hex) >= 4.5, `white on vivid ${hex}`)
assert.ok(!vividCss.includes('#F06292') && !vividCss.includes('#FB923C'), 'pale vivid gradient ends removed')

console.log('dual date picker tests passed')
