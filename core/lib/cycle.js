// Cycle contract shared by the calendar, home and reminders. Estimates only, not medical advice.
const DAY = 86400000
const iso = ms => new Date(ms).toISOString().slice(0, 10)

export function cycleStats(starts) {
  const sorted = [...starts].sort()
  const gaps = sorted.slice(1).map((d, i) => Math.round((Date.parse(d) - Date.parse(sorted[i])) / DAY)).filter(g => g >= 15 && g <= 60)
  const length = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : 28
  const last = sorted.at(-1) || null
  if (!last) return { length, last: null, next: null, ovulation: null, pms: null }
  const next = Date.parse(last) + length * DAY
  return { length, last, next: iso(next), ovulation: iso(next - 14 * DAY), pms: iso(next - 5 * DAY) }
}

// Phase of a given day: 'period' (first 5 days), 'pms', 'ovulation' (±1 day), or 'none'.
export function phaseOn(dayKey, starts, periodDays = 5) {
  const s = cycleStats(starts)
  if (!s.last) return 'none'
  const t = Date.parse(dayKey)
  const lastStart = [...starts].sort().filter(d => Date.parse(d) <= t).at(-1)
  if (lastStart && (t - Date.parse(lastStart)) / DAY < periodDays) return 'period'
  if (t >= Date.parse(s.pms) && t < Date.parse(s.next)) return 'pms'
  if (Math.abs(t - Date.parse(s.ovulation)) <= DAY) return 'ovulation'
  if (t >= Date.parse(s.next) && (t - Date.parse(s.next)) / DAY < periodDays) return 'period'
  return 'none'
}

// What the partner may see, by the three separate permissions (all off by default).
export function sharedView(state, viewer) {
  const share = state.prefs?.careShare || {}
  const owner = viewer === 'a'
  return { status: owner || !!share.status, daily: owner || !!share.daily, history: owner || !!share.history }
}

export const PHASE_LABELS = { period: 'روزهای پریود', pms: 'روزهای PMS', ovulation: 'بازه‌ی تخمک‌گذاری', none: 'روزهای آرام' }
