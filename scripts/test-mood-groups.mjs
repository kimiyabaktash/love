import { readAppSource } from './app-source.mjs'
// One mood list, score order, legacy mapping, wave-chart data rules.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'
const out = mkdtempSync(join(tmpdir(), 'mood-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/lib/state-normalize.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out, '--rootDir', 'src'],
  { stdio: 'inherit' })
const m = await import(join(out, 'lib/state-normalize.js'))
assert.equal(m.MOOD_GROUPS, undefined, 'no separate mood groups')
const scores = m.MOOD_OPTIONS.map(o => o.score)
assert.deepEqual(scores, [...scores].sort((a, b) => b - a), 'one list ordered by score')
const labels = m.MOOD_OPTIONS.map(o => o.label)
assert.deepEqual(labels, ['دلم پر از عشق توئه','خوشحال و خندانم','شیطون و بازیگوشم','ذوق دارم','سرحال و پرانرژی‌ام','دلم آرومه شکر','همش تو فکرم هستی','دلتنگِ آغوشتم','خوبم','دلم می‌خواد حرف بزنیم','دارم بهتر می‌شم','درگیر کارم','خسته و خواب‌آلودم','یه کم بی‌حوصله‌ام','حالم خوب نیست','دلم گرفته','کلافه و استرسی‌ام','عصبانی‌ام'], 'exact final mood list and order')
assert.deepEqual(scores, [5,5,5,5,5,5,4,4,4,3,3,3,2,2,2,1,1,1], 'exact final mood scores')
assert.equal(m.moodScore('خنده و شیطنت و بازیگوشی'), 5); assert.equal(m.moodScore('شیطنت و بازیگوشی'), 5)
assert.equal(m.moodScore('ذوق دارم و پرانرژی‌ام'), 5); assert.equal(m.moodScore('خوبم و سرحالم'), 4)
assert.equal(m.moodScore('خوابم میاد'), 2); assert.equal(m.moodScore('خسته‌ام، انرژی ندارم'), 2)
assert.equal(m.moodScore('دلم پر از عشق توئه'), 5); assert.equal(m.moodScore('دلتنگ'), 4); assert.equal(m.moodScore('نیاز به آغوش / توجه'), 4)
assert.equal(m.canonicalMoodLabel('ذوق دارم و پرانرژی‌ام'), 'ذوق دارم')
assert.equal(m.canonicalMoodLabel('خواب‌آلود'), 'خسته و خواب‌آلودم')
assert.equal(m.canonicalMoodLabel('خسته / بی‌حال'), 'خسته و خواب‌آلودم')
const legacy = m.normalizeMoods([
  { id: 'a', owner: 'Kimia', emoji: '💔', label: 'دلتنگ', createdAt: new Date().toISOString() },
  { id: 'b', owner: 'Ramin', emoji: '❤️', label: 'نیاز به آغوش / توجه', createdAt: new Date().toISOString() },
  { id: 'c', owner: 'Kimia', emoji: '😠', label: 'عصبانی', createdAt: new Date().toISOString() },
  { id: 'd', owner: 'Kimia', emoji: '🤪', label: 'خنده و شیطنت و بازیگوشی', createdAt: new Date().toISOString() },
  { id: 'e', owner: 'Ramin', emoji: '😍', label: 'دلم پر از عشق توئه', createdAt: new Date().toISOString() },
])
assert.deepEqual(legacy.map(x => x.label), ['دلتنگِ آغوشتم', 'دلتنگِ آغوشتم', 'عصبانی‌ام', 'شیطون و بازیگوشم', 'دلم پر از عشق توئه'])
// Chart: latest per day only, trimmed to data range, axis labels in order.
const now = new Date(); const day = (offset, h) => { const d = new Date(now.getFullYear(), now.getMonth(), 2 + offset, h); return d.toISOString() }
const recs = [
  { id: '1', owner: 'Kimia', label: 'عصبانی‌ام', emoji: '😠', createdAt: day(0, 9) },
  { id: '2', owner: 'Kimia', label: 'دلم پر از عشق توئه', emoji: '😍', createdAt: day(0, 20) },
  { id: '3', owner: 'Ramin', label: 'دلتنگ', emoji: '💔', createdAt: day(2, 10) },
]
const trend = m.buildMoodTrend(recs, 'month')
assert.equal(trend.length, 3, 'only data stretch, no empty month frame')
assert.equal(trend[0].label, '2'); assert.equal(trend[2].label, '4')
assert.equal(trend[0].kimia, 100, 'latest of day wins, matches summary rule')
assert.equal(trend[1].kimia, null); assert.equal(trend[2].ramin, 75)
const app = readAppSource()
assert.ok(app.includes('MOOD_OPTIONS.map'), 'single mood picker rendered')
assert.ok(!app.includes('حال دلم با تو') && !app.includes('حال خودم'), 'no separate mood group headings')
assert.ok(app.includes('waveFor'), 'smooth wave path')
assert.ok(app.includes('♥'), 'heart markers')
assert.ok(app.includes('direction:"ltr"'), 'axis labels aligned with points')
assert.ok(app.includes('دلتنگِ آغوشتم حس عاشقانه است'), 'calculation explained')
console.log('test-mood-groups OK')
const albumCss = readFileSync('src/tabs/memories/styles/album-header-photo.css', 'utf8')
assert.ok(albumCss.includes('aspect-ratio:2.15/1'), 'bigger memories header banner')
assert.ok(albumCss.includes('.album2-view button{padding:7px'), 'compact view tabs')
assert.ok(albumCss.includes('.memory-form-toggle{padding:9px'), 'compact new-memory button')
assert.ok(albumCss.includes('padding-bottom:calc(120px'), 'space above home heart')
console.log('memories compact layout OK')

const moodCss = readFileSync('src/tabs/mood/styles/relationship-mood.css', 'utf8')
assert.ok(moodCss.includes('flex-wrap:wrap!important;justify-content:center!important'), 'balanced centered mood rows')
assert.ok(moodCss.includes('flex:0 0 calc((100% - 30px)/6)!important'), 'desktop six equal columns, three full rows')
assert.ok(moodCss.includes('flex-basis:calc((100% - 12px)/3)!important'), 'mobile three equal columns, six full rows')
assert.equal(labels.length, 18, 'eighteen mood options')
assert.equal(18 % 3, 0, 'mobile three columns make six full rows')
assert.equal(18 % 6, 0, 'desktop six columns make three full rows')
assert.ok(moodCss.includes('height:78px!important'), 'equal mobile option heights')
assert.ok(moodCss.includes('overflow:visible!important;text-overflow:clip!important'), 'mood labels are not truncated')
console.log('balanced mood grid OK')

// Multi-feeling check-ins average their selected feelings; legacy singles keep score.
const multi = m.normalizeMoods([
  { id:'m1', owner:'Kimia', labels:['خوشحال و خندانم','دلتنگِ آغوشتم','خسته و خواب‌آلودم'], createdAt:new Date().toISOString() },
  { id:'m2', owner:'Ramin', label:'خوبم و سرحالم', createdAt:new Date().toISOString() },
  { id:'m3', owner:'Kimia', labels:['شیطنت و بازیگوشی','خوابم میاد','شیطنت و بازیگوشی'], createdAt:new Date().toISOString() },
])
assert.deepEqual(multi[0].labels, ['خوشحال و خندانم','دلتنگِ آغوشتم','خسته و خواب‌آلودم'])
assert.equal(multi[0].label, 'خوشحال و خندانم، دلتنگِ آغوشتم، خسته و خواب‌آلودم')
assert.equal(m.moodRecordScore(multi[0]), (5+4+2)/3)
assert.deepEqual(multi[1].labels, ['خوبم']); assert.equal(m.moodRecordScore(multi[1]), 4)
assert.deepEqual(multi[2].labels, ['شیطون و بازیگوشم','خسته و خواب‌آلودم'])
assert.equal(m.moodRecordScore(multi[2]), (5+2)/2)
const multiTrend = m.buildMoodTrend([
  { id:'t1', owner:'Kimia', labels:['دلم پر از عشق توئه','عصبانی‌ام'], createdAt:day(1,10) },
], 'month')
assert.equal(multiTrend[0].kimia, 50, 'chart averages selected feelings')
const multiSummary = m.summarizeMoodRange([
  { id:'s1', owner:'Kimia', labels:['دلم پر از عشق توئه','خوبم'], createdAt:new Date().toISOString() },
], m.moodPeriodRange('day'))
assert.equal(multiSummary[0].score, 88, 'summary averages selected feelings')
assert.ok(app.includes('یک یا چند حس را با هم انتخاب کن'), 'multi-select hint')
assert.ok(app.includes('mood-selected-check'), 'selected check mark')
assert.ok(app.includes("filter(label=>label!==m.label)"), 'tap again removes feeling')
assert.ok(app.includes('moodDisplayLabel'), 'today and history show all feelings')
console.log('multi-feeling mood OK')

// Compact home card: both latest multi-feelings, today score, week wave, CTA.
const homeStart = app.indexOf('home-mood-compact')
const homeEnd = app.indexOf('home-album-preview', homeStart)
const homeCard = app.slice(homeStart, homeEnd)
assert.ok(homeStart > 0 && homeEnd > homeStart, 'compact home mood card exists')
for (const needle of ['حال دل ما','امتیاز مشترک امروز','موج این هفته','حالم رو ثبت کنم','home-mood-wave-kimia','home-mood-wave-ramin','moodLabelsOf(record)','relativeActivityTime(record.createdAt','setMoodTab(\'mine\')','setMoodTab(\'relationship\')']) {
  assert.ok(homeCard.includes(needle), 'home mood card includes ' + needle)
}
assert.ok(!homeCard.includes('توضیح محاسبه') && !homeCard.includes('relationship-trend'), 'home card has no big chart or calculation explanation')
console.log('compact home mood card OK')

// Headers show the whole picture: frame ratio matches the image ratio.
const headerCss = readFileSync(new URL('../src/tabs/memories/styles/album-header-photo.css', import.meta.url), 'utf8')
assert.ok(headerCss.includes('.album-header-banner{aspect-ratio:3/1!important;background-size:100% 100%'), 'memories banner full picture, no zoom crop')
assert.ok(headerCss.includes('.album-cover-banner{background-size:contain'), 'album cover banner shows whole cover')
assert.ok(headerCss.includes('.section-art-photo{aspect-ratio:3/1!important;max-height:none!important;background-size:100% 100%'), 'section headers full picture')
assert.ok(headerCss.includes('.section-art-home{aspect-ratio:1080/309!important'), 'home header matches image ratio')
assert.ok(!headerCss.includes('aspect-ratio:1.9/1!important}\n html:root'), 'no zoomed mobile banner ratio override')
console.log('full-picture headers OK')
