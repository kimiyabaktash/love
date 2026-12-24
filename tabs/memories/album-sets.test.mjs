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
const covers = modules['tabs/memories/album-covers']
const { normalizeState } = modules['lib/state-normalize']

test('album gallery offers only Kimia 16 new sets, old designs are gone', () => {
  assert.equal(covers.ALBUM_COVERS.length, 16)
  assert.equal(covers.ALBUM_COVERS.filter(c => c.id.startsWith('scene-')).length, 8)
  assert.equal(covers.ALBUM_COVERS.filter(c => c.id.startsWith('oval-')).length, 8)
  for (const old of ['shiraz-garden', 'journey', 'tea', 'starry-night', 'spring', 'autumn',
    'winter', 'music', 'santur', 'qanun', 'tombak', 'music-trio', 'book-shiraz', 'book-tea'])
    assert.equal(covers.ALBUM_COVERS.some(c => c.id === old), false, old)
})

test('choosing a set sticks and an old cover migrates to the first new set', () => {
  for (const c of covers.ALBUM_COVERS) assert.equal(covers.albumCoverOf(c.id), c.id)
  assert.equal(covers.albumCoverOf('shiraz-garden'), 'scene-aurora')
  assert.equal(covers.albumCoverOf('book-yalda'), 'scene-aurora')
  assert.equal(covers.albumCoverOf(undefined), 'scene-aurora')
  const state = normalizeState({
    albums: [{ id: 'a1', title: 'سفرها', cover: 'journey', createdAt: '2026-12-01T00:00:00Z' },
             { id: 'a2', title: 'تولد', cover: 'oval-birthday', createdAt: '2026-12-02T00:00:00Z' }],
    memories: [{ id: 'm1', title: 'خاطره', note: '', albumId: 'a1', photos: ['data:image/jpeg;base64,x'], createdAt: '2026-12-03T00:00:00Z' }]
  })
  const a1 = state.albums.find(a => a.id === 'a1')
  const a2 = state.albums.find(a => a.id === 'a2')
  assert.equal(a1.cover, 'scene-aurora')
  assert.equal(a1.title, 'سفرها')
  assert.equal(a2.cover, 'oval-birthday')
  assert.equal(state.memories.length, 1)
  assert.equal(state.memories[0].photos.length, 1)
})

test('front cover, ending and photo frame all follow the chosen set', () => {
  const screen = read('tabs/memories/memories.js')
  // front and ending render the same set art class
  assert.match(screen, /album-book-cover-art ' \+ albumBookCover/)
  assert.match(screen, /album-book-end-art ' \+ albumBookCover/)
  // the open book carries the set frame kind, oval vs scene
  assert.match(screen, /set-frame-' \+ \(albumBookCover\.startsWith\('cover-oval-'\) \? 'oval' : 'scene'\)/)
  const css = read('tabs/memories/album-compact-layout.css')
  assert.match(css, /\.set-frame-oval \.album2-photo\{[^}]*border-radius:50%/)
  assert.match(css, /\.set-frame-scene \.album2-photo\{/)
  // choosing a set in the gallery saves it on the album and shows the cover
  assert.match(screen, /cover: c\.id/)
  assert.match(screen, /setAlbumPage\(0\)/)
})

test('album panel carries no extra explanation texts', () => {
  const screen = read('tabs/memories/memories.js')
  for (const gone of ['آلبوم همیشه باز است', 'از میان ۳۶ ست', 'یک ست برای آلبوم تازه انتخاب کن',
    'جلد و پایان آلبوم هر دو همین ست‌اند؛ برای تغییر'])
    assert.equal(screen.includes(gone), false, gone)
})
