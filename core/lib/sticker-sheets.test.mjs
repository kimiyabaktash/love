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

// 1.1.0.55 — adding stickers only in Settings; per-owner numbering.
test('set numbers are per owner, by creation order, renumber after delete', () => {
  const all = [
    sheet('k2', 'Kimia', 'mood', 'کلاه صورتی', '2026-12-22T02:00:00Z'),
    sheet('r1', 'Ramin', 'mood', 'کت سبز', '2026-12-22T01:00:00Z'),
    sheet('k1', 'Kimia', 'mood', 'کلاه قرمز', '2026-12-22T00:00:00Z'),
    sheet('k3', 'Kimia', 'romantic', 'قرمز', '2026-12-22T03:00:00Z'),
    sheet('r2', 'Ramin', 'romantic', 'آبی', '2026-12-22T04:00:00Z')
  ]
  assert.equal(sheets.sheetNumber(all, all[2]), 1)
  assert.equal(sheets.sheetNumber(all, all[0]), 2)
  assert.equal(sheets.sheetNumber(all, all[3]), 3)
  assert.equal(sheets.sheetNumber(all, all[1]), 1, 'Ramin numbering starts at 1')
  assert.equal(sheets.sheetNumber(all, all[4]), 2)
  assert.equal(sheets.sheetDisplayName(all, all[0], 'کیمیا', 'fa'), 'ست ۲', 'label is only the number')
  assert.equal(sheets.sheetDisplayName(all, all[1], 'رامین', 'fa'), 'ست ۱', 'no owner or outfit name in the label')
  const afterDelete = all.filter(item => item.id !== 'k1')
  assert.equal(sheets.sheetDisplayName(afterDelete, afterDelete[0], 'کیمیا', 'fa'), 'ست ۱')
  assert.equal(afterDelete[0].id, 'k2', 'stored id never changes')
})

test('adding stickers lives only in settings, album shows and chooses', () => {
  const settings = read('tabs/settings/sticker-settings.js')
  assert.ok(settings.includes('افزودن ست استیکر'))
  assert.ok(settings.includes('ذخیره همه'))
  assert.ok(settings.includes('sheetDisplayName'), 'settings lists per-owner numbers')
  const screen = read('tabs/settings/settings.js')
  assert.ok(screen.includes('sticker-settings'), 'settings screen includes the sticker section')
  assert.ok(settings.includes('OverflowMenu'), 'edit/delete stay in the ⋮ menu in Settings')
  const mood = read('tabs/mood/mood.js')
  assert.ok(mood.includes('sheetDisplayName'), 'mood outfit chips show per-owner numbers')
  const love = read('tabs/loveCards/loveCards.js')
  assert.ok(love.includes('sheetDisplayName'), 'love-card set choice shows per-owner numbers')
})

// 1.1.0.56 — Kimiya: «ست استیکرهای رامین از ست استیکرهای من جدا باشه».
test('sets group into two separate owner sections, empty side included', () => {
  const all = [
    sheet('r1', 'Ramin', 'mood', 'کت سبز', '2026-12-22T01:00:00Z'),
    sheet('k1', 'Kimia', 'mood', 'کلاه قرمز', '2026-12-22T00:00:00Z'),
    sheet('k2', 'Kimia', 'romantic', 'صورتی', '2026-12-22T02:00:00Z')
  ]
  const groups = sheets.groupSheetsByOwner(all)
  assert.equal(groups.map(g => g.owner).join(','), 'Kimia,Ramin')
  assert.equal(groups[0].sheets.map(s => s.id).join(','), 'k1,k2', 'only Kimiya sets in her section')
  assert.equal(groups[1].sheets.map(s => s.id).join(','), 'r1', 'only Ramin sets in his section')
  const oneSide = sheets.groupSheetsByOwner([all[0]])
  assert.equal(oneSide[0].sheets.length, 0, 'empty Kimiya section still returned for its empty state')
  assert.equal(sheets.groupSheetsByOwner([]).map(g => g.sheets.length).join(','), '0,0')
  assert.equal(sheets.groupSheetsByOwner(undefined).map(g => g.owner).join(','), 'Kimia,Ramin')
})

test('album, love-card choice and settings render separate owner sections', () => {
  for (const [file, label] of [
    ['tabs/loveCards/loveCards.js', 'love-card set choice'],
    ['tabs/settings/sticker-settings.js', 'settings']
  ]) {
    const src = read(file)
    assert.ok(src.includes('groupSheetsByOwner'), label + ' groups sets by owner')
    assert.ok(src.includes('sheet-group-'), label + ' has per-owner section styling')
    assert.ok(src.includes('ست‌های '), label + ' titles each section by owner')
    assert.ok(src.includes('sheet-group-empty'), label + ' has a per-owner empty state')
  }
  const love = read('tabs/loveCards/loveCards.js')
  assert.ok(!love.includes('children: cardSheets.map'), 'no mixed chip list in love-card choice')
  const moodModel = read('tabs/mood/model.js')
  assert.ok(moodModel.includes('moodSheetsOf(allSheets, profile)'),
    'feelings station outfit chips stay own sets only')
})

