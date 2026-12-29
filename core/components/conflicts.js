// Concurrent edits waiting for a choice. Both versions stay until someone picks one.
import { el } from '../lib/dom.js'
import { partnerName } from '../i18n.js'
import { KIND_LABELS } from '../activity-feed.js'

const FIELD = { title: 'عنوان', text: 'متن', note: 'یادداشت', date: 'تاریخ', amount: 'مبلغ', done: 'انجام', deleted: 'حذف' }
const show = v => v === true ? 'بله' : v === false ? 'نه' : v == null || v === '' ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v)

export function conflictList(data) {
  const items = data.conflicts()
  if (!items.length) return el('p', { class: 'muted' }, 'تغییر هم‌زمانی منتظر انتخاب نیست.')
  return el('ul', { class: 'conflicts' }, items.map(c => el('li', { class: 'conflict' },
    el('b', {}, KIND_LABELS[c.name] || c.name, ' · ', c.record.title || c.record.text || ''),
    c.field === 'deleted'
      ? el('p', {}, `${partnerName(data.state, c.other.by)} این را حذف کرده، ولی هم‌زمان ویرایش هم شده است.`)
      : el('p', {}, `«${FIELD[c.field] || c.field}» دو نسخه دارد:`),
    el('div', { class: 'choice-row' },
      el('button', { type: 'button', class: 'soft-button', onclick: () => data.resolveConflict(c.name, c.id, c.field, 'current') },
        c.field === 'deleted' ? 'نگه داشتن' : 'این بماند: ' + show(c.current)),
      el('button', { type: 'button', class: 'soft-button', onclick: () => data.resolveConflict(c.name, c.id, c.field, 'other') },
        c.field === 'deleted' ? 'حذف شود' : `نسخه‌ی ${partnerName(data.state, c.other.by)}: ` + show(c.other.value))))))
}
