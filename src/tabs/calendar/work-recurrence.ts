import type { WorkEvent, WorkRecurrence } from '../../types'

export type WorkEditScope = 'one' | 'all'
export type WorkEditChanges = {
  startTime: string
  endTime: string
  note: string
  weekdays?: number[]
  until?: string
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

export const isWorkDateKey = (value: unknown): value is string =>
  typeof value === 'string' && DATE_KEY.test(value) && !Number.isNaN(Date.parse(`${value}T12:00:00Z`))

export const workWeekday = (dateKey: string) => new Date(`${dateKey}T12:00:00Z`).getUTCDay()

export const normalizeWorkWeekdays = (weekdays: unknown, fallbackDate?: string): number[] => {
  const values = Array.isArray(weekdays)
    ? [...new Set(weekdays.map((day) => Math.round(Number(day))).filter((day) => day >= 0 && day <= 6))]
    : []
  if (values.length) return values.sort((a, b) => a - b)
  return fallbackDate && isWorkDateKey(fallbackDate) ? [workWeekday(fallbackDate)] : []
}

export const normalizeWorkRecurrence = (
  recurrence: WorkRecurrence | undefined,
  fallbackDate: string,
): WorkRecurrence | undefined => {
  if (!recurrence || typeof recurrence !== 'object') return undefined
  const weekdays = normalizeWorkWeekdays(recurrence.weekdays, fallbackDate)
  if (!weekdays.length) return undefined
  const until = isWorkDateKey(recurrence.until) && recurrence.until >= fallbackDate ? recurrence.until : undefined
  return { ...recurrence, weekdays, until, exceptions: recurrence.exceptions ?? {} }
}

/**
 * Expand one stored work record for one calendar date. A weekly series is a
 * single record and deliberately has no month boundary: without an explicit
 * end date it appears in every later month, in both calendar views.
 */
export function workOccurrence(event: WorkEvent, dateKey: string): WorkEvent | null {
  if (!isWorkDateKey(dateKey) || !isWorkDateKey(event.date)) return null
  const recurrence = normalizeWorkRecurrence(event.recurrence, event.date)
  if (!recurrence) return event.date === dateKey ? event : null
  if (dateKey < event.date || (recurrence.until && dateKey > recurrence.until)) return null
  if (!recurrence.weekdays.includes(workWeekday(dateKey))) return null
  const exception = recurrence.exceptions?.[dateKey]
  if (exception?.skipped) return null
  return {
    ...event,
    date: dateKey,
    occurrenceDate: dateKey,
    recurrence,
    startTime: exception?.startTime || event.startTime,
    endTime: exception?.endTime || event.endTime,
    note: exception?.note || event.note,
    startAt: undefined,
    endAt: undefined,
  }
}

export function workOccurrencesOn(events: WorkEvent[] | undefined, dateKey: string): WorkEvent[] {
  const seen = new Set<string>()
  return (events ?? [])
    .map((event) => workOccurrence(event, dateKey))
    .filter((event): event is WorkEvent => {
      if (!event) return false
      const key = `${event.id}:${event.occurrenceDate ?? event.date}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => a.startTime.localeCompare(b.startTime) || a.id.localeCompare(b.id))
}

export function editWorkEvent(
  events: WorkEvent[] | undefined,
  id: string,
  occurrenceDate: string,
  scope: WorkEditScope,
  changes: WorkEditChanges,
): WorkEvent[] {
  return (events ?? []).map((event) => {
    if (event.id !== id) return event
    const recurrence = normalizeWorkRecurrence(event.recurrence, event.date)
    if (!recurrence) {
      return { ...event, startTime: changes.startTime, endTime: changes.endTime, note: changes.note }
    }
    if (scope === 'one') {
      return {
        ...event,
        recurrence: {
          ...recurrence,
          exceptions: {
            ...(recurrence.exceptions ?? {}),
            [occurrenceDate]: {
              ...(recurrence.exceptions?.[occurrenceDate] ?? {}),
              skipped: undefined,
              startTime: changes.startTime,
              endTime: changes.endTime,
              note: changes.note,
            },
          },
        },
      }
    }
    const weekdays = normalizeWorkWeekdays(changes.weekdays, event.date)
    const until = isWorkDateKey(changes.until) && changes.until >= event.date ? changes.until : undefined
    return {
      ...event,
      startTime: changes.startTime,
      endTime: changes.endTime,
      note: changes.note,
      recurrence: { ...recurrence, weekdays, until },
    }
  })
}

export function deleteWorkEvent(
  events: WorkEvent[] | undefined,
  id: string,
  occurrenceDate: string,
  scope: WorkEditScope,
): WorkEvent[] {
  if (scope === 'all') return (events ?? []).filter((event) => event.id !== id)
  return (events ?? []).map((event) => {
    if (event.id !== id) return event
    const recurrence = normalizeWorkRecurrence(event.recurrence, event.date)
    if (!recurrence) return event
    return {
      ...event,
      recurrence: {
        ...recurrence,
        exceptions: {
          ...(recurrence.exceptions ?? {}),
          [occurrenceDate]: { ...(recurrence.exceptions?.[occurrenceDate] ?? {}), skipped: true },
        },
      },
    }
  })
}
