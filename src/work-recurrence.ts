import type { WorkEvent, WorkRecurrence, WorkRecurrenceException } from './types'

export type WorkEditScope = 'one' | 'all'
export type WorkEditChanges = {
  startTime: string
  endTime: string
  note: string
  weekdays?: number[]
  until?: string
  /** Date shown in the edit form when saving. */
  date?: string
  /** Date the form showed when editing started (the occurrence's own date,
   *  which differs from its exception key after a one-off move). */
  dateFrom?: string
  timeZone?: string
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

export const isWorkDateKey = (value: unknown): value is string =>
  typeof value === 'string' && DATE_KEY.test(value) && !Number.isNaN(Date.parse(`${value}T12:00:00Z`))

export const workWeekday = (dateKey: string) => new Date(`${dateKey}T12:00:00Z`).getUTCDay()

const DAY_MS = 24 * 60 * 60 * 1000

export const shiftWorkDateKey = (dateKey: string, deltaDays: number): string =>
  new Date(Date.parse(`${dateKey}T12:00:00Z`) + deltaDays * DAY_MS).toISOString().slice(0, 10)

const diffWorkDays = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / DAY_MS)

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

const occurrenceFrom = (
  event: WorkEvent,
  recurrence: WorkRecurrence,
  occurrenceDate: string,
  dateKey: string,
  exception?: WorkRecurrenceException,
): WorkEvent => {
  const moved = occurrenceDate !== dateKey
  const changed = Boolean(exception && (
    (exception.startTime && exception.startTime !== event.startTime) ||
    (exception.endTime && exception.endTime !== event.endTime) ||
    (exception.note && exception.note !== event.note) ||
    (exception.timeZone && exception.timeZone !== event.timeZone)
  ))
  return {
    ...event,
    date: dateKey,
    occurrenceDate,
    recurrence,
    startTime: exception?.startTime || event.startTime,
    endTime: exception?.endTime || event.endTime,
    note: exception?.note || event.note,
    timeZone: exception?.timeZone || event.timeZone,
    startAt: undefined,
    endAt: undefined,
    occurrenceException: moved
      ? { kind: 'moved', fromDate: occurrenceDate, toDate: dateKey }
      : changed
        ? { kind: 'changed', fromDate: occurrenceDate, toDate: dateKey }
        : undefined,
  }
}

/**
 * Expand one stored work record for one calendar date. A weekly series is a
 * single record and deliberately has no month boundary: without an explicit
 * end date it appears in every later month, in both calendar views.
 *
 * A one-off edit is an exception keyed by the occurrence's original date.
 * It wins over the series on that date — even if the series weekdays or end
 * date later change — and when the exception carries `movedTo`, the meeting
 * leaves its original date and appears on the new date instead, so the
 * calendar grid and the day list both show the moved meeting.
 */
export function workOccurrencesForEvent(event: WorkEvent, dateKey: string): WorkEvent[] {
  if (!isWorkDateKey(dateKey) || !isWorkDateKey(event.date)) return []
  const recurrence = normalizeWorkRecurrence(event.recurrence, event.date)
  if (!recurrence) return event.date === dateKey ? [event] : []
  const exceptions = recurrence.exceptions ?? {}
  const results: WorkEvent[] = []
  // Meetings moved onto this date from another occurrence date.
  for (const key of Object.keys(exceptions).sort()) {
    const exception = exceptions[key]
    if (key !== dateKey && exception && !exception.skipped && exception.movedTo === dateKey) {
      results.push(occurrenceFrom(event, recurrence, key, dateKey, exception))
    }
  }
  const exception = exceptions[dateKey]
  if (exception) {
    if (!exception.skipped && (!exception.movedTo || exception.movedTo === dateKey)) {
      results.push(occurrenceFrom(event, recurrence, dateKey, dateKey, exception))
    }
    return results
  }
  if (dateKey < event.date || (recurrence.until && dateKey > recurrence.until)) return results
  if (!recurrence.weekdays.includes(workWeekday(dateKey))) return results
  results.push(occurrenceFrom(event, recurrence, dateKey, dateKey))
  return results
}

export function workOccurrence(event: WorkEvent, dateKey: string): WorkEvent | null {
  return workOccurrencesForEvent(event, dateKey)[0] ?? null
}

