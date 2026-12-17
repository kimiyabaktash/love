// 1.0.354.0 Model 3 mailboxes + «فال امروز ما» records: four boxes
// (صندوق کیمیا/رامین/آینده/دلتنگی), future-locked letters only in
// صندوق آینده, legacy fal letters migrate out of letters deduped by
// date+poem, personal letters that mention Hafez stay letters.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'letters-mailbox-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/letters-filter.ts', 'src/fal-records.ts', 'src/state-normalize.ts',
   '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const { letterMailboxOf, mailboxCounts } = await import(join(out, 'letters-filter.js'))
const { HAFEZ_FALS } = await import(join(out, 'hafez-fal.js'))
const { dedupeFalRecords, falRecordFromLetter, makeFalRecord, migrateFalLetters } =
  await import(join(out, 'fal-records.js'))
const { normalizeState } = await import(join(out, 'state-normalize.js'))

// Mailboxes: locked -> future only (never duplicated), else by author.
const items = [
  { author: 'Kimia', locked: false },
  { author: 'Ramin', locked: false },
  { author: undefined, locked: false }, // legacy unknown = Kimia, as listed
  { author: 'Kimia', locked: true },
  { author: 'Ramin', locked: true },
]
const isLocked = item => item.locked
const counts = mailboxCounts(items, isLocked, 2)
assert.deepEqual(counts, { kimia: 2, ramin: 1, future: 2, longing: 2 }, 'four mailbox counts')
assert.equal(counts.kimia + counts.ramin + counts.future, items.length, 'no letter lost or duplicated')
assert.equal(letterMailboxOf({ author: 'Ramin', locked: true }, isLocked), 'future', 'locked Ramin letter only in future box')

// Fal migration: old save-button letters (fa + en) become fal records.
const poem = HAFEZ_FALS[3]
const falLetterFa = { id: 'l1', title: 'فال حافظ', body: poem.fa + '\n\nتفسیر فال حافظ\n' + poem.reflectionFa, author: 'Kimia', date: '2026-12-10', createdAt: '2026-12-10T08:00:00.000Z' }
const falLetterEn = { id: 'l2', title: 'Hafez fortune', body: poem.en + '\n\nHafez fortune interpretation\n' + poem.reflectionEn, author: 'Ramin', date: '2026-12-10', createdAt: '2026-12-10T09:00:00.000Z' }
const personal = { id: 'l3', title: 'فال حافظ', body: 'امروز برایت فال گرفتم و دلم لرزید…', author: 'Kimia', date: '2026-12-11', createdAt: '2026-12-11T08:00:00.000Z' }
const normal = { id: 'l4', title: 'دلتنگی‌های امشب', body: 'متن نامه', author: 'Ramin', date: '2026-12-12', createdAt: '2026-12-12T08:00:00.000Z' }
assert.equal(falRecordFromLetter(personal), null, 'personal Hafez letter is not migrated')
const split = migrateFalLetters([falLetterFa, falLetterEn, personal, normal], [])
assert.deepEqual(split.letters.map(l => l.id), ['l3', 'l4'], 'only fal letters leave the mailboxes')
assert.equal(split.falRecords.length, 1, 'same date+poem from both phones dedupes to one')
assert.equal(split.falRecords[0].date, '2026-12-10', 'fal keeps its date')
assert.equal(split.falRecords[0].poemFa, poem.fa, 'fal keeps its poem')
assert.equal(split.falRecords[0].id, 'fal-2026-12-10-3', 'deterministic fal id')

// One record per day on re-tap / both phones: deterministic id + dedupe.
const a = makeFalRecord('2026-12-17', 5, 'Kimia', '2026-12-17T06:00:00.000Z')
const b = makeFalRecord('2026-12-17', 5, 'Ramin', '2026-12-17T07:00:00.000Z')
assert.equal(a.id, b.id, 'same day+poem, same id on both phones')
assert.equal(dedupeFalRecords([b, a]).length, 1, 're-tap never duplicates')

