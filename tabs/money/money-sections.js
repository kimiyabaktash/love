// Shopping basket, trips and saving goals (piggy bank, FHSA). Each can move its cost into the ledger once.
import { el } from '../../core/lib/dom.js'
import { card } from '../../core/components/page.js'
import { recordForm, disclosure } from '../../core/components/form.js'
import { recordList } from '../../core/components/record-list.js'
import { partnerName } from '../../core/i18n.js'
import { formatDate } from '../../core/lib/dates.js'
import { ledgerEntryFor, goalProgress, money } from './money-logic.js'

function transferAction(data, item, kind) {
  const already = data.list('expenses').some(e => e.sourceId === item.id)
  return already ? [] : [['انتقال به حساب', () => {
    const entry = ledgerEntryFor(item, kind, data.list('expenses'))
    if (entry) data.add('expenses', entry); else alert('اول مبلغ را وارد کن.')
  }]]
}

const inLedger = (data, item) => data.list('expenses').some(e => e.sourceId === item.id) && el('span', { class: 'pill' }, 'در حساب ثبت شد')

export function shopping(data) {
  const fields = [{ name: 'title', label: 'مورد', required: true, max: 200 }, { name: 'amount', label: 'مبلغ', type: 'number', min: 0 },
    { name: 'currency', label: 'ارز', type: 'select', options: [['CAD', 'دلار کانادا'], ['IRR', 'ریال'], ['USD', 'دلار آمریکا']] }]
  return [disclosure('افزودن به سبد ما', close => recordForm({ fields, onSubmit: v => { data.add('shopping', { ...v, bought: false }); close() }, onCancel: close })),
    recordList({ data, collection: 'shopping', fields, empty: 'سبد خالی است 🛍️',
      extraActions: s => [[s.bought ? 'هنوز نخریدیم' : 'خریدیم ✓', () => data.update('shopping', s.id, { bought: !s.bought })], ...transferAction(data, s, 'shopping')],
      renderItem: s => [el('h3', { class: s.bought ? 'is-bought' : '' }, s.title), s.amount != null && el('p', {}, money(s.amount, s.currency)), inLedger(data, s)] }).node]
}

export function trips(data) {
  const cal = data.state.prefs.calendar
  const fields = [{ name: 'title', label: 'مقصد', required: true, max: 200 }, { name: 'date', label: 'تاریخ سفر', type: 'date' },
    { name: 'amount', label: 'بودجه', type: 'number', min: 0 }, { name: 'currency', label: 'ارز', type: 'select', options: [['CAD', 'دلار کانادا'], ['IRR', 'ریال'], ['USD', 'دلار آمریکا']] },
    { name: 'packing', label: 'چمدان (هر مورد در یک خط)', type: 'textarea', max: 3000 }]
  return [disclosure('برنامه‌ی سفر تازه', close => recordForm({ fields, onSubmit: v => { data.add('trips', v); close() }, onCancel: close })),
    recordList({ data, collection: 'trips', fields, empty: 'هنوز سفری برنامه‌ریزی نشده ✈️', extraActions: t => transferAction(data, t, 'trips'),
      renderItem: t => [el('h3', {}, '🧳 ', t.title), el('p', { class: 'muted' }, formatDate(t.date, cal), t.amount != null ? ' · ' + money(t.amount, t.currency) : ''),
        t.packing && el('ul', { class: 'packing' }, t.packing.split('\n').filter(Boolean).map(x => el('li', {}, x))), inLedger(data, t)] }).node]
}

export function goals(data) {
  const s = data.state
  const fields = [{ name: 'title', label: 'هدف', required: true, max: 120 }, { name: 'type', label: 'نوع', type: 'select', options: [['piggy', 'قلک'], ['fhsa', 'FHSA خانه‌ی آینده'], ['adventure', 'ماجراجویی']] },
    { name: 'target', label: 'مبلغ هدف', type: 'number', required: true, min: 0 }, { name: 'currency', label: 'ارز', type: 'select', options: [['CAD', 'دلار کانادا'], ['IRR', 'ریال'], ['USD', 'دلار آمریکا']] },
    { name: 'owner', label: 'صاحب حساب', type: 'select', options: [['both', 'هر دو'], ['a', partnerName(s, 'a')], ['b', partnerName(s, 'b')]] }]
  const ledger = data.list('expenses')
  return [disclosure('تنظیم هدف تازه', close => recordForm({ fields, onSubmit: v => { data.add('goals', v); close() }, onCancel: close })),
    recordList({ data, collection: 'goals', fields, empty: 'هنوز هدفی تعیین نشده 🏡',
      renderItem: g => {
        const p = goalProgress(g, ledger)
        return [el('h3', {}, g.title), el('div', { class: 'progress', role: 'progressbar', 'aria-valuenow': p.percent, 'aria-valuemin': 0, 'aria-valuemax': 100 }, el('span', { style: `inline-size:${p.percent}%` })),
          el('p', {}, money(p.saved, g.currency), ' از ', money(g.target, g.currency), ' · مانده تا هدف ', money(p.left, g.currency)),
          goalEntry(data, g)]
      } }).node]
}

function goalEntry(data, goal) {
  const amount = el('input', { inputmode: 'decimal', 'aria-label': 'مبلغ', placeholder: 'مبلغ' })
  const add = kind => {
    const n = Number(amount.value.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    if (!Number.isFinite(n) || n <= 0) return amount.focus()
    data.add('expenses', { title: goal.title, kind: 'saving', amount: kind === 'withdraw' ? -n : n, currency: goal.currency, payer: data.state.profile.self,
      date: new Date().toISOString().slice(0, 10), note: '', goalId: goal.id })
  }
  return card({ class: 'goal-entry' }, amount,
    el('button', { type: 'button', class: 'primary-button', onclick: () => add('deposit') }, 'به قلک'),
    el('button', { type: 'button', class: 'soft-button', onclick: () => add('withdraw') }, 'برداشت از قلک'))
}
