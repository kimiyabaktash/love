// Seekable waveform player for direct audio links. Peaks are decoded only on demand (CORS permitting); otherwise a flat bar is shown.
import { el } from '../lib/dom.js'

const BARS = 64

export function peaksFrom(channel, bars = BARS) {
  const step = Math.max(1, Math.floor(channel.length / bars)), out = []
  for (let i = 0; i < bars; i++) {
    let max = 0
    for (let j = i * step; j < Math.min(channel.length, (i + 1) * step); j++) max = Math.max(max, Math.abs(channel[j]))
    out.push(max)
  }
  const top = Math.max(...out, 0.0001)
  return out.map(v => v / top)
}

export function wavePlayer(src, signal) {
  const audio = el('audio', { preload: 'none', src })
  const bars = Array.from({ length: BARS }, () => el('span', { style: 'block-size:30%' }))
  const wave = el('div', { class: 'wave', role: 'slider', tabindex: 0, 'aria-label': 'جابه‌جایی در آهنگ', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 0 }, bars)
  const play = el('button', { type: 'button', class: 'wave-play', 'aria-label': 'پخش' }, '▶')
  const time = el('span', { class: 'wave-time', dir: 'ltr' }, '0:00')
  let decoded = false
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  const paint = () => {
    const p = audio.duration ? audio.currentTime / audio.duration : 0
    bars.forEach((b, i) => b.classList.toggle('is-played', i / BARS < p))
    wave.setAttribute('aria-valuenow', Math.round(p * 100)); time.textContent = fmt(audio.currentTime)
  }
  const seek = p => { if (audio.duration) { audio.currentTime = Math.min(1, Math.max(0, p)) * audio.duration; paint() } }
  async function decode() {
    if (decoded) return
    decoded = true
    try {
      const buf = await (await fetch(src, { signal })).arrayBuffer()
      const ctx = new OfflineAudioContext(1, 1, 44100)
      const peaks = peaksFrom((await ctx.decodeAudioData(buf)).getChannelData(0))
      peaks.forEach((v, i) => { bars[i].style.blockSize = Math.max(8, Math.round(v * 100)) + '%' })
    } catch {}
  }
  play.addEventListener('click', () => { if (audio.paused) { audio.play().catch(() => {}); decode() } else audio.pause() }, { signal })
  audio.addEventListener('play', () => { play.textContent = '❚❚'; play.setAttribute('aria-label', 'توقف') }, { signal })
  audio.addEventListener('pause', () => { play.textContent = '▶'; play.setAttribute('aria-label', 'پخش') }, { signal })
  audio.addEventListener('timeupdate', paint, { signal })
  wave.addEventListener('pointerdown', e => { const r = wave.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; seek(x) }, { signal })
  wave.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { audio.currentTime += e.key === 'ArrowRight' ? 5 : -5; paint() } }, { signal })
  signal.addEventListener('abort', () => audio.pause())
  return el('div', { class: 'wave-player', dir: 'ltr' }, play, wave, time, audio)
}
