// 1.0.353.0 — last-seen presence («رامین و کیمیا کی توی اپ بودند»).
// Each phone stamps its own profile's last-seen time into synced state;
// merge keeps the newest per person. No server/push: it travels with
// Drive sync, so «آنلاین» means "seen in the app within the last few
// minutes as of the last sync", never a live socket.
export type Presence = Partial<Record<'Kimia' | 'Ramin', string>>

export const PRESENCE_ONLINE_MS = 6 * 60 * 1000

export function mergePresence(a: Presence | undefined, b: Presence | undefined): Presence {
  const out: Presence = {}
  for (const person of ['Kimia', 'Ramin'] as const) {
    const candidates = [a?.[person], b?.[person]]
      .filter((v): v is string => typeof v === 'string' && Number.isFinite(new Date(v).getTime()))
    if (candidates.length) out[person] = candidates.sort((x, y) => new Date(y).getTime() - new Date(x).getTime())[0]
  }
  return out
}

export function isOnlinePresence(iso: string | undefined, nowMs: number): boolean {
  if (!iso) return false
  const t = new Date(iso).getTime()
  return Number.isFinite(t) && nowMs - t >= 0 && nowMs - t <= PRESENCE_ONLINE_MS
}

const faDigits = (v: string | number) => String(v).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d])

// «آخرین بار …» friendly relative text in the viewer's timezone.
export function lastSeenText(iso: string | undefined, nowMs: number, fa: boolean): string {
  if (!iso || !Number.isFinite(new Date(iso).getTime())) return fa ? 'هنوز ثبت نشده' : 'not recorded yet'
  const then = new Date(iso)
  const minutes = Math.max(0, Math.floor((nowMs - then.getTime()) / 60000))
  const clock = new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(then)
  if (minutes < 1) return fa ? 'همین حالا' : 'just now'
  if (minutes < 60) return fa ? faDigits(minutes) + ' دقیقه پیش' : minutes + ' min ago'
  const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
  const today = dayKey(new Date(nowMs))
  const yesterday = dayKey(new Date(nowMs - 86400000))
  if (dayKey(then) === today) return fa ? 'امروز ساعت ' + clock : 'today at ' + clock
  if (dayKey(then) === yesterday) return fa ? 'دیروز ساعت ' + clock : 'yesterday at ' + clock
  const date = new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(then)
  return date
}