// Normalize: legacy state with a fal letter + existing fal record.
const state = normalizeState({
  moods: [], dreams: [], memories: [],
  letters: [falLetterFa, normal],
  falRecords: [makeFalRecord('2026-12-16', 1, 'Ramin', '2026-12-16T06:00:00.000Z'), { junk: true }],
})
assert.deepEqual(state.letters.map(l => l.id), ['l4'], 'normalize moves fal out of letters')
assert.equal(state.falRecords.length, 2, 'migrated + existing fal records, junk dropped')
assert.equal(state.falRecords[0].date, '2026-12-16', 'history newest first')
const again = normalizeState(state)
assert.equal(again.falRecords.length, 2, 'normalize is idempotent for fal')
assert.deepEqual(again.letters.map(l => l.id), ['l4'], 'fal never resurrects inside letters')

// Wiring: four mailboxes + fal section in App, fal never saved as letter.
const app = readFileSync('src/App.tsx', 'utf8')
for (const label of ['صندوق کیمیا', 'صندوق رامین', 'صندوق آینده', 'صندوق دلتنگی', 'فال امروز ما'])
  assert.ok(app.includes(label), 'App shows ' + label)
assert.ok(app.includes('mailbox-grid') && app.includes('openMailbox'), 'mailbox grid wired')
assert.ok(!app.includes('letters-nav-card'), 'old two filter rows removed')
assert.ok(!app.includes("title:tr('فال حافظ'"), 'fal is never saved as a letter again')
assert.ok(app.includes('recordTodayFal') && app.includes('falRecords'), 'fal recording wired to falRecords')
// 1.0.356.0: fal is a collapsed-by-default button like نوشتن نامه‌ی جدید,
// placed right under it; the card renders only when open.
assert.ok(app.includes('const [falOpen,setFalOpen]=useState(false)'), 'fal collapsed by default')
assert.ok(app.includes('fal-launch') && app.includes('aria-expanded={falOpen}') && app.includes('aria-controls="fal-today-panel"'), 'fal launch button wired with aria-expanded')
assert.ok(app.includes('{falOpen&&<section id="fal-today-panel" className="fal-today-card"'), 'fal card only renders when open')
assert.ok(app.indexOf('نوشتن نامه‌ی جدید') < app.indexOf('fal-launch') && app.indexOf('fal-launch') < app.indexOf('mailbox-panel-'), 'fal button right under compose button')
// 1.0.356.0 compact letters top (Kimiya: «توضیحات اضافه حذف بشه و جمع جور تر»):
// no section subtitle, no mailbox subtitles, no tap-to-open hint line.
for (const gone of ['نامه‌هایی با مهرِ عشق', 'mailbox-sub', 'mailbox-open-hint'])
  assert.ok(!app.includes(gone), 'extra letters text removed: ' + gone)
// 1.0.356.0 mailbox icon model 1 (Kimiya's choice): classic flag mailbox
// SVG, no heart/lock/star emoji beside mailbox names.
assert.ok(app.includes('viewBox="0 0 64 64"') && app.includes('M16 50V31a16 13 0 0 1 32 0v19z') && app.includes('M48 12h10l-3 4 3 4H48z'), 'model 1 flag mailbox SVG wired')
assert.ok(!app.includes('box.heart') && !app.includes('mailbox-seal'), 'no emoji beside names, old mailbox SVG gone')
const mailboxCss = readFileSync('src/letters-mailbox.css', 'utf8')
assert.ok(!mailboxCss.includes('.mailbox-sub') && !mailboxCss.includes('.mailbox-open-hint'), 'compact mailbox CSS, no subtitle/hint rules')
assert.ok(mailboxCss.includes('.fal-launch{') && mailboxCss.includes('.fal-launch.is-open .fal-launch-chevron'), 'fal button styled like compose pill with rotating chevron')
const together = readFileSync('src/together.tsx', 'utf8')
assert.ok(together.includes('مهر شده، منتظر باز شدن'), 'sent packet shows sealed-waiting line')
assert.ok(together.includes('tg-envelope-line'), 'opened packets collapse to one line')
console.log('PASS: letters-mailbox (four boxes, fal button collapsed by default, fal migration/dedupe, no fal in letters)')
