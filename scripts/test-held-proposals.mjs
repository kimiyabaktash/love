// Held proposals 11–19, release A (15, 16, 19): care-log home in
// «حال دل ما», separate ovulation consent for Ramin, Isfahan↔Regina times.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const outDir = mkdtempSync(join(tmpdir(), 'held-test-'))
const bundle = (entry, name) => {
  const file = join(outDir, name)
  execFileSync(join(process.cwd(), 'node_modules/.bin/esbuild'), [entry, '--bundle', '--platform=node', '--format=esm', `--outfile=${file}`], { stdio: 'inherit' })
  return import(pathToFileURL(file).href)
}
const tc = await bundle('src/time-convert.tsx', 'time-convert.mjs')
const norm = await bundle('src/state-normalize.ts', 'state-normalize.mjs')
const app = readFileSync('src/App.tsx', 'utf8')

// 19: conversions both ways, with day shift; offset via Intl (DST-safe).
const isfahanEvening = tc.zonedTimeToUtc('2026-12-17', '21:00', tc.ISFAHAN_TZ)
assert.equal(new Intl.DateTimeFormat('en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tc.REGINA_TZ }).format(isfahanEvening), '11:30')
assert.equal(tc.dayShift(isfahanEvening, tc.REGINA_TZ, '2026-12-17'), 0)
const reginaEvening = tc.zonedTimeToUtc('2026-12-17', '21:00', tc.REGINA_TZ)
assert.equal(new Intl.DateTimeFormat('en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tc.ISFAHAN_TZ }).format(reginaEvening), '06:30')
assert.equal(tc.dayShift(reginaEvening, tc.ISFAHAN_TZ, '2026-12-17'), 1)
assert.equal(tc.hoursAhead(new Date('2026-12-17T12:00:00Z')), 9.5)
assert.match(app, /<TimeConvertCard language=\{language\}\/>/)

// 16: consent off strips published windows in normalization; on keeps them.
const off = norm.normalizeState({ moods: [], dreams: [], memories: [], careShare: { shareCycle: true, shareMood: false, shareHistory: true, shareOvulation: false, ovulationWindows: [{ start: '2026-12-20', end: '2026-12-23' }], phase: 'none', updatedAt: '' } })
assert.equal(off.careShare.shareOvulation, false)
assert.equal(off.careShare.ovulationWindows, undefined)
const on = norm.normalizeState({ moods: [], dreams: [], memories: [], careShare: { shareCycle: false, shareMood: false, shareHistory: false, shareOvulation: true, ovulationWindows: [{ start: '2026-12-20', end: '2026-12-23' }, { start: 'junk', end: '' }], phase: 'none', updatedAt: '' } })
assert.deepEqual(on.careShare.ovulationWindows, [{ start: '2026-12-20', end: '2026-12-23' }])
// Ramin's visibility depends only on the new consent, never on cycle/history.
assert.match(app, /ovulationVisible = profile === 'Kimia' \? showOvulation : !!data\.careShare\?\.shareOvulation/)
assert.match(app, /نمایش تخمک‌گذاری به رامین 💚/)
assert.match(app, /if \(!next\.shareOvulation\) next\.ovulationWindows = undefined/)

// 15: the full form lives once, inside «حال دل ما»; period keeps a link card.
assert.equal(app.split('care-log-card').length - 1, 1)
const moodAt = app.indexOf("{section === 'mood'")
const formAt = app.indexOf('id="care-log-home"')
const datesAt = app.indexOf("{section === 'dates'")
assert.ok(moodAt < formAt && formAt < datesAt, 'care log form is inside mood section')
assert.match(app, /care-log-link-card/)
assert.match(app, /رفتن به ثبت حال در حال دل ما/)
assert.match(app, /پاک کردن انتخاب‌های امروز/)

console.log('held proposals release A tests passed')
