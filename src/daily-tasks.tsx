import { useEffect, useMemo, useState } from 'react'
import type { DailyTask, LocalState, TaskOwner } from './types'
import OverflowMenu from './OverflowMenu.js'
import { Pencil, Trash2 } from 'lucide-react'

// 1.0.341.0 — daily to-do lists, kept in their own module so App.tsx only
// wires them in. 1.0.344.0 — home keeps only a small summary card low on
// the page; the full lists live in the calendar as the main place.
// Records live in the shared state as keyed arrays (dailyTasks), so the
// existing record merge syncs them between the two phones with tombstone
// deletes. 1.0.357.0 — Kimiya removed the meals feature: no meals UI and
// no meal reminders anywhere; the old mealRecords/mealTimeSettings data
// stays untouched in the model/sync so the other phone keeps working.
// 1.0.360.0 — layout only (Kimiya's model 2): the old white section bar
// is gone; «کارهای روزانه» is a segment next to «برنامه‌های این روز»
// under «ثبت برنامه‌ی تازه», so the card renders headerless there and
// reports its counts up for the segment label. List inside unchanged.

export type Person = 'Kimia' | 'Ramin'
export const dateKeyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDaysKey = (key: string, days: number) => { const d = new Date(key + 'T12:00:00'); d.setDate(d.getDate() + days); return dateKeyOf(d) }

// Tasks shown for a day: that day's own tasks, plus — only for today —
// unfinished tasks from earlier days carried over (same record, never
// duplicated; checking or deleting acts on the original).
export function tasksForDate(tasks: DailyTask[] | undefined, date: string, today: string): DailyTask[] {
  const list = (tasks ?? []).filter((t) => t.date === date || (date === today && !t.done && t.date < today))
  return [...list].sort((a, b) =>
    Number(a.done) - Number(b.done) ||
    Number(b.important ?? false) - Number(a.important ?? false) ||
    a.date.localeCompare(b.date) ||
    a.createdAt.localeCompare(b.createdAt))
}
export const carryLabel = (task: DailyTask, today: string, language: 'fa' | 'en'): string => {
  if (task.date >= today) return ''
  if (task.date === addDaysKey(today, -1)) return language === 'fa' ? 'از دیروز' : 'from yesterday'
  return language === 'fa' ? 'از قبل مانده' : 'carried over'
}
type Update = (fn: (state: LocalState) => LocalState) => void
type Props = {
  data: LocalState
  profile: Person
  language: 'fa' | 'en'
  update: Update
  variant: 'home' | 'calendar'
  date?: string // calendar: selected day; home: today
  onOpen?: () => void // home summary: open the full card in the calendar
  expanded?: boolean // calendar: separate «کارهای روزانه» section open state
  onExpandedChange?: (open: boolean) => void
  hideHeader?: boolean // 1.0.360.0: segmented «برنامه‌ها/کارهای روزانه» owns the header
  onCountsChange?: (done: number, total: number) => void // counts of the selected person's list, for the segment label
}
const OWNERS: { owner: TaskOwner; fa: string; en: string; heart: string }[] = [
  { owner: 'Ramin', fa: 'رامین', en: 'Ramin', heart: '🩵' },
  { owner: 'Kimia', fa: 'کیمیا', en: 'Kimia', heart: '🩷' },
  { owner: 'both', fa: 'مشترک', en: 'Shared', heart: '💗' },
]
const faNum = (n: number, language: 'fa' | 'en') => language === 'fa' ? n.toLocaleString('fa-IR') : String(n)

