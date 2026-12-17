import { useEffect, useMemo, useRef, useState } from 'react'
import type { DailyTask, LocalState, MealKind, MealRecord, MealTimeSetting, TaskOwner } from './types'
import OverflowMenu from './OverflowMenu.js'
import { Pencil, Trash2 } from 'lucide-react'

// 1.0.341.0 — daily to-do lists + meal reminders, kept in their own module
// 1.0.344.0 — Kimiya: home keeps only a small summary card low on the page;
// the full lists + meals live in the calendar as the main place.
// so App.tsx only wires them in. Records live in the shared state as keyed
// arrays (dailyTasks / mealRecords / mealTimeSettings), so the existing
// record merge syncs them between the two phones with tombstone deletes.
// Meal reminders are in-app only: highlight + one gentle notification while
// the app is open and permission was already granted. Nothing here claims
// to fire while the app is closed.

export type Person = 'Kimia' | 'Ramin'
export const MEALS: { kind: MealKind; fa: string; en: string; icon: string; fallback: string }[] = [
  { kind: 'breakfast', fa: 'صبحانه', en: 'Breakfast', icon: '🌅', fallback: '08:30' },
  { kind: 'lunch', fa: 'ناهار', en: 'Lunch', icon: '☀️', fallback: '13:00' },
  { kind: 'dinner', fa: 'شام', en: 'Dinner', icon: '🌙', fallback: '20:30' },
]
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
export const mealTimeOf = (settings: MealTimeSetting[] | undefined, person: Person, kind: MealKind): string =>
  settings?.find((s) => s.id === person)?.[kind] || MEALS.find((m) => m.kind === kind)!.fallback
export const mealRecordId = (date: string, person: Person, kind: MealKind) => `${date}:${person}:${kind}`

export type MealState = 'upcoming' | 'due' | 'overdue' | 'snoozed' | 'eaten' | 'skipped'
// due: at/after the meal time; overdue: the one gentle second reminder,
// 30+ minutes past due (or past a snooze). Snooze pushes due by 30 min.
export function mealState(record: MealRecord | undefined, time: string, now: Date): MealState {
  if (record?.status === 'eaten') return 'eaten'
  if (record?.status === 'skipped') return 'skipped'
  const due = new Date(dateKeyOf(now) + 'T' + time + ':00')
  let dueAt = due.getTime()
  if (record?.snoozeUntil) {
    const until = new Date(record.snoozeUntil).getTime()
    if (Number.isFinite(until)) {
      if (now.getTime() < until) return 'snoozed'
      dueAt = Math.max(dueAt, until)
    }
  }
  if (now.getTime() < dueAt) return 'upcoming'
  return now.getTime() - dueAt >= 30 * 60000 ? 'overdue' : 'due'
}

// Next meal still to act on today (not eaten/skipped), earliest first;
// null when every meal is settled. Drives the small home summary card.
export function nextMeal(records: MealRecord[] | undefined, settings: MealTimeSetting[] | undefined, person: Person, now: Date) {
  const today = dateKeyOf(now)
  const pending = MEALS.map((meal) => {
    const time = mealTimeOf(settings, person, meal.kind)
    const record = (records ?? []).find((r) => r.id === mealRecordId(today, person, meal.kind))
    return { ...meal, time, state: mealState(record, time, now) }
  }).filter((m) => m.state !== 'eaten' && m.state !== 'skipped')
  pending.sort((a, b) => a.time.localeCompare(b.time))
  return pending[0] ?? null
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
}
const OWNERS: { owner: TaskOwner; fa: string; en: string; heart: string }[] = [
  { owner: 'Ramin', fa: 'رامین', en: 'Ramin', heart: '🩵' },
  { owner: 'Kimia', fa: 'کیمیا', en: 'Kimia', heart: '🩷' },
  { owner: 'both', fa: 'مشترک', en: 'Shared', heart: '💗' },
]
const faNum = (n: number, language: 'fa' | 'en') => language === 'fa' ? n.toLocaleString('fa-IR') : String(n)
const faTime = (time: string, language: 'fa' | 'en') => language === 'fa' ? time.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]) : time