// 1.1.0.57 — Kimiya: adding sets behind one compact button in
// Settings, and no sticker-sets section in Love Gifts at all.
test('sets live only in settings behind one closed-by-default add button', () => {
  const settings = read('tabs/settings/sticker-settings.js')
  assert.ok(settings.includes('useState') || settings.includes('ViewState.state(false)'),
    'add form starts closed')
  assert.ok(settings.includes('sheet-add-toggle'), 'one compact add button')
  assert.ok(settings.includes('افزودن ست استیکر'), 'the button is the add entry')
  assert.ok(settings.includes('addOpen &&'), 'form only renders when opened')
  assert.ok(settings.includes('setAddOpen(false)'), 'save/cancel/toggle close the form')
  assert.ok(settings.includes('ذخیره همه'), 'same save-all flow inside')
  const love = read('tabs/loveCards/loveCards.js')
  assert.ok(!love.includes('StickerAlbum'), 'no sticker album in Love Gifts')
  assert.ok(!love.includes('vault'), 'no stickers subtab in Love Gifts')
  assert.ok(love.includes('groupSheetsByOwner(cardSheets)'),
    'love-card sticker choice stays, grouped by owner')
  assert.ok(!love.includes('love-create-toggle'),
    'no create-gift toggle button; creation is its own subtab (1.1.0.59)')
  assert.ok(love.includes('love-subtabs'), 'two subtabs at the top of Love Gifts')
  const runtime = read('core/build/tab-scripts.mjs')
  assert.ok(!runtime.includes('sticker-album.js'), 'album module no longer loaded')
})

// 1.1.0.58 — Kimiya: «ستهای کیمیا و رامین منظورم بود جمع بشه» +
// «فقط شماره بزنه اینا چیه نوشته» + tidy, categorised Settings.
test('set label is only its number, owner sections collapse, settings categorised', () => {
  const generic = [
    sheet('k1', 'Kimia', 'mood', 'ست تازه ۱', '2026-12-22T00:00:00Z'),
    sheet('k2', 'Kimia', 'mood', 'کلاه صورتی', '2026-12-22T01:00:00Z'),
    sheet('r1', 'Ramin', 'mood', 'ست تازه ۳', '2026-12-22T02:00:00Z')
  ]
  assert.equal(sheets.sheetDisplayName(generic, generic[0], 'کیمیا', 'fa'), 'ست ۱')
  assert.equal(sheets.sheetDisplayName(generic, generic[1], 'کیمیا', 'fa'), 'ست ۲',
    'outfit name not in the label either')
  assert.equal(sheets.sheetDisplayName(generic, generic[2], 'رامین', 'fa'), 'ست ۱')
  assert.equal(generic[1].name, 'کلاه صورتی', 'stored name untouched')
  const settings = read('tabs/settings/sticker-settings.js')
  assert.ok(settings.includes('sheet-group-toggle'), 'each owner section is its own button')
  assert.ok(settings.includes('ViewState.state({})'), 'owner sections closed by default')
  assert.ok(settings.includes('groupOpen ? own : []'), 'rows only render when that section is open')
  assert.ok(settings.includes('ست'), 'toggle shows the set count')
  const screen = read('tabs/settings/settings.js')
  for (const title of ['پروفایل و زبان', 'استیکرها', 'ظاهر و اعلان‌ها',
    'همگام‌سازی و حساب', 'پشتیبان‌گیری و بازیابی', 'به‌روزرسانی اپ'])
    assert.ok(screen.includes(title), 'settings category: ' + title)
  assert.ok(screen.includes('SettingsGroup'), 'categories are collapsible cards')
  for (const kept of ['changeLanguage', 'loginGoogle', 'exitDevice',
    'exportData', 'restoreData', 'syncWithDrive', 'setAutoUpload'])
    assert.ok(screen.includes(kept), 'control kept: ' + kept)
})

