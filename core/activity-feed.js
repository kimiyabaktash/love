// Derived (not stored) feed of the partner's changes, computed from the record contracts.
import { COLLECTIONS } from './data.js'

export const KIND_LABELS = { moods: 'حال دل', memories: 'خاطره', albums: 'آلبوم', dreams: 'رؤیا', cards: 'کارت عشق',
  music: 'کتابخانه', events: 'رویداد تقویم', cycles: 'چرخه', expenses: 'هزینه‌ی مشترک', letters: 'نامه', quiz: 'پرسش',
  disputes: 'گفت‌وگو', wheel: 'گردونه', tasks: 'کار روزانه', fals: 'فال' }

export const KIND_ROUTES = { moods: 'mood', memories: 'memories', albums: 'memories', dreams: 'dreams', cards: 'love',
  music: 'music', events: 'dates', cycles: 'dates', expenses: 'money', letters: 'shared', quiz: 'fun', disputes: 'fun',
  wheel: 'fun', tasks: 'dates', fals: 'home' }

export function feed(state) {
  const me = state.profile?.self
  const items = []
  for (const kind of COLLECTIONS) {
    for (const r of state[kind] || []) {
      const actor = r.editedBy || r.author
      if (r.deleted || actor === me) continue
      items.push({ kind, id: r.id, actor, at: r.updatedAt, title: r.title || r.text || r.label || KIND_LABELS[kind] })
    }
  }
  return items.sort((x, y) => y.at.localeCompare(x.at))
}

export function unreadCount(state) {
  const seen = state.prefs?.reads?.[state.profile?.self] || ''
  return feed(state).filter(item => item.at > seen).length
}
