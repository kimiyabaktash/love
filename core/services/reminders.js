// Local reminders on app open (no push while the app is closed). Each reminder fires at most once per day.
import { todayKey } from '../lib/dates.js'
import { phaseOn, sharedView, PHASE_LABELS } from '../lib/cycle.js'
import { partnerName } from '../i18n.js'

export function dueReminders(state, today = todayKey()) {
  const me = state.profile?.self
  if (!me) return []
  const out = []
  const phase = phaseOn(today, (state.cycles || []).filter(c => !c.deleted).map(c => c.date))
  if (me === 'b' && sharedView(state, 'b').status && (phase === 'period' || phase === 'pms'))
    out.push({ id: 'care-' + today, title: `${PHASE_LABELS[phase]} ${partnerName(state, 'a')}`, body: `${partnerName(state, 'a')} این روزها بیشتر از همیشه به مهربانی تو نیاز دارد؛ به یک پیام، یک لبخند و حسِ «کنارتم».` })
  for (const l of state.letters || []) if (!l.deleted && l.openAt === today && l.author !== me)
    out.push({ id: 'letter-' + l.id, title: 'نامه‌ای برای امروز باز شد 💌', body: l.title })
  for (const e of state.events || []) if (!e.deleted && e.kind !== 'work' && e.date?.slice(5) === today.slice(5) && e.repeat === 'yearly')
    out.push({ id: 'day-' + e.id + today, title: 'روز خاص ما 🎉', body: e.title })
  return out.filter(r => !state.prefs?.notified?.[r.id])
}

export async function runDailyChecks(data) {
  const s = data.state
  if (!s.prefs.notify || !('Notification' in window) || Notification.permission !== 'granted') return
  const due = dueReminders(s)
  if (!due.length) return
  const reg = await navigator.serviceWorker?.ready.catch(() => null)
  for (const r of due) reg ? reg.showNotification(r.title, { body: r.body, icon: 'public/icon-192.png', tag: r.id }) : new Notification(r.title, { body: r.body })
  data.setPref('notified', { ...s.prefs.notified, ...Object.fromEntries(due.map(r => [r.id, true])) })
}

export async function enableNotifications(data) {
  if (!('Notification' in window)) return 'unsupported'
  const result = await Notification.requestPermission()
  data.setPref('notify', result === 'granted')
  return result
}