export default function DailyTasksCard({ data, profile, language, update, variant, date, onOpen, expanded, onExpandedChange, hideHeader, onCountsChange }: Props) {
  const fa = language === 'fa'
  const tr = (a: string, b: string) => fa ? a : b
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 30000); return () => window.clearInterval(t) }, [])
  const today = dateKeyOf(now)
  const day = variant === 'calendar' && date ? date : today
  const [owner, setOwner] = useState<TaskOwner>(profile)
  const [draft, setDraft] = useState('')
  const [important, setImportant] = useState(false)
  const [editingId, setEditingId] = useState('')
  const [editingText, setEditingText] = useState('')
  const [openLocal, setOpenLocal] = useState(false)
  const [showDone, setShowDone] = useState(false)
  const sectionOpen = hideHeader ? true : (expanded ?? openLocal)
  const toggleSection = () => { const next = !sectionOpen; setOpenLocal(next); onExpandedChange?.(next) }

  const dayTasks = useMemo(() => tasksForDate(data.dailyTasks, day, today), [data.dailyTasks, day, today])
  const visible = dayTasks.filter((t) => t.owner === owner)
  const openTasks = visible.filter((t) => !t.done)
  const doneTasks = visible.filter((t) => t.done)
  const doneCount = doneTasks.length
  // Same counting basis as the old section bar: the selected person's
  // list for the selected day. Reported up for the segment label.
  useEffect(() => { onCountsChange?.(doneCount, visible.length) }, [doneCount, visible.length, onCountsChange])

  const addTask = () => {
    const text = draft.trim().slice(0, 160)
    if (!text) return
    const task: DailyTask = { id: crypto.randomUUID(), text, owner, date: day, done: false, important: important || undefined, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    update((s) => ({ ...s, dailyTasks: [...(s.dailyTasks ?? []), task] }))
    setDraft(''); setImportant(false)
  }
  const patchTask = (id: string, patch: Partial<DailyTask>) =>
    update((s) => ({ ...s, dailyTasks: (s.dailyTasks ?? []).map((t) => t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t) }))
  const deleteTask = (id: string) => update((s) => ({ ...s, dailyTasks: (s.dailyTasks ?? []).filter((t) => t.id !== id) }))

  // 1.0.357.0 — Model 1 paper-notebook list (Kimiya's choice): clean
  // notebook rows, round tick, ⋮ in the row corner with edit/star/delete.
  const taskRow = (task: DailyTask) => {
    const carry = carryLabel(task, today, language)
    return (
      <li key={task.id} className={'dt-task' + (task.done ? ' is-done' : '')}>
        <button type="button" className="dt-check" aria-pressed={task.done}
          aria-label={task.done ? tr('انجام‌نشده کن', 'Mark not done') : tr('انجام شد', 'Mark done')}
          onClick={() => patchTask(task.id, { done: !task.done, doneAt: task.done ? undefined : new Date().toISOString() })}>
          {task.done ? '✓' : ''}
        </button>
        {editingId === task.id ? (
          <span className="dt-edit">
            <input value={editingText} autoFocus maxLength={160} aria-label={tr('ویرایش کار', 'Edit task')}
              onChange={(e) => setEditingText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && editingText.trim()) { patchTask(task.id, { text: editingText.trim().slice(0, 160) }); setEditingId('') } }} />
            <button type="button" onClick={() => { if (editingText.trim()) patchTask(task.id, { text: editingText.trim().slice(0, 160) }); setEditingId('') }}>{tr('ذخیره', 'Save')}</button>
          </span>
        ) : (
          <span className="dt-task-text">
            {task.important && <span className="dt-important" title={tr('مهم', 'Important')}>★ </span>}
            {task.text}
            {carry && !task.done && <small className="dt-carry">{carry}</small>}
          </span>
        )}
        <OverflowMenu id={'task-' + task.id} label={tr('گزینه‌های این کار', 'Task options')} wrapClassName="dt-menu" buttonClassName="dt-icon-button" iconSize={16}>{(close) => <>
          <button type="button" role="menuitem" onClick={() => { close(); setEditingId(task.id); setEditingText(task.text) }}><Pencil size={15} />{tr('ویرایش', 'Edit')}</button>
          <button type="button" role="menuitem" onClick={() => { close(); patchTask(task.id, { important: task.important ? undefined : true }) }}>★ {task.important ? tr('برداشتن ستاره', 'Remove star') : tr('مهمش کن', 'Mark important')}</button>
          <button type="button" role="menuitem" className="danger" onClick={() => { close(); if (window.confirm(tr('این کار حذف شود؟', 'Delete this task?'))) deleteTask(task.id) }}><Trash2 size={15} />{tr('حذف', 'Delete')}</button>
        </>}</OverflowMenu>
      </li>
    )
  }

  if (variant === 'home') {
    const allToday = tasksForDate(data.dailyTasks, today, today)
    const allDone = allToday.filter((t) => t.done).length
    const remaining = allToday.length - allDone
    return (
      <button type="button" className="dt-card dt-home-summary" onClick={onOpen}
        aria-label={tr('کارهای امروز؛ دیدن کامل در تقویم', "Today's tasks; open in calendar")}>
        <span className="dt-head">
          <strong>📝 {tr('کارهای امروز', "Today's tasks")}</strong>
          <span className="dt-progress">{tr(`${faNum(allDone, language)} از ${faNum(allToday.length, language)} انجام شد`, `${allDone} of ${allToday.length} done`)}</span>
        </span>
        <span className="dt-summary-line">
          {allToday.length === 0 ? tr('امروز کاری ثبت نشده 🌿', 'No tasks today 🌿')
            : remaining === 0 ? tr('همه‌ی کارهای امروز انجام شد 🎉', 'All tasks done today 🎉')
            : tr(`${faNum(remaining, language)} کار مانده`, `${remaining} tasks left`)}
        </span>
        <span className="dt-summary-line dt-summary-partner">
          <span className="dt-summary-open">{tr('اصلش در تقویم ›', 'Open in calendar ›')}</span>
        </span>
      </button>
    )
  }

  return (
    <section className={'dt-card dt-' + variant} aria-label={tr('کارهای روزانه', 'Daily tasks')}>
      {!hideHeader && <button type="button" className="dt-section-toggle" aria-expanded={sectionOpen} onClick={toggleSection}>
        <strong>{tr('کارهای روزانه', 'Daily tasks')}</strong>
        <span className="dt-progress">{tr(`${faNum(doneCount, language)} از ${faNum(visible.length, language)} انجام شد`, `${doneCount} of ${visible.length} done`)}</span>
        <span className="dt-section-chevron" aria-hidden="true">{sectionOpen ? '⌃' : '⌄'}</span>
      </button>}
      {sectionOpen && <>
      <div className="dt-owners" role="tablist" aria-label={tr('فهرست کارها', 'Task list')}>
        {OWNERS.map((o) => (
          <button key={o.owner} type="button" role="tab" aria-selected={owner === o.owner}
            className={'dt-owner dt-owner-' + o.owner + (owner === o.owner ? ' active' : '')} onClick={() => setOwner(o.owner)}>
            {fa ? o.fa : o.en} {o.heart}
            <small>{faNum(dayTasks.filter((t) => t.owner === o.owner && !t.done).length, language)}</small>
          </button>
        ))}
      </div>
      <div className="dt-add">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addTask() }}
          placeholder={tr('کار تازه را بنویس…', 'Write a new task…')} aria-label={tr('کار تازه', 'New task')} maxLength={160} />
        <button type="button" className={'dt-star' + (important ? ' active' : '')} aria-pressed={important}
          aria-label={tr('مهم', 'Important')} title={tr('مهم', 'Important')} onClick={() => setImportant((v) => !v)}>★</button>
        <button type="button" className="dt-add-button" onClick={addTask} disabled={!draft.trim()}>{tr('＋ افزودن', '＋ Add')}</button>
      </div>
      {openTasks.length ? (
        <ul className="dt-list">{openTasks.map(taskRow)}</ul>
      ) : <p className="dt-empty">{tr('کاری نیست 🌿', 'No tasks 🌿')}</p>}
      {doneTasks.length > 0 && <>
        <button type="button" className="dt-done-toggle" aria-expanded={showDone} onClick={() => setShowDone((v) => !v)}>
          {tr(`انجام‌شده‌ها (${faNum(doneTasks.length, language)})`, `Done (${doneTasks.length})`)}
          <span aria-hidden="true">{showDone ? '▴' : '▾'}</span>
        </button>
        {showDone && <ul className="dt-list dt-done-list">{doneTasks.map(taskRow)}</ul>}
      </>}
      </>}
    </section>
  )
}
