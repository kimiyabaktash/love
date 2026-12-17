import { useState } from 'react'
import type { BudgetEntry, FhsaEntry, FundCategory, LocalState } from './types'

// 1.0.346.0 — held proposals 17 + 18 inside «حساب مشترک ما» (two separate
// language/counseling budget cards + «خانه‌ی آینده‌ی ما» FHSA progress).
// 1.0.351.0 — Kimiya redesigned 17: Ramin transfers money into her account
// and SHE manages it, spending on language, counseling or other things.
// So it is ONE unified fund «پولی که رامین فرستاده» with a single balance,
// category totals for language/counseling/other, and one history. Legacy
// two-budget records are migrated in state-normalize (sessions become
// expenses in their old category); nothing saved is lost. Records are
// keyed arrays in the shared state, so the existing record merge syncs
// them between the two phones. No amounts are invented.

type Person = 'Kimia' | 'Ramin'
type Currency = BudgetEntry['currency']
const CURRENCIES: Currency[] = ['تومان', 'CAD', 'USD']
export const FUND_CATEGORIES: FundCategory[] = ['language', 'counseling', 'other']

export type FundSummary = {
  currency: Currency; received: number; spent: number; balance: number
  byCategory: Record<FundCategory, number>
}
// One summary per currency present (mixed currencies never silently mix);
// an empty fund still reports a zero تومان summary for the card.
export function fundSummaries(entries: BudgetEntry[] | undefined): FundSummary[] {
  const list = entries ?? []
  const present = CURRENCIES.filter(c => list.some(e => e.currency === c))
  const currencies = present.length ? present : ['تومان' as Currency]
  return currencies.map(currency => {
    const mine = list.filter(e => e.currency === currency)
    const received = mine.filter(e => e.kind === 'deposit').reduce((a, e) => a + e.amount, 0)
    const expenses = mine.filter(e => e.kind !== 'deposit')
    const spent = expenses.reduce((a, e) => a + e.amount, 0)
    const byCategory: Record<FundCategory, number> = { language: 0, counseling: 0, other: 0 }
    for (const e of expenses) byCategory[e.category ?? (e.budget === 'counseling' ? 'counseling' : 'language')] += e.amount
    return { currency, received, spent, balance: received - spent, byCategory }
  })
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

export default function SharedBudgets({ data, language, update }: Props) {
  const fa = language === 'fa'
  const tr = (a: string, b: string) => fa ? a : b
  const num = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en-CA')
  const money = (v: number, c: Currency) => `${num(v)} ${c}`
  const dateText = (key: string) => fa
    ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(key + 'T12:00:00'))
    : new Intl.DateTimeFormat('en-CA', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(key + 'T12:00:00'))
  const categoryLabel = (e: BudgetEntry) => {
    const cat = e.category ?? (e.budget === 'counseling' ? 'counseling' : 'language')
    if (cat === 'language') return '🗣️ ' + tr('زبان', 'Language')
    if (cat === 'counseling') return '🕊️ ' + tr('مشاوره', 'Counseling')
    return '🌸 ' + (e.categoryLabel || tr('چیزهای دیگه', 'Other'))
  }

  const [openForm, setOpenForm] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayKey())
  const [by, setBy] = useState<Person>('Ramin')
  const [currency, setCurrency] = useState<Currency>('تومان')
  const [note, setNote] = useState('')
  const [category, setCategory] = useState<FundCategory>('language')
  const [categoryLabelDraft, setCategoryLabelDraft] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [goalDraft, setGoalDraft] = useState('')
  const [goalCurrency, setGoalCurrency] = useState<Currency>(data.fhsaGoal?.currency ?? 'CAD')

  const startForm = (key: string, defaults: Partial<{ amount: string; currency: Currency; by: Person; date: string; note: string; editingId: string | null; category: FundCategory; categoryLabel: string }> = {}) => {
    setOpenForm(openForm === key && !defaults.editingId ? null : key)
    setAmount(defaults.amount ?? ''); setDate(defaults.date ?? todayKey())
    setBy(defaults.by ?? 'Ramin'); setCurrency(defaults.currency ?? 'تومان')
    setNote(defaults.note ?? ''); setEditingId(defaults.editingId ?? null)
    setCategory(defaults.category ?? 'language'); setCategoryLabelDraft(defaults.categoryLabel ?? '')
  }
  const closeForm = () => { setOpenForm(null); setEditingId(null); setAmount(''); setNote(''); setCategoryLabelDraft('') }
  const parsedAmount = () => Number(amount.replace(/[,٬\s]/g, ''))

  const saveFundEntry = (kind: 'deposit' | 'expense') => {
    const value = parsedAmount()
    if (!value || value <= 0 || !date) return
    const now = new Date().toISOString()
    const fields = {
      kind, amount: value, currency, date, note: note.trim() || undefined, updatedAt: now,
      by: kind === 'deposit' ? by : undefined,
      category: kind === 'expense' ? category : undefined,
      categoryLabel: kind === 'expense' && category === 'other' ? (categoryLabelDraft.trim() || undefined) : undefined,
      budget: undefined,
    }
    update(old => {
      const list = old.budgetEntries ?? []
      if (editingId) return { ...old, budgetEntries: list.map(e => e.id === editingId ? { ...e, ...fields } : e) }
      return { ...old, budgetEntries: [{ id: crypto.randomUUID(), ...fields, createdAt: now }, ...list] }
    })
    closeForm()
  }
  const deleteFundEntry = (entry: BudgetEntry) => {
    if (!window.confirm(tr('این مورد از صندوق حذف شود؟', 'Delete this fund entry?'))) return
    update(old => ({ ...old, budgetEntries: (old.budgetEntries ?? []).filter(e => e.id !== entry.id) }))
  }
  const editFundEntry = (e: BudgetEntry) => startForm(e.kind === 'deposit' ? 'fund-deposit' : 'fund-expense', {
    amount: String(e.amount), currency: e.currency, by: e.by ?? 'Ramin', date: e.date, note: e.note ?? '',
    editingId: e.id, category: e.category ?? (e.budget === 'counseling' ? 'counseling' : 'language'), categoryLabel: e.categoryLabel ?? '',
  })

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
    const value = parsedAmount()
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

  const amountFields = <>
    <div className="sb-form-row">
      <label>{tr('مبلغ', 'Amount')}<input type="number" min="0" inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} placeholder={tr('مبلغ واقعی', 'Actual amount')} /></label>
      <label>{tr('ارز', 'Currency')}<select value={currency} onChange={e => setCurrency(e.target.value as Currency)}>{CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}</select></label>
    </div>
    <label>{tr('تاریخ', 'Date')}<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
  </>
  const formActions = (onSave: () => void) => <div className="sb-form-actions">
    <button type="button" className="primary-button" disabled={!parsedAmount() || !date} onClick={onSave}>{editingId ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت', 'Save')}</button>
    <button type="button" className="soft-button" onClick={closeForm}>{tr('بستن', 'Close')}</button>
  </div>

  const summaries = fundSummaries(data.budgetEntries)
  const fundEntries = (data.budgetEntries ?? []).slice().sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
  const fhsaEntries = (data.fhsaEntries ?? []).slice().sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))

  return <section className="sb-section" aria-label={tr('پولی که رامین فرستاده و خانه‌ی آینده‌ی ما', 'Money Ramin sent and our future home')}>
    <h4>🌱 {tr('بودجه‌ی در دست کیمیا', 'Budget in Kimia’s hands')}</h4>
    <article className="sb-card sb-fund">
      <h5>💗 {tr('پولی که رامین فرستاده', 'Money Ramin sent')}</h5>
      <p className="sb-home-sub">{tr('رامین به حساب کیمیا می‌فرستد و کیمیا خودش برای زبان، مشاوره یا چیزهای دیگه مدیریتش می‌کند 🩷', 'Ramin sends it to Kimia’s account and she manages it herself for language, counseling or other things 🩷')}</p>
      {summaries.map(s => <div key={s.currency} className="sb-fund-summary">
        <div className="sb-balance"><small>{tr('مانده', 'Remaining balance')}{summaries.length > 1 ? ' · ' + s.currency : ''}</small><strong>{money(s.balance, s.currency)}</strong></div>
        <div className="sb-stats">
          <div><small>{tr('کل واریزی‌های رامین', 'Total received from Ramin')}</small><b>{money(s.received, s.currency)}</b></div>
          <div><small>{tr('کل هزینه‌ها', 'Total spent')}</small><b>{money(s.spent, s.currency)}</b></div>
          <div><small>{tr('مانده', 'Remaining')}</small><b>{money(s.balance, s.currency)}</b></div>
        </div>
        <div className="sb-category-totals" aria-label={tr('هزینه‌ها به تفکیک دسته', 'Spending by category')}>
          <span>🗣️ {tr('زبان', 'Language')}: <b>{money(s.byCategory.language, s.currency)}</b></span>
          <span>🕊️ {tr('مشاوره', 'Counseling')}: <b>{money(s.byCategory.counseling, s.currency)}</b></span>
          <span>🌸 {tr('چیزهای دیگه', 'Other')}: <b>{money(s.byCategory.other, s.currency)}</b></span>
        </div>
      </div>)}
      <div className="sb-actions">
        <button type="button" className="primary-button" onClick={() => startForm('fund-deposit')}>＋ {tr('ثبت واریزی رامین', 'Record Ramin’s transfer')}</button>
        <button type="button" className="soft-button" onClick={() => startForm('fund-expense')}>− {tr('ثبت هزینه', 'Record expense')}</button>
      </div>
      {openForm === 'fund-deposit' && <div className="sb-form">
        {amountFields}
        <label>{tr('واریز توسط', 'Sent by')}<select value={by} onChange={e => setBy(e.target.value as Person)}><option value="Ramin">🩵 {tr('رامین', 'Ramin')}</option><option value="Kimia">🩷 {tr('کیمیا', 'Kimia')}</option></select></label>
        <label>{tr('یادداشت (اختیاری)', 'Note (optional)')}<input value={note} onChange={e => setNote(e.target.value)} maxLength={120} /></label>
        {formActions(() => saveFundEntry('deposit'))}
      </div>}
      {openForm === 'fund-expense' && <div className="sb-form">
        {amountFields}
        <label>{tr('دسته‌ی هزینه', 'Expense category')}
          <select value={category} onChange={e => setCategory(e.target.value as FundCategory)}>
            <option value="language">🗣️ {tr('زبان', 'Language')}</option>
            <option value="counseling">🕊️ {tr('مشاوره', 'Counseling')}</option>
            <option value="other">🌸 {tr('چیزهای دیگه', 'Other things')}</option>
          </select>
        </label>
        {category === 'other' && <label>{tr('برای چی؟ (اختیاری)', 'For what? (optional)')}<input value={categoryLabelDraft} onChange={e => setCategoryLabelDraft(e.target.value)} maxLength={60} placeholder={tr('مثلاً کتاب، کلاس، خرید…', 'e.g. book, class, shopping…')} /></label>}
        <label>{tr('یادداشت (اختیاری)', 'Note (optional)')}<input value={note} onChange={e => setNote(e.target.value)} maxLength={120} /></label>
        {formActions(() => saveFundEntry('expense'))}
      </div>}
      {fundEntries.length === 0
        ? <p className="sb-empty">{tr('هنوز چیزی ثبت نشده؛ اولین واریزی رامین را همین‌جا وارد کنید 🌸', 'Nothing recorded yet; add Ramin’s first transfer here 🌸')}</p>
        : <details className="sb-history" open><summary>{tr('تاریخچه‌ی واریزی‌ها و هزینه‌ها', 'Transfers & expenses history')} ({num(fundEntries.length)})</summary>
          <ul>{fundEntries.map(e => <li key={e.id} className={e.kind === 'deposit' ? 'is-deposit' : 'is-expense'}>
            <span>{e.kind === 'deposit'
              ? '＋ ' + tr('واریزی', 'Transfer') + ' · ' + (e.by === 'Kimia' ? '🩷 ' + tr('کیمیا', 'Kimia') : '🩵 ' + tr('رامین', 'Ramin'))
              : '− ' + tr('هزینه', 'Expense') + ' · ' + categoryLabel(e)}
              <small>{dateText(e.date)}{e.note ? ' · ' + e.note : ''}</small></span>
            <b>{e.kind === 'deposit' ? '+' : '−'}{money(e.amount, e.currency)}</b>
            <button type="button" className="sb-mini" onClick={() => editFundEntry(e)}>{tr('ویرایش', 'Edit')}</button>
            <button type="button" className="sb-mini danger" onClick={() => deleteFundEntry(e)}>{tr('حذف', 'Delete')}</button>
          </li>)}</ul>
        </details>}
    </article>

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
      {openForm === 'fhsa-entry' && <div className="sb-form">
        {amountFields}
        <label>{tr('یادداشت (اختیاری)', 'Note (optional)')}<input value={note} onChange={e => setNote(e.target.value)} maxLength={120} /></label>
        {formActions(saveFhsaEntry)}
      </div>}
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
