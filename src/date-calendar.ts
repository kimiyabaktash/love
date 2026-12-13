export type DateCalendarMode = 'jalaali' | 'gregorian'
export type DateParts = { year: number; month: number; day: number }

const div = (a: number, b: number) => Math.trunc(a / b)
const mod = (a: number, b: number) => a - div(a, b) * b
const pad = (value: number) => String(value).padStart(2, '0')

export const isIsoDateKey = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  return month >= 1 && month <= 12 && day >= 1 && day <= gregorianMonthLength(year, month)
}

export const isoFromParts = ({ year, month, day }: DateParts): string => `${year}-${pad(month)}-${pad(day)}`
export const partsFromIso = (iso: string): DateParts => {
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month, day }
}

export const gregorianMonthLength = (year: number, month: number): number =>
  [31, isGregorianLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]

export const isGregorianLeapYear = (year: number): boolean =>
  year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)

// Arithmetic Jalaali calendar conversion (33-year cycle breaks), using only
// calendar day numbers. No Date/timezone conversion is involved, so the ISO
// date stored by the app can never shift by one day.
const JALAALI_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
  1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178,
]

function jalaaliYearInfo(jalaaliYear: number) {
  const breaks = JALAALI_BREAKS
  const gregorianYear = jalaaliYear + 621
  let leapJalaali = -14
  let previousBreak = breaks[0]
  let jump = 0
  for (let i = 1; i < breaks.length; i++) {
    const nextBreak = breaks[i]
    jump = nextBreak - previousBreak
    if (jalaaliYear < nextBreak) break
    leapJalaali += div(jump, 33) * 8 + div(mod(jump, 33), 4)
    previousBreak = nextBreak
  }
  let yearsSinceBreak = jalaaliYear - previousBreak
  leapJalaali += div(yearsSinceBreak, 33) * 8 + div(mod(yearsSinceBreak, 33) + 3, 4)
  if (mod(jump, 33) === 4 && jump - yearsSinceBreak === 4) leapJalaali += 1
  const leapGregorian = div(gregorianYear, 4) - div((div(gregorianYear, 100) + 1) * 3, 4) - 150
  const marchDay = 20 + leapJalaali - leapGregorian
  if (jump - yearsSinceBreak < 6) {
    yearsSinceBreak = yearsSinceBreak - jump + div(jump + 4, 33) * 33
  }
  let leap = mod(mod(yearsSinceBreak + 1, 33) - 1, 4)
  if (leap === -1) leap = 4
  return { leap, gregorianYear, marchDay }
}

export const isJalaaliLeapYear = (year: number): boolean => jalaaliYearInfo(year).leap === 0

export const jalaaliMonthLength = (year: number, month: number): number =>
  month <= 6 ? 31 : month <= 11 ? 30 : isJalaaliLeapYear(year) ? 30 : 29

function gregorianToDayNumber(year: number, month: number, day: number): number {
  const a = div(14 - month, 12)
  const y = year + 4800 - a
  const m = month + 12 * a - 3
  return day + div(153 * m + 2, 5) + 365 * y + div(y, 4) - div(y, 100) + div(y, 400) - 32045
}

function dayNumberToGregorian(dayNumber: number): DateParts {
  const a = dayNumber + 32044
  const b = div(4 * a + 3, 146097)
  const c = a - div(146097 * b, 4)
  const d = div(4 * c + 3, 1461)
  const e = c - div(1461 * d, 4)
  const m = div(5 * e + 2, 153)
  const day = e - div(153 * m + 2, 5) + 1
  const month = m + 3 - 12 * div(m, 10)
  const year = 100 * b + d - 4800 + div(m, 10)
  return { year, month, day }
}

function jalaaliToDayNumber(year: number, month: number, day: number): number {
  const info = jalaaliYearInfo(year)
  return gregorianToDayNumber(info.gregorianYear, 3, info.marchDay)
    + (month - 1) * 31 - div(month, 7) * (month - 7) + day - 1
}

function dayNumberToJalaali(dayNumber: number): DateParts {
  const gregorianYear = dayNumberToGregorian(dayNumber).year
  let year = gregorianYear - 621
  const info = jalaaliYearInfo(year)
  const firstFarvardin = gregorianToDayNumber(gregorianYear, 3, info.marchDay)
  let dayOfYear = dayNumber - firstFarvardin
  if (dayOfYear >= 0) {
    if (dayOfYear <= 185) {
      return { year, month: 1 + div(dayOfYear, 31), day: mod(dayOfYear, 31) + 1 }
    }
    dayOfYear -= 186
  } else {
    year -= 1
    dayOfYear += 179
    if (info.leap === 1) dayOfYear += 1
  }
  return { year, month: 7 + div(dayOfYear, 30), day: mod(dayOfYear, 30) + 1 }
}

