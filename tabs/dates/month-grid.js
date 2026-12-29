// Month grid for the selected date, in the active calendar (Shamsi or Gregorian), with the other calendar's day number.
import { el } from '../../core/lib/dom.js'

const LOCALES = { shamsi: 'fa-IR-u-ca-persian-nu-latn', gregorian: 'en-US' }
const WEEK = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']
const DAY = 86400000

function parts(ms, calendar) {
  const p = Object.fromEntries(new Intl.DateTimeFormat(LOCALES[calendar], { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' })
    .formatToParts(new Date(ms)).map(x => [x.type, x.value]))
  return { y: +p.year.replace(/\D/g, ''), m: +p.month, d: +p.day }
}

export function monthDays(selected, calendar) {
  const base = Date.parse(selected + 'T12:00:00Z')
  const { y, m, d } = parts(base, calendar)
  let start = base - (d - 1) * DAY
  const days = []
  for (let t = start; ; t += DAY) {
    const p = parts(t, calendar)
    if (p.m !== m || p.y !== y) break
    days.push({ key: new Date(t).toISOString().slice(0, 10), day: p.d, weekday: (new Date(t).getUTCDay() + 1) % 7 })
  }
  return days
}

export function monthGrid({ selected, calendar, marked, onPick }) {
  const days = monthDays(selected, calendar)
  const other = calendar === 'shamsi' ? 'gregorian' : 'shamsi'
  const blanks = Array.from({ length: days[0].weekday }, () => el('span', { class: 'cell blank', 'aria-hidden': 'true' }))
  return el('div', { class: 'month-grid', role: 'grid' },
    WEEK.map(w => el('span', { class: 'weekday' }, w)), blanks,
    days.map(d => el('button', { type: 'button', class: 'cell' + (d.key === selected ? ' is-selected' : '') + (marked(d.key) ? ' has-event' : ''),
      'aria-pressed': String(d.key === selected), onclick: () => onPick(d.key) },
      el('b', {}, d.day.toLocaleString(calendar === 'shamsi' ? 'fa-IR' : 'en-US')), el('small', {}, parts(Date.parse(d.key + 'T12:00:00Z'), other).d))))
}
