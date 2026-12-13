// Song lyrics: add/edit/remove, preserved memory/favourite/identity,
// search inside lyrics, and legacy records without lyrics.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'music-lyrics-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/music-lyrics.ts', 'src/state-normalize.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const { cleanLyrics, editMusicTrack, musicMatchesSearch } = await import(join(out, 'music-lyrics.js'))
const { normalizeState } = await import(join(out, 'state-normalize.js'))

const legacy = { id: 'song-1', title: 'چادر نماز گل گلی', artist: 'ستار', mood: 'خاطره‌انگیز',
  memory: 'خاطره‌ی مشترک ما', link: 'https://youtu.be/example', author: 'Kimia', favorite: true,
  createdAt: '2026-12-01T10:00:00.000Z' }

// Legacy record without lyrics normalizes safely and stays intact.
let state = normalizeState({ music: [legacy] })
assert.equal(state.music[0].title, 'چادر نماز گل گلی')
assert.equal(state.music[0].lyrics, undefined)
assert.equal(state.music[0].memory, 'خاطره‌ی مشترک ما')

// Adding lyrics preserves id, createdAt, author, favourite and memory.
const withLyrics = editMusicTrack(legacy, { title: legacy.title, artist: legacy.artist, mood: legacy.mood,
  memory: legacy.memory, link: legacy.link, lyrics: 'خط اول\r\nخط دوم\n\nبند دوم' })
assert.equal(withLyrics.id, 'song-1')
assert.equal(withLyrics.createdAt, legacy.createdAt)
assert.equal(withLyrics.author, 'Kimia')
assert.equal(withLyrics.favorite, true)
assert.equal(withLyrics.memory, 'خاطره‌ی مشترک ما')
assert.equal(withLyrics.lyrics, 'خط اول\nخط دوم\n\nبند دوم', 'line breaks and stanza gap kept')

// Editing lyrics and then clearing them.
const edited = editMusicTrack(withLyrics, { ...withLyrics, lyrics: 'متن تازه' })
assert.equal(edited.lyrics, 'متن تازه')
assert.equal(edited.memory, 'خاطره‌ی مشترک ما')
const cleared = editMusicTrack(edited, { ...edited, lyrics: '   ' })
assert.equal(cleared.lyrics, undefined)
assert.equal(cleanLyrics(''), undefined)

// Search covers lyrics as well as title/artist/memory.
assert.ok(musicMatchesSearch(withLyrics, 'بند دوم'))
assert.ok(musicMatchesSearch(withLyrics, 'ستار'))
assert.ok(!musicMatchesSearch(withLyrics, 'ناموجود'))

// Lyrics survive normalization/sync-shaped round trips.
state = normalizeState({ music: [withLyrics] })
assert.equal(state.music[0].lyrics, 'خط اول\nخط دوم\n\nبند دوم')
assert.equal(state.music[0].favorite, true)

// UI contract: form field, card menu, closed-by-default lyrics drawer.
const app = readFileSync('src/App.tsx', 'utf8')
assert.ok(app.includes('متن آهنگ (اختیاری)'), 'lyrics field in the add form')
assert.ok(app.includes('ویرایش آهنگ') && app.includes('افزودن متن آهنگ') && app.includes('حذف آهنگ'), 'card menu actions')
assert.ok(app.includes('music-lyrics-toggle') && app.includes('openLyricsId'), 'lyrics drawer toggle')
assert.ok(app.includes('لغو ویرایش'), 'cancel edit')

console.log('music-lyrics tests passed')
