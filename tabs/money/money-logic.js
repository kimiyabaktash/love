// Ledger math. Saving rows move money into a goal (negative amount = taken back out). Kinds: expense (shared), deposit, withdraw, saving (piggy bank), tithe.
export const KINDS = [['expense', 'هزینه‌ی مشترک'], ['deposit', 'واریز'], ['withdraw', 'برداشت'], ['saving', 'پس‌انداز'], ['tithe', 'عشریه']]

export function totals(records) {
  const t = { expense: 0, deposit: 0, withdraw: 0, saving: 0, tithe: 0 }
  for (const r of records) if (r.kind in t && Number.isFinite(r.amount)) t[r.kind] += r.amount
  return { ...t, balance: t.deposit - t.withdraw - t.expense - t.saving - t.tithe }
}

export function splitBy(records, payer) {
  return records.filter(r => r.kind === 'expense' && r.payer === payer).reduce((a, r) => a + r.amount, 0)
}

export const money = (n, currency = 'CAD') => new Intl.NumberFormat('fa-IR', { style: 'currency', currency, maximumFractionDigits: 2 }).format(n || 0)

// Moving a shopping or trip item into the ledger is idempotent: one ledger row per source id.
export function ledgerEntryFor(source, kind, expenses) {
  if (expenses.some(e => e.sourceId === source.id)) return null
  if (!Number.isFinite(source.amount)) return null
  return { title: source.title, kind: 'expense', amount: source.amount, currency: source.currency || 'CAD',
    payer: source.payer || source.author, date: source.date || new Date().toISOString().slice(0, 10), note: '', sourceId: source.id, sourceKind: kind }
}

export function goalProgress(goal, records) {
  const saved = records.filter(r => r.goalId === goal.id).reduce((a, r) => a + r.amount, 0)
  return { saved, left: Math.max(0, (goal.target || 0) - saved), percent: goal.target ? Math.min(100, Math.round(saved / goal.target * 100)) : 0 }
}

export function monthlyHistory(records) {
  const months = {}
  for (const r of records) if (r.kind === 'expense' && r.date) months[r.date.slice(0, 7)] = (months[r.date.slice(0, 7)] || 0) + r.amount
  return Object.entries(months).sort((a, b) => b[0].localeCompare(a[0]))
}
