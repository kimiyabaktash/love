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

// 1.0.359.0 — Kimiya chose Model 3 «طلایی و عاشقانه»: every emoji in
// the shared-card section became an inline SVG (gold heart badge, gold
// chip, deposit/withdrawal heart coins, savings jar, tithe heart-sprout).
const heartPath = 'M24 40C13 31 8.5 24.5 8.5 18.5 8.5 13.5 12.3 10 16.8 10c3 0 5.7 1.6 7.2 4.1C25.5 11.6 28.2 10 31.2 10c4.5 0 8.3 3.5 8.3 8.5 0 6-4.5 12.5-15.5 21.5Z'
export function HeartIcon({ size = 16, color = '#f9a8d4' }: { size?: number; color?: string }) {
  return <svg className="sb-heart-icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d={heartPath} fill={color} /></svg>
}
function GoldHeartBadge() {
  return <svg className="sb-gold-badge" width="36" height="36" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <circle cx="24" cy="24" r="20" fill="rgba(253,230,138,.12)" stroke="#fcd34d" strokeWidth="2" />
    <path d="M24 36C14.5 28.5 10.5 22.8 10.5 17.8c0-4.4 3.3-7.4 7.3-7.4 2.6 0 5 1.4 6.2 3.6 1.2-2.2 3.6-3.6 6.2-3.6 4 0 7.3 3 7.3 7.4 0 5-4 10.7-13.5 18.2Z" fill="#fcd34d" />
  </svg>
}
function GoldChipIcon() {
  return <svg className="sb-bankcard-chip-svg" width="48" height="36" viewBox="0 0 48 36" aria-hidden="true" focusable="false">
    <defs><linearGradient id="sb-gold-chip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fde68a" /><stop offset="1" stopColor="#d97706" /></linearGradient></defs>
    <rect x="1" y="1" width="46" height="34" rx="8" fill="url(#sb-gold-chip)" stroke="#92400e" />
    <path d="M1 12h15v12H1M47 12H32v12h15M16 1v11h16V1M16 35V24h16v11" fill="none" stroke="#78350f" strokeWidth="1.6" />
  </svg>
}
function ConstellationArc() {
  return <svg className="sb-constellation" width="150" height="86" viewBox="0 0 150 86" aria-hidden="true" focusable="false">
    <path d="M6 78C42 24 92 6 144 16" fill="none" stroke="#fcd34d" strokeWidth="1.6" strokeDasharray="3 6" strokeLinecap="round" opacity=".65" />
    <circle cx="34" cy="46" r="2.4" fill="#fde68a" /><circle cx="82" cy="20" r="3" fill="#fde68a" /><circle cx="124" cy="24" r="2.4" fill="#fde68a" />
    <path d="M58 30l1.6 4 4 1.6-4 1.6L58 41l-1.6-3.8-4-1.6 4-1.6Z" fill="#fde68a" opacity=".9" />
  </svg>
}
export function DepositIcon({ size = 32 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="واریز" focusable="false">
    <circle cx="24" cy="25" r="19" fill="#fde68a" stroke="#d97706" strokeWidth="2.2" />
    <path d="M24 38C16 31.5 12.5 26.8 12.5 22.2c0-3.8 2.9-6.4 6.4-6.4 2.1 0 4 1.1 5.1 2.9 1.1-1.8 3-2.9 5.1-2.9 3.5 0 6.4 2.6 6.4 6.4 0 4.6-3.5 9.3-11.5 15.8Z" fill="#db2777" />
    <path d="M24 3v7M20.5 6.5h7" stroke="#92400e" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
}
export function WithdrawIcon({ size = 32 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="برداشت" focusable="false">
    <circle cx="24" cy="25" r="19" fill="#e0e7ff" stroke="#6366f1" strokeWidth="2.2" />
    <path d="M24 38C16 31.5 12.5 26.8 12.5 22.2c0-3.8 2.9-6.4 6.4-6.4 2.1 0 4 1.1 5.1 2.9 1.1-1.8 3-2.9 5.1-2.9 3.5 0 6.4 2.6 6.4 6.4 0 4.6-3.5 9.3-11.5 15.8Z" fill="#818cf8" />
    <path d="M17 6.5h14" stroke="#4338ca" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
}
// پس‌انداز jar (replaces the piggy per Model 3): pink jar, gold
// heart-coin dropping in, pink heart on the glass.
export function SavingJarIcon({ size = 34 }: { size?: number }) {
  return <svg className="sb-jar-icon" width={size} height={size} viewBox="0 0 56 52" role="img" aria-label="قلک پس‌انداز" focusable="false">
    <path d="M13 48h30l-3-27H16Z" fill="#fbcfe8" stroke="#db2777" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M16 21c4.5-8.5 19.5-8.5 24 0" fill="none" stroke="#db2777" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="28" cy="10" r="7.5" fill="#fde68a" stroke="#d97706" strokeWidth="2" />
    <path d="M28 14.6C25.2 12.5 24 10.8 24 9.4c0-1.2 1-2 2-2 .8 0 1.6.5 2 1.2.4-.7 1.2-1.2 2-1.2 1 0 2 .8 2 2 0 1.4-1.2 3.1-4 5.2Z" fill="#db2777" />
    <path d="M28 43C22.8 38.8 20.5 35.6 20.5 32.8c0-2.5 1.9-4.2 4.2-4.2 1.4 0 2.6.7 3.3 1.9.7-1.2 1.9-1.9 3.3-1.9 2.3 0 4.2 1.7 4.2 4.2 0 2.8-2.3 6-7.5 10.2Z" fill="#db2777" />
  </svg>
}
export function TitheIcon({ size = 32 }: { size?: number }) {
  return <svg className="sb-tithe-icon" width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="عشریه" focusable="false">
    <path d={heartPath} fill="#d1fae5" stroke="#059669" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M24 36V24" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M24 26c0-6-4-9.5-10.5-9.5 0 6.5 3.5 9.5 10.5 9.5Z" fill="#6ee7b7" stroke="#059669" strokeWidth="1.7" />
    <path d="M24 22c0-6 4-9.5 10.5-9.5 0 6.5-3.5 9.5-10.5 9.5Z" fill="#34d399" stroke="#059669" strokeWidth="1.7" />
  </svg>
}
function FlowerIcon() {
  return <svg className="sb-flower-icon" width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <g fill="#f9a8d4"><circle cx="24" cy="12" r="8" /><circle cx="35" cy="20" r="8" /><circle cx="31" cy="33" r="8" /><circle cx="17" cy="33" r="8" /><circle cx="13" cy="20" r="8" /></g>
    <circle cx="24" cy="23" r="6" fill="#fde68a" stroke="#d97706" />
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
    if (e.kind === 'deposit') return '＋ ' + tr('واریز', 'Deposit') + ' · ' + (e.by === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin'))
    if (e.kind === 'saving') return tr('پس‌انداز در قلک', 'Saved in the piggy')
    if (e.kind === 'saving-withdrawal') return tr('برداشت از قلک', 'Taken out of the piggy')
    if (e.kind === 'tithe') return tr('عشریه', 'Tithe')
    return '− ' + tr('برداشت', 'Withdrawal')
  }

  return <section className="sb-section" aria-label={part === 'home' ? tr('خانه‌ی آینده‌ی ما', 'Our future home') : tr('کارت مشترک ما', 'Our shared card')}>
    {part === 'fund' && <article className="sb-card sb-fund">
      <div className="sb-bankcard">
        <ConstellationArc />
        <div className="sb-bankcard-top">
          <span className="sb-bankcard-title"><GoldHeartBadge />{tr('کارت مشترک ما', 'Our shared card')}</span>
        </div>
        <div className="sb-bankcard-chiprow"><GoldChipIcon /><span className="sb-bankcard-dots" aria-hidden="true">•••• ••••</span></div>
        {summaries.map(sm => <div key={sm.currency} className="sb-bankcard-balance">
          <small>{tr('موجودی', 'Balance')}{summaries.length > 1 ? ' · ' + sm.currency : ''}</small>
          <strong>{money(sm.balance, sm.currency)}</strong>
        </div>)}
        <div className="sb-bankcard-names"><span><HeartIcon color="#f9a8d4" />{tr('کیمیا', 'Kimia')}</span><span><HeartIcon color="#7dd3fc" />{tr('رامین', 'Ramin')}</span></div>
      </div>
      {/* 1.0.355.0 — one neat equal row under the card: واریز، برداشت،
          پس‌انداز (SVG jar + small قلک total), عشریه. */}
      <div className="sb-actions sb-actions-four">
        <button type="button" className="soft-button sb-deposit-button" onClick={() => startForm('fund-deposit')}><span className="sb-action-main"><DepositIcon size={32} />{tr('واریز', 'Deposit')}</span></button>
        <button type="button" className="soft-button sb-withdraw-button" onClick={() => startForm('fund-expense')}><span className="sb-action-main"><WithdrawIcon size={32} />{tr('برداشت', 'Withdraw')}</span></button>
        <button type="button" className="soft-button sb-saving-button" onClick={() => startForm('fund-saving')}><span className="sb-action-main"><SavingJarIcon size={32} />{tr('پس‌انداز', 'Save')}</span><small className="sb-saving-total">{tr('قلک', 'Piggy')}: {summaries.map(sm => money(sm.saved, sm.currency)).join(' · ')}</small></button>
        <button type="button" className="soft-button sb-tithe-button" onClick={() => startForm('fund-tithe', { amount: tithes[0]?.remaining ? String(tithes[0].remaining) : '', currency: tithes[0]?.currency ?? 'تومان' })}><span className="sb-action-main"><TitheIcon size={32} />{tr('عشریه', 'Tithe')}</span></button>
      </div>
      {openForm === 'fund-deposit' && <div className="sb-form">
        {amountFields}
        <label>{tr('واریز توسط', 'Sent by')}<select value={by} onChange={e => setBy(e.target.value as Person)}><option value="Ramin">{tr('رامین', 'Ramin')}</option><option value="Kimia">{tr('کیمیا', 'Kimia')}</option></select></label>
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
          <button type="button" className={!savingOut ? 'is-on' : ''} onClick={() => setSavingOut(false)}><SavingJarIcon size={22} /> {tr('به قلک', 'Into the piggy')}</button>
          <button type="button" className={savingOut ? 'is-on' : ''} onClick={() => setSavingOut(true)}>{tr('برداشت از قلک', 'Out of the piggy')}</button>
        </div>
        {amountFields}
        <label>{tr('یادداشت (اختیاری)', 'Note (optional)')}<input value={note} onChange={e => setNote(e.target.value)} maxLength={120} /></label>
        {parsedAmount() > 0 && !savingAllowed && <p className="sb-guard" role="alert">{savingOut
          ? tr('این مبلغ از موجودی قلک بیشتر است', 'That is more than the piggy holds')
          : tr('این مبلغ از موجودی کارت بیشتر است', 'That is more than the card balance')}</p>}
        <div className="sb-form-actions">
          <button type="button" className="primary-button" disabled={!savingAllowed || !date} onClick={() => saveFundEntry(savingKind)}>{editingId ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت', 'Save')}</button>
          <button type="button" className="soft-button" onClick={closeForm}>{tr('بستن', 'Close')}</button>
        </div>
      </div>}
      {openForm === 'fund-tithe' && <div className="sb-form sb-tithe-panel">
        <div className="sb-tithe-head"><TitheIcon size={38} /><b>{tr('عشریه‌ی', 'Tithe of')} {monthName(currentMonthKey)}</b></div>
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
          <div><small className="sb-total-label"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V6M6 11l6-6 6 6" fill="none" stroke="#d97706" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>{tr('کل واریزها', 'Total deposits')}</small><b>{money(sm.received, sm.currency)}</b></div>
          <div><small className="sb-total-label"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v14M6 13l6 6 6-6" fill="none" stroke="#6366f1" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>{tr('کل برداشت‌ها', 'Total withdrawals')}</small><b>{money(sm.spent, sm.currency)}</b></div>
        </div>
      </div>)}
      {fundEntries.length === 0
        ? <p className="sb-empty sb-empty-flower"><FlowerIcon />{tr('هنوز چیزی ثبت نشده', 'Nothing recorded yet')}</p>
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
