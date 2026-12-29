// Get to know each other, reconcile and talk, wheel of fortune.
import { el } from '../../core/lib/dom.js'
import { sectionPage, subTabs, card } from '../../core/components/page.js'
import { recordForm, disclosure } from '../../core/components/form.js'
import { recordList } from '../../core/components/record-list.js'
import { partnerName } from '../../core/i18n.js'
import { PRESET_QUESTIONS, compare, spin } from './fun-logic.js'

let tab = 'quiz'
const TABS = [['quiz', 'بهتر بشناسیم'], ['dispute', 'آشتی و گفت‌وگو'], ['wheel', 'گردونه شانس']]
const STATUS = [['pending', 'در انتظار'], ['talking', 'در حال گفتگو'], ['resolved', 'حل شد، آفرین به ما']]
const RESULT = { waiting: 'منتظر جواب هر دو نفر', match: 'هم‌نظر 💞', different: 'متفاوت؛ فرصت گفت‌وگو' }

export function render({ data, route, refresh }) {
  return sectionPage({ ...route }, subTabs(TABS, tab, id => { tab = id; refresh() }),
    tab === 'quiz' ? quiz(data) : tab === 'dispute' ? disputes(data) : wheel(data))
}

function quiz(data) {
  const s = data.state
  const fields = [{ name: 'question', label: 'سؤال', required: true, max: 300 },
    { name: 'answerA', label: 'جواب ' + partnerName(s, 'a'), max: 500 }, { name: 'answerB', label: 'جواب ' + partnerName(s, 'b'), max: 500 }]
  return [el('div', { class: 'preset-row' }, PRESET_QUESTIONS.map(q => el('button', { type: 'button', class: 'soft-button', onclick: () => data.add('quiz', { question: q, answerA: '', answerB: '' }) }, q))),
    disclosure('سؤال خودمان', close => recordForm({ fields, onSubmit: v => { data.add('quiz', v); close() }, onCancel: close })),
    recordList({ data, collection: 'quiz', fields, empty: 'یک سؤال انتخاب کنید و هر کدام جواب خودش را بنویسد.',
      renderItem: r => [el('h3', {}, r.question), el('p', {}, partnerName(s, 'a'), ': ', r.answerA || '—'), el('p', {}, partnerName(s, 'b'), ': ', r.answerB || '—'),
        el('span', { class: 'pill' }, RESULT[compare(r)])] }).node]
}

function disputes(data) {
  const fields = [{ name: 'title', label: 'موضوع اختلاف یا تصمیم', required: true, max: 300 }, { name: 'feelings', label: 'حس من', type: 'textarea', max: 2000 },
    { name: 'status', label: 'وضعیت', type: 'select', options: STATUS }]
  return [disclosure('ثبت موضوع', close => recordForm({ fields, onSubmit: v => { data.add('disputes', v); close() }, onCancel: close })),
    recordList({ data, collection: 'disputes', fields, empty: 'موضوعی ثبت نشده؛ آرامش برقرار است 🕊️',
      renderItem: r => [el('h3', {}, r.title), r.feelings && el('p', {}, r.feelings), el('span', { class: 'pill' }, STATUS.find(x => x[0] === r.status)?.[1])] }).node]
}

function wheel(data) {
  const items = data.list('wheel')
  const result = el('p', { class: 'wheel-result', role: 'status' }, items.length ? 'بچرخان تا ببینیم امروز چه کنیم' : 'اول چند آیتم اضافه کنید')
  const fields = [{ name: 'text', label: 'متن جدید آیتم', required: true, max: 120 }]
  return [card({ class: 'wheel-card' }, el('div', { class: 'wheel', 'aria-hidden': 'true' }, '🎡'), result,
      el('button', { type: 'button', class: 'primary-button', disabled: !items.length, onclick: () => { result.textContent = '✨ ' + (spin(items)?.text || '') } }, 'بچرخان')),
    disclosure('افزودن آیتم', close => recordForm({ fields, submitLabel: 'افزودن', onSubmit: v => { data.add('wheel', v); close() }, onCancel: close })),
    recordList({ data, collection: 'wheel', fields, empty: 'هنوز آیتمی نیست.', renderItem: r => el('p', {}, r.text) }).node]
}
