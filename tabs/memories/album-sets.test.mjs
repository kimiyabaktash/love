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

test('album gallery offers Kimia 15 sets plus her 12 three-part sets, old designs are gone', () => {
  assert.equal(covers.ALBUM_COVERS.length, 27)
  assert.equal(covers.ALBUM_COVERS.filter(c => c.id.startsWith('set-')).length, 12)
  assert.equal(covers.ALBUM_COVERS.filter(c => c.id.startsWith('scene-')).length, 8)
  assert.equal(covers.ALBUM_COVERS.filter(c => c.id.startsWith('oval-')).length, 7)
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
  // three-part sets (129 swap): full-scene back panel on the cover,
  // oval front panel on the ending, middle panel as the photo frame
  // with the photo in its empty centre
  const headerCss = read('tabs/memories/album-header-photo.css')
  for (const c of covers.ALBUM_COVERS.filter(c => c.id.startsWith('set-'))) {
    assert.ok(headerCss.includes(`.cover-${c.id}{background-image:var(--cover-${c.id}-back`), c.id + ' cover scene')
    assert.ok(headerCss.includes(`.album-book-end-art.cover-${c.id}{background-image:var(--cover-${c.id}-front`), c.id + ' ending oval')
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
  assert.match(model, /if \(coverGalleryOpen \|\| albumsDrawerOpen \|\| albumStyleOpen \|\| editingAlbumId\)/)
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

test('album photo page: one date in a readable caption card, even thumbs, tidy nav', () => {
  const screen = read('tabs/memories/memories.js')
  const css = read('tabs/memories/album-compact-layout.css')
  // no faint month/date header above the page, no photo-count badge
  assert.equal(screen.includes('album2-month'), false)
  assert.equal(screen.includes('album2-count'), false)
  assert.match(css, /\.album2-month\{display:none!important\}/)
  // caption card under the photo with dark readable text, menu top-left
  assert.match(css, /1\.1\.0\.126/)
  assert.match(css, /\.album2-copy\{[^}]*background:rgba\(255,251,244,\.94\)!important/)
  assert.match(css, /\.album2-copy h4\{color:#4A2340!important;text-shadow:none!important/)
  assert.match(css, /\.album2-actions\{position:absolute!important;top:8px!important;left:10px!important/)
  assert.match(css, /\.album2-foot time\{color:#8A6A7E!important;text-shadow:none!important/)
  // long links stay tappable and wrap inside the card
  assert.match(screen, /albumNoteNodes/)
  assert.match(screen, /rel: "noopener noreferrer"/)
  assert.match(css, /\.album2-copy a\{[^}]*overflow-wrap:anywhere!important/)
  // thumbnails: all photos, square, uniform cover crop, shown one marked
  assert.match(screen, /children: photos\.map\(\(photo, index\)/)
  assert.match(screen, /className: index === 0 \? "selected" : ""/)
  assert.match(css, /\.album2-thumbs button\{[^}]*width:64px!important;height:64px!important;aspect-ratio:1\/1!important/)
  assert.match(css, /\.album2-thumbs img\{[^}]*object-fit:cover!important/)
  assert.match(css, /\.album2-thumbs button\.selected\{border-color:#EC5F8D!important\}/)
  // navigation: one line, no stray parentheses, one clear page counter
  assert.match(screen, /tr\('صفحه قبل', 'Previous'\)/)
  assert.equal(screen.includes('صفحه‌ی قبل'), false)
  assert.equal(screen.includes('toFaDigits(albumBookTotal)'), false)
  assert.match(css, /\.album-book-nav\{[^}]*flex-wrap:nowrap!important/)
  assert.match(css, /\.album-book-nav button\{[^}]*white-space:nowrap!important;min-height:44px!important/)
})

test('album page background is width-fit sharp, menu/count never overlap', () => {
  const screen = read('tabs/memories/memories.js')
  const css = read('tabs/memories/album-compact-layout.css')
  assert.match(css, /1\.1\.0\.127/)
  // scene/oval page art is width-fit top/bottom anchored, not cover-stretched
  assert.match(css, /cover-scene-.*album2-card\.album-page:not\(\.album-book-cover\):not\(\.album-book-end\)\{[^}]*background-size:100% auto!important;background-position:center top!important/)
  assert.match(css, /album2-card\.album-page:not\(\.album-book-cover\):not\(\.album-book-end\)::before\{[^}]*background-size:100% auto!important;background-position:center bottom!important/)
  assert.match(css, /mask-image:linear-gradient\(to top,#000 42%,transparent 72%\)!important/)
  for (const theme of ['aurora', 'isfahan-bridge', 'haft-seen', 'book-candle', 'birthday', 'sea-boat', 'cottage', 'vase-lantern'])
    assert.ok(css.includes(`--album-page-art:var(--cover-scene-${theme})`), theme + ' page art')
  // caption menu at the physical top-left; no logical side cancelling it
  const actions = css.match(/\.album2-actions\{position:absolute!important;top:8px!important;left:10px!important;right:auto!important\}/g)
  assert.ok(actions && actions.length >= 1)
  assert.equal(css.includes('left:10px!important;inset-inline-end:auto'), false)
  // title keeps clear of the menu, heart stays on the title line
  assert.match(css, /\.album2-copy h4\{font-size:1\.08rem!important;[^}]*padding-left:46px!important/)
  // page counter on its own row, large clear arrows
  assert.match(css, /\.album-book-nav>span\{order:-1!important;flex:1 1 100%!important\}/)
  assert.match(css, /\.album-nav-arrow\{font-size:1\.35em!important/)
  assert.match(screen, /className: "album-nav-arrow"/)
  // album cards: name, readable count chip and menu in separate places
  assert.match(screen, /toFaDigits\(data\.memories\.length\) \+ ' ' \+ tr\('خاطره'/)
  assert.match(screen, /toFaDigits\(albumCountOf\(album\)\) \+ ' ' \+ tr\('خاطره'/)
  assert.match(css, /\.album-chip-wrap>button\{[^}]*flex-direction:column!important;[^}]*padding:12px 14px 12px 48px!important;color:#4A2340!important/)
  assert.match(css, /\.album-chip-wrap>button\.active\{color:#4A2340!important\}/)
  assert.match(css, /\.album-chip-wrap>button b\{[^}]*border-radius:999px!important/)
  assert.match(css, /\.album-chip-menu\{position:absolute!important;top:10px!important;left:10px!important;right:auto!important;transform:none!important/)
  assert.match(css, /\.album2-create>summary\{[^}]*min-height:104px!important/)
})

test('cover and ending are one full-width picture, no second layer behind', () => {
  const css = read('tabs/memories/album-compact-layout.css')
  assert.match(css, /1\.1\.0\.128/)
  // the page card itself carries no background image on cover/ending,
  // with a selector strong enough to beat the per-set page-art rules
  assert.match(css, /\.album-book\[class\*="cover-"\] \.album2-card\.album-page\.album-book-cover,html body \.app-shell \.memory-library \.album-book\[class\*="cover-"\] \.album2-card\.album-page\.album-book-end\{background-image:none!important/)
  // the single art panel takes the full page width at 4/5 for every
  // set kind, three-part panels included (no narrow centred panel)
  assert.match(css, /\.album-book \.album-book-cover-art\[class\*="cover-"\],html body \.app-shell \.memory-library \.album-book \.album-book-end-art\[class\*="cover-"\]\{width:100%!important;height:auto!important;aspect-ratio:4\/5!important;background-size:cover!important;background-position:center!important/)
  // album name readable dark on the cover (soft pill since 129 swap)
  assert.match(css, /\.album-book\[class\*="cover-set-"\] \.album-book-cover-copy h4\{display:inline-block!important;color:#7A1440!important/)
  // photo page keeps its single sheet background (127 width-fit art)
  assert.match(css, /album2-card\.album-page:not\(\.album-book-cover\):not\(\.album-book-end\)\{[^}]*background-size:100% auto!important/)
})

test('three-part sets: cover is the full scene, ending is the oval panel', () => {
  const css = read('tabs/memories/album-header-photo.css')
  const compact = read('tabs/memories/album-compact-layout.css')
  const covers = read('tabs/memories/album-covers.js')
  const screen = read('tabs/memories/memories.js')
  assert.match(css, /1\.1\.0\.129/)
  const sets = ['pomegranate', 'blossom', 'mountain-road', 'birds-roses', 'qanun-rose', 'tea-window', 'persian-garden', 'santur-rose', 'tombak-rose', 'winter-village', 'garden-pond', 'love-letters']
  for (const set of sets) {
    // cover + gallery tile = full-scene back panel
    assert.ok(css.includes(`.cover-set-${set}{background-image:var(--cover-set-${set}-back,`), set + ' cover is scene')
    // ending = oval front panel
    assert.ok(css.includes(`.album-book-end-art.cover-set-${set}{background-image:var(--cover-set-${set}-front,`), set + ' ending is oval')
  }
  // gallery preloads the scene panel it now shows
  assert.match(covers, /loadAlbumCoverFront[\s\S]*?loadCoverArt\(`\$\{id\}-back`\)/)
  // album name readable on the scene cover, only the album's own name
  assert.match(compact, /1\.1\.0\.129/)
  assert.match(compact, /\.album-book\[class\*="cover-set-"\] \.album-book-cover-copy h4\{display:inline-block!important;color:#7A1440!important;background:rgba\(255,250,246,\.88\)!important/)
  assert.match(screen, /className: "album-book-cover-copy",\s*children: Dom\.element\("h4", \{\s*children: albumBookTitle/)
  // ending keeps only the back-to-cover pill, no extra text/heart
  assert.match(screen, /tr\('برگشت به جلد', 'Back to the cover'\)/)
  // one full-width picture, no second layer (128) still holds
  assert.match(compact, /\.album-book\[class\*="cover-"\] \.album2-card\.album-page\.album-book-cover,html body \.app-shell \.memory-library \.album-book\[class\*="cover-"\] \.album2-card\.album-page\.album-book-end\{background-image:none!important/)
})

test('framed-aurora oval removed from gallery, its albums fall back whole', () => {
  // Kimiya: «این مدل رو حذف کن» — the oval aurora over the lake
  assert.equal(covers.ALBUM_COVERS.some(c => c.id === 'oval-aurora'), false)
  // the full-scene aurora stays
  assert.equal(covers.ALBUM_COVERS.some(c => c.id === 'scene-aurora'), true)
  assert.equal(covers.albumCoverOf('oval-aurora'), 'scene-aurora')
  const state = normalizeState({
    albums: [{ id: 'a1', title: 'شفق ما', cover: 'oval-aurora', createdAt: '2026-12-01T00:00:00Z' }],
    memories: [{ id: 'm1', title: 'خاطره', note: '', albumId: 'a1', photos: ['data:image/jpeg;base64,x'], createdAt: '2026-12-03T00:00:00Z' }]
  })
  assert.equal(state.albums[0].cover, 'scene-aurora')
  assert.equal(state.albums[0].title, 'شفق ما')
  assert.equal(state.memories.length, 1)
  assert.equal(state.memories[0].albumId, 'a1')
})

test('oval ending of three-part sets is whole, pill below the picture', () => {
  const css = read('tabs/memories/album-compact-layout.css')
  assert.match(css, /1\.1\.0\.131/)
  // full page width, no side crop, no stretch, oval positioned whole
  assert.match(css, /\.album-book\[class\*="cover-set-"\] \.album-book-end-art\{background-size:100% auto!important;background-position:center 24%!important;background-color:#FFF6EC!important\}/)
  // back-to-cover pill below the picture, never on the oval
  assert.match(css, /\.album-book\[class\*="cover-set-"\] \.album-book-end-copy\{position:static!important/)
  // cover scene and one-picture rule stay as 128/129 left them
  assert.match(css, /\.album-book \.album-book-cover-art\[class\*="cover-"\],html body \.app-shell \.memory-library \.album-book \.album-book-end-art\[class\*="cover-"\]\{width:100%!important;height:auto!important;aspect-ratio:4\/5!important/)
})

test('sets & photo size live in the palette panel only, the rest stays', () => {
  const screen = read('tabs/memories/memories.js')
  const css = read('tabs/memories/album-compact-layout.css')
  // Kimiya: «ستهای آلبوم و سایز عکسها بره توی بخش پالت بقیه بمونه»
  assert.match(css, /1\.1\.0\.132/)
  // the always-visible bar is gone; the label lives inside the panel
  assert.doesNotMatch(screen, /album-style-toggle/)
  assert.match(screen, /albumStyleOpen && Dom\.element\("div", \{\s*className: "album-style-panel wall-panel",\s*children: \[Dom\.element\("h4", \{\s*className: "album-style-title",\s*children: \["\\uD83C\\uDFA8 ", tr\('ست‌های آلبوم ما و سایز عکس‌ها'/)
  // palette button toggles only the sets panel (and its gallery)
  assert.match(screen, /wall-action wall-cover","aria-expanded":albumStyleOpen,onClick:\(\)=>\{const next=!albumStyleOpen;setAlbumStyleOpen\(next\);setCoverGalleryOpen\(next\)\}/)
  // style panel is a sibling after the albums panel, not inside it:
  // album cards stay in the albums panel exactly as before
  const albumsAt = screen.indexOf('albumsDrawerOpen && Dom.element("div", {')
  const shelvesAt = screen.indexOf('album2-shelves album-unified-list')
  const styleAt = screen.indexOf('albumStyleOpen && Dom.element("div", {')
  assert.ok(albumsAt > -1 && shelvesAt > albumsAt && styleAt > shelvesAt)
  assert.doesNotMatch(screen.slice(albumsAt, styleAt), /album-size-pick|album-cover-gallery/)
  assert.match(screen.slice(styleAt), /album-size-pick[\s\S]*album-cover-gallery/)
  // the other three round buttons keep their own toggles
  assert.match(screen, /wall-action wall-new","aria-expanded":memoryFormOpen,onClick:\(\)=>setMemoryFormOpen\(v=>!v\)/)
  assert.match(screen, /wall-action wall-albums","aria-expanded":albumsDrawerOpen,onClick:\(\)=>setAlbumsDrawerOpen\(v=>!v\)/)
  assert.match(screen, /wall-action wall-film","aria-expanded":introOpen,onClick:\(\)=>setIntroOpen\(v=>!v\)/)
})

test('the chosen album set stays after closing the panel and reopening', () => {
  const model = read('tabs/memories/model.js')
  const screen = read('tabs/memories/memories.js')
  // shared data, restored on open, marked selected in the gallery
  assert.match(model, /useState|ViewState\.state\(\(\) => _albumCovers\.albumCoverOf\(data\.albumSet\)\)/)
  assert.match(model, /const setNewAlbumCover = id => \{ setNewAlbumCoverState\(id\); setData\(old => \(\{ \.\.\.old, albumSet: _albumCovers\.albumCoverOf\(id\) \}\)\); \}/)
  assert.match(screen, /albumSet: c\.id,/)
  assert.match(screen, /"aria-checked": selected === c\.id/)
  // normalize keeps a valid chosen set and falls back whole otherwise
  assert.equal(normalizeState({ albumSet: 'set-mountain-road' }).albumSet, 'set-mountain-road')
  assert.equal(normalizeState({ albumSet: 'oval-aurora' }).albumSet, 'scene-aurora')
  assert.equal(normalizeState({}).albumSet, 'scene-aurora')
  // an album on the chosen set keeps it through normalize (reopen)
  const state = normalizeState({
    albumSet: 'set-birds-roses',
    albums: [{ id: 'a1', title: 'لحظه‌های فصلی', cover: 'set-birds-roses', createdAt: '2026-12-01T00:00:00Z' }],
    memories: [{ id: 'm1', title: 'خاطره', note: '', albumId: 'a1', photos: [], createdAt: '2026-12-03T00:00:00Z' }]
  })
  assert.equal(state.albumSet, 'set-birds-roses')
  assert.equal(state.albums[0].cover, 'set-birds-roses')
  assert.equal(state.memories.length, 1)
})
