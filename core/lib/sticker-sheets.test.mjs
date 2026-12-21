import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')
const modules = { poems: { HAFEZ_FALS: [] } }
const Kimia = { define(key, init) { init(modules[key] = {}, id => modules[id]) } }
for (const file of ['tabs/calendar/care-support', 'tabs/mood/mood-unified', 'tabs/mood/mood-options',
  'tabs/home/fal-records', 'tabs/memories/album-covers', 'core/lib/sticker-sheets', 'core/lib/state-normalize'])
  runInNewContext(read(file + '.js'), { Kimia, URL, crypto })
const sheets = modules['lib/sticker-sheets']
const { MOOD_OPTIONS, normalizeState } = modules['lib/state-normalize']

const img = 'data:image/jpeg;base64,' + Buffer.from('sheet').toString('base64')
const sheet = (id, owner, kind, name, createdAt) => ({ id, owner, kind, name, image: img, createdAt })

test('18 feelings map to sheet cells left-to-right, row by row', () => {
  assert.equal(MOOD_OPTIONS.length, 18)
  assert.equal(MOOD_OPTIONS[0].label, 'دلم پر از عشق توئه')
  assert.equal(MOOD_OPTIONS[17].label, 'عصبانی‌ام')
  for (let i = 0; i < 18; i++) assert.equal(sheets.cellOfFeeling(i), i)
  assert.equal(sheets.cellOfFeeling(18), -1)
  assert.deepEqual({ ...sheets.cellPosition(0) },
    { col: 0, row: 0, backgroundSize: '300% 600%', backgroundPosition: '0% 0%' })
  assert.equal(sheets.cellPosition(1).backgroundPosition, '50% 0%')
  assert.equal(sheets.cellPosition(2).backgroundPosition, '100% 0%')
  assert.equal(sheets.cellPosition(3).backgroundPosition, '0% 20%')
  assert.equal(sheets.cellPosition(17).backgroundPosition, '100% 100%')
})

test('mood outfit pick: chosen set wins, first own mood set is default, none means emoji', () => {
  const all = [
    sheet('k1', 'Kimia', 'mood', 'کلاه قرمز', '2026-12-22T00:00:00Z'),
    sheet('k2', 'Kimia', 'mood', 'کلاه صورتی', '2026-12-22T01:00:00Z'),
    sheet('k3', 'Kimia', 'romantic', 'قرمز', '2026-12-22T02:00:00Z'),
    sheet('r1', 'Ramin', 'mood', 'کت سبز', '2026-12-22T03:00:00Z')
  ]
  assert.equal(sheets.pickMoodSheet(all, [], 'Kimia').id, 'k1')
  assert.equal(sheets.pickMoodSheet(all, [{ id: 'Kimia', sheetId: 'k2' }], 'Kimia').id, 'k2')
  // A deleted/foreign/romantic choice falls back to the first own mood set.
  assert.equal(sheets.pickMoodSheet(all, [{ id: 'Kimia', sheetId: 'gone' }], 'Kimia').id, 'k1')
  assert.equal(sheets.pickMoodSheet(all, [{ id: 'Kimia', sheetId: 'r1' }], 'Kimia').id, 'k1')
  assert.equal(sheets.pickMoodSheet(all, [{ id: 'Kimia', sheetId: 'k3' }], 'Kimia').id, 'k1')
  assert.equal(sheets.pickMoodSheet(all, [], 'Ramin').id, 'r1')
  assert.equal(sheets.pickMoodSheet([], [], 'Kimia'), null)
  assert.equal(sheets.pickMoodSheet(undefined, undefined, 'Ramin'), null)
})

test('sheet records normalize safely and bad images are dropped', () => {
  const out = normalizeState({
    moods: [],
    stickerSheets: [
      sheet('a', 'Kimia', 'mood', '  کلاه صورتی  ', '2026-12-22T00:00:00Z'),
      { id: 'b', owner: 'Ramin', kind: 'weird', name: '', image: img, createdAt: 'bad' },
      { id: 'c', owner: 'Kimia', kind: 'mood', name: 'x', image: 'https://example.com/x.jpg' },
      { id: 'a', owner: 'Ramin', kind: 'mood', name: 'dup', image: img },
      null, 'junk'
    ],
    moodStickerChoices: [
      { id: 'Kimia', sheetId: 'a', updatedAt: '2026-12-22T00:00:00Z' },
      { id: 'Stranger', sheetId: 'a' }
    ],
    stickerSends: [
      { id: 's1', stickerId: 'sheet:a:4', sheetId: 'a', cell: 4, author: 'Kimia', caption: 'سلام' },
      { id: 's2', stickerId: 'old-library-id', cell: 99, author: 'Ramin', caption: 'قدیمی' }
    ]
  })
  assert.equal(out.stickerSheets.length, 2)
  assert.equal(out.stickerSheets[0].name, 'کلاه صورتی')
  assert.equal(out.stickerSheets[1].kind, 'mood')
  assert.equal(out.stickerSheets[1].name, 'ست استیکر')
  assert.deepEqual(out.moodStickerChoices.map(c => c.id), ['Kimia'])
  assert.equal(out.stickerSends[0].sheetId, 'a')
  assert.equal(out.stickerSends[0].cell, 4)
  assert.equal(out.stickerSends[1].cell, undefined)
})

test('add-flow defaults are ready without typing', () => {
  const first = sheets.defaultSheetMeta(0, 'Kimia', 0)
  assert.equal(first.owner, 'Kimia'); assert.equal(first.kind, 'mood'); assert.ok(first.name.length > 0)
  const third = sheets.defaultSheetMeta(2, 'Ramin', 4)
  assert.equal(third.owner, 'Ramin'); assert.notEqual(third.name, first.name)
})
