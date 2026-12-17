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
// 1.0.350.0: converter moved to آسمان عشق, World-Clock style; nothing
// left in the calendar. 1.0.353.0: Kimiya moved it into «ساعت و هوا»,
// the moon card to the very end of «طلوع و غروب ما», the empty moon
// sub-tab removed. 1.0.355.0: Kimiya «این آبیه حذف بشه» — the dark-blue
// «آسمان امشب ما» card is removed; longing stars live in the moon card.
const skyLove = readFileSync('src/SkyLove.tsx', 'utf8')
assert.doesNotMatch(app, /TimeConvertCard/)
assert.equal((skyLove.match(/<TimeConvertCard/g) || []).length, 1)
// 1.0.355.0: clock is its own «ساعت ما» sub-tab, not inside ساعت و هوا.
assert.ok(skyLove.includes("['clock', '🕐', tr('ساعت ما'"), 'ساعت ما sub-tab button')
assert.ok(skyLove.indexOf("skyTab === 'clock'") < skyLove.indexOf('<TimeConvertCard'), 'clock card inside ساعت ما')
assert.ok(skyLove.indexOf('<TimeConvertCard') < skyLove.indexOf("skyTab === 'weather'"), 'clock not inside ساعت و هوا')
assert.ok(!skyLove.includes('<TonightSky'), 'blue آسمان امشب card removed')
// 1.0.356.0: Kimiya removed the longing-envelope stars list from the moon card.
assert.ok(!skyLove.includes('sky-longing-stars') && !skyLove.includes('ستاره‌های پاکت‌های دلتنگی ما'), 'longing stars section removed from moon card')
assert.doesNotMatch(skyLove, /skyTab === 'moon'|\['moon',/)
assert.match(skyLove, /saved === 'moon'\) return 'sun'/)
assert.equal((skyLove.match(/sky-moon-card/g) || []).length, 1)
assert.ok(skyLove.indexOf("skyTab === 'sun'") < skyLove.indexOf('sky-moon-card'), 'moon card inside طلوع و غروب ما')
assert.ok(skyLove.indexOf('sky-moon-card') > skyLove.indexOf('sky-arc-labels'), 'moon card after sunrise/sunset content')
assert.ok(skyLove.indexOf('sky-moon-card') < skyLove.indexOf("skyTab === 'seasons'"), 'moon card at end of طلوع و غروب ما page')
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
assert.match(app, /نمایش تخمک‌گذاری به رامین/)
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

