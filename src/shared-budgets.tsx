import { useState } from 'react'
import type { BudgetEntry, FhsaEntry, FundCategory, LocalState } from './types'
import OverflowMenu from './OverflowMenu.js'
import { Pencil, Trash2 } from 'lucide-react'

// 1.0.346.0 — held proposals 17 + 18 inside «حساب مشترک ما» (two separate
// language/counseling budget cards + «خانه‌ی آینده‌ی ما» FHSA progress).
// 1.0.351.0 — Kimiya redesigned 17: Ramin transfers money into her account
// and SHE manages it, spending on language, counseling or other things.
// So it is ONE unified fund the unified fund with a single balance,
// category totals for language/counseling/other, and one history. Legacy
// two-budget records are migrated in state-normalize (sessions become
// expenses in their old category); nothing saved is lost. Records are
// keyed arrays in the shared state, so the existing record merge syncs
// them between the two phones. No amounts are invented.
// 1.0.353.0 — Kimiya: no explanatory text; a shared bank-card look with
// موجودی inside the card and three sections واریز / برداشت / پس‌انداز.
// پس‌انداز moves money into a piggy bank (قلک, piggy icon) and can be
// taken back out; guards stop saving more than موجودی or withdrawing
// more than the piggy holds (per currency).

type Person = 'Kimia' | 'Ramin'
type Currency = BudgetEntry['currency']
const CURRENCIES: Currency[] = ['تومان', 'CAD', 'USD']
export const FUND_CATEGORIES: FundCategory[] = ['language', 'counseling', 'other']

export type FundSummary = {
  currency: Currency; received: number; spent: number; balance: number; saved: number; tithePaid: number
  byCategory: Record<FundCategory, number>
}
export type FundActionKind = 'deposit' | 'expense' | 'saving' | 'saving-withdrawal' | 'tithe'
// One summary per currency present (mixed currencies never silently mix);
// an empty fund still reports a zero تومان summary for the card.
export function fundSummaries(entries: BudgetEntry[] | undefined): FundSummary[] {
  const list = entries ?? []
  const present = CURRENCIES.filter(c => list.some(e => e.currency === c))
  const currencies = present.length ? present : ['تومان' as Currency]
  return currencies.map(currency => {
    const mine = list.filter(e => e.currency === currency)
    const received = mine.filter(e => e.kind === 'deposit').reduce((a, e) => a + e.amount, 0)
    const expenses = mine.filter(e => e.kind === 'expense' || e.kind === 'session')
    const spent = expenses.reduce((a, e) => a + e.amount, 0)
    const saved = mine.filter(e => e.kind === 'saving').reduce((a, e) => a + e.amount, 0)
      - mine.filter(e => e.kind === 'saving-withdrawal').reduce((a, e) => a + e.amount, 0)
    const tithePaid = mine.filter(e => e.kind === 'tithe').reduce((a, e) => a + e.amount, 0)
    const byCategory: Record<FundCategory, number> = { language: 0, counseling: 0, other: 0 }
    for (const e of expenses) byCategory[e.category ?? (e.budget === 'counseling' ? 'counseling' : 'language')] += e.amount
    return { currency, received, spent, saved, tithePaid, balance: received - spent - saved - tithePaid, byCategory }
  })
}

// Guards: پس‌انداز cannot exceed the spendable موجودی and برداشت از قلک
// cannot exceed what the piggy holds — per currency, ignoring the entry
// being edited so re-saving it is not blocked by itself.
export function fundActionAllowed(entries: BudgetEntry[] | undefined, kind: FundActionKind, amount: number, currency: Currency, excludeId?: string | null): boolean {
  if (!amount || amount <= 0) return false
  if (kind === 'deposit' || kind === 'expense' || kind === 'tithe') return true
  const rest = (entries ?? []).filter(e => e.id !== excludeId)
  const summary = fundSummaries(rest).find(f => f.currency === currency)
  const balance = summary?.balance ?? 0
  const saved = summary?.saved ?? 0
  return kind === 'saving' ? amount <= balance : amount <= saved
}


