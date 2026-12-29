// Pure date helpers. Dates are stored as ISO strings and shown in the user's locale.
export function todayKey(now = new Date()) {
  const y = now.getFullYear(), m = String(now.getMonth() + 1).padStart(2, '0'), d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isDateKey(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + 'T00:00:00Z'))
}

const calendars = { shamsi: 'fa-IR-u-ca-persian', gregorian: 'en-US', hijri: 'fa-IR-u-ca-islamic-umalqura' }

export function formatDate(key, calendar = 'shamsi', opts = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }) {
  if (!isDateKey(key)) return ''
  return new Intl.DateTimeFormat(calendars[calendar] || calendars.shamsi, { ...opts, timeZone: 'UTC' })
    .format(new Date(key + 'T12:00:00Z'))
}

export function formatTime(date, timeZone) {
  return new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(date)
}

export function hourIn(date, timeZone) {
  return Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone }).format(date))
}

export function offsetMinutes(date, timeZone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
  }).formatToParts(date).map(p => [p.type, p.value]))
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute)
  return Math.round((asUtc - Math.floor(date.getTime() / 60000) * 60000) / 60000)
}

export function relativeDay(iso, now = new Date()) {
  const diff = Math.floor((Date.parse(todayKey(now)) - Date.parse(todayKey(new Date(iso)))) / 86400000)
  return diff <= 0 ? 'today' : diff === 1 ? 'yesterday' : 'earlier'
}