// Release B (17, 18) + 1.0.351.0 redesign: ONE unified fund
// «پولی که رامین فرستاده» (single balance, category totals) + FHSA.
const sb = await bundle('src/shared-budgets.tsx', 'shared-budgets.mjs')
const entries = [
  { id: '1', kind: 'deposit', amount: 1500, currency: 'تومان', date: '2026-12-01', by: 'Ramin', createdAt: '' },
  { id: '2', kind: 'expense', category: 'language', amount: 300, currency: 'تومان', date: '2026-12-06', createdAt: '' },
  { id: '3', kind: 'expense', category: 'counseling', amount: 200, currency: 'تومان', date: '2026-12-07', createdAt: '' },
  { id: '4', kind: 'expense', category: 'other', categoryLabel: 'کتاب', amount: 100, currency: 'تومان', date: '2026-12-08', createdAt: '' },
  { id: '5', kind: 'deposit', amount: 50, currency: 'CAD', date: '2026-12-02', by: 'Ramin', createdAt: '' },
]
const funds = sb.fundSummaries(entries)
assert.equal(funds.length, 2)
const toman = funds.find(f => f.currency === 'تومان')
assert.deepEqual([toman.received, toman.spent, toman.balance], [1500, 600, 900])
assert.deepEqual(toman.byCategory, { language: 300, counseling: 200, other: 100 })
assert.equal(funds.find(f => f.currency === 'CAD').balance, 50)
assert.deepEqual(sb.fundSummaries([]), [{ currency: 'تومان', received: 0, spent: 0, balance: 0, saved: 0, tithePaid: 0, byCategory: { language: 0, counseling: 0, other: 0 } }])
// Migration: legacy two-budget records load into the unified ledger,
// sessions become expenses in their old category, settings dropped.
const migrated = norm.normalizeState({ moods: [], dreams: [], memories: [],
  budgetEntries: [
    { id: 'a', budget: 'language', kind: 'deposit', amount: 1000, currency: 'تومان', date: '2026-12-01', by: 'Ramin', createdAt: '' },
    { id: 'b', budget: 'language', kind: 'session', amount: 300, currency: 'تومان', date: '2026-12-06', createdAt: '' },
    { id: 'c', budget: 'counseling', kind: 'session', amount: 200, currency: 'تومان', date: '2026-12-07', createdAt: '' },
  ],
  budgetSettings: [{ id: 'language', sessionCost: 300, currency: 'تومان', createdAt: '' }],
})
assert.equal(migrated.budgetSettings, undefined)
assert.deepEqual(migrated.budgetEntries.map(e => [e.kind, e.category ?? null]), [['deposit', null], ['expense', 'language'], ['expense', 'counseling']])
assert.equal(sb.fundSummaries(migrated.budgetEntries)[0].balance, 500)
// 1.0.353.0 — shared bank card + piggy: saving moves موجودی into the قلک,
// piggy withdrawal brings it back; guards per currency, edit-safe.
const piggyEntries = [...entries,
  { id: '6', kind: 'saving', amount: 400, currency: 'تومان', date: '2026-12-09', createdAt: '' },
  { id: '7', kind: 'saving-withdrawal', amount: 150, currency: 'تومان', date: '2026-12-10', createdAt: '' },
]
const piggy = sb.fundSummaries(piggyEntries).find(f => f.currency === 'تومان')
assert.deepEqual([piggy.balance, piggy.saved, piggy.spent], [650, 250, 600])
assert.equal(sb.fundActionAllowed(piggyEntries, 'saving', 650, 'تومان'), true)
assert.equal(sb.fundActionAllowed(piggyEntries, 'saving', 651, 'تومان'), false)
assert.equal(sb.fundActionAllowed(piggyEntries, 'saving-withdrawal', 250, 'تومان'), true)
assert.equal(sb.fundActionAllowed(piggyEntries, 'saving-withdrawal', 251, 'تومان'), false)
assert.equal(sb.fundActionAllowed(piggyEntries, 'saving', 50, 'CAD'), true)
assert.equal(sb.fundActionAllowed(piggyEntries, 'saving', 51, 'CAD'), false)
assert.equal(sb.fundActionAllowed(piggyEntries, 'saving', 1050, 'تومان', '6'), true)
const migratedPiggy = norm.normalizeState({ moods: [], dreams: [], memories: [], budgetEntries: piggyEntries })
assert.deepEqual(migratedPiggy.budgetEntries.map(e => e.kind), ['deposit', 'expense', 'expense', 'expense', 'deposit', 'saving', 'saving-withdrawal'])
assert.equal(sb.fundSummaries(migratedPiggy.budgetEntries).find(f => f.currency === 'تومان').saved, 250)
const sbSource = readFileSync('src/shared-budgets.tsx', 'utf8')
assert.match(sbSource, /کارت مشترک ما/)
// 1.0.355.0 card tidy: no category chips/selection, no piggy pill in the
// card, four equal actions under the card, piggy total small on پس‌انداز,
// totals below the buttons.
assert.doesNotMatch(sbSource, /sb-category-totals|دسته‌ی برداشت|sb-bankcard-piggy/)
assert.match(sbSource, /sb-actions-four/)
assert.match(sbSource, /sb-saving-total/)
assert.ok(sbSource.indexOf('sb-bankcard-balance') < sbSource.indexOf('sb-actions-four'), 'balance in card above actions')
assert.ok(sbSource.indexOf('sb-actions-four') < sbSource.indexOf('کل واریزها'), 'totals below the buttons')
assert.ok(sbSource.indexOf('کل واریزها') < sbSource.indexOf('تاریخچه‌ی کارت'), 'history below totals')
assert.match(sbSource, /SavingJarIcon/)
assert.match(sbSource, /DepositIcon/)
assert.match(sbSource, /WithdrawIcon/)
// 1.0.359.0 Model 3 gold card: dark gradient lives in CSS, no emoji left in the fund card markup.
assert.doesNotMatch(sbSource, /💗|🩷|🌸|🌱/)
assert.match(sbSource, /'واریز'/)
assert.match(sbSource, /'برداشت'/)
assert.match(sbSource, /'پس‌انداز'/)
assert.doesNotMatch(sbSource, /رامین به حساب کیمیا می‌فرستد و کیمیا خودش|بودجه‌ی در دست کیمیا|پولی که رامین فرستاده/)
assert.doesNotMatch(sbSource, /بودجه‌ی زبان|بودجه‌ی مشاوره|هزینه‌ی هر جلسه|ثبت جلسه/)
// 1.0.353.0 — عشریه: one tenth of the month's remaining balance, its own
// section/icon; payment deducts موجودی, nothing auto-deducts.
assert.equal(sb.jalaliMonthKey('2026-12-17'), '1405-09')
const titheEntries = [
  { id: 't1', kind: 'deposit', amount: 10000, currency: 'تومان', date: '2026-11-05', by: 'Ramin', createdAt: '' },
  { id: 't2', kind: 'expense', category: 'language', amount: 2000, currency: 'تومان', date: '2026-11-10', createdAt: '' },
  { id: 't3', kind: 'tithe', amount: 800, currency: 'تومان', date: '2026-11-15', createdAt: '' },
  { id: 't4', kind: 'deposit', amount: 5000, currency: 'تومان', date: '2026-12-05', by: 'Ramin', createdAt: '' },
]
const titheNow = sb.titheSummaries(titheEntries, '1405-09')[0]
assert.deepEqual([titheNow.balance, titheNow.basis, titheNow.due, titheNow.paid, titheNow.remaining], [12200, 12200, 1220, 0, 1220])
const tithePaidEntries = [...titheEntries, { id: 't5', kind: 'tithe', amount: 1220, currency: 'تومان', date: '2026-12-17', createdAt: '' }]
const titheAfter = sb.titheSummaries(tithePaidEntries, '1405-09')[0]
assert.deepEqual([titheAfter.balance, titheAfter.basis, titheAfter.due, titheAfter.paid, titheAfter.remaining], [10980, 12200, 1220, 1220, 0])
assert.equal(sb.fundSummaries(tithePaidEntries)[0].tithePaid, 2020)
const tithePast = sb.titheHistory(tithePaidEntries, '1405-09')
assert.deepEqual(tithePast.map(t => [t.monthKey, t.basis, t.due, t.paid]), [['1405-08', 8000, 800, 800]])
const migratedTithe = norm.normalizeState({ moods: [], dreams: [], memories: [], budgetEntries: tithePaidEntries })
assert.deepEqual(migratedTithe.budgetEntries.map(e => e.kind), ['deposit', 'expense', 'tithe', 'deposit', 'tithe'])
assert.match(sbSource, /TitheIcon/)
assert.match(sbSource, /عشریه‌ی این ماه \(یک‌دهم\)/)
assert.match(sbSource, /ثبت پرداخت عشریه/)
const fhsa = sb.fhsaSummary([
  { id: 'a', amount: 4000, currency: 'CAD', date: '2026-12-01', createdAt: '' },
  { id: 'b', amount: 1000, currency: 'CAD', date: '2026-12-10', createdAt: '' },
  { id: 'c', amount: 900, currency: 'تومان', date: '2026-12-10', createdAt: '' },
], 8000, 'CAD')
assert.deepEqual([fhsa.contributed, fhsa.remaining, fhsa.percent, fhsa.otherCurrencyCount], [5000, 3000, 63, 1])
assert.equal(sb.fhsaSummary([], 0, 'CAD').percent, 0)
const normB = norm.normalizeState({ moods: [], dreams: [], memories: [], budgetEntries: entries, fhsaEntries: [{ id: 'x', amount: -5, currency: 'EUR', date: 'junk' }], fhsaGoal: { goal: '8000', currency: 'CAD' } })
assert.equal(normB.budgetEntries.length, 5)
assert.equal(normB.fhsaEntries.length, 0)
assert.deepEqual(normB.fhsaGoal.goal, 8000)
assert.match(app, /<SharedBudgets data=\{data\}/)
// 1.0.355.0: خانه‌ی آینده‌ی ما is its own section beside سبد/ماجراجویی.
assert.match(app, /home-shortcut/)
assert.match(app, /setSharedTab\('home'\)/)
assert.match(app, /part="home"/)
assert.equal((app.match(/<SharedBudgets/g) || []).length, 2, 'bank card + future-home section, no duplicate')
assert.equal((sbSource.match(/sb-card sb-home/g) || []).length, 1, 'one FHSA card only')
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
const tgSource = readFileSync('src/together.tsx', 'utf8')
// 1.0.354.0 compact صندوق دلتنگی: sealed body renders only after opening
// (expanded opened line), sent packet shows the sealed-waiting line, and
// the long explanation is gone.
assert.match(tgSource, /مهر شده، منتظر باز شدن/)
assert.match(tgSource, /tg-envelope-line/)
assert.doesNotMatch(tgSource, /برای لحظه‌ای که دلتنگ هم می‌شویم؛ پاکت بسته می‌ماند/)
assert.doesNotMatch(tgSource, /TonightSky|tg-tonight/)
assert.match(app, /<LongingEnvelopes data=\{data\}/)
const skySource = readFileSync('src/SkyLove.tsx', 'utf8')
assert.doesNotMatch(skySource, /TonightSky/)
assert.doesNotMatch(skySource, /openedEnvelopeStars|sky-longing-stars/)
// 1.0.359.0 Model 3: savings jar SVG replaces the piggy, heart coin, no emoji.
const sb355 = readFileSync('src/shared-budgets.tsx', 'utf8')
assert.match(sb355, /sb-jar-icon/)
assert.doesNotMatch(sb355, /sb-piggy-icon|PiggyIcon/)
assert.ok(!sb355.includes('🐷') && !sb355.includes('🐖'), 'no pig emoji in savings area')
assert.doesNotMatch(sb355, /M31 8\.5 v7/, 'no plus/cross on the coin')
// Tab order (1.0.349.0, exactly as Kimiya specified, two rows of six):
// خانه، آسمان، تقویم، حال دل، نامه، هدیه / خاطرات، کتابخانه، رویا، بازی، حساب، تنظیمات.
const navBlock = app.slice(app.indexOf('const nav = ['), app.indexOf('const allActivities'))
const navIds = [...navBlock.matchAll(/id: '(\w+)' as const/g)].map(m => m[1])
assert.deepEqual(navIds, ['home', 'sky', 'dates', 'mood', 'shared', 'love', 'memories', 'music', 'dreams', 'fun', 'money', 'settings'])
console.log('held proposals release C tests passed (silence section removed)')

