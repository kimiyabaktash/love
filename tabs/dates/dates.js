// Calendar: month grid, shared events, period/PMS with permissions, work with weekly exceptions, daily tasks.
import { el } from '../../core/lib/dom.js'
import { sectionPage, subTabs, card } from '../../core/components/page.js'
import { recordForm, disclosure } from '../../core/components/form.js'
import { recordList } from '../../core/components/record-list.js'
import { formatDate, todayKey } from '../../core/lib/dates.js'
import { cycleStats, phaseOn, sharedView, PHASE_LABELS } from '../../core/lib/cycle.js'
import { partnerName } from '../../core/i18n.js'
import { monthGrid } from './month-grid.js'
import { eventsOn, skipOccurrence } from './recurrence.js'

let tab = 'shared', selected = todayKey()
const TABS = [['shared', 'رویداد دونفره'], ['period', 'پریود و PMS'], ['work', 'کار و جلسه'], ['tasks', 'کارهای روزانه']]
const eventFields = [{ name: 'title', label: 'عنوان', required: true, max: 200 }, { name: 'date', label: 'تاریخ', type: 'date' },
  { name: 'repeat', label: 'تکرار', type: 'select', options: [['none', 'بدون تکرار'], ['weekly', 'هر هفته'], ['yearly', 'هر سال']] },
  { name: 'until', label: 'تاریخ پایان تکرار (اختیاری)', type: 'date', blank: true }, { name: 'note', label: 'یادداشت', type: 'textarea' }]
const cycleFields = [{ name: 'date', label: 'تاریخ واقعی شروع', type: 'date' }, { name: 'note', label: 'حس و حال', type: 'textarea' }]
const taskFields = [{ name: 'title', label: 'کار', required: true, max: 200 }, { name: 'date', label: 'تاریخ', type: 'date' }]

export function render({ data, route, refresh }) {
  const s = data.state, cal = s.prefs.calendar
  const events = data.list('events')
  const header = card({ class: 'day-card' },
    el('div', { class: 'cal-switch', role: 'group', 'aria-label': 'تقویم' },
      [['shamsi', 'شمسی'], ['gregorian', 'میلادی']].map(([id, l]) => el('button', { type: 'button', 'aria-pressed': String(cal === id), onclick: () => data.setPref('calendar', id) }, l)),
      el('button', { type: 'button', onclick: () => { selected = todayKey(); refresh() } }, '📍 امروز')),
    el('h2', {}, formatDate(selected, cal)),
    el('p', { class: 'muted' }, 'قمری: ', formatDate(selected, 'hijri')),
    el('p', { class: 'muted', dir: 'ltr' }, formatDate(selected, 'gregorian')))
  const kindOf = e => e.kind || 'shared'
  const marked = day => tab === 'tasks' ? data.list('tasks').some(t => t.date === day) : eventsOn(events.filter(e => kindOf(e) === (tab === 'period' ? 'shared' : tab)), day).length > 0
  const grid = monthGrid({ selected, calendar: cal, marked, onPick: d => { selected = d; refresh() } })
  const body = { period: () => period(data, cal), tasks: () => tasks(data, cal) }[tab]?.() ?? eventsTab(data, cal, tab, kindOf)
  return sectionPage({ ...route }, header, subTabs(TABS, tab, id => { tab = id; refresh() }), grid, body)
}

function eventsTab(data, cal, kind, kindOf) {
  const mine = data.list('events').filter(e => kindOf(e) === kind)
  const today = eventsOn(mine, selected)
  return [disclosure(kind === 'work' ? 'ثبت کار یا جلسه' : 'ثبت رویداد تازه', close => recordForm({ fields: eventFields, initial: { date: selected, repeat: kind === 'work' ? 'weekly' : 'none' },
      onSubmit: v => { data.add('events', { ...v, kind, exceptions: [] }); close() }, onCancel: close })),
    el('h3', {}, 'برنامه‌های این روز ', el('span', { class: 'pill' }, today.length.toLocaleString('fa-IR'))),
    today.length ? today.map(e => card({ class: 'occurrence' }, el('b', {}, e.title),
      e.repeat === 'weekly' && el('button', { type: 'button', class: 'soft-button', onclick: () => data.update('events', e.id, skipOccurrence(e, selected)) }, 'این هفته برگزار نمی‌شود')))
      : el('p', { class: 'muted' }, 'برای این روز هنوز برنامه‌ای ثبت نشده.'),
    el('h3', {}, kind === 'work' ? 'همه‌ی کارها' : 'همه‌ی رویدادها'),
    recordList({ data, collection: 'events', fields: eventFields, empty: 'رویدادی ثبت نشده است.', filter: e => kindOf(e) === kind,
      sort: (x, y) => x.date.localeCompare(y.date),
      renderItem: e => [el('h3', {}, e.title), el('p', { class: 'muted' }, formatDate(e.date, cal), e.repeat !== 'none' ? (e.repeat === 'weekly' ? ' · هر هفته' : ' · هر سال') : '',
        e.exceptions?.length ? ` · ${e.exceptions.length.toLocaleString('fa-IR')} استثنا` : ''), e.note && el('p', {}, e.note)] }).node]
}

