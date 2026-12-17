import { useEffect, useMemo, useState } from 'react'
import { tzOffsetMinutes, cityDateKey } from './sky-love'

// 1.0.345.0 — «تبدیل ساعت اصفهان و رجاینا» inside تقویم ما (less cluttered
// than home, which already carries the sky clock card). All conversions go
// through Intl time zones, so daylight saving is handled by the platform:
// Regina stays on CST year-round, Tehran has no DST since 2023, and if
// either rule ever changes the offset maths follows automatically.

export const ISFAHAN_TZ = 'Asia/Tehran'
export const REGINA_TZ = 'America/Regina'

// Wall-clock time in a zone -> the UTC instant it refers to.
export function zonedTimeToUtc(dateKey: string, time: string, timeZone: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const target = Date.UTC(year, month - 1, day, hour, minute, 0, 0)
  let guess = target
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(guess))
    const v = Object.fromEntries(parts.map(p => [p.type, p.value]))
    const represented = Date.UTC(Number(v.year), Number(v.month) - 1, Number(v.day), Number(v.hour), Number(v.minute))
    guess += target - represented
  }
  return new Date(guess)
}

// Signed day shift of `instant` in `timeZone` versus the source date key.
export function dayShift(instant: Date, timeZone: string, sourceDateKey: string): number {
  const key = cityDateKey(timeZone, instant)
  return Math.round((Date.parse(key) - Date.parse(sourceDateKey)) / 86400000)
}

// Hours Isfahan is ahead of Regina at an instant (fractional-safe).
export const hoursAhead = (at: Date) => (tzOffsetMinutes(ISFAHAN_TZ, at) - tzOffsetMinutes(REGINA_TZ, at)) / 60

const faNum = (v: string | number, fa: boolean) => fa ? String(v).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]) : String(v)

export default function TimeConvertCard({ language }: { language: 'fa' | 'en' }) {
  const fa = language === 'fa'
  const tr = (a: string, b: string) => fa ? a : b
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 20000); return () => window.clearInterval(t) }, [])
  const [fromIsfahan, setFromIsfahan] = useState(true)
  const [date, setDate] = useState(() => cityDateKey(ISFAHAN_TZ))
  const [time, setTime] = useState('21:00')

  const fromTz = fromIsfahan ? ISFAHAN_TZ : REGINA_TZ
  const toTz = fromIsfahan ? REGINA_TZ : ISFAHAN_TZ
  const result = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null
    const instant = zonedTimeToUtc(date, time, fromTz)
    return { instant, shift: dayShift(instant, toTz, date) }
  }, [date, time, fromTz, toTz])

  const clock = (tz: string, at: Date) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(at)
  const dateText = (tz: string, at: Date) => fa
    ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(at)
    : new Intl.DateTimeFormat('en-CA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(at)
  const ahead = hoursAhead(now)
  const aheadText = Number.isInteger(ahead) ? faNum(ahead, fa) : faNum(ahead.toFixed(1), fa)
  const shiftLabel = (shift: number) => shift === 0 ? tr('همان روز', 'same day') : shift < 0 ? tr('روز قبل', 'previous day') : tr('روز بعد', 'next day')

  const swap = () => {
    setFromIsfahan(v => !v)
    setDate(cityDateKey(fromIsfahan ? REGINA_TZ : ISFAHAN_TZ))
  }

  return <section className="time-convert-card" aria-label={tr('تبدیل ساعت اصفهان و رجاینا', 'Isfahan and Regina time converter')}>
    <h4>🕰️ {tr('تبدیل ساعت اصفهان و رجاینا', 'Isfahan ↔ Regina time')}</h4>
    <div className="time-convert-now">
      <div className="time-convert-city is-kimia">
        <small>🩷 {tr('اصفهان', 'Isfahan')}</small>
        <strong>{clock(ISFAHAN_TZ, now)}</strong>
        <span>{dateText(ISFAHAN_TZ, now)}</span>
      </div>
      <div className="time-convert-diff" aria-label={tr('اختلاف ساعت', 'Time difference')}>
        <span aria-hidden="true">⇄</span>
        <b>{aheadText} {tr('ساعت', 'hours')}</b>
        <small>{tr('اصفهان جلوتر است', 'Isfahan is ahead')}</small>
      </div>
      <div className="time-convert-city is-ramin">
        <small>🩵 {tr('رجاینا', 'Regina')}</small>
        <strong>{clock(REGINA_TZ, now)}</strong>
        <span>{dateText(REGINA_TZ, now)}</span>
      </div>
    </div>
    <div className="time-convert-form">
      <div className="time-convert-direction" role="group" aria-label={tr('جهت تبدیل', 'Conversion direction')}>
        <button type="button" className={fromIsfahan ? 'active' : ''} aria-pressed={fromIsfahan} onClick={() => { if (!fromIsfahan) swap() }}>{tr('از اصفهان', 'From Isfahan')}</button>
        <button type="button" className={!fromIsfahan ? 'active' : ''} aria-pressed={!fromIsfahan} onClick={() => { if (fromIsfahan) swap() }}>{tr('از رجاینا', 'From Regina')}</button>
      </div>
      <div className="time-convert-inputs">
        <label>{tr('تاریخ', 'Date')}<input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
        <label>{tr('ساعت', 'Time')}<input type="time" value={time} onChange={e => setTime(e.target.value)} /></label>
      </div>
      {result
        ? <p className="time-convert-result" role="status">
            {fromIsfahan ? '🩷 ' + tr('اصفهان', 'Isfahan') : '🩵 ' + tr('رجاینا', 'Regina')} {faNum(time, fa)}
            {' = '}
            <b>{fromIsfahan ? '🩵 ' + tr('رجاینا', 'Regina') : '🩷 ' + tr('اصفهان', 'Isfahan')} {clock(toTz, result.instant)}</b>
            {' · '}{dateText(toTz, result.instant)} ({shiftLabel(result.shift)})
          </p>
        : <p className="time-convert-result" role="status">{tr('تاریخ و ساعت را کامل انتخاب کن 🌸', 'Pick a full date and time 🌸')}</p>}
    </div>
  </section>
}
