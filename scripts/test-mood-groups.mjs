// Two mood groups, score order, legacy mapping, wave-chart data rules.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'
const out = mkdtempSync(join(tmpdir(), 'mood-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/state-normalize.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const m = await import(join(out, 'state-normalize.js'))
assert.deepEqual(m.MOOD_GROUPS.map(g => g.fa), ['حال دلم با تو', 'حال خودم'])
for (const g of m.MOOD_GROUPS) {
  const scores = g.options.map(o => o.score)
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a), g.fa + ' ordered by score')
}
const labels = m.MOOD_OPTIONS.map(o => o.label)
for (const want of ['دلم پر از عشق توئه','خنده و شیطنت و بازیگوشی','ذوق دارم و پرانرژی‌ام','دلم آرومه، شکر','همش تو فکرم هستی','دلتنگِ آغوشتم','دلم می‌خواد حرف بزنیم','خوبم و سرحالم','دارم بهتر می‌شم','درگیر کارم','خوابم میاد','خسته‌ام، انرژی ندارم','حالم خوب نیست','دلم گرفته','کلافه و استرسی‌ام','عصبانی‌ام'])
  assert.ok(labels.includes(want), want)
assert.equal(m.moodScore('دلتنگ'), 4); assert.equal(m.moodScore('نیاز به آغوش / توجه'), 4)
const legacy = m.normalizeMoods([
  { id: 'a', owner: 'Kimia', emoji: '💔', label: 'دلتنگ', createdAt: new Date().toISOString() },
  { id: 'b', owner: 'Ramin', emoji: '❤️', label: 'نیاز به آغوش / توجه', createdAt: new Date().toISOString() },
  { id: 'c', owner: 'Kimia', emoji: '😠', label: 'عصبانی', createdAt: new Date().toISOString() },
])
assert.deepEqual(legacy.map(x => x.label), ['دلتنگِ آغوشتم', 'دلتنگِ آغوشتم', 'عصبانی‌ام'])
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
const app = readFileSync('src/App.tsx', 'utf8')
assert.ok(app.includes('MOOD_GROUPS.map'), 'grouped picker rendered')
assert.ok(app.includes('waveFor'), 'smooth wave path')
assert.ok(app.includes('♥'), 'heart markers')
assert.ok(app.includes('direction:"ltr"'), 'axis labels aligned with points')
assert.ok(app.includes('دلتنگِ آغوشتم حس عاشقانه است'), 'calculation explained')
console.log('test-mood-groups OK')
const albumCss = readFileSync('src/album-header-photo.css', 'utf8')
assert.ok(albumCss.includes('aspect-ratio:2.15/1'), 'bigger memories header banner')
assert.ok(albumCss.includes('.album2-view button{padding:7px'), 'compact view tabs')
assert.ok(albumCss.includes('.memory-form-toggle{padding:9px'), 'compact new-memory button')
assert.ok(albumCss.includes('padding-bottom:calc(120px'), 'space above home heart')
console.log('memories compact layout OK')
