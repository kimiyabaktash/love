import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type TouchEvent as ReactTouchEvent } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react'
import {
  calendarMonthCells,
  clampIsoDate,
  datePickerStorageKey,
  formatDualDate,
  GREGORIAN_MONTHS_EN,
  GREGORIAN_MONTHS_FA,
  isIsoDateKey,
  isoToJalaali,
  JALAALI_MONTHS_EN,
  JALAALI_MONTHS_FA,
  partsFromIso,
  shiftCalendarMonth,
  storedCalendarForProfile,
  type DateCalendarMode,
} from './date-calendar'

type Props = {
  label?: string
  value: string
  onChange: (isoDate: string) => void
  profile: 'Kimia' | 'Ramin'
  language: 'fa' | 'en'
  min?: string
  max?: string
  allowClear?: boolean
  placeholder?: string
  className?: string
  accent?: 'period' | 'work' | 'calendar' | 'pink' | 'blue' | 'green' | 'orange'
}

const localToday = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export default function DualDatePicker({
  label,
  value,
  onChange,
  profile,
  language,
  min,
  max,
  allowClear = false,
  placeholder,
  className = '',
  accent,
}: Props) {
  const tr = (fa: string, en: string) => language === 'fa' ? fa : en
  const [mode, setMode] = useState<DateCalendarMode>(() => storedCalendarForProfile(profile))
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [view, setView] = useState({ year: 1405, month: 1 })

  useEffect(() => { setMode(storedCalendarForProfile(profile)) }, [profile])

  const viewFor = (iso: string, calendarMode: DateCalendarMode) => {
    const parts = calendarMode === 'jalaali' ? isoToJalaali(iso) : partsFromIso(iso)
    return { year: parts.year, month: parts.month }
  }

  const openPicker = () => {
    const initial = clampIsoDate(isIsoDateKey(value) ? value : localToday(), min, max)
    setDraft(initial)
    setView(viewFor(initial, mode))
    setOpen(true)
  }

  const switchMode = (nextMode: DateCalendarMode) => {
    setMode(nextMode)
    try { localStorage.setItem(datePickerStorageKey(profile), nextMode) } catch { /* private mode */ }
    if (isIsoDateKey(draft)) setView(viewFor(draft, nextMode))
  }

  useEffect(() => {
    if (!open) return
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [open])

  const cells = useMemo(() => calendarMonthCells(mode, view.year, view.month), [mode, view])
  const firstWeekday = mode === 'jalaali' ? 6 : 0 // Saturday for Jalaali, Sunday for Gregorian
  const leadingBlanks = cells.length ? (cells[0].weekday - firstWeekday + 7) % 7 : 0
  const weekdays = mode === 'jalaali'
    ? (language === 'fa' ? ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'] : ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'])
    : (language === 'fa' ? ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
  const monthNames = mode === 'jalaali'
    ? (language === 'fa' ? JALAALI_MONTHS_FA : JALAALI_MONTHS_EN)
    : (language === 'fa' ? GREGORIAN_MONTHS_FA : GREGORIAN_MONTHS_EN)
  const years = Array.from({ length: 31 }, (_, index) => view.year - 15 + index)
  const fieldDate = isIsoDateKey(value) ? formatDualDate(value, mode, language) : null
  const draftDate = isIsoDateKey(draft) ? formatDualDate(draft, mode, language) : null
  const today = localToday()
  const numberText = (number: number) => language === 'fa' ? number.toLocaleString('fa-IR', { useGrouping: false }) : String(number)

  const moveMonth = (delta: number) => setView((current) => shiftCalendarMonth(current.year, current.month, delta))
  // Swipe changes the month: left = next, right = previous (matching the
  // main calendar). Vertical scrolling stays free (touch-action: pan-y in
  // CSS) and the click after a swipe is suppressed so no day is picked.
  const swipeStart = useRef<{ x: number; y: number } | null>(null)
  const swipeSuppressUntil = useRef(0)
  const swipeHandlers = {
    onTouchStart: (event: ReactTouchEvent) => { const touch = event.touches[0]; if (touch) swipeStart.current = { x: touch.clientX, y: touch.clientY } },
    onTouchEnd: (event: ReactTouchEvent) => {
      const start = swipeStart.current
      swipeStart.current = null
      const touch = event.changedTouches[0]
      if (!start || !touch) return
      const dx = touch.clientX - start.x, dy = touch.clientY - start.y
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        swipeSuppressUntil.current = Date.now() + 450
        moveMonth(dx < 0 ? 1 : -1)
      }
    },
    onTouchCancel: () => { swipeStart.current = null },
    onClickCapture: (event: ReactMouseEvent) => { if (Date.now() < swipeSuppressUntil.current) { event.preventDefault(); event.stopPropagation() } },
  }
  const chooseToday = () => {
    const next = clampIsoDate(today, min, max)
    setDraft(next)
    setView(viewFor(next, mode))
  }

  return <div className={`dual-date-field ${accent ? 'dual-date-'+accent : ''} ${className}`.trim()}>
    {label && <span className="dual-date-label">{label}</span>}
    <button type="button" className="dual-date-trigger" onClick={openPicker} aria-haspopup="dialog" aria-expanded={open} aria-label={(label ? label + '، ' : '') + tr('انتخاب تاریخ شمسی یا میلادی', 'Choose a Jalaali or Gregorian date')}>
      <CalendarDays size={19} aria-hidden="true"/>
      <span className="dual-date-trigger-text">
        {fieldDate ? <><strong>{fieldDate.primary}</strong><small>{fieldDate.secondary}</small></> : <><strong>{placeholder ?? tr('تاریخ را انتخاب کن', 'Choose a date')}</strong><small>{mode === 'jalaali' ? tr('شمسی، با معادل میلادی', 'Jalaali, with Gregorian equivalent') : tr('میلادی، با معادل شمسی', 'Gregorian, with Jalaali equivalent')}</small></>}
      </span>
      <span className="dual-date-mode-chip">{mode === 'jalaali' ? tr('شمسی', 'Jalaali') : tr('میلادی', 'Gregorian')}</span>
    </button>

    {open && <div className="dual-date-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false) }}>
      <section className="dual-date-modal" role="dialog" aria-modal="true" aria-label={label ?? tr('انتخاب تاریخ', 'Choose date')} dir={language === 'fa' ? 'rtl' : 'ltr'}>
        <header className="dual-date-modal-head">
          <div><strong>{label ?? tr('انتخاب تاریخ', 'Choose date')}</strong><small>{tr('هر دو تاریخ را با هم می‌بینی؛ ذخیره‌سازی داخلی یک تاریخ یکتاست.', 'Both dates are shown together; one ISO date is stored.')}</small></div>
          <button type="button" className="dual-date-close" onClick={() => setOpen(false)} aria-label={tr('بستن', 'Close')}><X size={19}/></button>
        </header>

        <div className="dual-date-switch" role="group" aria-label={tr('تقویم شمسی یا میلادی', 'Jalaali or Gregorian calendar')}>
          <button type="button" className={mode === 'jalaali' ? 'active' : ''} aria-pressed={mode === 'jalaali'} onClick={() => switchMode('jalaali')}>{tr('شمسی', 'Jalaali')}</button>
          <button type="button" className={mode === 'gregorian' ? 'active' : ''} aria-pressed={mode === 'gregorian'} onClick={() => switchMode('gregorian')}>{tr('میلادی', 'Gregorian')}</button>
        </div>

        {draftDate && <div className="dual-date-preview" aria-live="polite"><strong>{draftDate.primary}</strong><span>{draftDate.secondary}</span></div>}

        <div className="dual-date-nav">
          <button type="button" onClick={() => moveMonth(-1)} aria-label={tr('ماه قبل', 'Previous month')}><ChevronRight size={20}/></button>
          <label><span className="sr-only">{tr('ماه', 'Month')}</span><select value={view.month} onChange={(event) => setView((current) => ({ ...current, month: Number(event.target.value) }))}>{monthNames.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}</select></label>
          <label><span className="sr-only">{tr('سال', 'Year')}</span><select value={view.year} onChange={(event) => setView((current) => ({ ...current, year: Number(event.target.value) }))}>{years.map((year) => <option key={year} value={year}>{numberText(year)}</option>)}</select></label>
          <button type="button" onClick={() => moveMonth(1)} aria-label={tr('ماه بعد', 'Next month')}><ChevronLeft size={20}/></button>
        </div>

        <div className="dual-date-weekdays" aria-hidden="true">{weekdays.map((day) => <span key={day}>{day}</span>)}</div>
        <div className="dual-date-grid" role="grid" {...swipeHandlers} aria-label={`${monthNames[view.month - 1]} ${numberText(view.year)}`}>
          {Array.from({ length: leadingBlanks }, (_, index) => <span className="dual-date-blank" key={'blank-'+index}/>)}
          {cells.map((cell) => {
            const disabled = (!!min && cell.iso < min) || (!!max && cell.iso > max)
            return <button
              type="button"
              role="gridcell"
              key={cell.iso}
              disabled={disabled}
              aria-selected={draft === cell.iso}
              aria-label={formatDualDate(cell.iso, mode, language).primary + '، ' + formatDualDate(cell.iso, mode, language).secondary}
              className={(draft === cell.iso ? 'selected ' : '') + (cell.iso === today ? 'today' : '')}
              onClick={() => setDraft(cell.iso)}
            >{numberText(cell.day)}</button>
          })}
        </div>

        <footer className="dual-date-actions">
          {allowClear && <button type="button" className="dual-date-clear" onClick={() => { onChange(''); setOpen(false) }}>{tr('پاک‌کردن', 'Clear')}</button>}
          <button type="button" className="dual-date-today" onClick={chooseToday}>{tr('امروز', 'Today')}</button>
          <span className="dual-date-actions-spacer"/>
          <button type="button" className="dual-date-cancel" onClick={() => setOpen(false)}>{tr('لغو', 'Cancel')}</button>
          <button type="button" className="dual-date-confirm" disabled={!isIsoDateKey(draft)} onClick={() => { onChange(draft); setOpen(false) }}>{tr('تأیید', 'Confirm')}</button>
        </footer>
      </section>
    </div>}
  </div>
}
