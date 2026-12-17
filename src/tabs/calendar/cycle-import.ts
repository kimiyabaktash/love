import type { PeriodCycle } from '../../types'

export const CYCLE_IMPORT_FORMAT = 'infinite-love-private-cycle-history'

const dateKey = (value: unknown): string => {
  const text = typeof value === 'string' ? value.trim() : ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return ''
  const date = new Date(text + 'T12:00:00Z')
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text ? '' : text
}

export type CycleImportPreview = { cycles: PeriodCycle[]; total: number; fresh: number; duplicates: number }

export const parseCycleImport = (value: unknown, existing: PeriodCycle[] = []): CycleImportPreview => {
  const root = value && typeof value === 'object' ? value as Record<string, unknown> : null
  const raw = Array.isArray(value) ? value : Array.isArray(root?.cycles) ? root.cycles : Array.isArray(root?.periodCycles) ? root.periodCycles : null
  if (!raw) throw new Error('invalid-cycle-import')
  if (root && root.format !== undefined && root.format !== CYCLE_IMPORT_FORMAT) throw new Error('invalid-cycle-import')
  const seen = new Set(existing.map((cycle) => cycle.startDate))
  const cycles: PeriodCycle[] = []
  let duplicates = 0
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const row = item as Record<string, unknown>
    const startDate = dateKey(row.startDate)
    const endDate = dateKey(row.endDate) || startDate
    if (!startDate || endDate < startDate) continue
    if (seen.has(startDate)) { duplicates += 1; continue }
    seen.add(startDate)
    const pms = Number(row.pmsDays)
    cycles.push({
      id: typeof row.id === 'string' && row.id ? row.id : 'imported-cycle-' + startDate,
      startDate,
      endDate,
      pmsDays: Number.isFinite(pms) ? Math.min(14, Math.max(0, Math.round(pms))) : 5,
      createdAt: typeof row.createdAt === 'string' && row.createdAt ? row.createdAt : new Date().toISOString(),
    })
  }
  cycles.sort((a, b) => a.startDate.localeCompare(b.startDate))
  return { cycles, total: raw.length, fresh: cycles.length, duplicates }
}

export const mergeCycleImport = (existing: PeriodCycle[], imported: PeriodCycle[]): PeriodCycle[] => {
  const starts = new Set(existing.map((cycle) => cycle.startDate))
  return [...existing, ...imported.filter((cycle) => !starts.has(cycle.startDate))]
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
}