// ---- عشریه (tithe): one tenth of the money remaining in the account
// each Jalali month. Nothing is auto-deducted; payment is recorded by
// hand and deducts from موجودی. The month's basis is the remaining
// balance before that month's tithe payments, so paying does not shrink
// the tenth it is paying toward.
export function jalaliMonthKey(dateKey: string): string {
  const parts = new Intl.DateTimeFormat('en-u-ca-persian', { year: 'numeric', month: 'numeric' })
    .formatToParts(new Date(dateKey + 'T12:00:00'))
  const y = parts.find(p => p.type === 'year')?.value ?? '0'
  const m = (parts.find(p => p.type === 'month')?.value ?? '0').padStart(2, '0')
  return `${y}-${m}`
}
export type TitheSummary = { currency: Currency; monthKey: string; balance: number; basis: number; due: number; paid: number; remaining: number }
export function titheSummaries(entries: BudgetEntry[] | undefined, monthKey: string): TitheSummary[] {
  return fundSummaries(entries).map(f => {
    const paid = (entries ?? []).filter(e => e.kind === 'tithe' && e.currency === f.currency && jalaliMonthKey(e.date) === monthKey)
      .reduce((a, e) => a + e.amount, 0)
    const basis = Math.max(0, f.balance + paid)
    const due = Math.round(basis / 10)
    return { currency: f.currency, monthKey, balance: f.balance, basis, due, paid, remaining: Math.max(0, due - paid) }
  })
}
export type TitheMonth = { monthKey: string; currency: Currency; basis: number; due: number; paid: number }
// Past Jalali months, derived from the records: basis = cumulative
// remaining balance at that month's end plus that month's tithe paid.
export function titheHistory(entries: BudgetEntry[] | undefined, currentMonthKey: string): TitheMonth[] {
  const list = entries ?? []
  const months = [...new Set(list.map(e => jalaliMonthKey(e.date)))].filter(m => m < currentMonthKey).sort().reverse()
  const out: TitheMonth[] = []
  for (const monthKey of months) {
    const upTo = list.filter(e => jalaliMonthKey(e.date) <= monthKey)
    for (const f of fundSummaries(upTo)) {
      const paid = list.filter(e => e.kind === 'tithe' && e.currency === f.currency && jalaliMonthKey(e.date) === monthKey)
        .reduce((a, e) => a + e.amount, 0)
      const basis = Math.max(0, f.balance + paid)
      const due = Math.round(basis / 10)
      if (due > 0 || paid > 0) out.push({ monthKey, currency: f.currency, basis, due, paid })
    }
  }
  return out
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
type Props = { data: LocalState; profile: Person; language: 'fa' | 'en'; update: Update
  // 1.0.355.0: «خانه‌ی آینده‌ی ما» is its own section beside سبد ما and
  // ماجراجویی ما — part='home' renders only the FHSA card, part='fund'
  // only the bank card. Same data/forms/sync either way.
  part?: 'fund' | 'home' }

const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export function TitheIcon({ size = 30 }: { size?: number }) {
  return <svg className="sb-tithe-icon" width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="عشریه" focusable="false">
    <path d="M32 34 V20" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M32 24 C24 24 18 18 18 10 C26 10 32 15 32 24 Z" fill="#4ade80" />
    <path d="M32 20 C32 12 38 7 46 7 C46 15 40 20 32 20 Z" fill="#22c55e" />
    <path d="M8 40 C16 50 24 55 32 55 C40 55 48 50 56 40 L50 36 C44 43 38 46 32 46 C26 46 20 43 14 36 Z" fill="#fbbf24" />
    <path d="M8 40 L4 32 L14 36 Z" fill="#f59e0b" /><path d="M56 40 L60 32 L50 36 Z" fill="#f59e0b" />
  </svg>
}

// 1.0.355.0 — قلک is a clean inline SVG (Kimiya: «svg استفاده کن»):
// cute pink pig, coin slot, gold coin with a heart — no plus/cross.
export function PiggyIcon({ size = 34 }: { size?: number }) {
  return <svg className="sb-piggy-icon" width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="قلک" focusable="false">
    <path d="M10 36c-4.5-.5-6.5-4-4.8-7.6 1.3-2.7 4.6-3.2 6.3-1.2" fill="none" stroke="#ec4899" strokeWidth="3" strokeLinecap="round" />
    <rect x="19" y="50" width="6.5" height="8" rx="2.4" fill="#f472b6" />
    <rect x="39" y="50" width="6.5" height="8" rx="2.4" fill="#f472b6" />
    <ellipse cx="32" cy="39" rx="23" ry="16.5" fill="#f9a8d4" />
    <ellipse cx="28" cy="34" rx="13" ry="8" fill="#fbcfe8" opacity=".65" />
    <path d="M21 27l-3.5-9.5L28 21z" fill="#f472b6" />
    <path d="M22.4 25.4l-1.7-4.8 5 2z" fill="#fbcfe8" />
    <circle cx="49" cy="37" r="9.5" fill="#fbcfe8" />
    <ellipse cx="54" cy="38" rx="4.6" ry="5.6" fill="#f472b6" />
    <circle cx="52.6" cy="36.6" r="1.05" fill="#9d174d" /><circle cx="55.4" cy="36.6" r="1.05" fill="#9d174d" />
    <circle cx="43" cy="31.5" r="2.3" fill="#4a2545" />
    <circle cx="43.8" cy="30.7" r=".8" fill="#fff" />
    <path d="M45 44c1.6 1.3 3.8 1.3 5.4 0" fill="none" stroke="#be185d" strokeWidth="1.7" strokeLinecap="round" />
    <rect x="23" y="21.5" width="16" height="3.6" rx="1.8" fill="#9d174d" transform="rotate(-3 31 23)" />
    <circle cx="31" cy="12.5" r="7.5" fill="#fde68a" stroke="#f59e0b" strokeWidth="2.2" />
    <path d="M31 16.6c-3.4-2.2-4.5-3.8-4.5-5.4 0-1.2 1-2.1 2.1-2.1.9 0 1.9.5 2.4 1.3.5-.8 1.5-1.3 2.4-1.3 1.1 0 2.1.9 2.1 2.1 0 1.6-1.1 3.2-4.5 5.4z" fill="#d97706" />
  </svg>
}

export default function SharedBudgets({ data, language, update, part = 'fund' }: Props) {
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
  const [by, setBy] = useState<Person>('Ramin')
  const [currency, setCurrency] = useState<Currency>('تومان')
  const [note, setNote] = useState('')
  const [savingOut, setSavingOut] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [goalDraft, setGoalDraft] = useState('')
  const [goalCurrency, setGoalCurrency] = useState<Currency>(data.fhsaGoal?.currency ?? 'CAD')

  const startForm = (key: string, defaults: Partial<{ amount: string; currency: Currency; by: Person; date: string; note: string; editingId: string | null; savingOut: boolean }> = {}) => {
    setOpenForm(openForm === key && !defaults.editingId ? null : key)
    setAmount(defaults.amount ?? ''); setDate(defaults.date ?? todayKey())
    setBy(defaults.by ?? 'Ramin'); setCurrency(defaults.currency ?? 'تومان')
    setNote(defaults.note ?? ''); setEditingId(defaults.editingId ?? null)
    setSavingOut(defaults.savingOut ?? false)
  }
  const closeForm = () => { setOpenForm(null); setEditingId(null); setAmount(''); setNote('') }
  const parsedAmount = () => Number(amount.replace(/[,٬\s]/g, ''))

  const saveFundEntry = (kind: FundActionKind) => {
    const value = parsedAmount()
    if (!value || value <= 0 || !date) return
    if (!fundActionAllowed(data.budgetEntries, kind, value, currency, editingId)) return
    const now = new Date().toISOString()
    const fields = {
      kind, amount: value, currency, date, note: note.trim() || undefined, updatedAt: now,
      by: kind === 'deposit' ? by : undefined,
      // 1.0.355.0: no category selection (one balance only); category
      // fields are left untouched so old entries keep their data.
    }
    update(old => {
      const list = old.budgetEntries ?? []
      if (editingId) return { ...old, budgetEntries: list.map(e => e.id === editingId ? { ...e, ...fields } : e) }
      return { ...old, budgetEntries: [{ id: crypto.randomUUID(), ...fields, createdAt: now }, ...list] }
    })
    closeForm()
  }
  const deleteFundEntry = (entry: BudgetEntry) => {
    if (!window.confirm(tr('این مورد از کارت حذف شود؟', 'Delete this card entry?'))) return
    update(old => ({ ...old, budgetEntries: (old.budgetEntries ?? []).filter(e => e.id !== entry.id) }))
  }
  const editFundEntry = (e: BudgetEntry) => startForm(
    e.kind === 'deposit' ? 'fund-deposit' : e.kind === 'saving' || e.kind === 'saving-withdrawal' ? 'fund-saving' : e.kind === 'tithe' ? 'fund-tithe' : 'fund-expense', {
    amount: String(e.amount), currency: e.currency, by: e.by ?? 'Ramin', date: e.date, note: e.note ?? '',
    editingId: e.id,
    savingOut: e.kind === 'saving-withdrawal',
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

  const currentMonthKey = jalaliMonthKey(todayKey())
  const tithes = titheSummaries(data.budgetEntries, currentMonthKey)
  const pastTithes = titheHistory(data.budgetEntries, currentMonthKey)
  const monthName = (monthKey: string) => {
    const sample = (data.budgetEntries ?? []).find(e => jalaliMonthKey(e.date) === monthKey)
    const d = sample ? new Date(sample.date + 'T12:00:00') : new Date()
    return fa
      ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long', year: 'numeric' }).format(d)
      : new Intl.DateTimeFormat('en-u-ca-persian', { month: 'long', year: 'numeric' }).format(d)
  }
  const savingKind: FundActionKind = savingOut ? 'saving-withdrawal' : 'saving'
  const savingAllowed = fundActionAllowed(data.budgetEntries, savingKind, parsedAmount(), currency, editingId)
  const entryLabel = (e: BudgetEntry) => {
    if (e.kind === 'deposit') return '＋ ' + tr('واریز', 'Deposit') + ' · ' + (e.by === 'Kimia' ? '🩷 ' + tr('کیمیا', 'Kimia') : '🩵 ' + tr('رامین', 'Ramin'))
    if (e.kind === 'saving') return tr('پس‌انداز در قلک', 'Saved in the piggy')
    if (e.kind === 'saving-withdrawal') return tr('برداشت از قلک', 'Taken out of the piggy')
    if (e.kind === 'tithe') return '🌱 ' + tr('عشریه', 'Tithe')
    return '− ' + tr('برداشت', 'Withdrawal')
  }

  return <section className="sb-section" aria-label={part === 'home' ? tr('خانه‌ی آینده‌ی ما', 'Our future home') : tr('کارت مشترک ما', 'Our shared card')}>
    {part === 'fund' && <article className="sb-card sb-fund">
      <div className="sb-bankcard">
        <div className="sb-bankcard-top">
          <span className="sb-bankcard-title">💗 {tr('کارت مشترک ما', 'Our shared card')}</span>
          <span className="sb-bankcard-chip" aria-hidden="true" />
        </div>
        {summaries.map(sm => <div key={sm.currency} className="sb-bankcard-balance">
          <small>{tr('موجودی', 'Balance')}{summaries.length > 1 ? ' · ' + sm.currency : ''}</small>
          <strong>{money(sm.balance, sm.currency)}</strong>
        </div>)}
        <div className="sb-bankcard-names" aria-hidden="true"><span>🩷 {tr('کیمیا', 'Kimia')}</span><span>🩵 {tr('رامین', 'Ramin')}</span></div>
      </div>
      {/* 1.0.355.0 — one neat equal row under the card: واریز، برداشت،
          پس‌انداز (SVG piggy + small قلک total), عشریه. */}
      <div className="sb-actions sb-actions-four">
        <button type="button" className="primary-button" onClick={() => startForm('fund-deposit')}><span>＋ {tr('واریز', 'Deposit')}</span></button>
        <button type="button" className="soft-button" onClick={() => startForm('fund-expense')}><span>− {tr('برداشت', 'Withdraw')}</span></button>
        <button type="button" className="soft-button sb-saving-button" onClick={() => startForm('fund-saving')}><span className="sb-action-main"><PiggyIcon size={22} /> {tr('پس‌انداز', 'Save')}</span><small className="sb-saving-total">{tr('قلک', 'Piggy')}: {summaries.map(sm => money(sm.saved, sm.currency)).join(' · ')}</small></button>
        <button type="button" className="soft-button sb-tithe-button" onClick={() => startForm('fund-tithe', { amount: tithes[0]?.remaining ? String(tithes[0].remaining) : '', currency: tithes[0]?.currency ?? 'تومان' })}><span className="sb-action-main"><TitheIcon size={22} /> {tr('عشریه', 'Tithe')}</span></button>
      </div>
      {openForm === 'fund-deposit' && <div className="sb-form">
        {amountFields}
        <label>{tr('واریز توسط', 'Sent by')}<select value={by} onChange={e => setBy(e.target.value as Person)}><option value="Ramin">🩵 {tr('رامین', 'Ramin')}</option><option value="Kimia">🩷 {tr('کیمیا', 'Kimia')}</option></select></label>
        <label>{tr('یادداشت (اختیاری)', 'Note (optional)')}<input value={note} onChange={e => setNote(e.target.value)} maxLength={120} /></label>
        {formActions(() => saveFundEntry('deposit'))}
      </div>}
      {openForm === 'fund-expense' && <div className="sb-form">
        {amountFields}
        <label>{tr('یادداشت (اختیاری)', 'Note (optional)')}<input value={note} onChange={e => setNote(e.target.value)} maxLength={120} /></label>
        {formActions(() => saveFundEntry('expense'))}
      </div>}
      {openForm === 'fund-saving' && <div className="sb-form">
        <div className="sb-saving-toggle" role="group" aria-label={tr('پس‌انداز', 'Savings')}>
          <button type="button" className={!savingOut ? 'is-on' : ''} onClick={() => setSavingOut(false)}><PiggyIcon size={20} /> {tr('به قلک', 'Into the piggy')}</button>
          <button type="button" className={savingOut ? 'is-on' : ''} onClick={() => setSavingOut(true)}>{tr('برداشت از قلک', 'Out of the piggy')}</button>
        </div>
        {amountFields}
        <label>{tr('یادداشت (اختیاری)', 'Note (optional)')}<input value={note} onChange={e => setNote(e.target.value)} maxLength={120} /></label>
        {parsedAmount() > 0 && !savingAllowed && <p className="sb-guard" role="alert">{savingOut
          ? tr('این مبلغ از موجودی قلک بیشتر است', 'That is more than the piggy holds')
          : tr('این مبلغ از موجودی کارت بیشتر است 💗', 'That is more than the card balance 💗')}</p>}
        <div className="sb-form-actions">
          <button type="button" className="primary-button" disabled={!savingAllowed || !date} onClick={() => saveFundEntry(savingKind)}>{editingId ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت', 'Save')}</button>
          <button type="button" className="soft-button" onClick={closeForm}>{tr('بستن', 'Close')}</button>
        </div>
      </div>}
      {openForm === 'fund-tithe' && <div className="sb-form sb-tithe-panel">
        <div className="sb-tithe-head"><TitheIcon size={36} /><b>{tr('عشریه‌ی', 'Tithe of')} {monthName(currentMonthKey)}</b></div>
        {tithes.map(t => <div key={t.currency} className="sb-stats sb-stats-tithe">
          <div><small>{tr('مانده‌ی حساب', 'Account balance')}{tithes.length > 1 ? ' · ' + t.currency : ''}</small><b>{money(t.balance, t.currency)}</b></div>
          <div><small>{tr('عشریه‌ی این ماه (یک‌دهم)', 'This month’s tithe (one tenth)')}</small><b>{money(t.due, t.currency)}</b></div>
          <div><small>{tr('پرداخت‌شده', 'Paid')}</small><b>{money(t.paid, t.currency)}</b></div>
          <div><small>{tr('باقی‌مانده', 'Still to pay')}</small><b>{money(t.remaining, t.currency)}</b></div>
        </div>)}
        {amountFields}
        <label>{tr('گیرنده / یادداشت (اختیاری)', 'Recipient / note (optional)')}<input value={note} onChange={e => setNote(e.target.value)} maxLength={120} /></label>
        <div className="sb-form-actions">
          <button type="button" className="primary-button" disabled={!parsedAmount() || !date} onClick={() => saveFundEntry('tithe')}>{editingId ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت پرداخت عشریه', 'Record tithe payment')}</button>
          <button type="button" className="soft-button" onClick={closeForm}>{tr('بستن', 'Close')}</button>
        </div>
        {pastTithes.length > 0 && <div className="sb-tithe-history">
          <b>{tr('ماه‌های گذشته', 'Past months')}</b>
          <ul>{pastTithes.map(t => <li key={t.monthKey + t.currency}>
            <span>{monthName(t.monthKey)}</span>
            <small>{tr('مانده', 'Balance')}: {money(t.basis, t.currency)} · {tr('عشریه', 'Tithe')}: {money(t.due, t.currency)} · {tr('پرداخت‌شده', 'Paid')}: {money(t.paid, t.currency)}</small>
          </li>)}</ul>
        </div>}
      </div>}
      {summaries.map(sm => <div key={sm.currency} className="sb-fund-summary">
        <div className="sb-stats sb-stats-two">
          <div><small>{tr('کل واریزها', 'Total deposits')}</small><b>{money(sm.received, sm.currency)}</b></div>
          <div><small>{tr('کل برداشت‌ها', 'Total withdrawals')}</small><b>{money(sm.spent, sm.currency)}</b></div>
        </div>
      </div>)}
      {fundEntries.length === 0
        ? <p className="sb-empty">{tr('هنوز چیزی ثبت نشده 🌸', 'Nothing recorded yet 🌸')}</p>
        : <details className="sb-history" open><summary>{tr('تاریخچه‌ی کارت', 'Card history')} ({num(fundEntries.length)})</summary>
          <ul>{fundEntries.map(e => <li key={e.id} className={e.kind === 'deposit' || e.kind === 'saving-withdrawal' ? 'is-deposit' : e.kind === 'saving' ? 'is-saving' : e.kind === 'tithe' ? 'is-tithe' : 'is-expense'}>
            <span>{entryLabel(e)}
              <small>{dateText(e.date)}{e.note ? ' · ' + e.note : ''}</small></span>
            <b>{e.kind === 'deposit' || e.kind === 'saving-withdrawal' ? '+' : '−'}{money(e.amount, e.currency)}</b>
            <OverflowMenu id={'fund-' + e.id} label={tr('گزینه‌های این ثبت کارت', 'Card entry options')} wrapClassName="sb-menu" buttonClassName="sb-menu-button" iconSize={16}>{(close) => <>
              <button type="button" role="menuitem" onClick={() => { close(); editFundEntry(e) }}><Pencil size={15} />{tr('ویرایش', 'Edit')}</button>
              <button type="button" role="menuitem" className="danger" onClick={() => { close(); deleteFundEntry(e) }}><Trash2 size={15} />{tr('حذف', 'Delete')}</button>
            </>}</OverflowMenu>
          </li>)}</ul>
        </details>}
    </article>}

    {part === 'home' && <article className="sb-card sb-home">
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
        {goal > 0
          ? <OverflowMenu id="fhsa-goal-menu" label={tr('گزینه‌های هدف خانه', 'Home goal options')} wrapClassName="sb-menu" buttonClassName="sb-menu-button" iconSize={16}>{(close) => <button type="button" role="menuitem" onClick={() => { close(); setOpenForm(openForm === 'fhsa-goal' ? null : 'fhsa-goal'); setGoalDraft(String(goal)); setGoalCurrency(fhsaCurrency) }}><Pencil size={15} />{tr('ویرایش هدف', 'Edit goal')}</button>}</OverflowMenu>
          : <button type="button" className="soft-button" onClick={() => { setOpenForm(openForm === 'fhsa-goal' ? null : 'fhsa-goal'); setGoalDraft(''); setGoalCurrency(fhsaCurrency) }}>{tr('تنظیم هدف', 'Set goal')}</button>}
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
          <OverflowMenu id={'fhsa-' + e.id} label={tr('گزینه‌های این واریزی', 'Contribution options')} wrapClassName="sb-menu" buttonClassName="sb-menu-button" iconSize={16}>{(close) => <>
            <button type="button" role="menuitem" onClick={() => { close(); startForm('fhsa-entry', { amount: String(e.amount), currency: e.currency, date: e.date, note: e.note ?? '', editingId: e.id }) }}><Pencil size={15} />{tr('ویرایش', 'Edit')}</button>
            <button type="button" role="menuitem" className="danger" onClick={() => { close(); deleteFhsaEntry(e) }}><Trash2 size={15} />{tr('حذف', 'Delete')}</button>
          </>}</OverflowMenu>
        </li>)}</ul>
      </details>}
    </article>}
  </section>
}
