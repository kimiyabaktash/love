import { readAppSource } from './app-source.mjs'
// Direct in-app playback: link detection for supported/unknown links and
// the player contract (play/pause, one song at a time, honest external).
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert'

const out = mkdtempSync(join(tmpdir(), 'music-player-test-'))
execFileSync(join(process.cwd(), 'node_modules/.bin/tsc'),
  ['src/tabs/music/music-link.ts', '--module', 'esnext', '--moduleResolution', 'bundler', '--target', 'es2022', '--outDir', out],
  { stdio: 'inherit' })
const { parseMusicLink } = await import(join(out, 'music-link.js'))

const yt = parseMusicLink('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
assert.equal(yt.kind, 'youtube')
assert.ok(yt.embedUrl.includes('youtube-nocookie.com/embed/dQw4w9WgXcQ'))
assert.ok(yt.embedUrl.includes('autoplay=1') && yt.embedUrl.includes('enablejsapi=1'), 'autoplay + pause control')
assert.equal(parseMusicLink('https://music.youtube.com/watch?v=dQw4w9WgXcQ').kind, 'youtube')
assert.equal(parseMusicLink('https://youtu.be/dQw4w9WgXcQ?si=x').kind, 'youtube')
assert.equal(parseMusicLink('https://www.youtube.com/shorts/dQw4w9WgXcQ').kind, 'youtube')

const sp = parseMusicLink('https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=x')
assert.equal(sp.kind, 'spotify')
assert.ok(sp.embedUrl.includes('open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC'))
assert.equal(parseMusicLink('https://open.spotify.com/intl-fa/track/4uLU6hMCjMI75M1A2tKUQC').kind, 'spotify')

const sc = parseMusicLink('https://soundcloud.com/artist-name/track-name')
assert.equal(sc.kind, 'soundcloud')
assert.ok(sc.embedUrl.includes('w.soundcloud.com/player') && sc.embedUrl.includes('auto_play=true'))

const ap = parseMusicLink('https://www.aparat.com/v/abc1234')
assert.equal(ap.kind, 'aparat')
assert.ok(ap.embedUrl.includes('aparat.com/video/video/embed/videohash/abc1234'))

for (const ext of ['mp3', 'm4a', 'ogg', 'wav']) {
  assert.equal(parseMusicLink(`https://example.com/song.${ext}?dl=1`).kind, 'audio', ext)
}

// Unknown music-site pages and broken links never pretend to play inside.
assert.equal(parseMusicLink('https://some-music-site.example/song/123').kind, 'external')
assert.equal(parseMusicLink('https://www.youtube.com/results?search_query=x').kind, 'external')
assert.equal(parseMusicLink('').kind, 'none')
assert.equal(parseMusicLink(undefined).kind, 'none')
assert.equal(parseMusicLink('not a link').kind, 'none')
assert.equal(parseMusicLink('javascript:alert(1)').kind, 'none')

// Player contract in source: claim stops others, pause/resume, honest
// external message, Persian error with retry, lazy load on tap only.
const player = readFileSync('src/components/MusicPlayer.tsx', 'utf8')
assert.ok(player.includes('claimPlayback(trackId)'), 'starting a song claims playback')
assert.ok(player.includes("if (id !== trackId)"), 'other players stop')
assert.ok(player.includes('pauseVideo') && player.includes('playVideo'), 'YouTube pause/resume')
assert.ok(player.includes("method: paused ? 'play' : 'pause'"), 'SoundCloud pause/resume')
assert.ok(player.includes('این لینک داخل اپ پخش نمی‌شود'), 'honest external message')
assert.ok(player.includes('باز کردن در سایت'), 'secondary open-on-site option')
assert.ok(player.includes('تلاش دوباره'), 'error retry')
assert.ok(!player.includes('پخش مستقیم داخل اپ · فایل صوتی'), 'no explanatory stream note')
assert.ok(!player.includes('پخش آهنگ در'), 'no big play button that leaves the app')

const app = readAppSource()
assert.ok(app.includes('این لینک مستقیم داخل اپ پخش می‌شود'), 'form shows link kind live')
assert.ok(app.includes('trackId={track.id}'), 'player knows its track for single playback')

console.log('music-player tests passed')

// Custom soft-purple seek wave for direct audio; no native gray controls.
assert.ok(player.includes('music-wave-seek') && player.includes('music-seek'), 'wave is the seek bar')
assert.ok(player.includes('currentTime = value'), 'seek moves playback')
assert.ok(player.includes('onTimeUpdate') && player.includes('audioDuration'), 'current/total time')
assert.ok(player.includes('VolumeX') && player.includes('muted'), 'mute toggle')
assert.ok(!/\n\s*controls\n/.test(player), 'no native gray controls')
const playerCss = readFileSync('src/tabs/music/styles/music-player.css', 'utf8')
assert.ok(playerCss.includes('#9333EA') && playerCss.includes('.music-wave-bars i.played'), 'purple played wave')
assert.ok(playerCss.includes('.music-player-audio{background:transparent;border:0'), 'no white player box')
assert.ok(playerCss.includes('opacity:0') && playerCss.includes('::-webkit-slider-thumb') && playerCss.includes('background:transparent;border:0;box-shadow:none'), 'invisible seek slider over the wave')
const musicCard = app.slice(app.indexOf('music-track music-tone-'))
assert.ok(musicCard.indexOf('<MusicPlayer') < musicCard.indexOf('music-memory-label'), 'wave sits above shared memory')
assert.ok(player.includes('length: 48') && player.includes("className={(i + 1) / 48 <= progress ? 'played' : ''}"), '48 purple bars fill with progress')
console.log('purple player tests passed')
