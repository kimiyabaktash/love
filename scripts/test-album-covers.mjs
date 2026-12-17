import { readAppSource } from './app-source.mjs'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'
const out = mkdtempSync(join(tmpdir(), 'cover-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/lib/state-normalize.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out, '--rootDir', 'src'],
  { stdio: 'inherit' })
const m = await import(join(out, 'lib/state-normalize.js'))
const covers = await import(join(out, 'tabs/memories/album-covers.js'))
assert.equal(covers.ALBUM_COVERS.length, 20)
for (const id of ['santur','qanun','tombak','music-trio']) assert.ok(covers.ALBUM_COVERS.some(c=>c.id===id), 'real-instrument cover '+id)
for (const c of covers.ALBUM_COVERS) {
  assert.ok(existsSync(`public/assets/cover-${c.id}.webp.b64.txt`), c.id + ' lazy asset')
  const b64 = readFileSync(`public/assets/cover-${c.id}.webp.b64.txt`, 'utf8')
  assert.ok(b64.length < 90000, c.id + ' light')
}
const s = m.normalizeState({ albums: [
  { id: 'old', title: 'سفرها', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'tea-album', title: 'چای', cover: 'tea', createdAt: '2026-01-02T00:00:00Z' },
  { id: 'trio-album', title: 'سازها', cover: 'music-trio', createdAt: '2026-01-02T12:00:00Z' },
  { id: 'bad', title: 'x', cover: 'nope', createdAt: '2026-01-03T00:00:00Z' },
] }, [])
assert.equal(s.albums[0].cover, 'shiraz-garden', 'old album default cover')
assert.equal(s.albums[1].cover, 'tea', 'chosen cover saved')
assert.equal(s.albums[2].cover, 'music-trio', 'new trio cover saved')
assert.equal(s.albums[3].cover, 'shiraz-garden', 'invalid cover falls back')
const app = readAppSource()
assert.ok(app.includes('album-cover-picker'), 'visual cover picker')
assert.ok(!app.includes('album-shelf-cover'), 'no tiny cover in album chip')
assert.ok(app.includes('album-book-cover-art'), 'cover is first album page')
assert.ok(app.includes('album-book-end'), 'beautiful end page')
assert.ok(app.includes('visibleMemories.length+2'), 'page counter includes cover and end')
assert.ok(app.includes('albumBookPage>=albumBookTotal-1'), 'next disabled at end page')
assert.ok(!app.includes('album-cover-banner'), 'album cover not in top header; cover is first page only')
assert.ok(app.includes('cover: albumCoverOf(newAlbumCover)'), 'cover saved on create')
assert.ok(app.includes('album-cover-entry'), 'clear album cover entry')
assert.ok(app.includes('coverGalleryOpen') && app.includes('album-cover-gallery'), 'cover entry opens a real gallery panel')
assert.ok(!app.includes("querySelector('.album-cover-edit')"), 'entry no longer only scrolls when all albums selected')
assert.ok(app.includes('از میان ۲۰ جلد'), 'gallery count is twenty')
assert.ok(app.includes('خودکار فصلی: قاب هر عکس بر اساس فصل خاطره انتخاب می‌شود'), 'seasonal auto explanation')
const css = readFileSync('src/tabs/memories/styles/album-header-photo.css','utf8')
const tall=readFileSync('src/styles/header-photo-tall.css','utf8')
assert.ok(tall.includes('aspect-ratio:3/1'), 'memories header frame matches image ratio')
assert.ok(tall.includes('background-size:100% 100%'), 'header picture complete without zoom or crop')
assert.ok((css.match(/object-fit:contain/g)||[]).length>=3, 'portrait landscape square photos fit without crop')
for (const needle of ['season-spring .album2-photo::after','season-summer .album2-photo::after','season-autumn .album2-photo::after','season-winter .album2-photo::after','photoframe-golomorgh .album2-photo','photoframe-polaroid .album2-photo','photoframe-cinematic .album2-photo','photoframe-simple .album2-photo']) assert.ok(css.includes(needle), 'distinct frame '+needle)
console.log('test-album-covers OK')

assert.equal(covers.albumCoverOf('setar'),'music-trio','legacy setar maps to trio cover')
assert.equal(covers.albumCoverOf('music-all'),'music-trio','cancelled combined cover maps to trio cover')

// compact memories layout: header -> search -> albums/new-memory row -> memories
const memStart=app.indexOf('content-card memory-library')
const mem=app.slice(memStart,memStart+60000)
const order=['album2-head','album-search','album2-compact-row','album2-albums-toggle','memory-form-toggle','album2-albums-panel','album2-shelves','album-unified-list','album2-seasons','album-style-toggle','album-style-panel','album2-models','album2-framepick','album-cover-entry','album-cover-gallery','"memory-form"','album2-grid']
let last=-1;for(const n of order){const i=mem.indexOf(n);assert.ok(i>last,'memories order '+n);last=i}
assert.equal((mem.match(/album-cover-entry/g)||[]).length,1,'single cover entry, no duplicate')
assert.ok(mem.includes('albumsDrawerOpen'),'albums drawer state')
assert.ok(app.includes('const [albumStyleOpen, setAlbumStyleOpen] = useState(false)'),'model/frame/cover types hidden by default behind one button')
assert.equal((mem.match(/album-style-toggle/g)||[]).length,1,'single style button')
assert.ok(mem.includes('setMemorySearch')&&mem.includes('پاک کردن جستجو'),'search with clear button')
const compactCss=readFileSync('src/tabs/memories/styles/album-compact-layout.css','utf8')
assert.ok(compactCss.includes('album2-compact-row')&&compactCss.includes('grid-template-columns:1fr 1fr'),'compact row css')
console.log('test-memories-compact-layout OK')

// unified albums: seasonal + love table registered like every other album
const seeded = m.normalizeState({ albums: [{ id:'trip', title:'سفرها', createdAt:'2026-01-01T00:00:00Z' }] }, [])
assert.ok(seeded.albums.some(a=>a.id==='album-seasonal'&&a.kind==='seasonal'&&a.title==='لحظه‌های فصلی'),'seasonal album seeded as album record')
assert.ok(seeded.albums.some(a=>a.id==='album-food'&&a.kind==='food'&&a.title==='سفره‌ی عاشقانه'),'food album seeded as album record')
const afterDelete = m.normalizeState({ albums: seeded.albums.filter(a=>a.id!=='album-food'), deletedAlbumIds:['album-food'] }, [])
assert.ok(!afterDelete.albums.some(a=>a.id==='album-food'),'deleted system album not resurrected')
assert.ok(!mem.includes('album2-view'),'no separate seasonal/food category row')
assert.ok(mem.includes('album-unified-list')&&mem.includes('album-chip-menu'),'one unified album list with three-dot menus')
assert.ok(app.includes('ویرایش آلبوم')&&app.includes('حذف آلبوم'),'album edit/delete in menu')
assert.ok(app.includes('خاطره‌های داخلش پاک نمی‌شوند'),'delete keeps memories with clear confirm')
assert.ok(app.includes('deletedAlbumIds'),'album deletion syncs via tombstone list')
console.log('test-unified-albums OK')

assert.ok(!app.includes('آلبوم خاطره‌های ما'),'cover page has no extra small text')
assert.ok(!app.includes('ورق بزن تا خاطره‌ها را ببینی'),'cover page has no turn-page sentence')
const compact=readFileSync('src/tabs/memories/styles/album-compact-layout.css','utf8')
assert.ok(compact.includes('aspect-ratio:360/424!important')&&compact.includes('aspect-ratio:340/474!important')&&compact.includes('aspect-ratio:640/317!important'),'cover frame matches each generated cover ratio exactly, no zoom')
assert.ok(compact.includes('.album-book .album2-photo img{width:auto!important;max-width:100%!important;height:auto!important;max-height:min(72dvh,680px)!important;aspect-ratio:auto!important;object-fit:contain!important'),'memory photo bigger at natural ratio, complete without crop')
assert.ok(compact.includes('.album-book .album2-photo{margin:0!important}')&&compact.includes('.album-book .album2-copy{padding:8px 8px 6px!important}'),'little empty space around album photo')
assert.ok((compact.match(/background-size:contain!important/g)||[]).length>=4,'cover complete without crop on first page, end page, gallery and header')
assert.ok(compact.includes('.album-cover-choice{background-size:contain!important'),'gallery covers complete')
console.log('test-cover-first-page-big OK')

assert.ok(app.includes('برگشت به جلد'),'end page back-to-cover button')
assert.ok(compact.includes('.album-book-cover-art,html body .app-shell .memory-library .album-book-end-art'),'back cover uses same exact-ratio complete picture as front cover')
console.log('test-back-cover OK')
assert.ok(compact.includes('.album-unified-list{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))'),'many albums in tidy equal two-column grid')
assert.ok(compact.includes('.album-chip-menu{position:absolute;inset-inline-end:5px'),'three-dot menu inside album chip')
assert.ok(compact.includes('padding-inline-end:40px'),'album title does not run under three dots')
assert.ok(app.includes('album-chip-title'),'album title truncates cleanly')
console.log('test-album-chip-grid OK')
