// Sky: clocks with live weather scenes, time difference, converter, prayer times, sunrise/sunset, moon and seasons.
import { el, asset } from '../../core/lib/dom.js'
import { sectionPage, card, subTabs } from '../../core/components/page.js'
import { formatTime, offsetMinutes, todayKey } from '../../core/lib/dates.js'
import { CITIES, sceneFor } from '../../core/lib/cities.js'
import { fetchWeather, sceneFile, LABELS } from '../../core/services/weather.js'
import { moonPhase, convert, seasonOf } from './sky-logic.js'
import { sunTimes, prayerTimes, METHODS } from './sun.js'

let tab = 'clock'
const TABS = [['clock', 'ساعت و هوا'], ['prayer', 'اوقات شرعی'], ['sun', 'طلوع و غروب ما'], ['moon', 'ماه و فصل‌های ما']]
const deg = n => Math.round(n).toLocaleString('fa-IR') + '°'

export function render({ data, route, signal, refresh }) {
  const body = { clock: () => clocks(signal), prayer: () => prayers(data), sun: () => sun(), moon: () => moon() }[tab]()
  return sectionPage({ ...route, subtitle: 'ساعت، هوا و آسمان دو شهر' }, subTabs(TABS, tab, id => { tab = id; refresh() }), body)
}

function clocks(signal) {
  const now = new Date()
  const diff = (offsetMinutes(now, CITIES[0].zone) - offsetMinutes(now, CITIES[1].zone)) / 60
  return [el('div', { class: 'grid-2' }, CITIES.map(c => cityCard(c, signal))),
    card({}, el('h2', {}, 'اختلاف ساعت'), el('p', {}, `${CITIES[1].name} ${diff.toLocaleString('fa-IR')} ساعت عقب‌تر از ${CITIES[0].name} است.`)),
    converter(signal)]
}

function cityCard(c, signal) {
  const time = el('strong', { class: 'clock-time' }), img = el('img', { alt: '' }), info = el('span', { class: 'weather-info' }, 'هوای امروز…')
  let live = null
  const tick = () => { const now = new Date(); time.textContent = formatTime(now, c.zone); if (!live) img.src = asset(sceneFor(now, c.zone)) }
  tick()
  const timer = setInterval(tick, 30000)
  signal.addEventListener('abort', () => clearInterval(timer))
  fetchWeather(c, signal).then(w => {
    live = w; img.src = asset(sceneFile(w.kind, w.isDay))
    info.textContent = `${LABELS[w.kind]} · ${deg(w.temp)} · حس واقعی ${deg(w.feels)} · ${deg(w.min)} تا ${deg(w.max)}`
  }).catch(() => { if (!signal.aborted) info.textContent = 'هوای زنده در دسترس نیست' })
  return card({ class: 'city-card tone-' + (c.who === 'a' ? 'pink' : 'blue') }, img,
    el('div', { class: 'city-text' }, el('b', {}, c.name), time), el('div', { class: 'city-weather' }, info))
}

function converter(signal) {
  const input = el('input', { type: 'time', value: '20:00', 'aria-label': 'ساعت' })
  const dir = el('select', { 'aria-label': 'جهت تبدیل' }, CITIES.map((c, i) => el('option', { value: i }, 'از ' + c.name)))
  const out = el('p', { role: 'status' })
  const update = () => { const from = CITIES[+dir.value], to = CITIES[1 - dir.value]; out.textContent = `${to.name}: ${convert(input.value, from.zone, to.zone)}` }
  input.addEventListener('input', update, { signal }); dir.addEventListener('change', update, { signal })
  update()
  return card({ class: 'converter' }, el('h2', {}, 'تبدیل ساعت دلخواه'), el('div', { class: 'converter-row' }, dir, input), out)
}

function prayers(data) {
  const method = data.state.prefs.prayerMethod || 'tehran'
  const names = [['fajr', 'اذان صبح'], ['sunrise', 'طلوع آفتاب'], ['dhuhr', 'اذان ظهر'], ['asr', 'عصر'], ['sunset', 'غروب آفتاب'], ['maghrib', 'اذان مغرب'], ['isha', 'عشا']]
  return [el('label', { class: 'field' }, el('span', {}, 'روش محاسبه'),
      el('select', { onchange: e => data.setPref('prayerMethod', e.target.value) }, Object.entries(METHODS).map(([id, m]) => el('option', { value: id, selected: id === method }, m.name)))),
    el('div', { class: 'grid-2' }, CITIES.map(c => {
      const t = prayerTimes(todayKey(), c.lat, c.lon, method)
      return card({ class: 'tone-' + (c.who === 'a' ? 'pink' : 'blue') }, el('h2', {}, c.name),
        el('dl', { class: 'times' }, names.map(([k, l]) => [el('dt', {}, l), el('dd', {}, t[k] ? formatTime(t[k], c.zone) : '—')])))
    })),
    el('p', { class: 'muted' }, 'زمان‌ها محاسبه‌ی نجومی تقریبی‌اند و ممکن است یکی دو دقیقه با تقویم رسمی فرق کنند.')]
}

function sun() {
  return el('div', { class: 'grid-2' }, CITIES.map(c => {
    const t = sunTimes(todayKey(), c.lat, c.lon)
    const len = t.sunrise && t.sunset ? (t.sunset - t.sunrise) / 3600000 : 0
    return card({ class: 'tone-' + (c.who === 'a' ? 'pink' : 'blue') }, el('h2', {}, c.name),
      el('p', {}, '🌅 طلوع: ', t.sunrise ? formatTime(t.sunrise, c.zone) : '—'), el('p', {}, '🌇 غروب: ', t.sunset ? formatTime(t.sunset, c.zone) : '—'),
      el('p', { class: 'muted' }, 'طول روز: ', Math.floor(len).toLocaleString('fa-IR'), ' ساعت و ', Math.round(len % 1 * 60).toLocaleString('fa-IR'), ' دقیقه'))
  }))
}

function moon() {
  const now = new Date(), m = moonPhase(now)
  return [card({}, el('h2', {}, 'ماه امشب'), el('p', { class: 'moon' }, m.icon, ' ', m.name, ' · روشنایی ', Math.round(m.light * 100).toLocaleString('fa-IR'), '٪')),
    el('div', { class: 'grid-2' }, CITIES.map(c => {
      const s = seasonOf(now, c.lat)
      return card({ class: 'season-card' }, el('img', { src: asset(`season-${s.id}.webp`), alt: '' }), el('h3', {}, c.name, ' · ', s.name))
    }))]
}
