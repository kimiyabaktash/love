import { readAppSource } from './app-source.mjs'
// Song lyrics: add/edit/remove, preserved memory/favourite/identity,
// search inside lyrics, and legacy records without lyrics.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'music-lyrics-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/tabs/music/music-lyrics.ts', 'src/lib/state-normalize.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out, '--rootDir', 'src'],
  { stdio: 'inherit' })
const { cleanLyrics, editMusicTrack, musicMatchesSearch, musicSentDateKey, sortMusicBySentDate } = await import(join(out, 'tabs/music/music-lyrics.js'))
const { normalizeState } = await import(join(out, 'lib/state-normalize.js'))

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
const app = readAppSource()
assert.ok(app.includes('متن آهنگ (اختیاری)'), 'lyrics field in the add form')
assert.ok(app.includes('ویرایش آهنگ') && app.includes('افزودن متن آهنگ') && app.includes('حذف آهنگ'), 'card menu actions')
assert.ok(app.includes('music-lyrics-toggle') && app.includes('openLyricsId'), 'lyrics drawer toggle')
assert.ok(app.includes('لغو ویرایش'), 'cancel edit')

console.log('music-lyrics tests passed')

// Sent/memory date: a song sent earlier but added today keeps its real
// date; legacy records fall back to creation date; sorting uses it.
const backdated = editMusicTrack(legacy, { title: legacy.title, artist: legacy.artist, mood: legacy.mood,
  memory: legacy.memory, link: legacy.link, lyrics: 'متن', sentDate: '2026-05-16' })
assert.equal(backdated.sentDate, '2026-05-16')
assert.equal(backdated.createdAt, legacy.createdAt, 'internal creation time preserved for sync')
assert.equal(backdated.favorite, true)
assert.equal(musicSentDateKey(legacy), '2026-12-01', 'legacy date preserved')
assert.equal(musicSentDateKey(backdated), '2026-05-16')
const newer = { ...legacy, id: 'song-2', sentDate: '2026-12-10', createdAt: '2026-12-10T10:00:00.000Z' }
assert.deepEqual(sortMusicBySentDate([backdated, newer]).map((t) => t.id), ['song-2', 'song-1'],
  'sorted by sent date, not by when it was added')
state = normalizeState({ music: [backdated] })
assert.equal(state.music[0].sentDate, '2026-05-16', 'sent date survives normalization/sync')
assert.ok(musicMatchesSearch(backdated, '2026-05-16'), 'search covers sent date')

// One unified edit: menu has only edit/delete; form carries every field.
const musicAppSource = readAppSource()
assert.ok(!musicAppSource.includes("tr('ویرایش متن آهنگ'"), 'no separate lyrics-edit menu item')
assert.ok(musicAppSource.includes("tr('ویرایش آهنگ'") && musicAppSource.includes("tr('حذف آهنگ'"), 'menu: edit + delete')
assert.ok(musicAppSource.includes('تاریخ ارسال/خاطره‌ی آهنگ'), 'sent/memory date labelled clearly')
assert.ok(musicAppSource.includes('musicDate') && musicAppSource.includes('DualDatePicker'), 'dual Shamsi/Gregorian date picker in form')
assert.ok(musicAppSource.includes('sortMusicBySentDate'), 'list sorted by sent date')
assert.ok(!musicAppSource.includes('اگر آهنگ قبلاً برایت فرستاده شده'), 'no explanatory text under the song date')
assert.ok(!musicAppSource.includes('music-date-help'), 'song date help element removed')
assert.ok(!musicAppSource.includes('music-waveform'), 'decorative wave removed')
console.log('music date + unified edit tests passed')