// 1.0.357.0: «ثبت رویداد تازه» and «ثبت هزینه جدید» are collapsible
// buttons, closed by default (Kimiya's newest instruction overrides the
// 1.0.351.0 always-open form); edit lives in the ⋮ menu, opens the form
// automatically, and updates the same event in place.
assert.match(app, /const \[eventFormOpen, setEventFormOpen\] = useState\(false\)/)
assert.match(app, /event-form-open-button[^>]*aria-expanded=\{eventFormOpen\} aria-controls="calendar-event-form"/)
assert.match(app, /setEventFormOpen\(true\)/)
assert.match(app, /const \[accountFormOpen,setAccountFormOpen\]=useState\(false\)/)
assert.match(app, /account-form-open-button[^>]*aria-expanded=\{accountFormOpen\} aria-controls="account-manual-form"/)
assert.match(app, /setAccountFormOpen\(false\)/)
assert.match(app, /<div className="calendar-event-form" id="calendar-event-form"/)
assert.match(app, /ثبت رویداد تازه/)
assert.match(app, /label=\{tr\('تاریخ رویداد'/)
assert.match(app, /عنوان رویداد/)
assert.match(app, /const \[eventEditingId, setEventEditingId\] = useState<string \| null>\(null\)/)
assert.match(app, /OverflowMenu id=\{'event-menu-'\+event\.id\}/)
assert.match(app, /startEditCalendarEvent\(event\)/)
// 1.0.353.0: حذف هم داخل سه‌نقطه است؛ آیکون سطل جدا کنار رویداد نیست.
assert.match(app, /menu-danger[^>]*onClick=\{\(\)=>\{close\(\);if\(window\.confirm\(tr\('این رویداد حذف شود؟'/)
assert.doesNotMatch(app, /aria-label=\{tr\('حذف رویداد','Delete event'\)\}/)
assert.match(app, /events: \(current\.events \?\? \[\]\)\.map\(\(event\) => event\.id === editingId/)
assert.match(app, /لغو ویرایش/)
const eventCss = readFileSync('src/calendar-event-form.css', 'utf8')
assert.doesNotMatch(eventCss, /event-form-collapse|event-form-open-button/)
assert.doesNotMatch(eventCss, /#F97316|#FB923C/)
console.log('couple event + expense collapsible form tests passed')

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