export default function DailyTasksCard({ data, profile, language, update, variant, date, onOpen, expanded, onExpandedChange }: Props) {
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
  const [showTimes, setShowTimes] = useState(false)
  const [openLocal, setOpenLocal] = useState(false)
  const sectionOpen = expanded ?? openLocal
  const toggleSection = () => { const next = !sectionOpen; setOpenLocal(next); onExpandedChange?.(next) }

  const dayTasks = useMemo(() => tasksForDate(data.dailyTasks, day, today), [data.dailyTasks, day, today])
  const visible = dayTasks.filter((t) => t.owner === owner)
  const doneCount = visible.filter((t) => t.done).length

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

  const setMeal = (person: Person, kind: MealKind, patch: Partial<MealRecord>) => {
    const id = mealRecordId(today, person, kind)
    update((s) => {
      const list = s.mealRecords ?? []
      const existing = list.find((r) => r.id === id)
      const record: MealRecord = { ...(existing ?? { id, date: today, person, meal: kind, createdAt: new Date().toISOString() }), ...patch, updatedAt: new Date().toISOString() }
      return { ...s, mealRecords: existing ? list.map((r) => r.id === id ? record : r) : [...list, record] }
    })
  }
  const setMealTime = (person: Person, kind: MealKind, time: string) => {
    if (!/^\d{2}:\d{2}$/.test(time)) return
    update((s) => {
      const list = s.mealTimeSettings ?? []
      const existing = list.find((x) => x.id === person)
      const record: MealTimeSetting = { ...(existing ?? { id: person, breakfast: '08:30', lunch: '13:00', dinner: '20:30', createdAt: new Date().toISOString() }), [kind]: time, updatedAt: new Date().toISOString() }
      return { ...s, mealTimeSettings: existing ? list.map((x) => x.id === person ? record : x) : [...list, record] }
    })
  }

  // One gentle in-app notification per own meal when it comes due, and one
  // more when it goes overdue — only while open, only if already granted.
  const notified = useRef<Set<string>>(new Set())
  useEffect(() => {
    if (variant !== 'home' || !('Notification' in window) || Notification.permission !== 'granted') return
    for (const meal of MEALS) {
      const record = (data.mealRecords ?? []).find((r) => r.id === mealRecordId(today, profile, meal.kind))
      const state = mealState(record, mealTimeOf(data.mealTimeSettings, profile, meal.kind), now)
      if (state !== 'due' && state !== 'overdue') continue
      const key = `us-meal-notified-${today}-${profile}-${meal.kind}-${state}`
      if (notified.current.has(key) || localStorage.getItem(key)) continue
      notified.current.add(key); localStorage.setItem(key, '1')
      try { new Notification(tr('وقت غذاست 🍽️', 'Meal time 🍽️'), { body: tr(`${meal.fa} رو یادت نره؛ یه چیزی بخور 💗`, `Don't forget your ${meal.en.toLowerCase()} 💗`), tag: key }) } catch { /* highlight still shows */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, data.mealRecords, data.mealTimeSettings, today, profile, variant])

  const mealRow = (person: Person) => (
    <div className="dt-meals" key={person}>
      <div className="dt-meals-head">
        <strong>🍽️ {tr('وعده‌های', 'Meals of')} {person === 'Kimia' ? tr('کیمیا 🩷', 'Kimia 🩷') : tr('رامین 🩵', 'Ramin 🩵')}</strong>
        <button type="button" className="dt-gear" aria-expanded={showTimes} aria-label={tr('تنظیم ساعت وعده‌ها', 'Meal times')} onClick={() => setShowTimes((v) => !v)}>⚙️</button>
      </div>
      <div className="dt-meal-grid">
        {MEALS.map((meal) => {
          const record = (data.mealRecords ?? []).find((r) => r.id === mealRecordId(today, person, meal.kind))
          const time = mealTimeOf(data.mealTimeSettings, person, meal.kind)
          const state = mealState(record, time, now)
          const mine = person === profile
          return (
            <div key={meal.kind} className={'dt-meal is-' + state}>
              <span className="dt-meal-icon" aria-hidden="true">{meal.icon}</span>
              <b>{fa ? meal.fa : meal.en}</b>
              <small dir="ltr">{faTime(time, language)}</small>
              <span className="dt-meal-state">
                {state === 'eaten' ? tr('✓ خوردم', '✓ eaten') : state === 'skipped' ? tr('امروز نمی‌خورم', 'skipped today')
                  : state === 'snoozed' ? tr('نیم ساعت دیگه ⏰', 'in 30 min ⏰') : state === 'overdue' ? tr('دیر شده؛ یه چیزی بخور 💗', 'overdue — eat something 💗')
                  : state === 'due' ? tr('وقتشه 🍽️', "it's time 🍽️") : tr('بعداً', 'later')}
              </span>
              {mine && state !== 'eaten' && state !== 'skipped' && (
                <span className="dt-meal-actions">
                  <button type="button" onClick={() => setMeal(person, meal.kind, { status: 'eaten', snoozeUntil: undefined })}>{tr('خوردم', 'Ate')}</button>
                  {(state === 'due' || state === 'overdue') && <button type="button" onClick={() => setMeal(person, meal.kind, { snoozeUntil: new Date(Date.now() + 30 * 60000).toISOString() })}>{tr('نیم ساعت دیگه یادم بنداز', 'Remind in 30 min')}</button>}
                  <button type="button" onClick={() => setMeal(person, meal.kind, { status: 'skipped', snoozeUntil: undefined })}>{tr('امروز نمی‌خورم', 'Skip today')}</button>
                </span>
              )}
              {mine && (state === 'eaten' || state === 'skipped') && (
                <button type="button" className="dt-meal-undo" onClick={() => setMeal(person, meal.kind, { status: undefined, snoozeUntil: undefined })}>{tr('برگرداندن', 'Undo')}</button>
              )}
              {showTimes && mine && (
                <input type="time" className="dt-meal-time" value={time} aria-label={(fa ? meal.fa : meal.en) + ' ' + tr('ساعت', 'time')}
                  onChange={(e) => setMealTime(person, meal.kind, e.target.value)} />
              )}
            </div>
          )
        })}
      </div>
      {showTimes && <p className="dt-note">{tr('ساعت هر وعده برای هرکدام‌تان جداست و بین دو گوشی همگام می‌شود. یادآوری فقط وقتی اپ باز است دیده می‌شود.', 'Meal times are per person and sync between phones. Reminders show only while the app is open.')}</p>}
    </div>
  )

  if (variant === 'home') {
    const allToday = tasksForDate(data.dailyTasks, today, today)
    const allDone = allToday.filter((t) => t.done).length
    const remaining = allToday.length - allDone
    const partner: Person = profile === 'Kimia' ? 'Ramin' : 'Kimia'
    const mine = nextMeal(data.mealRecords, data.mealTimeSettings, profile, now)
    const theirs = nextMeal(data.mealRecords, data.mealTimeSettings, partner, now)
    const mealLine = (m: ReturnType<typeof nextMeal>) => !m
      ? tr('همه‌ی وعده‌های امروز ثبت شد ✓', 'All meals settled today ✓')
      : `${m.icon} ${fa ? m.fa : m.en} ${faTime(m.time, language)}${m.state === 'overdue' ? tr(' · دیر شده، یه چیزی بخور 💗', ' · overdue 💗') : m.state === 'due' ? tr(' · وقتشه 🍽️', " · it's time 🍽️") : m.state === 'snoozed' ? tr(' · نیم ساعت دیگه ⏰', ' · in 30 min ⏰') : ''}`
    return (
      <button type="button" className="dt-card dt-home-summary" onClick={onOpen}
        aria-label={tr('کارهای امروز و وعده‌ها؛ دیدن کامل در تقویم', "Today's tasks and meals; open in calendar")}>
        <span className="dt-head">
          <strong>📝 {tr('کارهای امروز و وعده‌ها', "Today's tasks & meals")}</strong>
          <span className="dt-progress">{tr(`${faNum(allDone, language)} از ${faNum(allToday.length, language)} انجام شد`, `${allDone} of ${allToday.length} done`)}</span>
        </span>
        <span className="dt-summary-line">
          {allToday.length === 0 ? tr('امروز کاری ثبت نشده 🌿', 'No tasks today 🌿')
            : remaining === 0 ? tr('همه‌ی کارهای امروز انجام شد 🎉', 'All tasks done today 🎉')
            : tr(`${faNum(remaining, language)} کار مانده`, `${remaining} tasks left`)}
          {' · '}{tr('وعده‌ی بعدی تو:', 'Your next meal:')} {mealLine(mine)}
        </span>
        <span className="dt-summary-line dt-summary-partner">
          {partner === 'Kimia' ? tr('کیمیا 🩷', 'Kimia 🩷') : tr('رامین 🩵', 'Ramin 🩵')}: {mealLine(theirs)}
          <span className="dt-summary-open">{tr('اصلش در تقویم ›', 'Open in calendar ›')}</span>
        </span>
      </button>
    )
  }

  return (
    <section className={'dt-card dt-' + variant} aria-label={tr('کارهای روزانه و وعده‌ها', 'Daily tasks and meals')}>
      <button type="button" className="dt-section-toggle" aria-expanded={sectionOpen} onClick={toggleSection}>
        <strong>📝 {tr('کارهای روزانه', 'Daily tasks')}</strong>
        <span className="dt-progress">{tr(`${faNum(doneCount, language)} از ${faNum(visible.length, language)} انجام شد`, `${doneCount} of ${visible.length} done`)}</span>
        <span className="dt-section-chevron" aria-hidden="true">{sectionOpen ? '⌃' : '⌄'}</span>
      </button>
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
        <button type="button" className="dt-add-button" onClick={addTask} disabled={!draft.trim()}>{tr('افزودن', 'Add')}</button>
      </div>
      {visible.length ? (
        <ul className="dt-list">
          {visible.map((task) => {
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
                  <button type="button" role="menuitem" className="danger" onClick={() => { close(); if (window.confirm(tr('این کار حذف شود؟', 'Delete this task?'))) deleteTask(task.id) }}><Trash2 size={15} />{tr('حذف', 'Delete')}</button>
                </>}</OverflowMenu>
              </li>
            )
          })}
        </ul>
      ) : <p className="dt-empty">{tr('برای این فهرست کاری نیست؛ مثل کاغذ، یک خط بنویس و افزودن را بزن 🌿', 'Nothing here yet — write one line and tap Add 🌿')}</p>}
      {owner === 'both'
        ? <>{mealRow('Ramin')}{mealRow('Kimia')}</>
        : mealRow(owner)}
      </>}
    </section>
  )
}