export function workOccurrencesOn(events: WorkEvent[] | undefined, dateKey: string): WorkEvent[] {
  const seen = new Set<string>()
  const expanded = (events ?? [])
    .flatMap((event) => workOccurrencesForEvent(event, dateKey))
    .filter((event) => {
      const key = `${event.id}:${event.occurrenceDate ?? event.date}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  // One card per program: an identical one-off copy of a recurring program
  // on the same day (same owner, note and times) is the same session, so it
  // merges into the fixed program's card as this week's exception instead
  // of showing a duplicate card.
  const byProgram = new Map<string, WorkEvent>()
  for (const event of expanded) {
    const key = [event.owner, event.note.trim(), event.startTime, event.endTime, event.timeZone ?? ''].join('|')
    const existing = byProgram.get(key)
    if (!existing) { byProgram.set(key, event); continue }
    const keep = existing.recurrence ? existing : event.recurrence ? event : existing
    const drop = keep === existing ? event : existing
    byProgram.set(key, keep.recurrence && !keep.occurrenceException
      ? { ...keep, occurrenceException: { kind: 'merged', fromDate: drop.occurrenceDate ?? drop.date, toDate: dateKey } }
      : keep)
  }
  return [...byProgram.values()]
    .sort((a, b) => a.startTime.localeCompare(b.startTime) || a.id.localeCompare(b.id))
}

/**
 * Occurrences whose exception moved them AWAY from this date. These are not
 * that day's programs; the UI shows only a small "moved this week" note so
 * the empty original day is explained.
 */
export function workMovedAwayOn(events: WorkEvent[] | undefined, dateKey: string): WorkEvent[] {
  if (!isWorkDateKey(dateKey)) return []
  const results: WorkEvent[] = []
  for (const event of events ?? []) {
    const recurrence = normalizeWorkRecurrence(event.recurrence, event.date)
    if (!recurrence) continue
    const exception = recurrence.exceptions?.[dateKey]
    if (exception && !exception.skipped && exception.movedTo && exception.movedTo !== dateKey) {
      results.push({
        ...occurrenceFrom(event, recurrence, dateKey, exception.movedTo, exception),
        date: dateKey,
        occurrenceException: { kind: 'moved', fromDate: dateKey, toDate: exception.movedTo },
      })
    }
  }
  return results.sort((a, b) => a.startTime.localeCompare(b.startTime) || a.id.localeCompare(b.id))
}

const sameWeekdays = (a: number[], b: number[]) =>
  a.length === b.length && [...a].sort((x, y) => x - y).every((day, index) => day === [...b].sort((x, y) => x - y)[index])

const shiftExceptions = (
  exceptions: Record<string, WorkRecurrenceException> | undefined,
  deltaDays: number,
): Record<string, WorkRecurrenceException> =>
  Object.fromEntries(
    Object.entries(exceptions ?? {}).map(([key, exception]) => [
      isWorkDateKey(key) ? shiftWorkDateKey(key, deltaDays) : key,
      exception.movedTo && isWorkDateKey(exception.movedTo)
        ? { ...exception, movedTo: shiftWorkDateKey(exception.movedTo, deltaDays) }
        : exception,
    ]),
  )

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
      return {
        ...event,
        date: isWorkDateKey(changes.date) ? changes.date : event.date,
        timeZone: changes.timeZone || event.timeZone,
        startTime: changes.startTime,
        endTime: changes.endTime,
        note: changes.note,
      }
    }
    if (scope === 'one') {
      const existing = recurrence.exceptions?.[occurrenceDate]
      return {
        ...event,
        recurrence: {
          ...recurrence,
          exceptions: {
            ...(recurrence.exceptions ?? {}),
            [occurrenceDate]: {
              ...(existing ?? {}),
              skipped: undefined,
              startTime: changes.startTime,
              endTime: changes.endTime,
              note: changes.note,
              timeZone: changes.timeZone || existing?.timeZone,
              movedTo: isWorkDateKey(changes.date) && changes.date !== occurrenceDate ? changes.date : undefined,
            },
          },
        },
      }
    }
    // Editing all repeats: a date change in the form shifts the whole
    // series (start, end date and every exception) by the same amount.
    // Weekday chips the user did not touch rotate with the shift; chips
    // they changed are respected exactly as shown.
    const dateFrom = isWorkDateKey(changes.dateFrom) ? changes.dateFrom : occurrenceDate
    const delta = isWorkDateKey(changes.date) && isWorkDateKey(dateFrom) ? diffWorkDays(dateFrom, changes.date) : 0
    const startDate = delta ? shiftWorkDateKey(event.date, delta) : event.date
    const weekdays = delta && changes.weekdays && sameWeekdays(changes.weekdays, recurrence.weekdays)
      ? normalizeWorkWeekdays(recurrence.weekdays.map((day) => ((day + delta) % 7 + 7) % 7), startDate)
      : normalizeWorkWeekdays(changes.weekdays, startDate)
    const until = delta && changes.until === recurrence.until && recurrence.until
      ? shiftWorkDateKey(recurrence.until, delta)
      : isWorkDateKey(changes.until) && changes.until >= startDate
        ? changes.until
        : undefined
    return {
      ...event,
      date: startDate,
      timeZone: changes.timeZone || event.timeZone,
      startTime: changes.startTime,
      endTime: changes.endTime,
      note: changes.note,
      recurrence: {
        ...recurrence,
        weekdays,
        until,
        exceptions: delta ? shiftExceptions(recurrence.exceptions, delta) : recurrence.exceptions,
      },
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
          [occurrenceDate]: { ...(recurrence.exceptions?.[occurrenceDate] ?? {}), skipped: true, movedTo: undefined },
        },
      },
    }
  })
}
