// 1.0.356.0 — unified «حال دل ما»: sticker check-in + legacy care log merge
// into one record per person per day; new icons reach old history.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'
const out = mkdtempSync(join(tmpdir(), 'mood-unified-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/state-normalize.ts', 'src/mood-unified.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const norm = await import(join(out, 'state-normalize.js'))
const uni = await import(join(out, 'mood-unified.js'))

// Kimiya's icon changes, labels/scores stable for sync.
const byLabel = Object.fromEntries(norm.MOOD_OPTIONS.map(o => [o.label, o]))
assert.equal(byLabel['سرحال و پرانرژی‌ام'].emoji, '🤩')
assert.equal(byLabel['یه کم بی‌حوصله‌ام'].emoji, '😑')
assert.equal(norm.MOOD_OPTIONS.length, 18)
// Old history records show the new icons (emoji re-derived from label).
const old = norm.normalizeMoods([
  { id: 'a', owner: 'Kimia', emoji: '⚡', label: 'سرحال و پرانرژی‌ام', createdAt: '2026-12-16T10:00:00.000Z' },
  { id: 'b', owner: 'Ramin', emoji: '🫥', labels: ['یه کم بی‌حوصله‌ام', 'خوبم'], createdAt: '2026-12-16T11:00:00.000Z' },
])
assert.equal(old[0].emoji, '🤩')
assert.equal(old[1].emoji, '😑😊')

// Energy: old 4-step labels map onto the new 5-step selector.
assert.equal(uni.energyLevelOfLabel('خیلی کم'), 1)
assert.equal(uni.energyLevelOfLabel('خوب'), 4)
assert.equal(uni.energyLabelOfLevel(5), 'خیلی خوب')
assert.equal(uni.ENERGY_LEVELS.length, 5)

// Legacy care log -> unified fields, nothing dropped or reworded.
const legacy = uni.unifiedFieldsFromCareLog({
  date: '2026-12-17', feelings: ['حساس‌ترم'], customFeeling: 'دلم برای صدات تنگ شده',
  energy: 'کم', helps: ['چای و شیرینی'], customHelp: 'صدای سنتورت',
  wish: 'امشب زودتر زنگ بزن', needs: ['باهام حرف بزن'], updatedAt: '2026-12-17T10:00:00.000Z',
})
assert.deepEqual(legacy.careFeelings, ['حساس‌ترم', 'دلم برای صدات تنگ شده'])
assert.equal(legacy.energyLevel, 2)
assert.deepEqual(legacy.helps, ['چای و شیرینی', 'صدای سنتورت'])
assert.deepEqual(legacy.needs, ['باهام حرف بزن'])
assert.equal(legacy.wish, 'امشب زودتر زنگ بزن')
// A legacy wish that is exactly a need chip becomes that chip.
const wishChip = uni.unifiedFieldsFromCareLog({ date: '2026-12-17', feelings: [], energy: '', helps: [], wish: 'بغلم کن از دور', updatedAt: '' })
assert.deepEqual(wishChip.needs, ['بغلم کن از دور'])
assert.equal(wishChip.wish, '')

// Merge: unified record wins single values, lists union both sources.
const merged = uni.mergeUnifiedFields(
  { energyLevel: 4, needs: ['فضای آروم'], helps: [], careFeelings: [], wish: '' },
  legacy,
)
assert.equal(merged.energyLevel, 4)
assert.deepEqual(merged.needs, ['فضای آروم', 'باهام حرف بزن'])
assert.deepEqual(merged.helps, ['چای و شیرینی', 'صدای سنتورت'])
assert.equal(merged.wish, 'امشب زودتر زنگ بزن')
assert.ok(uni.hasUnifiedFields(merged))
assert.ok(!uni.hasUnifiedFields(uni.blankUnifiedFields()))

// Unified fields survive normalize (sync/restore), junk is coerced away.
const [rec] = norm.normalizeMoods([{
  id: 'u1', owner: 'Ramin', labels: ['دلم پر از عشق توئه'], note: 'امروز خوب بود',
  energyLevel: 9, energy: 'خوب', needs: ['بخندونم', 42, ''], helps: ['خنده و شوخی ملایم'],
  careFeelings: ['دلتنگم'], wish: 'باهام حرف بزن', updatedAt: '2026-12-17T12:00:00.000Z',
  createdAt: '2026-12-17T09:00:00.000Z',
}])
assert.equal(rec.energyLevel, 4, 'out-of-range level falls back to the label')
assert.deepEqual(rec.needs, ['بخندونم', '42'], 'legacy coercion keeps values as text')
assert.deepEqual(rec.helps, ['خنده و شوخی ملایم'])
assert.deepEqual(rec.careFeelings, ['دلتنگم'])
assert.equal(rec.wish, 'باهام حرف بزن')
assert.equal(rec.updatedAt, '2026-12-17T12:00:00.000Z')
// Text-only legacy mood still displays (unknown label kept, heart emoji).
const [textOnly] = norm.normalizeMoods([{ id: 't1', owner: 'Kimia', label: 'حساس‌ترم', emoji: '', createdAt: '2026-12-17T08:00:00.000Z' }])
assert.equal(textOnly.label, 'حساس‌ترم')
assert.equal(textOnly.emoji, '💗')

// careShare log keeps needs, and only with shareMood consent.
const shared = norm.normalizeState({ moods: [], dreams: [], memories: [], careShare: { shareCycle: false, shareMood: true, phase: 'none', updatedAt: '', log: { date: '2026-12-17', feelings: [], energy: 'کم', helps: [], wish: '', needs: ['فضای آروم'], updatedAt: '' } } })
assert.deepEqual(shared.careShare.log.needs, ['فضای آروم'])
const unshared = norm.normalizeState({ moods: [], dreams: [], memories: [], careShare: { shareCycle: false, shareMood: false, phase: 'none', updatedAt: '', log: { date: '2026-12-17', feelings: [], energy: 'کم', helps: [], wish: '', needs: ['فضای آروم'], updatedAt: '' } } })
assert.equal(unshared.careShare.log, undefined)

// App wiring: one section, no tabs, no «پیشنهادها», sticker button + panel,
// one save, copy after save, collapsible history, period link target kept.
const app = readFileSync('src/App.tsx', 'utf8')
const moodStart = app.indexOf("{section === 'mood'")
const moodEnd = app.indexOf("{section === 'fun'", moodStart)
const mood = app.slice(moodStart, moodEnd)
assert.ok(moodStart > 0 && moodEnd > moodStart)
for (const gone of ['mood-main-tabs', 'پیشنهادها', 'care-suggestions', 'حال رابطه ما</button>', 'دوست داری رامین چطور کنارت باشد', 'حست را بنویس', 'چه چیزی انرژی‌ات می‌دهد؟']) {
  assert.ok(!mood.includes(gone), 'removed from mood section: ' + gone)
}
for (const needle of ['mood-top-cards', 'انتخاب حس با استیکر', 'mood-sticker-panel', 'MOOD_OPTIONS.map', 'حس انتخاب شده', 'mood-energy-row', 'ENERGY_LEVELS.map', 'NEED_OPTIONS.map', 'چی لازم داری؟', 'ثبت حال من', 'saveUnifiedMood', 'پاک کردن انتخاب‌های امروز', 'clearUnifiedMood', 'کپی پیام عاشقانه', 'copyLovingMoodMessage', 'حال‌های قبلی ما', 'id="care-log-home"', 'mood-care-line']) {
  assert.ok(mood.includes(needle), 'mood section includes ' + needle)
}
assert.equal(app.split('care-log-card').length - 1, 1, 'one unified form card')
assert.ok(app.includes('toggleShareMood'), 'consent toggle scrubs/publishes unified fields')
assert.ok(app.includes("shareFields = !(isKimia && !careShare?.shareMood)"), 'private fields stay out of shared record without consent')
assert.ok(!app.includes('setMoodTab'), 'no mood tabs anywhere')
console.log('test-mood-unified OK')
