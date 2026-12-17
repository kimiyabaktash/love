import { places } from '../../core/places.js'
import { bearingDeg, compassLabel, fmtClock, haversineKm, moonPhase,
  prayerTimes, PRAYER_LABELS, PRAYER_METHODS, tzOffsetMinutes } from './astronomy.js'

const digits = n => Math.round(n).toLocaleString('fa-IR')
function el(tag, text = '') {
  const item = document.createElement(tag)
  item.textContent = text
  return item
}

function picker(label, choices, value) {
  const select = el('select')
  select.setAttribute('aria-label', label)
  for (const [id, name] of choices) select.add(new Option(name, id))
  select.value = value
  return select
}

function cityCard(host, city, other, now, method) {
  const format = options => new Intl.DateTimeFormat('fa-IR', { timeZone: city.tz, ...options }).format(now)
  const times = prayerTimes(city, method, now)
  const bearing = bearingDeg(city, other)
  const direction = city.id === other.id ? 'در یک شهر' :
    'به سمت ' + other.city + ' · ' + compassLabel(bearing, true) + ' ' + digits(bearing) + '°'
  host.replaceChildren(el('time', format({hour:'2-digit',minute:'2-digit',hourCycle:'h23'})),
    el('div', format({dateStyle:'full'})), el('p', direction))
  const rows = el('dl')
  for (const {key, fa} of PRAYER_LABELS) {
    const value = times[key]
    const clock = Number.isFinite(value) ? fmtClock(value).replace(/\d/g, n => digits(Number(n))) : '—'
    rows.append(el('dt', fa), el('dd', clock))
  }
  host.append(rows)
}

export async function mount(root, data, signal) {
  let pair = await data.readPlaces()
  if (signal.aborted) return
  const style = el('link')
  style.rel = 'stylesheet'
  style.href = new URL('./sky.css', import.meta.url).href
  root.className = 'sky-page'
  const intro = el('div')
  const summary = el('p')
  const phase = el('div')
  intro.append(el('h1','آسمان عشق'), summary, phase)
  const method = picker('روش محاسبه', PRAYER_METHODS.map(x => [x.id, x.fa]), 'tehran')
  const label = el('label','روش محاسبه اوقات تقریبی ')
  label.append(method)
  const status = el('div')
  status.setAttribute('role','status')
  const grid = el('div')
  grid.className = 'cities'
  const selectors = []
  const panels = pair.map((place, index) => {
    const card = el('article')
    const input = picker('شهر نفر ' + digits(index + 1), places.map(x => [x.id,x.city]), place.id)
    selectors.push(input)
    const panel = el('div')
    card.append(input, panel)
    grid.append(card)
    return panel
  })
  const back = el('a','بازگشت به خانه')
  back.href = '#home'
  root.append(style, intro, label, status, grid,
    el('p','فاصله بر اساس مرکز شهرهاست. فاز ماه و اوقات محاسباتی تقریبی‌اند. انتخاب شهر با بستن یا بارگذاری مجدد برنامه پاک می‌شود.'), back)

  function update() {
    const now = new Date()
    const moon = moonPhase(now)
    phase.textContent = moon.icon + ' ' + moon.nameFa + ' · روشنایی ' + digits(moon.illumination * 100) + '٪'
    const diff = Math.abs(tzOffsetMinutes(pair[0].tz, now) - tzOffsetMinutes(pair[1].tz, now))
    summary.textContent = digits(haversineKm(...pair)) + ' کیلومتر فاصله · اختلاف ساعت ' +
      digits(Math.floor(diff / 60)) + ' ساعت و ' + digits(diff % 60) + ' دقیقه'
    panels.forEach((panel, i) => cityCard(panel, pair[i], pair[1-i], now, method.value))
  }

  async function change() {
    selectors.forEach(input => { input.disabled = true })
    try {
      await data.savePlaces(selectors.map(input => input.value))
      pair = await data.readPlaces()
      if (signal.aborted) return
      update()
      status.textContent = 'شهرهای صفحه خانه هم به‌روز شدند.'
    } catch {
      selectors.forEach((input, i) => { input.value = pair[i].id })
      status.textContent = 'تغییر شهر ثبت نشد. دوباره تلاش کنید.'
    } finally {
      selectors.forEach(input => { input.disabled = false })
    }
  }
  selectors.forEach(input => input.addEventListener('change', change, {signal}))
  method.addEventListener('change', update, {signal})
  update()
  let timer
  function schedule() {
    timer = setTimeout(() => { update(); schedule() }, 60000 - Date.now() % 60000)
  }
  schedule()
  signal.addEventListener('abort', () => clearTimeout(timer), { once:true })
}