export const isoToJalaali = (iso: string): DateParts => {
  const { year, month, day } = partsFromIso(iso)
  return dayNumberToJalaali(gregorianToDayNumber(year, month, day))
}

export const jalaaliToIso = (parts: DateParts): string =>
  isoFromParts(dayNumberToGregorian(jalaaliToDayNumber(parts.year, parts.month, parts.day)))

export const addIsoDays = (iso: string, days: number): string => {
  const { year, month, day } = partsFromIso(iso)
  return isoFromParts(dayNumberToGregorian(gregorianToDayNumber(year, month, day) + days))
}

export const weekdayOfIso = (iso: string): number => {
  const { year, month, day } = partsFromIso(iso)
  // Julian day number + 1, modulo 7, is Sunday=0 without using local time.
  return mod(gregorianToDayNumber(year, month, day) + 1, 7)
}

export const defaultCalendarForProfile = (profile: 'Kimia' | 'Ramin'): DateCalendarMode =>
  profile === 'Kimia' ? 'jalaali' : 'gregorian'

export const datePickerStorageKey = (profile: 'Kimia' | 'Ramin'): string =>
  `us-date-picker-calendar-${profile.toLowerCase()}`

export const storedCalendarForProfile = (
  profile: 'Kimia' | 'Ramin',
  storage: Pick<Storage, 'getItem'> | undefined = typeof localStorage === 'undefined' ? undefined : localStorage,
): DateCalendarMode => {
  const stored = storage?.getItem(datePickerStorageKey(profile))
  return stored === 'jalaali' || stored === 'gregorian' ? stored : defaultCalendarForProfile(profile)
}

export const JALAALI_MONTHS_FA = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
export const JALAALI_MONTHS_EN = ['Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand']
export const GREGORIAN_MONTHS_FA = ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر']
export const GREGORIAN_MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const faNumber = (value: number) => value.toLocaleString('fa-IR', { useGrouping: false })

export const formatJalaaliDate = (iso: string, language: 'fa' | 'en' = 'fa'): string => {
  if (!isIsoDateKey(iso)) return iso
  const parts = isoToJalaali(iso)
  return language === 'fa'
    ? `${faNumber(parts.day)} ${JALAALI_MONTHS_FA[parts.month - 1]} ${faNumber(parts.year)}`
    : `${parts.day} ${JALAALI_MONTHS_EN[parts.month - 1]} ${parts.year}`
}

export const formatGregorianDate = (iso: string, language: 'fa' | 'en' = 'fa'): string => {
  if (!isIsoDateKey(iso)) return iso
  const parts = partsFromIso(iso)
  return language === 'fa'
    ? `${faNumber(parts.day)} ${GREGORIAN_MONTHS_FA[parts.month - 1]} ${faNumber(parts.year)}`
    : `${parts.day} ${GREGORIAN_MONTHS_EN[parts.month - 1]} ${parts.year}`
}

export const formatDualDate = (iso: string, mode: DateCalendarMode, language: 'fa' | 'en' = 'fa') => ({
  primary: mode === 'jalaali' ? formatJalaaliDate(iso, language) : formatGregorianDate(iso, language),
  secondary: mode === 'jalaali' ? formatGregorianDate(iso, language) : formatJalaaliDate(iso, language),
})

export function calendarMonthCells(mode: DateCalendarMode, year: number, month: number): { iso: string; day: number; weekday: number }[] {
  const length = mode === 'jalaali' ? jalaaliMonthLength(year, month) : gregorianMonthLength(year, month)
  return Array.from({ length }, (_, index) => {
    const day = index + 1
    const iso = mode === 'jalaali' ? jalaaliToIso({ year, month, day }) : isoFromParts({ year, month, day })
    return { iso, day, weekday: weekdayOfIso(iso) }
  })
}

export function shiftCalendarMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta
  return { year: Math.floor(total / 12), month: mod(total, 12) + 1 }
}

export const clampIsoDate = (iso: string, min?: string, max?: string): string =>
  min && iso < min ? min : max && iso > max ? max : iso
