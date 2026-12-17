import { useEffect, useMemo, useState } from 'react'
import { tzOffsetMinutes, cityDateKey } from './sky-love'

// 1.0.345.0 — «تبدیل ساعت اصفهان و رجاینا» (first in تقویم ما).
// 1.0.350.0 — moved into «آسمان عشق» (moon tab, under «آسمان امشب ما») and
// redesigned like Kimiya's World Clock screenshot: big analog face for
// اصفهان, digital time with seconds, highlighted رجاینا card, and a
// 00–24 scrubber previewing any اصفهان time of day. All conversions go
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

// Scrubber preview: the instant of `minutes` past midnight اصفهان time on
// `dateKey` (minutes may be 1440 = end of day, i.e. 00:00 next day).
export function previewInstant(dateKey: string, minutes: number): Date {
  const clamped = Math.max(0, Math.min(1440, Math.round(minutes)))
  const hh = String(Math.floor(clamped / 60) % 24).padStart(2, '0')
  const mm = String(clamped % 60).padStart(2, '0')
  const base = zonedTimeToUtc(dateKey, `${hh}:${mm}`, ISFAHAN_TZ)
  return clamped === 1440 ? new Date(base.getTime() + 86400000) : base
}

// Wall-clock parts of an instant in a zone (for the analog hands).
export function wallParts(timeZone: string, at: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(at)
  const v = Object.fromEntries(parts.map(p => [p.type, p.value]))
  return { hour: Number(v.hour) % 24, minute: Number(v.minute), second: Number(v.second) }
}

const faNum = (v: string | number, fa: boolean) => fa ? String(v).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]).replace('.', '٫') : String(v)

function AnalogClock({ at, fa }: { at: Date; fa: boolean }) {
  const { hour, minute, second } = wallParts(ISFAHAN_TZ, at)
  const hourAngle = ((hour % 12) + minute / 60) * 30
  const minuteAngle = (minute + second / 60) * 6
  const secondAngle = second * 6
  const ticks = Array.from({ length: 60 }, (_, i) => i)
  const numerals = Array.from({ length: 12 }, (_, i) => i + 1)
  const hand = (angle: number, length: number, width: number, color: string, tail = 0) =>
    <line x1={100} y1={100 + tail} x2={100} y2={100 - length} stroke={color} strokeWidth={width} strokeLinecap="round" transform={`rotate(${angle} 100 100)`} />
  return <svg className="world-clock-face" viewBox="0 0 200 200" role="img" aria-label={fa ? 'ساعت عقربه‌ای اصفهان' : 'Isfahan analog clock'}>
    <circle cx="100" cy="100" r="96" className="world-clock-rim" />
    {ticks.map(i => {
      const major = i % 5 === 0
      const a = i * 6 * Math.PI / 180
      const r1 = major ? 84 : 89
      return <line key={i} x1={100 + r1 * Math.sin(a)} y1={100 - r1 * Math.cos(a)} x2={100 + 93 * Math.sin(a)} y2={100 - 93 * Math.cos(a)} className={major ? 'world-clock-tick-major' : 'world-clock-tick'} />
    })}
    {numerals.map(n => {
      const a = n * 30 * Math.PI / 180
      return <text key={n} x={100 + 71 * Math.sin(a)} y={100 - 71 * Math.cos(a)} textAnchor="middle" dominantBaseline="central" className="world-clock-numeral">{faNum(n, fa)}</text>
    })}
    {hand(hourAngle, 48, 7, '#4a2545')}
    {hand(minuteAngle, 68, 5, '#7c2d5e')}
    {hand(secondAngle, 78, 2.5, '#ec4899', 16)}
    <circle cx="100" cy="100" r="6" fill="#ec4899" />
    <circle cx="100" cy="100" r="2.6" fill="#fff" />
  </svg>
}

