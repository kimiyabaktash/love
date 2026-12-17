import { useState } from 'react'
import type { BudgetEntry, BudgetKind, BudgetSetting, FhsaEntry, LocalState } from './types'

// 1.0.346.0 — held proposals 17 + 18 inside «حساب مشترک ما»:
// «بودجه‌ی زبان و مشاوره‌ی ما» (deposits, per-session cost, sessions used,
// remaining balance) and «خانه‌ی آینده‌ی ما» (Ramin's FHSA progress).
// Records are keyed arrays in the shared state, so the existing record
// merge syncs them between the two phones with tombstone deletes.
// No amounts are invented: everything starts empty until they enter it.

type Person = 'Kimia' | 'Ramin'
type Currency = BudgetEntry['currency']
const CURRENCIES: Currency[] = ['تومان', 'CAD', 'USD']

export type BudgetSummary = {
  deposits: number; spent: number; balance: number; sessionsUsed: number
  sessionsLeft: number | null; otherCurrencies: { currency: Currency; balance: number }[]
}
// Balance in the budget's own currency; entries in other currencies are
// reported separately instead of being silently mixed into the total.
export function budgetSummary(entries: BudgetEntry[] | undefined, budget: BudgetKind, setting?: BudgetSetting): BudgetSummary {
  const currency = setting?.currency ?? 'تومان'
  const mine = (entries ?? []).filter(e => e.budget === budget)
  const sum = (list: BudgetEntry[]) => list.reduce((a, e) => a + e.amount, 0)
  const deposits = sum(mine.filter(e => e.kind === 'deposit' && e.currency === currency))
  const sessions = mine.filter(e => e.kind === 'session')
  const spent = sum(sessions.filter(e => e.currency === currency))
  const balance = deposits - spent
  const cost = setting?.sessionCost ?? 0
  const others = CURRENCIES.filter(c => c !== currency).map(c => ({
    currency: c,
    balance: sum(mine.filter(e => e.kind === 'deposit' && e.currency === c)) - sum(mine.filter(e => e.kind === 'session' && e.currency === c)),
  })).filter(o => o.balance !== 0)
  return {
    deposits, spent, balance, sessionsUsed: sessions.length,
    sessionsLeft: cost > 0 ? Math.max(0, Math.floor(balance / cost)) : null,
    otherCurrencies: others,
  }
}

export function fhsaSummary(entries: FhsaEntry[] | undefined, goal: number, currency: Currency) {
  const contributed = (entries ?? []).filter(e => e.currency === currency).reduce((a, e) => a + e.amount, 0)
  const other = (entries ?? []).filter(e => e.currency !== currency).length
  return {
    contributed,
    remaining: Math.max(0, goal - contributed),
    percent: goal > 0 ? Math.min(100, Math.round((contributed / goal) * 100)) : 0,
    otherCurrencyCount: other,
  }
}

type Update = (fn: (state: LocalState) => LocalState) => void
type Props = { data: LocalState; profile: Person; language: 'fa' | 'en'; update: Update }

