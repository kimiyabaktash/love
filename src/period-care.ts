import type { PeriodCycle } from './types'

export type PeriodEntryError =
  | 'missing-date'
  | 'invalid-date'
  | 'end-before-start'
  | 'too-long'
  | 'future-date'
  | 'overlap'
  | 'duplicate-start'

export type PeriodMutationResult =
  | { ok: true; cycles: PeriodCycle[]; cycle: PeriodCycle; changed: boolean }
  | { ok: false; cycles: PeriodCycle[]; error: PeriodEntryError }

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

export const isDateKey = (value: string): boolean => {
  if (!DATE_KEY.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export const periodDayNumber = (key: string): number => {
  const [year, month, day] = key.split('-').map(Number)
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000)
}

export const addPeriodDays = (key: string, days: number): string => {
  const date = new Date(periodDayNumber(key) * 86400000)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export const sortPeriodCycles = (cycles: PeriodCycle[]): PeriodCycle[] =>
  [...cycles].sort((a, b) => a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate) || a.id.localeCompare(b.id))

export const periodDuration = (cycle: Pick<PeriodCycle, 'startDate' | 'endDate'>): number =>
  periodDayNumber(cycle.endDate) - periodDayNumber(cycle.startDate) + 1

export const rangesOverlap = (
  a: Pick<PeriodCycle, 'startDate' | 'endDate'>,
  b: Pick<PeriodCycle, 'startDate' | 'endDate'>,
): boolean => a.startDate <= b.endDate && b.startDate <= a.endDate

export function validatePeriodCandidate(
  cycles: PeriodCycle[],
  candidate: Pick<PeriodCycle, 'startDate' | 'endDate'>,
  options: { excludeId?: string; today?: string; allowFuture?: boolean } = {},
): PeriodEntryError | null {
  if (!candidate.startDate || !candidate.endDate) return 'missing-date'
  if (!isDateKey(candidate.startDate) || !isDateKey(candidate.endDate)) return 'invalid-date'
  if (candidate.endDate < candidate.startDate) return 'end-before-start'
  if (periodDuration(candidate) > 15) return 'too-long'
  if (!options.allowFuture && options.today && candidate.endDate > options.today) return 'future-date'
  const others = cycles.filter((cycle) => cycle.id !== options.excludeId)
  if (others.some((cycle) => cycle.startDate === candidate.startDate)) return 'duplicate-start'
  if (others.some((cycle) => rangesOverlap(cycle, candidate))) return 'overlap'
  return null
}

export function upsertPeriodCycle(
  cycles: PeriodCycle[],
  candidate: PeriodCycle,
  options: { today?: string; allowFuture?: boolean } = {},
): PeriodMutationResult {
  const existing = cycles.find((cycle) => cycle.id === candidate.id)
  const error = validatePeriodCandidate(cycles, candidate, { excludeId: candidate.id, ...options })
  if (error) return { ok: false, cycles: sortPeriodCycles(cycles), error }
  const nextCycle: PeriodCycle = {
    ...existing,
    ...candidate,
    pmsDays: Math.min(14, Math.max(0, Math.round(candidate.pmsDays || 0))),
    createdAt: existing?.createdAt || candidate.createdAt,
  }
  const changed = !existing || JSON.stringify(existing) !== JSON.stringify(nextCycle)
  return {
    ok: true,
    cycles: sortPeriodCycles([...cycles.filter((cycle) => cycle.id !== candidate.id), nextCycle]),
    cycle: nextCycle,
    changed,
  }
}

export function correctActualPeriodStart(
  cycles: PeriodCycle[],
  startDate: string,
  options: { today: string; fallbackBleedDays: number; newId: string; createdAt: string },
): PeriodMutationResult {
  if (!startDate) return { ok: false, cycles: sortPeriodCycles(cycles), error: 'missing-date' }
  if (!isDateKey(startDate)) return { ok: false, cycles: sortPeriodCycles(cycles), error: 'invalid-date' }
  if (startDate > options.today) return { ok: false, cycles: sortPeriodCycles(cycles), error: 'future-date' }

  const sorted = sortPeriodCycles(cycles)
  const exact = sorted.find((cycle) => cycle.startDate === startDate)
  if (exact) return { ok: true, cycles: sorted, cycle: exact, changed: false }

  const near = sorted
    .map((cycle) => ({ cycle, distance: Math.abs(periodDayNumber(cycle.startDate) - periodDayNumber(startDate)) }))
    .filter((item) => item.distance <= 10)
    .sort((a, b) => a.distance - b.distance)[0]?.cycle
  const bleedDays = near
    ? Math.min(15, Math.max(1, periodDuration(near)))
    : Math.min(15, Math.max(1, Math.round(options.fallbackBleedDays || 5)))
  const candidate: PeriodCycle = {
    id: near?.id ?? options.newId,
    startDate,
    endDate: addPeriodDays(startDate, bleedDays - 1),
    pmsDays: near?.pmsDays ?? 5,
    createdAt: near?.createdAt ?? options.createdAt,
  }
  // An actual start may still be ongoing, so its estimated end can be after today.
  return upsertPeriodCycle(sorted, candidate, { today: options.today, allowFuture: true })
}

export type CycleStats = {
  count: number
  intervals: number[]
  averageCycleLength: number | null
  usualCycleRange: { min: number; max: number } | null
  bleedLengths: number[]
  averageBleedLength: number | null
  forecastStart: string | null
  forecastEnd: string | null
  likelyStartWindow: { start: string; end: string } | null
  latest: PeriodCycle | null
}

const average = (values: number[]): number | null =>
  values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null

export function cycleStats(cycles: PeriodCycle[]): CycleStats {
  const sorted = sortPeriodCycles(cycles.filter((cycle) => isDateKey(cycle.startDate) && isDateKey(cycle.endDate)))
  const intervals = sorted
    .slice(1)
    .map((cycle, index) => periodDayNumber(cycle.startDate) - periodDayNumber(sorted[index].startDate))
    .filter((days) => days >= 15 && days <= 60)
  const bleedLengths = sorted.map(periodDuration).filter((days) => days > 0 && days <= 15)
  const averageCycleLength = average(intervals)
  const averageBleedLength = average(bleedLengths)
  const latest = sorted[sorted.length - 1] ?? null
  const forecastStart = latest && averageCycleLength ? addPeriodDays(latest.startDate, averageCycleLength) : null
  const forecastEnd = forecastStart ? addPeriodDays(forecastStart, (averageBleedLength ?? 5) - 1) : null
  const usualCycleRange = intervals.length >= 2 ? { min: Math.min(...intervals), max: Math.max(...intervals) } : null
  const likelyStartWindow = latest && usualCycleRange
    ? { start: addPeriodDays(latest.startDate, usualCycleRange.min), end: addPeriodDays(latest.startDate, usualCycleRange.max) }
    : forecastStart
      ? { start: forecastStart, end: forecastStart }
      : null
  return {
    count: sorted.length,
    intervals,
    averageCycleLength,
    usualCycleRange,
    bleedLengths,
    averageBleedLength,
    forecastStart,
    forecastEnd,
    likelyStartWindow,
    latest,
  }
}

export type PeriodHistoryRow = {
  cycle: PeriodCycle
  duration: number
  cycleLengthToNext: number | null
  isLatest: boolean
  isCurrent: boolean
}

export function periodHistoryRows(cycles: PeriodCycle[], today: string): PeriodHistoryRow[] {
  const sorted = sortPeriodCycles(cycles)
  return sorted
    .map((cycle, index) => ({
      cycle,
      duration: periodDuration(cycle),
      cycleLengthToNext: sorted[index + 1]
        ? periodDayNumber(sorted[index + 1].startDate) - periodDayNumber(cycle.startDate)
        : null,
      isLatest: index === sorted.length - 1,
      isCurrent: cycle.startDate <= today && today <= cycle.endDate,
    }))
    .reverse()
}

export const toggleSuggestion = (selected: string[], suggestion: string): string[] =>
  selected.includes(suggestion) ? selected.filter((item) => item !== suggestion) : [...selected, suggestion]

export type OvulationWindow = { day: string; start: string; end: string }

// Estimated ovulation: about 14 days before the predicted next start.
// The shown window is the estimated day with two days before and one day
// after it (4 days), and is always labelled as an estimate in the UI.
export function ovulationWindowForNextStart(nextStart: string | null | undefined): OvulationWindow | null {
  if (!nextStart || !isDateKey(nextStart)) return null
  const day = addPeriodDays(nextStart, -14)
  return { day, start: addPeriodDays(day, -2), end: addPeriodDays(day, 1) }
}

export function ovulationWindows(cycles: PeriodCycle[], forecastStart: string | null): OvulationWindow[] {
  const sorted = sortPeriodCycles(cycles)
  const windows: OvulationWindow[] = []
  sorted.forEach((_cycle, index) => {
    const nextStart = sorted[index + 1]?.startDate ?? forecastStart
    const window = ovulationWindowForNextStart(nextStart)
    if (window) windows.push(window)
  })
  return windows
}

export const OVULATION_WINDOW_DAYS = 4

export function cyclePhaseSegments(stats: CycleStats, pmsDays: number, showOvulation = true) {
  const total = Math.max(15, stats.averageCycleLength ?? 28)
  const period = Math.min(total - 1, Math.max(1, stats.averageBleedLength ?? 5))
  const pms = Math.min(Math.max(0, Math.round(pmsDays || 0)), Math.max(0, total - period - 1))
  const calm = Math.max(1, total - period - pms)
  const adjustedTotal = period + calm + pms
  const segment = (id: string, key: 'period' | 'calm' | 'ovulation' | 'pms', days: number) => ({ id, key, days, percent: (days / adjustedTotal) * 100 })
  if (!showOvulation || calm <= OVULATION_WINDOW_DAYS + 1) {
    return [segment('period', 'period', period), segment('calm', 'calm', calm), segment('pms', 'pms', pms)]
  }
  // Ovulation sits inside the calm stretch at its estimated place
  // (about 14 days before the next start), splitting calm into two parts
  // whose days still add up to the calm total.
  const ovulationOffset = Math.min(Math.max(total - 14 - 2, period), period + calm - OVULATION_WINDOW_DAYS)
  const calmBefore = Math.max(0, ovulationOffset - period)
  const calmAfter = Math.max(0, calm - OVULATION_WINDOW_DAYS - calmBefore)
  return [
    segment('period', 'period', period),
    ...(calmBefore > 0 ? [segment('calm-before', 'calm', calmBefore)] : []),
    segment('ovulation', 'ovulation', OVULATION_WINDOW_DAYS),
    ...(calmAfter > 0 ? [segment('calm-after', 'calm', calmAfter)] : []),
    segment('pms', 'pms', pms),
  ]
}

export function selectedCycleMarkerPercent(selectedDate: string, stats: CycleStats): number | null {
  if (!isDateKey(selectedDate) || !stats.latest || !stats.averageCycleLength) return null
  const starts = [stats.latest.startDate, ...(stats.forecastStart ? [stats.forecastStart] : [])]
  for (const start of starts) {
    const offset = periodDayNumber(selectedDate) - periodDayNumber(start)
    if (offset >= 0 && offset < stats.averageCycleLength) {
      return Math.min(98, Math.max(2, ((offset + 0.5) / stats.averageCycleLength) * 100))
    }
  }
  return null
}

export type AccidentalStartRepair =
  | { kind: 'remove'; cycle: PeriodCycle }
  | { kind: 'edit'; cycle: PeriodCycle }

// Repair path for an accidental "period started today" tap that already
// happened. If a separate recent cycle exists, today's start is an extra
// record and can be removed safely. If not, today's start may be the real
// cycle that was moved, so it must be edited back — never deleted.
export function accidentalStartRepair(cycles: PeriodCycle[], today: string): AccidentalStartRepair | null {
  const sorted = sortPeriodCycles(cycles)
  const todayCycle = sorted.find((cycle) => cycle.startDate === today)
  if (!todayCycle) return null
  const previous = [...sorted].reverse().find((cycle) => cycle.startDate < today)
  if (previous && periodDayNumber(today) - periodDayNumber(previous.startDate) <= 20) {
    return { kind: 'remove', cycle: todayCycle }
  }
  return { kind: 'edit', cycle: todayCycle }
}
