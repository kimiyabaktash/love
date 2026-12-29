// Letters: envelopes, paper, my/partner/future boxes with correct counts, locked until the open date.
import { el, asset } from '../../core/lib/dom.js'
import { sectionPage, subTabs } from '../../core/components/page.js'
import { recordForm, disclosure } from '../../core/components/form.js'
import { recordList } from '../../core/components/record-list.js'
import { partnerName, otherOf } from '../../core/i18n.js'
import { formatDate } from '../../core/lib/dates.js'
import { ENVELOPES, isLocked, boxOf, counts } from './letters-logic.js'

let box = 'all'
const fields = [{ name: 'title', label: 'عنوان پاکت', required: true, max: 120 }, { name: 'text', label: 'متن نامه', type: 'textarea', required: true, max: 20000 },
  { name: 'envelope', label: 'پاکت', type: 'select', options: ENVELOPES },
  { name: 'openAt', label: 'تاریخ باز شدن نامه (اختیاری، برای صندوق آینده)', type: 'date', blank: true }]

export function render({ data, route, refresh }) {
  const s = data.state, me = s.profile.self
  const c = counts(data.list('letters'), me)
  const label = (id, text) => [id, `${text} (${c[id].toLocaleString('fa-IR')})`]
  return sectionPage({ ...route },
    subTabs([label('all', 'همه'), label('mine', 'نامه‌های من'), label('theirs', 'نامه‌های ' + partnerName(s, otherOf(me))), label('future', 'صندوق آینده')], box, id => { box = id; refresh() }),
    disclosure('نوشتن نامه‌ی تازه', close => recordForm({ fields, onSubmit: v => { data.add('letters', v); close() }, onCancel: close })),
    recordList({ data, collection: 'letters', fields, empty: 'هنوز نامه‌ای میان ما نیست؛ اولین نامه را بنویس.',
      filter: l => box === 'all' || boxOf(l, me) === box,
      renderItem: l => letterBody(l, s) }).node)
}

function letterBody(l, s) {
  const locked = isLocked(l)
  return el('div', { class: 'letter' },
    el('img', { class: 'envelope', src: asset(l.envelope || 'envelope-everyday.webp'), alt: '' }),
    el('h3', {}, l.title), el('p', { class: 'muted' }, 'از طرف ', partnerName(s, l.author), ' · ', formatDate(l.createdAt.slice(0, 10), s.prefs.calendar)),
    locked ? el('p', { class: 'locked' }, '🔒 زمان باز شدن: ', formatDate(l.openAt, s.prefs.calendar))
      : el('details', {}, el('summary', {}, 'برای باز کردن لمس کن'), el('p', { class: 'letter-text' }, l.text)))
}
