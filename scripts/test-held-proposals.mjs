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
// 1.0.350.0: converter moved to آسمان عشق (moon tab, under TonightSky),
// World-Clock style; nothing left in the calendar.
const skyLove = readFileSync('src/SkyLove.tsx', 'utf8')
assert.match(skyLove, /<TonightSky data=\{data\} language=\{language\} cities=\{cities\}\/>\s*<TimeConvertCard language=\{language\}\/>/)
assert.doesNotMatch(app, /TimeConvertCard/)
const tcSource = readFileSync('src/time-convert.tsx', 'utf8')
assert.match(tcSource, /world-clock-scrubber/)
assert.match(tcSource, /type="range" min=\{0\} max=\{1440\}/)
assert.match(tcSource, /برگرد به الان/)
assert.match(tcSource, /ساعت عقب‌تر از اصفهان/)
assert.doesNotMatch(tcSource, /Vancouver|Toronto|ونکوور|تورنتو/)
// Scrubber preview: اصفهان 03:00 -> رجاینا 17:30 روز قبل (-9.5h, day shift).
const preview = tc.previewInstant('2026-12-17', 180)
assert.equal(new Intl.DateTimeFormat('en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tc.REGINA_TZ }).format(preview), '17:30')
assert.equal(tc.dayShift(preview, tc.REGINA_TZ, '2026-12-17'), -1)
assert.deepEqual(tc.wallParts(tc.ISFAHAN_TZ, preview), { hour: 3, minute: 0, second: 0 })
const previewEnd = tc.previewInstant('2026-12-17', 1440)
assert.equal(tc.wallParts(tc.ISFAHAN_TZ, previewEnd).hour, 0)
assert.equal(tc.dayShift(previewEnd, tc.ISFAHAN_TZ, '2026-12-17'), 1)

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

// Release B (17, 18): budget + FHSA summaries and wiring.
const sb = await bundle('src/shared-budgets.tsx', 'shared-budgets.mjs')
const entries = [
  { id: '1', budget: 'language', kind: 'deposit', amount: 1000, currency: 'تومان', date: '2026-12-01', by: 'Kimia', createdAt: '' },
  { id: '2', budget: 'language', kind: 'deposit', amount: 500, currency: 'تومان', date: '2026-12-05', by: 'Ramin', createdAt: '' },
  { id: '3', budget: 'language', kind: 'session', amount: 300, currency: 'تومان', date: '2026-12-06', createdAt: '' },
  { id: '4', budget: 'language', kind: 'session', amount: 300, currency: 'تومان', date: '2026-12-13', createdAt: '' },
  { id: '5', budget: 'counseling', kind: 'deposit', amount: 200, currency: 'CAD', date: '2026-12-01', createdAt: '' },
  { id: '6', budget: 'language', kind: 'deposit', amount: 50, currency: 'CAD', date: '2026-12-02', createdAt: '' },
]
const lang = sb.budgetSummary(entries, 'language', { id: 'language', sessionCost: 300, currency: 'تومان', createdAt: '' })
assert.deepEqual([lang.deposits, lang.spent, lang.balance, lang.sessionsUsed, lang.sessionsLeft], [1500, 600, 900, 2, 3])
assert.deepEqual(lang.otherCurrencies, [{ currency: 'CAD', balance: 50 }])
assert.equal(sb.budgetSummary([], 'counseling', undefined).sessionsLeft, null)
const fhsa = sb.fhsaSummary([
  { id: 'a', amount: 4000, currency: 'CAD', date: '2026-12-01', createdAt: '' },
  { id: 'b', amount: 1000, currency: 'CAD', date: '2026-12-10', createdAt: '' },
  { id: 'c', amount: 900, currency: 'تومان', date: '2026-12-10', createdAt: '' },
], 8000, 'CAD')
assert.deepEqual([fhsa.contributed, fhsa.remaining, fhsa.percent, fhsa.otherCurrencyCount], [5000, 3000, 63, 1])
assert.equal(sb.fhsaSummary([], 0, 'CAD').percent, 0)
const normB = norm.normalizeState({ moods: [], dreams: [], memories: [], budgetEntries: entries, fhsaEntries: [{ id: 'x', amount: -5, currency: 'EUR', date: 'junk' }], fhsaGoal: { goal: '8000', currency: 'CAD' } })
assert.equal(normB.budgetEntries.length, 6)
assert.equal(normB.fhsaEntries.length, 0)
assert.deepEqual(normB.fhsaGoal.goal, 8000)
assert.match(app, /<SharedBudgets data=\{data\}/)
console.log('held proposals release B tests passed')

// Release C (12, 13, 14): sealed envelopes + stars, tonight sky honesty,
// tab order. Item 11 «کنار هم، حتی در سکوت» was removed in 1.0.348.0 at
// Kimiya's request: no card/UI/logic, and old silentMoments records in
// stored/synced data are dropped safely without resurrecting anything.
const tg = await bundle('src/together.tsx', 'together.mjs')
assert.equal(tg.SilentTogetherCard, undefined)
assert.equal(tg.latestSilentFromPartner, undefined)
assert.doesNotMatch(app, /SilentTogetherCard|کنار هم، حتی در سکوت|کنارتم، حتی در سکوت/)
const tgCss = readFileSync('src/together.css', 'utf8')
assert.doesNotMatch(tgCss, /tg-silent|tg-history|tg-heart-done/)
const withOldSilence = norm.normalizeState({ moods: [], dreams: [], memories: [], silentMoments: [{ id: 'm1', author: 'Kimia', createdAt: '2026-12-17T10:00:00.000Z' }, 'junk', null] })
assert.equal(withOldSilence.silentMoments, undefined)
const sm = await bundle('src/sync-merge.ts', 'sync-merge.mjs')
const mergedOld = sm.mergeStates({ moods: [], dreams: [], memories: [] }, { moods: [], dreams: [], memories: [], silentMoments: [{ id: 'm1', author: 'Ramin', createdAt: '2026-12-17T11:00:00.000Z' }] })
assert.equal(mergedOld.silentMoments, undefined)
const envelopes = [
  { id: 'e1', title: 'بسته', body: 'متن پنهان', author: 'Kimia', createdAt: '2026-12-17T10:00:00.000Z' },
  { id: 'e2', title: 'بازشده', body: 'متن', author: 'Ramin', createdAt: '2026-12-16T10:00:00.000Z', openedAt: '2026-12-17T09:00:00.000Z', openedBy: 'Kimia' },
]
assert.deepEqual(tg.openedEnvelopeStars(envelopes).map(e => e.id), ['e2'])
const tgSource = readFileSync('src/together.tsx', 'utf8')
assert.match(tgSource, /متنش تا بازش نکنی دیده نمی‌شود/)
assert.match(tgSource, /نه پیش‌بینی واقعی شفق یا هوا/)
assert.match(tgSource, /روشنایی ماه تقریبی/)
assert.match(app, /<LongingEnvelopes data=\{data\}/)
const skySource = readFileSync('src/SkyLove.tsx', 'utf8')
assert.match(skySource, /<TonightSky data=\{data\}/)
// Tab order (1.0.349.0, exactly as Kimiya specified, two rows of six):
// خانه، آسمان، تقویم، حال دل، نامه، هدیه / خاطرات، کتابخانه، رویا، بازی، حساب، تنظیمات.
const navBlock = app.slice(app.indexOf('const nav = ['), app.indexOf('const allActivities'))
const navIds = [...navBlock.matchAll(/id: '(\w+)' as const/g)].map(m => m[1])
assert.deepEqual(navIds, ['home', 'sky', 'dates', 'mood', 'shared', 'love', 'memories', 'music', 'dreams', 'fun', 'money', 'settings'])
console.log('held proposals release C tests passed (silence section removed)')

// 1.0.350.0: «ثبت رویداد تازه» drawer like «ثبت برنامه» — closed by
// default behind its button, same fields/save, closes after save.
assert.match(app, /const \[eventFormOpen, setEventFormOpen\] = useState\(false\)/)
assert.match(app, /event-form-open-button/)
assert.match(app, /aria-controls="calendar-event-form"/)
assert.match(app, /event-form-collapse'\+\(eventFormOpen\?' is-open':''\)/)
assert.match(app, /ثبت رویداد تازه/)
assert.match(app, /label=\{tr\('تاریخ رویداد'/)
assert.match(app, /عنوان رویداد/)
assert.match(app, /const addCalendarEvent = \(\) => \{[\s\S]*?setEventFormOpen\(false\)/)
const eventCss = readFileSync('src/calendar-event-form.css', 'utf8')
assert.match(eventCss, /event-form-collapse\{[^}]*grid-template-rows:0fr/)
assert.match(eventCss, /event-form-collapse\.is-open\{[^}]*grid-template-rows:1fr/)
assert.doesNotMatch(eventCss, /#F97316|#FB923C/)
console.log('couple event drawer form tests passed')

// 1.0.350.0: tab tile palette fits content; all 12 distinct and no
// adjacent pair (6-column grid, horizontal or vertical) shares a color —
// especially بازی (magenta) beside حساب (emerald).
const tileCss = readFileSync('src/nav-tile-colors.css', 'utf8')
const tileOrder = ['home', 'sky', 'dates', 'mood', 'shared', 'love', 'memories', 'music', 'dreams', 'fun', 'money', 'settings']
const tileColors = tileOrder.map(id => {
  const m = tileCss.match(new RegExp('nav-tile-' + id + '\\{background:linear-gradient\\(150deg,(#[0-9a-f]{6})', 'i'))
  assert.ok(m, 'tile color for ' + id)
  return m[1].toLowerCase()
})
assert.equal(new Set(tileColors).size, 12)
for (let i = 0; i < 12; i++) {
  if (i % 6 < 5) assert.notEqual(tileColors[i], tileColors[i + 1], 'horizontal neighbours ' + i)
  if (i < 6) assert.notEqual(tileColors[i], tileColors[i + 6], 'vertical neighbours ' + i)
}
console.log('tab tile palette tests passed')
