// Shared account: card balance, deposit/withdraw/saving/tithe tiles and the ledger.
import { el, asset } from '../../core/lib/dom.js'
import { sectionPage, card, subTabs } from '../../core/components/page.js'
import { recordForm, disclosure } from '../../core/components/form.js'
import { recordList } from '../../core/components/record-list.js'
import { partnerName } from '../../core/i18n.js'
import { formatDate } from '../../core/lib/dates.js'
import { KINDS, totals, splitBy, money, monthlyHistory } from './money-logic.js'
import { shopping, trips, goals } from './money-sections.js'

let tab = 'ledger'
const TABS = [['ledger', 'حساب'], ['shopping', 'سبد ما'], ['trips', 'سفرهای ما'], ['goals', 'خانه‌ی آینده و قلک']]

const TILE_ART = { deposit: 'money-icon-deposit.webp', withdraw: 'money-icon-withdraw.webp', saving: 'money-icon-saving.webp', tithe: 'money-icon-tithe.webp' }

function fields(state) {
  return [{ name: 'title', label: 'عنوان', required: true, max: 200 }, { name: 'kind', label: 'نوع', type: 'select', options: KINDS },
    { name: 'amount', label: 'مبلغ', type: 'number', required: true, min: 0 },
    { name: 'currency', label: 'ارز', type: 'select', options: [['CAD', 'دلار کانادا'], ['IRR', 'ریال'], ['USD', 'دلار آمریکا']] },
    { name: 'payer', label: 'پرداخت‌کننده', type: 'select', options: [['a', partnerName(state, 'a')], ['b', partnerName(state, 'b')]] },
    { name: 'date', label: 'تاریخ', type: 'date' }, { name: 'note', label: 'یادداشت', type: 'textarea', max: 1000 }]
}

export function render({ data, route, refresh }) {
  const page = { ...route, subtitle: 'هزینه‌های دونفره، با منشأ روشن و بدون دوباره‌شماری.' }
  const tabs = subTabs(TABS, tab, id => { tab = id; refresh() })
  if (tab !== 'ledger') return sectionPage(page, tabs, { shopping, trips, goals }[tab](data))
  const s = data.state
  const records = data.list('expenses')
  const cur = records.find(r => r.currency === 'CAD') ? 'CAD' : records[0]?.currency || 'CAD'
  const same = records.filter(r => r.currency === cur)
  const t = totals(same)
  const f = fields(s)
  return sectionPage(page, tabs,
    card({ class: 'bank-card' }, el('img', { src: asset('bankcard-art.webp'), alt: '' }),
      el('div', { class: 'bank-text' }, el('b', {}, 'کارت مشترک ما'), el('span', {}, 'موجودی'), el('strong', {}, money(t.balance, cur)))),
    el('div', { class: 'money-tiles' }, Object.entries(TILE_ART).map(([kind, art]) => el('div', { class: 'money-tile' },
      el('img', { src: asset(art), alt: '' }), el('b', {}, KINDS.find(k => k[0] === kind)[1]), el('span', {}, money(t[kind], cur))))),
    el('div', { class: 'grid-2' }, ['a', 'b'].map(who => card({ class: 'tone-' + (who === 'a' ? 'pink' : 'blue') },
      el('p', {}, 'هزینه‌های پرداختی ', partnerName(s, who)), el('b', {}, money(splitBy(same, who), cur))))),
    disclosure('ثبت هزینه جدید', close => recordForm({ fields: f, initial: { kind: 'expense', currency: 'CAD', payer: s.profile.self },
      onSubmit: v => { data.add('expenses', v); close() }, onCancel: close })),
    monthlyHistory(same).length > 0 && card({}, el('h3', {}, 'ماه‌های گذشته'),
      monthlyHistory(same).slice(0, 6).map(([m, n]) => el('p', {}, el('span', { dir: 'ltr' }, m), ' · ', money(n, cur)))),
    el('h2', { class: 'list-title' }, 'هزینه‌های ثبت‌شده ', el('span', { class: 'pill' }, records.length.toLocaleString('fa-IR'), ' مورد')),
    recordList({ data, collection: 'expenses', fields: f, empty: 'هنوز هزینه‌ای ثبت نشده.', sort: (x, y) => y.date.localeCompare(x.date),
      renderItem: r => [el('h3', {}, r.title, ' · ', money(r.amount, r.currency)),
        el('p', { class: 'muted' }, KINDS.find(k => k[0] === r.kind)?.[1], ' · ', partnerName(s, r.payer), ' · ', formatDate(r.date, s.prefs.calendar)),
        r.note && el('p', {}, r.note)] }).node)
}
