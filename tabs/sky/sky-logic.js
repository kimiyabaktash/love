// Moon phase (synodic approximation) and time conversion between two time zones.
import { offsetMinutes } from '../../core/lib/dates.js'

const SYNODIC = 29.530588853
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14)
const PHASES = [['🌑', 'ماه نو'], ['🌒', 'هلال'], ['🌓', 'تربیع اول'], ['🌔', 'رو به کامل'], ['🌕', 'ماه کامل'], ['🌖', 'رو به کاهش'], ['🌗', 'تربیع دوم'], ['🌘', 'هلال آخر']]

export function moonPhase(date) {
  const age = (((date - NEW_MOON) / 86400000) % SYNODIC + SYNODIC) % SYNODIC
  const [icon, name] = PHASES[Math.round(age / SYNODIC * 8) % 8]
  return { age, icon, name, light: (1 - Math.cos(2 * Math.PI * age / SYNODIC)) / 2 }
}

export function convert(hhmm, fromZone, toZone, date = new Date()) {
  const [h, m] = hhmm.split(':').map(Number)
  if (!Number.isFinite(h) || !Number.isFinite(m)) return ''
  const mins = ((h * 60 + m - offsetMinutes(date, fromZone) + offsetMinutes(date, toZone)) % 1440 + 1440) % 1440
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`.replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])
}

// Astronomical season by hemisphere (equinox/solstice approximated by month and day).
const SEASONS = { spring: 'بهار', summer: 'تابستان', autumn: 'پاییز', winter: 'زمستان' }
export function seasonOf(date, lat) {
  const md = (date.getUTCMonth() + 1) * 100 + date.getUTCDate()
  const north = md >= 320 && md < 621 ? 'spring' : md >= 621 && md < 923 ? 'summer' : md >= 923 && md < 1221 ? 'autumn' : 'winter'
  const id = lat >= 0 ? north : { spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' }[north]
  return { id, name: SEASONS[id] }
}