// 1.1.0.133 — Kimiya's two Ramin sheets ship inside the app: blue
// 4×4 romantic for gift cards, red 6×3 feelings in mood order.
test('built-in Ramin sets merge in, blue gift-card only, red mood', () => {
  const stored = [sheet('r1', 'Ramin', 'mood', 'کت سبز', '2026-12-22T00:00:00Z')]
  const all = sheets.withBuiltinSheets(stored)
  assert.equal(all.length, 7)
  assert.equal(stored.length, 1, 'stored records untouched')
  const blue = all.find(s => s.id === 'builtin-ramin-blue')
  const red = all.find(s => s.id === 'builtin-ramin-red')
  assert.equal(blue.kind, 'romantic', 'blue set is for gift cards')
  assert.equal(sheets.sheetCells(blue), 16)
  assert.equal(red.kind, 'mood')
  assert.equal(sheets.sheetCells(red), 18)
  assert.equal(sheets.moodSheetsOf(all, 'Ramin').map(s => s.id).join(','),
    'r1,builtin-ramin-red,builtin-ramin-yellow,builtin-ramin-blue-mood,builtin-ramin-striped', 'romantic sets never enter the feelings station')
  const yellow = all.find(s => s.id === 'builtin-ramin-yellow')
  assert.equal(yellow.kind, 'mood', 'yellow set is a feelings outfit')
  assert.equal(sheets.sheetCells(yellow), 18)
  assert.equal(sheets.sheetDisplayName(all, yellow, 'رامین', 'fa'), 'ست ۴')
  const blueMood = all.find(s => s.id === 'builtin-ramin-blue-mood')
  assert.equal(blueMood.kind, 'mood')
  assert.equal(sheets.sheetCells(blueMood), 18)
  assert.equal(sheets.sheetDisplayName(all, blueMood, 'رامین', 'fa'), 'ست ۵')
  const striped = all.find(s => s.id === 'builtin-ramin-striped')
  assert.equal(striped.kind, 'mood')
  assert.equal(sheets.sheetCells(striped), 18)
  assert.equal(sheets.sheetDisplayName(all, striped, 'رامین', 'fa'), 'ست ۶')
  const stripedRomantic = all.find(s => s.id === 'builtin-ramin-striped-romantic')
  assert.equal(stripedRomantic.kind, 'romantic')
  assert.equal(sheets.sheetCells(stripedRomantic), 16)
  assert.equal(sheets.sheetDisplayName(all, stripedRomantic, 'رامین', 'fa'), 'ست ۷')
  assert.equal(sheets.sheetDisplayName(all, blue, 'رامین', 'fa'), 'ست ۲')
  assert.equal(sheets.sheetDisplayName(all, red, 'رامین', 'fa'), 'ست ۳')
  assert.equal(sheets.withBuiltinSheets(all).length, 7, 'merge is idempotent')
  assert.equal(sheets.withBuiltinSheets(undefined).length, 6)
})

test('sheet grids crop by their own cols and rows', () => {
  const blue = { cols: 4, rows: 4 }
  assert.deepEqual({ ...sheets.cellPosition(0, blue) },
    { col: 0, row: 0, backgroundSize: '400% 400%', backgroundPosition: '0% 0%' })
  assert.equal(sheets.cellPosition(5, blue).backgroundPosition, '33.33333333333333% 33.33333333333333%')
  assert.equal(sheets.cellPosition(15, blue).backgroundPosition, '100% 100%')
  assert.equal(sheets.cellPosition(99, blue).backgroundPosition, '100% 100%', 'clamped to last cell')
  const red = { cols: 6, rows: 3 }
  assert.equal(sheets.cellPosition(17, red).backgroundSize, '600% 300%')
  assert.equal(sheets.cellPosition(17, red).backgroundPosition, '100% 100%')
  assert.equal(sheets.cellPosition(6, red).backgroundPosition, '0% 50%')
  assert.equal(sheets.sheetCells({}), 18, 'uploaded sets keep the 3×6 grid')
  const out = normalizeState({ moods: [], stickerSheets: [
    { ...sheet('g', 'Ramin', 'romantic', 'آبی', '2026-12-24T00:00:00Z'), cols: 4, rows: 4 },
    { ...sheet('h', 'Ramin', 'mood', 'بد', '2026-12-24T00:00:00Z'), cols: 99, rows: 0 }
  ] })
  assert.equal(out.stickerSheets[0].cols, 4)
  assert.equal(out.stickerSheets[0].rows, 4)
  assert.equal(out.stickerSheets[1].cols, 3, 'bad grid falls back to 3×6')
  assert.equal(out.stickerSheets[1].rows, 6)
})

test('built-in sets reach gift cards, mood, home and settings', () => {
  for (const file of ['tabs/home/home.js', 'tabs/mood/model.js',
    'tabs/loveCards/model.js', 'tabs/settings/sticker-settings.js'])
    assert.ok(read(file).includes('withBuiltinSheets'), file + ' merges built-ins')
  const love = read('tabs/loveCards/loveCards.js')
  assert.ok(love.includes('sheetCells(pickedSheet)'), 'gift picker shows 16 blue stickers, not 18')
  const settings = read('tabs/settings/sticker-settings.js')
  assert.ok(settings.includes('!sheet.builtin'), 'built-ins have no edit/delete menu')
  assert.ok(settings.includes('داخل اپ'), 'built-ins are labelled in settings')
  const cell = read('core/components/StickerSheetCell.js')
  assert.ok(cell.includes('loadStickerArt'), 'built-in artwork loads on first show')
  assert.ok(cell.includes('cellPosition(cell, sheet)'), 'cells crop by the sheet grid')
})
