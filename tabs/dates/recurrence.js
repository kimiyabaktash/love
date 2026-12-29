// Occurrence rules: none, weekly (with per-week exceptions and an optional end), yearly.
const DAY = 86400000

export function occursOn(event, dayKey) {
  if (!event.date || dayKey < event.date) return false
  if ((event.exceptions || []).includes(dayKey)) return false
  if (event.until && dayKey > event.until) return false
  if (event.repeat === 'weekly') return ((Date.parse(dayKey) - Date.parse(event.date)) / DAY) % 7 === 0
  if (event.repeat === 'yearly') return dayKey.slice(5) === event.date.slice(5)
  return dayKey === event.date
}

export const eventsOn = (events, dayKey) => events.filter(e => occursOn(e, dayKey))

export function skipOccurrence(event, dayKey) {
  return { exceptions: [...new Set([...(event.exceptions || []), dayKey])] }
}