function period(data, cal) {
  const s = data.state, me = s.profile.self, view = sharedView(s, me)
  const starts = data.list('cycles').map(c => c.date)
  const stats = cycleStats(starts)
  const phase = phaseOn(selected, starts)
  const out = []
  if (me === 'a') out.push(permissions(data))
  if (!view.status) return [...out, card({}, el('p', { class: 'muted' }, `${partnerName(s, 'a')} هنوز اشتراک وضعیت چرخه را روشن نکرده است.`))]
  out.push(card({ class: 'cycle-card phase-' + phase }, el('h3', {}, PHASE_LABELS[phase]),
    stats.last ? [el('p', {}, 'میانگین طول چرخه: ', stats.length.toLocaleString('fa-IR'), ' روز'),
      el('p', {}, 'احتمال PMS از: ', formatDate(stats.pms, cal)), el('p', {}, 'بازه‌ی تخمک‌گذاری حدود: ', formatDate(stats.ovulation, cal)),
      el('p', {}, 'احتمال شروع پریود: ', formatDate(stats.next, cal)), el('p', { class: 'muted' }, 'پیش‌بینی تقریبی است، نه توصیه‌ی پزشکی.')]
      : el('p', { class: 'muted' }, 'با ثبت تاریخ شروع، پیش‌بینی ساخته می‌شود.'),
    (phase === 'pms' || phase === 'period') && careNote(s, me)))
  if (me === 'a') out.push(disclosure('ثبت شروع پریود', close => recordForm({ fields: cycleFields, initial: { date: selected }, onSubmit: v => { data.add('cycles', v); close() }, onCancel: close })))
  if (view.history) out.push(recordList({ data, collection: 'cycles', fields: cycleFields, empty: 'هنوز دوره‌ای ثبت نشده.', sort: (x, y) => y.date.localeCompare(x.date),
    renderItem: c => [el('h3', {}, formatDate(c.date, cal)), view.daily && c.note && el('p', {}, c.note)] }).node)
  return out
}

function careNote(s, me) {
  return me === 'a'
    ? el('p', { class: 'care-note' }, 'این روزها با خودت مهربان باش؛ هر چه لازم داری را بی‌تعارف بگو 💗')
    : el('div', { class: 'care-note' }, el('p', {}, `${partnerName(s, 'a')} این روزها بیشتر از همیشه به مهربانی تو نیاز دارد؛ به یک پیام، یک لبخند و حسِ «کنارتم».`),
        el('a', { class: 'primary-button link-button', href: '#shared' }, `برای ${partnerName(s, 'a')} بنویسم 💗`))
}

function permissions(data) {
  const share = data.state.prefs.careShare
  const row = (key, label) => el('label', { class: 'choice' }, el('input', { type: 'checkbox', checked: !!share[key],
    onchange: e => data.setPref('careShare', { ...share, [key]: e.target.checked }) }), el('span', {}, label))
  return card({ class: 'permissions' }, el('h3', {}, 'اجازه‌های اشتراک'),
    el('div', { class: 'choice-row' }, row('status', 'وضعیت چرخه'), row('daily', 'حال روزانه'), row('history', 'تاریخچه‌ی کامل')),
    el('p', { class: 'muted' }, 'هر اجازه جداست و پیش‌فرض خاموش است.'))
}

function tasks(data, cal) {
  const today = data.list('tasks').filter(t => t.date === selected)
  const done = today.filter(t => t.done).length
  return [el('h3', {}, 'کارهای این روز ', el('span', { class: 'pill' }, `${done.toLocaleString('fa-IR')} از ${today.length.toLocaleString('fa-IR')} انجام شد`)),
    disclosure('افزودن کار', close => recordForm({ fields: taskFields, initial: { date: selected }, onSubmit: v => { data.add('tasks', { ...v, done: false }); close() }, onCancel: close })),
    recordList({ data, collection: 'tasks', fields: taskFields, empty: 'امروز کاری ثبت نشده 🌿', filter: t => t.date === selected,
      extraActions: t => [[t.done ? 'انجام‌نشده کن' : 'انجام شد ✓', () => data.update('tasks', t.id, { done: !t.done })]],
      renderItem: t => el('label', { class: 'task' + (t.done ? ' is-done' : '') }, el('input', { type: 'checkbox', checked: !!t.done, onchange: () => data.update('tasks', t.id, { done: !t.done }) }), ' ', t.title) }).node]
}
