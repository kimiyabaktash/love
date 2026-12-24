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

test('album gallery offers Kimia 16 sets plus her 12 three-part sets, old designs are gone', () => {
  assert.equal(covers.ALBUM_COVERS.length, 28)
  assert.equal(covers.ALBUM_COVERS.filter(c => c.id.startsWith('set-')).length, 12)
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
  assert.match(screen, /set-frame-' \+ \(albumBookCover\.startsWith\('cover-oval-'\) \? 'oval' : albumBookCover\.startsWith\('cover-set-'\) \? 'art' : 'scene'\)/)
  const css = read('tabs/memories/album-compact-layout.css')
  assert.match(css, /\.set-frame-oval \.album2-photo\{[^}]*border-radius:50%/)
  // scene/oval sets use Kimiya's real frame panels around the photo
  for (const theme of ['aurora', 'isfahan-bridge', 'haft-seen', 'book-candle', 'birthday', 'sea-boat', 'cottage', 'vase-lantern'])
    assert.ok(css.includes(`.cover-scene-${theme} .album2-photo,html body .app-shell .memory-library .album-book.cover-oval-${theme} .album2-photo{background-image:var(--cover-scene-${theme}-frame`), theme + ' frame')
  assert.match(css, /\.set-frame-scene \.album2-photo>button,html body \.app-shell \.memory-library \.album-book\.set-frame-oval \.album2-photo>button\{position:absolute!important;inset:19% 13\.5% 19\.5% 13\.5%!important/)
  assert.match(css, /\.set-frame-scene \.album2-photo\{/)
  // three-part sets: front panel on the cover, back panel on the ending,
  // middle panel as the photo frame with the photo in its empty centre
  const headerCss = read('tabs/memories/album-header-photo.css')
  for (const c of covers.ALBUM_COVERS.filter(c => c.id.startsWith('set-'))) {
    assert.ok(headerCss.includes(`.cover-${c.id}{background-image:var(--cover-${c.id}-front`), c.id + ' front')
    assert.ok(headerCss.includes(`.album-book-end-art.cover-${c.id}{background-image:var(--cover-${c.id}-back`), c.id + ' back')
    assert.ok(css.includes(`.set-frame-art.cover-${c.id} .album2-photo{background-image:var(--cover-${c.id}-frame`), c.id + ' frame')
  }
  assert.match(css, /\.set-frame-art \.album2-photo>button\{position:absolute!important;inset:20\.5% 16\.5% 21\.5% 16\.5%!important/)
  // choosing a set in the gallery saves it on the album and shows the cover
  assert.match(screen, /cover: c\.id/)
  assert.match(screen, /setAlbumPage\(0\)/)
  // picking a model with no single album open («همه») changes the book
  // cover/frame/ending visibly instead of doing nothing on screen
  const model = read('tabs/memories/model.js')
  assert.match(model, /albumCoverOf\(albumBookAlbum \? albumBookAlbum\.cover : newAlbumCover\)/)
  assert.match(screen, /setNewAlbumCover\(c\.id\); setAlbumFlip\('prev'\); setAlbumPage\(0\)/)
  // light opening: only the chosen set loads up front, gallery fronts
  // load when a picker opens (quality without a heavy, slow app)
  assert.match(model, /loadAlbumCover\(albumBookCover\.replace\(\/\^cover-\/, ''\)\)/)
  assert.match(model, /if \(coverGalleryOpen \|\| albumsDrawerOpen \|\| editingAlbumId\)/)
  assert.match(model, /loadAlbumCoverFront\(c\.id\)/)
  assert.equal(model.includes('ALBUM_COVERS.forEach(c => _albumCovers.loadAlbumCover(c.id))'), false)
  // user photos: WebP first for crisp quality at a smaller size
  assert.match(model, /encode\('image\/webp', 0\.82\)/)
  assert.match(model, /1600 \/ Math\.max\(width, height\)/)
})

test('album panel carries no extra explanation texts', () => {
  const screen = read('tabs/memories/memories.js')
  for (const gone of ['آلبوم همیشه باز است', 'از میان ۳۶ ست', 'یک ست برای آلبوم تازه انتخاب کن',
    'جلد و پایان آلبوم هر دو همین ست‌اند؛ برای تغییر'])
    assert.equal(screen.includes(gone), false, gone)
})

test('every frame uses the writing-under-frame model', () => {
  const css = readFileSync(new URL('./album-compact-layout.css', import.meta.url), 'utf8')
  assert.match(css, /نوشته زیر قاب/)
  assert.match(css, /object-fit:contain!important/)
  assert.match(css, /cover-set-pomegranate \.album2-photo\{background-image:var\(--cover-set-pomegranate-back/)
  assert.match(css, /cover-scene-aurora \.album2-photo/)
})