export default function TimeConvertCard({ language }: { language: 'fa' | 'en' }) {
  const fa = language === 'fa'
  const tr = (a: string, b: string) => fa ? a : b
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 1000); return () => window.clearInterval(t) }, [])
  // Scrubber preview in اصفهان minutes-of-day; null = live «الان».
  const [preview, setPreview] = useState<number | null>(null)
  const [fromIsfahan, setFromIsfahan] = useState(true)
  const [date, setDate] = useState(() => cityDateKey(ISFAHAN_TZ))
  const [time, setTime] = useState('21:00')

  const isfahanDateKey = cityDateKey(ISFAHAN_TZ, now)
  const shown = preview === null ? now : previewInstant(isfahanDateKey, preview)
  const shownShift = dayShift(shown, REGINA_TZ, isfahanDateKey)
  const liveMinutes = (() => { const p = wallParts(ISFAHAN_TZ, now); return p.hour * 60 + p.minute })()

  const fromTz = fromIsfahan ? ISFAHAN_TZ : REGINA_TZ
  const toTz = fromIsfahan ? REGINA_TZ : ISFAHAN_TZ
  const result = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null
    const instant = zonedTimeToUtc(date, time, fromTz)
    return { instant, shift: dayShift(instant, toTz, date) }
  }, [date, time, fromTz, toTz])

  const clock = (tz: string, at: Date, seconds = false) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', ...(seconds ? { second: '2-digit' as const } : {}), hourCycle: 'h23', timeZone: tz }).format(at)
  const dateText = (tz: string, at: Date) => fa
    ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(at)
    : new Intl.DateTimeFormat('en-CA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(at)
  const ahead = hoursAhead(shown)
  const aheadText = Number.isInteger(ahead) ? faNum(ahead, fa) : faNum(ahead.toFixed(1), fa)
  const shiftLabel = (shift: number) => shift === 0 ? tr('همان روز', 'same day') : shift < 0 ? tr('روز قبل', 'previous day') : tr('روز بعد', 'next day')

  const swap = () => {
    setFromIsfahan(v => !v)
    setDate(cityDateKey(fromIsfahan ? REGINA_TZ : ISFAHAN_TZ))
  }

  return <section className="time-convert-card world-clock-card" aria-label={tr('ساعت اصفهان و رجاینا', 'Isfahan and Regina clock')}>
    <h4>🕰️ {tr('ساعت اصفهان و رجاینا', 'Isfahan & Regina clock')}</h4>
    <AnalogClock at={shown} fa={fa} />
    <p className="world-clock-digital" dir="ltr">{clock(ISFAHAN_TZ, shown, true)}</p>
    <p className="world-clock-date">🩷 {tr('اصفهان', 'Isfahan')} · {dateText(ISFAHAN_TZ, shown)}{preview !== null && <> · {tr('پیش‌نمایش', 'preview')}</>}</p>

    <div className="world-clock-scrubber">
      <span aria-hidden="true">{faNum('00', fa)}</span>
      <input type="range" min={0} max={1440} step={5} value={preview ?? liveMinutes}
        aria-label={tr('انتخاب ساعت اصفهان در شبانه‌روز', 'Pick an Isfahan time of day')}
        onChange={e => setPreview(Number(e.target.value))} />
      <span aria-hidden="true">{faNum('24', fa)}</span>
    </div>
    <button type="button" className="world-clock-now-button" disabled={preview === null} onClick={() => setPreview(null)}>
      {preview === null ? tr('الان · زنده', 'Now · live') : tr('برگرد به الان', 'Back to now')}
    </button>

    <div className="world-clock-cities">
      <div className="world-clock-city is-kimia">
        <small>🩷 {tr('اصفهان', 'Isfahan')}</small>
        <strong dir="ltr">{clock(ISFAHAN_TZ, shown)}</strong>
        <span>{dateText(ISFAHAN_TZ, shown)}</span>
      </div>
      <div className="world-clock-city is-ramin is-highlighted">
        <small>🩵 {tr('رجاینا', 'Regina')} · {tr('ساسکاچوان', 'Saskatchewan')}</small>
        <strong dir="ltr">{clock(REGINA_TZ, shown)}</strong>
        <span>{dateText(REGINA_TZ, shown)} ({shiftLabel(shownShift)})</span>
        <b>{aheadText} {tr('ساعت عقب‌تر از اصفهان', 'hours behind Isfahan')}</b>
      </div>
    </div>

    <details className="time-convert-form">
      <summary>{tr('تبدیل ساعت دلخواه', 'Convert a chosen time')}</summary>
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
    </details>
  </section>
}
