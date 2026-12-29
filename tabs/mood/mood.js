// Mood check-in: several feelings, energy and needs; one list ordered by score.
import { el } from '../../core/lib/dom.js'
import { sectionPage, card } from '../../core/components/page.js'
import { recordForm, disclosure } from '../../core/components/form.js'
import { recordList } from '../../core/components/record-list.js'
import { partnerName, heartOf } from '../../core/i18n.js'
import { formatDate } from '../../core/lib/dates.js'
import { MOOD_OPTIONS, optionById, scoreOf, latestBy, weeklyAverage } from '../../core/lib/mood.js'

export const fields = [
  { name: 'feelings', label: 'الان چه حسی داری؟', type: 'choices', options: MOOD_OPTIONS.map(([id, l, , e]) => [id, `${e} ${l}`]) },
  { name: 'energy', label: 'انرژی امروز', type: 'select', options: [['5', 'خیلی زیاد'], ['4', 'خوب'], ['3', 'معمولی'], ['2', 'کم'], ['1', 'خیلی کم']] },
  { name: 'needs', label: 'امروز لازم دارم', max: 300 },
  { name: 'text', label: 'چند کلمه از دلت', type: 'textarea', max: 1000 }]

const withScore = v => ({ ...v, score: scoreOf(v.feelings) })

export function moodSummary(data, who) {
  const last = latestBy(data.list('moods'), who)
  return card({ class: 'mood-person tone-' + (who === 'a' ? 'pink' : 'blue') },
    el('h3', {}, heartOf(who), ' ', partnerName(data.state, who)),
    last ? [el('p', {}, (last.feelings || []).map(id => optionById(id)?.[3]).join(' '), ' ', (last.feelings || []).map(id => optionById(id)?.[1]).join('، ')),
      last.needs && el('p', { class: 'muted' }, 'لازم دارد: ', last.needs)]
      : el('p', { class: 'muted' }, 'هنوز ثبت نکرده؛ منتظر همدلت هستیم ✨'))
}

export function render({ data, route }) {
  const avg = weeklyAverage(data.list('moods'))
  const list = recordList({ data, collection: 'moods', fields, transform: withScore,
    sort: (x, y) => (y.score ?? -1) - (x.score ?? -1) || y.createdAt.localeCompare(x.createdAt), empty: 'امروز هنوز حالی ثبت نشده؛ اولین حال دل را ثبت کن 💗',
    renderItem: r => [el('h3', {}, heartOf(r.author), ' ', partnerName(data.state, r.author), r.score != null && el('span', { class: 'pill' }, ' امتیاز ', r.score.toLocaleString('fa-IR'))),
      el('p', {}, (r.feelings || []).map(id => optionById(id)).filter(Boolean).map(o => `${o[3]} ${o[1]}`).join(' · ') || '—'),
      r.needs && el('p', { class: 'muted' }, 'لازم دارم: ', r.needs), r.text && el('p', {}, r.text),
      el('p', { class: 'muted' }, formatDate(r.createdAt.slice(0, 10), data.state.prefs.calendar))] })
  return sectionPage({ ...route, subtitle: avg != null ? `حال مشترک این هفته: ${avg.toLocaleString('fa-IR')} از ۵` : 'امروز چه خبر است؟' },
    el('div', { class: 'grid-2' }, moodSummary(data, 'a'), moodSummary(data, 'b')),
    disclosure('ثبت حال امروز 💗', close => recordForm({ fields, submitLabel: 'ثبت حال من', onSubmit: v => { data.add('moods', withScore(v)); close() }, onCancel: close })),
    list.node)
}
