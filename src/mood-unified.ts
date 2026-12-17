import type { CareLog } from './care-support.js'
import { careLogFeelings, careLogHelps } from './care-support.js'

// 1.0.356.0 — «حال دل ما» unified (Kimiya, model 1): the sticker mood
// check-in and the old «ثبت حال امروز» care form are one record per person
// per day. These pure helpers merge the two legacy sources (shared mood
// record + Kimiya's private/shared care log) without dropping either side.

export const ENERGY_LEVELS = [
  { level: 1, fa: 'خیلی کم', en: 'Very low' },
  { level: 2, fa: 'کم', en: 'Low' },
  { level: 3, fa: 'معمولی', en: 'Okay' },
  { level: 4, fa: 'خوب', en: 'Good' },
  { level: 5, fa: 'خیلی خوب', en: 'Great' },
] as const

export const energyLevelOfLabel = (label: unknown): number | undefined => {
  const text = typeof label === 'string' ? label.trim() : ''
  return ENERGY_LEVELS.find((item) => item.fa === text || item.en === text)?.level
}

export const energyLabelOfLevel = (level: unknown, language: 'fa' | 'en' = 'fa'): string => {
  const found = ENERGY_LEVELS.find((item) => item.level === level)
  return found ? found[language] : ''
}

// «امروز چی لازم داری؟» — merges the old «کنارتم» card and the
// «دوست داری … چطور کنارت باشد؟» field into one chip row.
export const NEED_OPTIONS = [
  { fa: 'باهام حرف بزن', en: 'Talk with me' },
  { fa: 'بغلم کن از دور', en: 'Hug me from afar' },
  { fa: 'فضای آروم', en: 'A calm space' },
  { fa: 'بخندونم', en: 'Make me laugh' },
  { fa: 'فقط کنارم باش', en: 'Just be with me' },
  { fa: 'یک پیام عاشقانه بفرست', en: 'Send a loving message' },
] as const

export type UnifiedMoodFields = {
  energyLevel?: number
  needs: string[]
  helps: string[]
  // Legacy text-only feelings from the old care form, kept visible until
  // the person replaces them with stickers.
  careFeelings: string[]
  wish: string
}

const textList = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter(Boolean))] : []

export const blankUnifiedFields = (): UnifiedMoodFields => ({ needs: [], helps: [], careFeelings: [], wish: '' })

export const unifiedFieldsFromRecord = (record: unknown): UnifiedMoodFields => {
  const raw = record && typeof record === 'object' ? (record as Record<string, unknown>) : {}
  const level = typeof raw.energyLevel === 'number' && raw.energyLevel >= 1 && raw.energyLevel <= 5
    ? Math.round(raw.energyLevel)
    : energyLevelOfLabel(raw.energy)
  return {
    energyLevel: level,
    needs: textList(raw.needs),
    helps: textList(raw.helps),
    careFeelings: textList(raw.careFeelings),
    wish: typeof raw.wish === 'string' ? raw.wish : '',
  }
}

export const unifiedFieldsFromCareLog = (log: CareLog | null | undefined): UnifiedMoodFields => {
  if (!log) return blankUnifiedFields()
  const needs = textList((log as CareLog & { needs?: string[] }).needs)
  // Legacy wish text that is exactly a need chip becomes that chip; any
  // other wording stays as the free wish so nothing is reworded or lost.
  const wishText = (log.wish || '').trim()
  const wishAsNeed = NEED_OPTIONS.some((option) => option.fa === wishText) ? wishText : ''
  return {
    energyLevel: energyLevelOfLabel(log.energy),
    needs: [...new Set([...needs, ...(wishAsNeed ? [wishAsNeed] : [])])],
    helps: careLogHelps(log),
    careFeelings: careLogFeelings(log),
    wish: wishAsNeed ? '' : wishText,
  }
}

// Primary (newer / unified record) wins for single values; lists union so
// a legacy care-log entry and a sticker check-in from the same day both
// survive the merge.
export const mergeUnifiedFields = (primary: UnifiedMoodFields, legacy: UnifiedMoodFields): UnifiedMoodFields => ({
  energyLevel: primary.energyLevel ?? legacy.energyLevel,
  needs: [...new Set([...primary.needs, ...legacy.needs])],
  helps: [...new Set([...primary.helps, ...legacy.helps])],
  careFeelings: [...new Set([...primary.careFeelings, ...legacy.careFeelings])],
  wish: primary.wish.trim() ? primary.wish : legacy.wish,
})

export const hasUnifiedFields = (fields: UnifiedMoodFields): boolean =>
  !!fields.energyLevel || fields.needs.length > 0 || fields.helps.length > 0 || fields.careFeelings.length > 0 || !!fields.wish.trim()
