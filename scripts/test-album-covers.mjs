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
assert.equal(covers.ALBUM_COVERS.length, 16)
for (const c of covers.ALBUM_COVERS) {
  assert.ok(existsSync(`public/assets/cover-${c.id}.webp.b64.txt`), c.id + ' lazy asset')
  const b64 = readFileSync(`public/assets/cover-${c.id}.webp.b64.txt`, 'utf8')
  assert.ok(b64.length < 90000, c.id + ' light')
}
const s = m.normalizeState({ albums: [
  { id: 'old', title: 'سفرها', createdAt: '2026-01-01T00:00:00Z' },
  { id: 'tea-album', title: 'چای', cover: 'tea', createdAt: '2026-01-02T00:00:00Z' },
  { id: 'bad', title: 'x', cover: 'nope', createdAt: '2026-01-03T00:00:00Z' },
] }, [])
assert.equal(s.albums[0].cover, 'shiraz-garden', 'old album default cover')
assert.equal(s.albums[1].cover, 'tea', 'chosen cover saved')
assert.equal(s.albums[2].cover, 'shiraz-garden', 'invalid cover falls back')
const app = readFileSync('src/App.tsx', 'utf8')
assert.ok(app.includes('album-cover-picker'), 'visual cover picker')
assert.ok(app.includes('album-shelf-cover'), 'cover on album card')
assert.ok(app.includes('album-cover-banner'), 'cover on album header')
assert.ok(app.includes('cover: albumCoverOf(newAlbumCover)'), 'cover saved on create')
console.log('test-album-covers OK')
