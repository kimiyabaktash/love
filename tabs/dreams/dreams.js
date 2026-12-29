// Dreams and goals: add, edit, delete, mark as lived.
import { el } from '../../core/lib/dom.js'
import { sectionPage } from '../../core/components/page.js'
import { recordForm, disclosure } from '../../core/components/form.js'
import { recordList } from '../../core/components/record-list.js'
import { formatDate } from '../../core/lib/dates.js'

export const fields = [
  { name: 'title', label: 'رؤیا', required: true, max: 200 },
  { name: 'date', label: 'تاریخ هدف', type: 'date' }
]

export function render({ data, route }) {
  const cal = data.state.prefs.calendar
  const list = recordList({ data, collection: 'dreams', fields, empty: 'هنوز رؤیایی ثبت نشده؛ اولین آرزوی مشترک را بنویسید.',
    extraActions: d => [[d.done ? 'هنوز در راه است' : 'زندگی‌اش کردیم 💗', () => data.update('dreams', d.id, { done: !d.done })]],
    renderItem: d => [el('h3', { class: d.done ? 'dream-done' : '' }, d.done ? '💗 ' : '✨ ', d.title),
      d.date && el('p', { class: 'muted' }, formatDate(d.date, cal))] })
  return sectionPage({ ...route, subtitle: 'رؤیاهای پیشِ رو' },
    disclosure('رؤیای تازه', close => recordForm({ fields, submitLabel: 'افزودن', onSubmit: v => { data.add('dreams', { ...v, done: false }); close() }, onCancel: close })),
    list.node)
}