const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export default function SharedBudgets({ data, profile, language, update }: Props) {
  const fa = language === 'fa'
  const tr = (a: string, b: string) => fa ? a : b
  const num = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en-CA')
  const money = (v: number, c: Currency) => `${num(v)} ${c}`
  const dateText = (key: string) => fa
    ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(key + 'T12:00:00'))
    : new Intl.DateTimeFormat('en-CA', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(key + 'T12:00:00'))

  const [openForm, setOpenForm] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayKey())
  const [by, setBy] = useState<Person>(profile)
  const [currency, setCurrency] = useState<Currency>('تومان')
  const [note, setNote] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [costDraft, setCostDraft] = useState<Record<string, string>>({})
  const [goalDraft, setGoalDraft] = useState('')
  const [goalCurrency, setGoalCurrency] = useState<Currency>(data.fhsaGoal?.currency ?? 'CAD')

  const settingOf = (budget: BudgetKind) => (data.budgetSettings ?? []).find(s => s.id === budget)
  const startForm = (key: string, defaults: Partial<{ amount: string; currency: Currency; by: Person; date: string; note: string; editingId: string | null }> = {}) => {
    setOpenForm(openForm === key && !defaults.editingId ? null : key)
    setAmount(defaults.amount ?? ''); setDate(defaults.date ?? todayKey())
    setBy(defaults.by ?? profile); setCurrency(defaults.currency ?? 'تومان')
    setNote(defaults.note ?? ''); setEditingId(defaults.editingId ?? null)
  }
  const closeForm = () => { setOpenForm(null); setEditingId(null); setAmount(''); setNote('') }

  const saveBudgetEntry = (budget: BudgetKind, kind: BudgetEntry['kind']) => {
    const value = Number(amount.replace(/[,٬\s]/g, ''))
    if (!value || value <= 0 || !date) return
    const now = new Date().toISOString()
    update(old => {
      const list = old.budgetEntries ?? []
      if (editingId) return { ...old, budgetEntries: list.map(e => e.id === editingId ? { ...e, amount: value, currency, date, by, note: note.trim() || undefined, updatedAt: now } : e) }
      return { ...old, budgetEntries: [{ id: crypto.randomUUID(), budget, kind, amount: value, currency, date, by, note: note.trim() || undefined, createdAt: now, updatedAt: now }, ...list] }
    })
    closeForm()
  }
  const deleteBudgetEntry = (entry: BudgetEntry) => {
    if (!window.confirm(tr('این مورد از بودجه حذف شود؟', 'Delete this budget entry?'))) return
    update(old => ({ ...old, budgetEntries: (old.budgetEntries ?? []).filter(e => e.id !== entry.id) }))
  }
  const saveSessionCost = (budget: BudgetKind) => {
    const setting = settingOf(budget)
    const value = Number((costDraft[budget] ?? '').replace(/[,٬\s]/g, ''))
    if (Number.isNaN(value) || value < 0) return
    const now = new Date().toISOString()
    update(old => ({
      ...old,
      budgetSettings: [...(old.budgetSettings ?? []).filter(s => s.id !== budget),
        { id: budget, sessionCost: value, currency: setting?.currency ?? 'تومان', createdAt: setting?.createdAt ?? now, updatedAt: now }],
    }))
    setCostDraft(d => ({ ...d, [budget]: '' }))
  }
  const setBudgetCurrency = (budget: BudgetKind, next: Currency) => {
    const setting = settingOf(budget); const now = new Date().toISOString()
    update(old => ({
      ...old,
      budgetSettings: [...(old.budgetSettings ?? []).filter(s => s.id !== budget),
        { id: budget, sessionCost: setting?.sessionCost ?? 0, currency: next, createdAt: setting?.createdAt ?? now, updatedAt: now }],
    }))
  }

  const goal = data.fhsaGoal?.goal ?? 0
  const fhsaCurrency = data.fhsaGoal?.currency ?? 'CAD'
  const fhsa = fhsaSummary(data.fhsaEntries, goal, fhsaCurrency)
  const saveGoal = () => {
    const value = Number(goalDraft.replace(/[,٬\s]/g, ''))
    if (Number.isNaN(value) || value < 0) return
    update(old => ({ ...old, fhsaGoal: { goal: value, currency: goalCurrency, updatedAt: new Date().toISOString() } }))
    setGoalDraft(''); setOpenForm(null)
  }
  const saveFhsaEntry = () => {
    const value = Number(amount.replace(/[,٬\s]/g, ''))
    if (!value || value <= 0 || !date) return
    const now = new Date().toISOString()
    update(old => {
      const list = old.fhsaEntries ?? []
      if (editingId) return { ...old, fhsaEntries: list.map(e => e.id === editingId ? { ...e, amount: value, currency, date, note: note.trim() || undefined, updatedAt: now } : e) }
      return { ...old, fhsaEntries: [{ id: crypto.randomUUID(), amount: value, currency, date, note: note.trim() || undefined, createdAt: now, updatedAt: now }, ...list] }
    })
    closeForm()
  }
  const deleteFhsaEntry = (entry: FhsaEntry) => {
    if (!window.confirm(tr('این واریزی FHSA حذف شود؟', 'Delete this FHSA contribution?'))) return
    update(old => ({ ...old, fhsaEntries: (old.fhsaEntries ?? []).filter(e => e.id !== entry.id) }))
  }

  const entryForm = (key: string, onSave: () => void, withBy: boolean) => openForm === key && <div className="sb-form">
    <div className="sb-form-row">
      <label>{tr('مبلغ', 'Amount')}<input type="number" min="0" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder={tr('مبلغ واقعی', 'Actual amount')} /></label>
      <label>{tr('ارز', 'Currency')}<select value={currency} onChange={e => setCurrency(e.target.value as Currency)}>{CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}</select></label>
    </div>
    <div className="sb-form-row">
      <label>{tr('تاریخ', 'Date')}<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
      {withBy && <label>{tr('توسط', 'By')}<select value={by} onChange={e => setBy(e.target.value as Person)}><option value="Kimia">🩷 {tr('کیمیا', 'Kimia')}</option><option value="Ramin">🩵 {tr('رامین', 'Ramin')}</option></select></label>}
    </div>
    <label>{tr('یادداشت (اختیاری)', 'Note (optional)')}<input value={note} onChange={e => setNote(e.target.value)} maxLength={120} /></label>
    <div className="sb-form-actions">
      <button type="button" className="primary-button" disabled={!Number(amount.replace(/[,٬\s]/g, '')) || !date} onClick={onSave}>{editingId ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت', 'Save')}</button>
      <button type="button" className="soft-button" onClick={closeForm}>{tr('بستن', 'Close')}</button>
    </div>
  </div>

  const budgetCard = (budget: BudgetKind, title: string, icon: string) => {
    const setting = settingOf(budget)
    const cur = setting?.currency ?? 'تومان'
    const s = budgetSummary(data.budgetEntries, budget, setting)
    const entries = (data.budgetEntries ?? []).filter(e => e.budget === budget).slice().sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    return <article className={'sb-card sb-' + budget} key={budget}>
      <h5>{icon} {title}</h5>
      <div className="sb-balance"><small>{tr('مانده', 'Remaining')}</small><strong>{money(s.balance, cur)}</strong>
        {s.sessionsLeft !== null && <span>{tr('تقریباً', 'About')} {num(s.sessionsLeft)} {tr('جلسه‌ی دیگر', 'more sessions')}</span>}
      </div>
      <div className="sb-stats">
        <div><small>{tr('کل واریزی‌ها', 'Total deposits')}</small><b>{money(s.deposits, cur)}</b></div>
        <div><small>{tr('جلسه‌های برگزارشده', 'Sessions held')}</small><b>{num(s.sessionsUsed)}</b></div>
        <div><small>{tr('هزینه‌ی جلسه‌ها', 'Session spending')}</small><b>{money(s.spent, cur)}</b></div>
      </div>
      {s.otherCurrencies.map(o => <p className="sb-other" key={o.currency}>{tr('مانده با ارز دیگر', 'Balance in another currency')}: {money(o.balance, o.currency)}</p>)}
      <div className="sb-cost-row">
        <label>{tr('هزینه‌ی هر جلسه', 'Cost per session')}
          <span className="sb-cost-inputs">
            <input type="number" min="0" inputMode="decimal" value={costDraft[budget] ?? (setting?.sessionCost ? String(setting.sessionCost) : '')} onChange={e => setCostDraft(d => ({ ...d, [budget]: e.target.value }))} placeholder={tr('هنوز تنظیم نشده', 'Not set yet')} />
            <select aria-label={tr('ارز بودجه', 'Budget currency')} value={cur} onChange={e => setBudgetCurrency(budget, e.target.value as Currency)}>{CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}</select>
            <button type="button" className="soft-button" onClick={() => saveSessionCost(budget)}>{tr('ذخیره', 'Save')}</button>
          </span>
        </label>
      </div>
      <div className="sb-actions">
        <button type="button" className="primary-button" onClick={() => startForm(budget + '-deposit', { currency: cur })}>＋ {tr('ثبت واریزی', 'Add deposit')}</button>
        <button type="button" className="soft-button" onClick={() => startForm(budget + '-session', { currency: cur, amount: setting?.sessionCost ? String(setting.sessionCost) : '' })}>✓ {tr('ثبت جلسه', 'Record session')}</button>
      </div>
      {entryForm(budget + '-deposit', () => saveBudgetEntry(budget, 'deposit'), true)}
      {entryForm(budget + '-session', () => saveBudgetEntry(budget, 'session'), false)}
      {entries.length === 0
        ? <p className="sb-empty">{tr('هنوز چیزی ثبت نشده؛ اولین واریزی را همین‌جا وارد کنید 🌸', 'Nothing recorded yet; add the first deposit here 🌸')}</p>
        : <details className="sb-history"><summary>{tr('تاریخچه‌ی واریزی‌ها و جلسه‌ها', 'Deposits & sessions history')} ({num(entries.length)})</summary>
          <ul>{entries.map(e => <li key={e.id} className={e.kind === 'deposit' ? 'is-deposit' : 'is-session'}>
            <span>{e.kind === 'deposit' ? '＋ ' + tr('واریزی', 'Deposit') : '✓ ' + tr('جلسه', 'Session')}{e.by ? ' · ' + (e.by === 'Kimia' ? '🩷 ' + tr('کیمیا', 'Kimia') : '🩵 ' + tr('رامین', 'Ramin')) : ''}<small>{dateText(e.date)}{e.note ? ' · ' + e.note : ''}</small></span>
            <b>{money(e.amount, e.currency)}</b>
            <button type="button" className="sb-mini" onClick={() => startForm(budget + '-' + e.kind, { amount: String(e.amount), currency: e.currency, by: e.by ?? profile, date: e.date, note: e.note ?? '', editingId: e.id })}>{tr('ویرایش', 'Edit')}</button>
            <button type="button" className="sb-mini danger" onClick={() => deleteBudgetEntry(e)}>{tr('حذف', 'Delete')}</button>
          </li>)}</ul>
        </details>}
    </article>
  }

  const fhsaEntries = (data.fhsaEntries ?? []).slice().sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
  return <section className="sb-section" aria-label={tr('بودجه‌ی زبان و مشاوره و خانه‌ی آینده‌ی ما', 'Language & counseling budget and our future home')}>
    <h4>🌱 {tr('بودجه‌ی زبان و مشاوره‌ی ما', 'Our language & counseling budget')}</h4>
    <div className="sb-grid">
      {budgetCard('language', tr('بودجه‌ی زبان', 'Language budget'), '🗣️')}
      {budgetCard('counseling', tr('بودجه‌ی مشاوره', 'Counseling budget'), '🕊️')}
    </div>

    <article className="sb-card sb-home">
      <h5>🏡 {tr('خانه‌ی آینده‌ی ما', 'Our future home')}</h5>
      <p className="sb-home-sub">{tr('پیشرفت FHSA رامین 🩵', 'Ramin’s FHSA progress 🩵')}</p>
      {goal <= 0 && fhsaEntries.length === 0
        ? <p className="sb-empty">{tr('هنوز هدفی تنظیم نشده؛ مبلغ هدف FHSA رامین را وارد کنید تا پیشرفت خانه‌مان دیده شود 🏡', 'No goal set yet; enter Ramin’s FHSA goal to see our home progress 🏡')}</p>
        : <>
          <div className="sb-progress" role="progressbar" aria-valuenow={fhsa.percent} aria-valuemin={0} aria-valuemax={100} aria-label={tr('پیشرفت FHSA رامین', 'Ramin FHSA progress')}>
            <span style={{ width: fhsa.percent + '%' }} />
          </div>
          <p className="sb-home-percent"><strong>{num(fhsa.percent)}٪</strong> {tr('از هدف', 'of the goal')}</p>
          <div className="sb-stats">
            <div><small>{tr('واریزشده', 'Contributed')}</small><b>{money(fhsa.contributed, fhsaCurrency)}</b></div>
            <div><small>{tr('هدف', 'Goal')}</small><b>{goal > 0 ? money(goal, fhsaCurrency) : '—'}</b></div>
            <div><small>{tr('مانده تا هدف', 'Left to goal')}</small><b>{goal > 0 ? money(fhsa.remaining, fhsaCurrency) : '—'}</b></div>
          </div>
          {fhsa.otherCurrencyCount > 0 && <p className="sb-other">{num(fhsa.otherCurrencyCount)} {tr('واریزی با ارز دیگر در تاریخچه هست و در این جمع نیامده است.', 'contribution(s) in another currency are in the history and not counted here.')}</p>}
        </>}
      <div className="sb-actions">
        <button type="button" className="primary-button" onClick={() => startForm('fhsa-entry', { currency: fhsaCurrency })}>＋ {tr('ثبت واریزی FHSA', 'Add FHSA contribution')}</button>
        <button type="button" className="soft-button" onClick={() => { setOpenForm(openForm === 'fhsa-goal' ? null : 'fhsa-goal'); setGoalDraft(goal ? String(goal) : ''); setGoalCurrency(fhsaCurrency) }}>{goal > 0 ? tr('ویرایش هدف', 'Edit goal') : tr('تنظیم هدف', 'Set goal')}</button>
      </div>
      {entryForm('fhsa-entry', saveFhsaEntry, false)}
      {openForm === 'fhsa-goal' && <div className="sb-form">
        <div className="sb-form-row">
          <label>{tr('مبلغ هدف FHSA رامین', 'Ramin’s FHSA goal amount')}<input type="number" min="0" inputMode="decimal" value={goalDraft} onChange={e => setGoalDraft(e.target.value)} placeholder={tr('مبلغ واقعی هدف', 'Actual goal amount')} /></label>
          <label>{tr('ارز', 'Currency')}<select value={goalCurrency} onChange={e => setGoalCurrency(e.target.value as Currency)}>{CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}</select></label>
        </div>
        <div className="sb-form-actions">
          <button type="button" className="primary-button" disabled={!Number(goalDraft.replace(/[,٬\s]/g, ''))} onClick={saveGoal}>{tr('ذخیره‌ی هدف', 'Save goal')}</button>
          <button type="button" className="soft-button" onClick={() => setOpenForm(null)}>{tr('بستن', 'Close')}</button>
        </div>
      </div>}
      {fhsaEntries.length > 0 && <details className="sb-history"><summary>{tr('تاریخچه‌ی واریزی‌های FHSA', 'FHSA contributions history')} ({num(fhsaEntries.length)})</summary>
        <ul>{fhsaEntries.map(e => <li key={e.id} className="is-deposit">
          <span>🏡 {tr('واریزی', 'Contribution')}<small>{dateText(e.date)}{e.note ? ' · ' + e.note : ''}</small></span>
          <b>{money(e.amount, e.currency)}</b>
          <button type="button" className="sb-mini" onClick={() => startForm('fhsa-entry', { amount: String(e.amount), currency: e.currency, date: e.date, note: e.note ?? '', editingId: e.id })}>{tr('ویرایش', 'Edit')}</button>
          <button type="button" className="sb-mini danger" onClick={() => deleteFhsaEntry(e)}>{tr('حذف', 'Delete')}</button>
        </li>)}</ul>
      </details>}
    </article>
  </section>
}
