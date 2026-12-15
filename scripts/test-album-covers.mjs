import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'
const out = mkdtempSync(join(tmpdir(), 'cover-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/state-normalize.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const m = await import(join(out, 'state-normalize.js'))
const covers = await import(join(out, 'album-covers.js'))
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
const app = readFileSync('src/App.tsx', 'utf8')
assert.ok(app.includes('album-cover-picker'), 'visual cover picker')
assert.ok(app.includes('album-shelf-cover'), 'cover on album card')
assert.ok(app.includes('album-cover-banner'), 'cover on album header')
assert.ok(app.includes('cover: albumCoverOf(newAlbumCover)'), 'cover saved on create')
assert.ok(app.includes('album-cover-entry'), 'clear album cover entry')
assert.ok(app.includes('coverGalleryOpen') && app.includes('album-cover-gallery'), 'cover entry opens a real gallery panel')
assert.ok(!app.includes("querySelector('.album-cover-edit')"), 'entry no longer only scrolls when all albums selected')
assert.ok(app.includes('از میان ۲۰ جلد'), 'gallery count is twenty')
assert.ok(app.includes('خودکار فصلی: قاب هر عکس بر اساس فصل خاطره انتخاب می‌شود'), 'seasonal auto explanation')
const css = readFileSync('src/album-header-photo.css','utf8')
const tall=readFileSync('src/header-photo-tall.css','utf8')
assert.ok(tall.includes('aspect-ratio:2.15/1'), 'taller memories header')
assert.ok(tall.includes('background-size:cover'), 'header picture fills the taller frame')
assert.ok((css.match(/object-fit:contain/g)||[]).length>=3, 'portrait landscape square photos fit without crop')
for (const needle of ['season-spring .album2-photo::after','season-summer .album2-photo::after','season-autumn .album2-photo::after','season-winter .album2-photo::after','photoframe-golomorgh .album2-photo','photoframe-polaroid .album2-photo','photoframe-cinematic .album2-photo','photoframe-simple .album2-photo']) assert.ok(css.includes(needle), 'distinct frame '+needle)
console.log('test-album-covers OK')

assert.equal(covers.albumCoverOf('setar'),'music-trio','legacy setar maps to trio cover')
assert.equal(covers.albumCoverOf('music-all'),'music-trio','cancelled combined cover maps to trio cover')
