import { useEffect, useMemo, useRef, useState } from 'react'
import SectionArt from './SectionArt'
import {
  DEFAULT_CITIES, PRAYER_LABELS, PRAYER_METHODS, bearingDeg, bestCallWindows, cityDateKey,
  compassLabel, fetchWeather, fmtClock, haversineKm, minutesOfDayIn, nextPrayer,
  prayerTimes, searchCities, sunArc, tzOffsetMinutes, weatherLabel,
  type PrayerMethod, type SkyCity, type WeatherNow,
} from './sky-love'

type Props = {
  language: 'fa' | 'en'
  profile: 'Kimia' | 'Ramin'
  trips: { id: string; title: string; destination: string; dateRange: string }[]
  onGoTrips: () => void
  onAddCall: (dateKey: string, time: string, tz: string) => void
}

const load = <T,>(key: string, fallback: T): T => {
  try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v ?? fallback } catch { return fallback }
}
const faNum = (v: string | number, fa: boolean) => fa ? String(v).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]) : String(v)
const durLabel = (minutes: number, fa: boolean) => {
  const m = Math.max(0, Math.round(minutes)); const h = Math.floor(m / 60); const r = m % 60
  if (fa) return h ? faNum(h, true) + ' ساعت' + (r ? ' و ' + faNum(r, true) + ' دقیقه' : '') : faNum(r, true) + ' دقیقه'
  return h ? h + 'h' + (r ? ' ' + r + 'm' : '') : r + 'm'
}

function useWeather(city: SkyCity) {
  const [weather, setWeather] = useState<WeatherNow | null>(() => load<WeatherNow | null>('us-sky-weather-' + city.id, null))
  const [error, setError] = useState(false)
  const [stale, setStale] = useState(false)
  useEffect(() => {
    let alive = true
    setWeather(load<WeatherNow | null>('us-sky-weather-' + city.id, null))
    fetchWeather(city).then(w => {
      if (!alive) return
      setWeather(w); setError(false); setStale(false)
      try { localStorage.setItem('us-sky-weather-' + city.id, JSON.stringify(w)) } catch { /* cache is best-effort */ }
    }).catch(() => { if (alive) { setError(true); setStale(true) } })
    return () => { alive = false }
  }, [city.id, city.lat, city.lon, city.tz]) // eslint-disable-line react-hooks/exhaustive-deps
  return { weather, error, stale }
}

export function SkyHomeCard({ language, onOpen }: { language: 'fa' | 'en'; onOpen: () => void }) {
  const fa = language === 'fa'
  const cities = load<[SkyCity, SkyCity]>('us-sky-cities', DEFAULT_CITIES)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 30000); return () => window.clearInterval(t) }, [])
  const w0 = useWeather(cities[0]); const w1 = useWeather(cities[1])
  const weathers = [w0.weather, w1.weather]
  const methods = load<[PrayerMethod, PrayerMethod]>('us-sky-methods', ['tehran', 'isna'])
  const next = cities.map((city, i) => nextPrayer(prayerTimes(city, methods[i], now), minutesOfDayIn(city.tz, now)))
  const nearest = next[0].inMinutes <= next[1].inMinutes ? 0 : 1
  const diffH = Math.abs(tzOffsetMinutes(cities[0].tz, now) - tzOffsetMinutes(cities[1].tz, now)) / 60
  const clock = (tz: string) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(now)
  return (
    <button type="button" className="sky-home-card" onClick={onOpen} aria-label={fa ? 'آسمان عشق؛ ساعت و هوای هر دو نفر' : 'Sky of Love; time and weather for both'}>
      <span className="sky-home-title"><span aria-hidden="true">☀️🌙</span> {fa ? 'آسمان عشق' : 'Sky of Love'} <small>{fa ? 'اختلاف' : 'Difference'} {faNum(diffH, fa)} {fa ? 'ساعت' : 'hours'}</small></span>
      <span className="sky-home-cities">
        {cities.map((city, i) => (
          <span key={city.id + i} className={'sky-home-city ' + (i === 0 ? 'is-kimia' : 'is-ramin')}>
            <small>{i === 0 ? '🩷' : '🩵'} {fa ? city.nameFa : city.nameEn}</small>
            <b>{clock(city.tz)}</b>
            <small>{weathers[i] ? weatherLabel(weathers[i]!.code, fa).icon + ' ' + faNum(weathers[i]!.temp, fa) + '° ' + weatherLabel(weathers[i]!.code, fa).label : (fa ? 'هوای امروز…' : "Today's weather…")}</small>
          </span>
        ))}
      </span>
      <span className="sky-home-next">
        {fa
          ? <>🕌 {PRAYER_LABELS.find(p => p.key === next[nearest].key)?.fa} {cities[nearest].nameFa} تا {durLabel(next[nearest].inMinutes, true)} دیگه · برای دیدن آسمان عشق بزن 💗</>
          : <>🕌 Next {PRAYER_LABELS.find(p => p.key === next[nearest].key)?.en} in {cities[nearest].nameEn} in {durLabel(next[nearest].inMinutes, false)} · Tap to open Sky of Love 💗</>}
      </span>
    </button>
  )
}

export default function SkyLove({ language, profile, trips, onGoTrips, onAddCall }: Props) {
  const fa = language === 'fa'
  const tr = (a: string, b: string) => fa ? a : b
  const [cities, setCities] = useState<[SkyCity, SkyCity]>(() => load('us-sky-cities', DEFAULT_CITIES))
  const [methods, setMethods] = useState<[PrayerMethod, PrayerMethod]>(() => load('us-sky-methods', ['tehran', 'isna']))
  const [showPrayer, setShowPrayer] = useState<boolean>(() => load('us-sky-show-prayer-' + profile, true))
  const [remindPrayer, setRemindPrayer] = useState<boolean>(() => load('us-sky-remind-prayer-' + profile, false))
  const [now, setNow] = useState(() => new Date())
  const [searchFor, setSearchFor] = useState<0 | 1 | null>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SkyCity[]>([])
  const [searchError, setSearchError] = useState('')
  const [heading, setHeading] = useState<number | null>(null)
  const [compassMsg, setCompassMsg] = useState('')
  const [meetingDate, setMeetingDate] = useState<string>(() => load('us-sky-meeting-date', ''))
  const [callAdded, setCallAdded] = useState('')
  const notifiedRef = useRef<string>('')

  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 20000); return () => window.clearInterval(t) }, [])
  useEffect(() => { localStorage.setItem('us-sky-cities', JSON.stringify(cities)) }, [cities])
  useEffect(() => { localStorage.setItem('us-sky-methods', JSON.stringify(methods)) }, [methods])
  useEffect(() => { localStorage.setItem('us-sky-show-prayer-' + profile, JSON.stringify(showPrayer)) }, [showPrayer, profile])
  useEffect(() => { localStorage.setItem('us-sky-remind-prayer-' + profile, JSON.stringify(remindPrayer)) }, [remindPrayer, profile])

  const w0 = useWeather(cities[0]); const w1 = useWeather(cities[1])
  const weathers = [w0, w1]
  const times = cities.map((city, i) => prayerTimes(city, methods[i], now))
  const myIndex = profile === 'Kimia' ? 0 : 1
  const otherIndex = 1 - myIndex
  const bearing = bearingDeg(cities[myIndex], cities[otherIndex])
  const distance = haversineKm(cities[0], cities[1])
  const diffH = Math.abs(tzOffsetMinutes(cities[0].tz, now) - tzOffsetMinutes(cities[1].tz, now)) / 60
  const callWindows = useMemo(() => bestCallWindows(cities[0], cities[1], now), [cities, now]) // eslint-disable-line react-hooks/exhaustive-deps

  // Optional in-app prayer reminder: only while the app is open (honest label).
  useEffect(() => {
    if (!remindPrayer || !showPrayer) return
    const mine = nextPrayer(times[myIndex], minutesOfDayIn(cities[myIndex].tz, now))
    const key = cities[myIndex].id + mine.key + cityDateKey(cities[myIndex].tz, now)
    if (mine.inMinutes <= 1 && notifiedRef.current !== key) {
      notifiedRef.current = key
      const label = PRAYER_LABELS.find(p => p.key === mine.key)
      const body = fa ? 'وقت ' + label?.fa + 'ه؛ دعامون برای همدیگه یادمون نره 🤲💗' : 'It is time for ' + label?.en + ' 🤲💗'
      if ('Notification' in window && Notification.permission === 'granted') new Notification(tr('آسمان عشق', 'Sky of Love'), { body })
      else window.alert(body)
    }
  }, [now]) // eslint-disable-line react-hooks/exhaustive-deps

  const enableCompass = async () => {
    try {
      const DOE = window.DeviceOrientationEvent as any
      if (DOE && typeof DOE.requestPermission === 'function') {
        const res = await DOE.requestPermission()
        if (res !== 'granted') { setCompassMsg(tr('اجازه‌ی قطب‌نما داده نشد؛ جهت ثابت رو می‌بینی.', 'Compass permission was not granted; showing the fixed direction.')); return }
      }
      const handler = (e: DeviceOrientationEvent) => {
        const anyE = e as any
        const h = typeof anyE.webkitCompassHeading === 'number' ? anyE.webkitCompassHeading : (e.alpha != null ? 360 - e.alpha : null)
        if (h != null) setHeading(h)
      }
      window.addEventListener('deviceorientation', handler)
      setCompassMsg(tr('قطب‌نما زنده شد؛ گوشی رو بچرخون تا عقربه‌ی قلبی سمت عشقت رو نشون بده 🧭💗', 'Compass is live; turn your phone and the heart needle points to your love 🧭💗'))
    } catch { setCompassMsg(tr('قطب‌نمای گوشی در دسترس نیست؛ جهت ثابت رو می‌بینی.', 'Device compass is unavailable; showing the fixed direction.')) }
  }

  const doSearch = async () => {
    setSearchError('')
    try { setResults(await searchCities(query.trim())) }
    catch { setSearchError(tr('جست‌وجوی شهر انجام نشد؛ اینترنت رو بررسی کن و دوباره تلاش کن.', 'City search failed; check your connection and try again.')) }
  }

  const clock = (tz: string) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(now)
  const dateLine = (tz: string) => {
    const persian = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(now)
    const greg = new Intl.DateTimeFormat(fa ? 'fa-IR-u-ca-gregory' : 'en-CA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(now)
    return persian + ' · ' + greg
  }
  const project = (city: SkyCity) => ({ x: (city.lon + 180) / 360 * 100, y: (90 - city.lat) / 180 * 100 })
  const p0 = project(cities[0]); const p1 = project(cities[1])
  const meetingDays = meetingDate ? Math.ceil((new Date(meetingDate + 'T12:00:00').getTime() - now.getTime()) / 86400000) : null

  return (
    <section className="sky-love" aria-label={tr('آسمان عشق', 'Sky of Love')}>
      <SectionArt kind="sky" />
      <div className="sky-head">
        <h3>☀️ {tr('آسمان عشق', 'Sky of Love')} 🌙</h3>
        <p>{tr('یک آسمان بالای سر هر دومونه؛ ساعت، هوا، طلوع و غروب و اوقات شرعی هر دو نفر، کنار هم 💗', 'One sky above us both: time, weather, sunrise, sunset and prayer times for both of us 💗')}</p>
      </div>

      <div className="sky-cities">
        {cities.map((city, i) => {
          const w = weathers[i]; const t = times[i]; const arc = sunArc(t, minutesOfDayIn(city.tz, now))
          const next = nextPrayer(t, minutesOfDayIn(city.tz, now))
          return (
            <article key={city.id + i} className={'sky-city ' + (i === 0 ? 'is-kimia' : 'is-ramin') + (arc.isDay ? ' is-day' : ' is-night')}>
              <header>
                <span>{i === 0 ? '🩷' : '🩵'} {fa ? city.nameFa : city.nameEn}</span>
                <button type="button" className="sky-change-city" onClick={() => { setSearchFor(i as 0 | 1); setResults([]); setQuery('') }}>{tr('تغییر شهر', 'Change city')}</button>
              </header>
              <div className="sky-clock">{clock(city.tz)}</div>
              <div className="sky-date">{dateLine(city.tz)}</div>
              {w.weather ? <>
                <div className="sky-weather-now">
                  <span className="sky-weather-icon" aria-hidden="true">{weatherLabel(w.weather.code, fa).icon}</span>
                  <b>{faNum(w.weather.temp, fa)}°</b>
                  <span>{weatherLabel(w.weather.code, fa).label}<small>{tr('حس واقعی', 'Feels like')} {faNum(w.weather.feels, fa)}° · {tr('کمینه', 'Low')} {faNum(w.weather.todayMin, fa)}° · {tr('بیشینه', 'High')} {faNum(w.weather.todayMax, fa)}°</small></span>
                </div>
                {w.stale && <p className="sky-stale">{tr('اینترنت قطع است؛ آخرین هوای ذخیره‌شده رو می‌بینی.', 'You are offline; showing the last saved weather.')}</p>}
                <div className="sky-hourly" aria-label={tr('پیش‌بینی ساعت‌های آینده', 'Hourly forecast')}>
                  {w.weather.hourly.map(h => <span key={h.time}><small>{faNum(h.time.slice(11, 16), fa)}</small><i aria-hidden="true">{weatherLabel(h.code, fa).icon}</i><b>{faNum(h.temp, fa)}°</b></span>)}
                </div>
                <div className="sky-daily" aria-label={tr('پیش‌بینی روزهای آینده', 'Daily forecast')}>
                  {w.weather.daily.slice(1).map(d => <span key={d.date}><small>{new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { weekday: 'short', timeZone: city.tz }).format(new Date(d.date + 'T12:00:00Z'))}</small><i aria-hidden="true">{weatherLabel(d.code, fa).icon}</i><b>{faNum(d.min, fa)}° / {faNum(d.max, fa)}°</b></span>)}
                </div>
              </> : <p className="sky-stale">{w.error ? tr('هوای این شهر الان گرفته نشد؛ اینترنت رو بررسی کن و دوباره وارد بخش شو.', 'Weather could not be loaded; check your connection and reopen this section.') : tr('در حال گرفتن هوای شهر…', 'Loading weather…')}</p>}

              <div className="sky-arc" aria-label={tr('قوس خورشید و ماه', 'Sun and moon arc')}>
                <svg viewBox="0 0 200 92" role="img" aria-hidden="true">
                  <path d="M14 82 A 86 74 0 0 1 186 82" fill="none" stroke="rgba(216,169,78,.55)" strokeWidth="2.4" strokeDasharray="3 6" strokeLinecap="round" />
                  <line x1="6" y1="82" x2="194" y2="82" stroke="rgba(216,169,78,.7)" strokeWidth="2" strokeLinecap="round" />
                  {(() => { const a = Math.PI * (1 - arc.progress); const x = 100 + 86 * Math.cos(a); const y = 82 - 74 * Math.sin(a)
                    return arc.isDay
                      ? <g><circle cx={x} cy={y} r="11" fill="#ffd43b" stroke="#f08c00" strokeWidth="2.4" /><circle cx={x} cy={y} r="17" fill="none" stroke="rgba(240,140,0,.35)" strokeWidth="2" /></g>
                      : <path transform={`translate(${x} ${y})`} d="M6 -11 a13 13 0 1 0 7 22 a10.5 10.5 0 1 1 -7 -22 Z" fill="#e5dbff" stroke="#9775fa" strokeWidth="2" /> })()}
                </svg>
                <div className="sky-arc-labels">
                  <span>🌅 {tr('طلوع', 'Sunrise')} {faNum(fmtClock(t.sunrise), fa)}</span>
                  <span>{tr('طول روز', 'Day length')} {durLabel(arc.dayLength, fa)}</span>
                  <span>🌇 {tr('غروب', 'Sunset')} {faNum(fmtClock(t.sunset), fa)}</span>
                </div>
                <p>{arc.nextEvent.kind === 'sunset'
                  ? tr('غروب تا ', 'Sunset in ') + durLabel(arc.nextEvent.inMinutes, fa) + tr(' دیگه‌ست 🌇', ' 🌇')
                  : tr('طلوع تا ', 'Sunrise in ') + durLabel(arc.nextEvent.inMinutes, fa) + tr(' دیگه‌ست 🌅', ' 🌅')}</p>
              </div>

              {showPrayer && <div className="sky-prayer">
                <h4>🕌 {tr('اوقات شرعی', 'Prayer times')} {fa ? city.nameFa : city.nameEn}</h4>
                <ul>
                  {PRAYER_LABELS.map(p => (
                    <li key={p.key} className={next.key === p.key ? 'is-next' : ''}>
                      <span>{fa ? p.fa : p.en}{next.key === p.key ? ' · ' + tr('بعدی', 'next') : ''}</span>
                      <b>{faNum(fmtClock(t[p.key]), fa)}</b>
                    </li>
                  ))}
                </ul>
                <p className="sky-prayer-next">{tr('وقت بعدی: ', 'Next: ')}{fa ? PRAYER_LABELS.find(p => p.key === next.key)?.fa : PRAYER_LABELS.find(p => p.key === next.key)?.en}
                  {' · '}{faNum(fmtClock(next.at), fa)}{next.tomorrow ? tr(' (فردا)', ' (tomorrow)') : ''} · {tr('تا ', 'in ')}{durLabel(next.inMinutes, fa)}{tr(' دیگه 🤲', ' 🤲')}</p>
                <label className="sky-method">{tr('روش محاسبه', 'Calculation method')}
                  <select value={methods[i]} onChange={e => setMethods(old => { const nextM = [...old] as [PrayerMethod, PrayerMethod]; nextM[i] = e.target.value as PrayerMethod; return nextM })}>
                    {PRAYER_METHODS.map(m => <option key={m.id} value={m.id}>{fa ? m.fa : m.en}</option>)}
                  </select>
                </label>
              </div>}
            </article>
          )
        })}
      </div>

      {searchFor !== null && <div className="sky-search" role="dialog" aria-label={tr('انتخاب شهر', 'Choose a city')}>
        <h4>{tr('شهر تازه رو جست‌وجو کن', 'Search for a city')}</h4>
        <div className="sky-search-row">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder={tr('نام شهر…', 'City name…')} onKeyDown={e => { if (e.key === 'Enter') void doSearch() }} />
          <button type="button" className="primary-button" onClick={() => void doSearch()}>{tr('جست‌وجو', 'Search')}</button>
          <button type="button" className="soft-button" onClick={() => setSearchFor(null)}>{tr('لغو', 'Cancel')}</button>
        </div>
        {searchError && <p className="sky-stale" role="alert">{searchError}</p>}
        <div className="sky-search-results">
          {results.map(r => <button key={r.id} type="button" onClick={() => { setCities(old => { const nextC = [...old] as [SkyCity, SkyCity]; nextC[searchFor] = r; return nextC }); setSearchFor(null) }}>
            📍 {r.nameFa} <small>{r.tz}</small></button>)}
        </div>
        <p className="sky-note">{tr('فقط مرکز تقریبی شهر انتخابی ذخیره می‌شه؛ لوکیشن دقیق هیچ‌وقت وارد اپ نمی‌شه.', 'Only the approximate city centre is saved; exact location never enters the app.')}</p>
      </div>}

      <article className="sky-map-card">
        <h4>💗 {tr('نقشه‌ی دو قلب', 'Map of two hearts')}</h4>
        <div className="sky-map" role="img" aria-label={tr('نقشه‌ی جهان با قلب صورتی و آبی و خط نورانی بین آن‌ها', 'World map with pink and blue hearts joined by a glowing line')}>
          <svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
            <rect width="100" height="50" fill="rgba(186,230,253,.35)" />
            <path d="M6 14 L16 8 L27 10 L30 16 L26 22 L22 30 L18 38 L15 30 L11 24 L6 20 Z" fill="rgba(167,243,208,.85)" />
            <path d="M42 12 L52 8 L62 10 L66 16 L60 20 L58 28 L52 36 L48 28 L44 20 Z" fill="rgba(253,230,138,.8)" />
            <path d="M64 10 L78 8 L88 13 L86 20 L78 24 L74 32 L70 24 L65 18 Z" fill="rgba(251,207,232,.85)" />
            <path d="M80 34 L90 33 L93 39 L86 42 L80 39 Z" fill="rgba(191,219,254,.9)" />
            <path d={`M${p0.x} ${p0.y / 2} Q ${(p0.x + p1.x) / 2} ${Math.min(p0.y, p1.y) / 2 - 14} ${p1.x} ${p1.y / 2}`} fill="none" stroke="#f59e0b" strokeWidth=".7" strokeDasharray="1.6 1.4" strokeLinecap="round" />
          </svg>
          <span className="sky-pin is-kimia" style={{ left: p0.x + '%', top: p0.y + '%' }}>🩷<small>{fa ? cities[0].nameFa : cities[0].nameEn}</small></span>
          <span className="sky-pin is-ramin" style={{ left: p1.x + '%', top: p1.y + '%' }}>🩵<small>{fa ? cities[1].nameFa : cities[1].nameEn}</small></span>
        </div>
        <p>{tr('فاصله‌ی تقریبی', 'Approximate distance')} <b>{faNum(Math.round(distance).toLocaleString(fa ? 'fa-IR' : 'en-CA'), fa)} {tr('کیلومتر', 'km')}</b>
          {' · '}{tr('اختلاف ساعت', 'Time difference')} <b>{faNum(diffH, fa)} {tr('ساعت', 'hours')}</b></p>
        <p className="sky-love-line">{tr('این همه راه، ولی دلمون به هم نزدیکه 💗', 'All this distance, yet our hearts are close 💗')}</p>
      </article>

      <article className="sky-compass-card">
        <h4>🧭 {tr('قطب‌نمای دلتنگی', 'Compass of longing')}</h4>
        <div className="sky-compass" role="img" aria-label={tr('قطب‌نما با عقربه‌ی قلبی به سمت عشق تو', 'Compass with a heart needle pointing to your love')}>
          <span className="sky-compass-dir dir-n">{tr('شمال', 'N')}</span>
          <span className="sky-compass-dir dir-e">{tr('شرق', 'E')}</span>
          <span className="sky-compass-dir dir-s">{tr('جنوب', 'S')}</span>
          <span className="sky-compass-dir dir-w">{tr('غرب', 'W')}</span>
          <span className="sky-compass-needle" style={{ transform: `translate(-50%,-100%) rotate(${heading != null ? bearing - heading : bearing}deg)` }}>💗</span>
          <span className="sky-compass-centre" aria-hidden="true" />
        </div>
        <p>{profile === 'Kimia'
          ? tr('رامین از اینجا به سمت ', 'Ramin is to the ') + compassLabel(bearing, fa) + tr(' دلت نشسته 🩵', ' from here 🩵')
          : tr('کیمیا از اینجا به سمت ', 'Kimia is to the ') + compassLabel(bearing, fa) + tr(' دلت نشسته 🩷', ' from here 🩷')}
          {' · '}{faNum(Math.round(bearing), fa)}°</p>
        <button type="button" className="soft-button" onClick={() => void enableCompass()}>{tr('زنده‌کردن قطب‌نما با چرخش گوشی', 'Make the compass live with phone rotation')}</button>
        {compassMsg && <p className="sky-note" role="status">{compassMsg}</p>}
      </article>

      <article className="sky-call-card">
        <h4>📞 {tr('بهترین ساعت تماس', 'Best time to call')}</h4>
        {callWindows.length ? <div className="sky-call-list">
          {callWindows.map((w, i) => (
            <div key={i} className="sky-call-row">
              <span>🩷 {fa ? cities[0].nameFa : cities[0].nameEn} <b>{faNum(fmtClock(w.startA), fa)}</b></span>
              <span>🩵 {fa ? cities[1].nameFa : cities[1].nameEn} <b>{faNum(fmtClock(w.startB), fa)}</b></span>
              <small>{tr('تا ', 'in ')}{durLabel(w.inMinutes, fa)}{tr(' دیگه', '')}</small>
              <button type="button" className="soft-button" onClick={() => {
                const at = new Date(now.getTime() + w.inMinutes * 60000)
                onAddCall(cityDateKey(cities[0].tz, at), fmtClock(w.startA), cities[0].tz)
                setCallAdded(tr('تماس تصویری در تقویم ما ثبت شد 💗', 'Video call added to our calendar 💗'))
              }}>{tr('ثبت در تقویم ما', 'Add to our calendar')}</button>
            </div>
          ))}
        </div> : <p>{tr('امروز بازه‌ی بیداری مشترک پیدا نشد؛ فردا دوباره نگاه کن.', 'No shared waking window found today; check again tomorrow.')}</p>}
        {callAdded && <p className="sky-note" role="status">{callAdded}</p>}
      </article>

      <article className="sky-meeting-card">
        <h4>✈️ {tr('نقطه‌ی دیدار و مسیر عشق', 'Meeting point & path of love')}</h4>
        {trips.length ? <ul className="sky-trip-list">{trips.slice(0, 3).map(t => <li key={t.id}>🧳 <b>{t.title}</b>{t.destination ? ' · ' + t.destination : ''}{t.dateRange ? ' · ' + t.dateRange : ''}</li>)}</ul>
          : <p>{tr('هنوز سفری ثبت نشده؛ دیدار بعدی‌تون رو در سفرهای ما بنویسید تا مسیر عشق از همان‌جا شروع بشه.', 'No trip saved yet; write your next meeting in Our Trips and the path of love starts there.')}</p>}
        <label className="sky-meeting-date">{tr('تاریخ دیدار بعدی (اختیاری)', 'Next meeting date (optional)')}
          <input type="date" value={meetingDate} onChange={e => { setMeetingDate(e.target.value); localStorage.setItem('us-sky-meeting-date', JSON.stringify(e.target.value)) }} />
        </label>
        {meetingDays != null && meetingDays >= 0 && <p className="sky-countdown">{tr('تا بغل بعدی‌مون ', 'Until our next hug: ')}{faNum(meetingDays, fa)} {tr('روز مونده 💗', 'days 💗')}</p>}
        <button type="button" className="soft-button" onClick={onGoTrips}>{tr('رفتن به سفرهای ما', 'Go to Our Trips')}</button>
      </article>

      <article className="sky-prefs-card">
        <h4>⚙️ {tr('تنظیمات آسمان عشق', 'Sky of Love settings')}</h4>
        <label><input type="checkbox" checked={showPrayer} onChange={e => setShowPrayer(e.target.checked)} /> {tr('نمایش اوقات شرعی برای من', 'Show prayer times for me')}</label>
        <label><input type="checkbox" checked={remindPrayer} onChange={e => { setRemindPrayer(e.target.checked); if (e.target.checked && 'Notification' in window && Notification.permission === 'default') void Notification.requestPermission() }} /> {tr('یادآوری اذان وقتی اپ باز است', 'Prayer reminder while the app is open')}</label>
        <p className="sky-note">{tr('یادآوری فقط وقتی اپ باز است کار می‌کند؛ با اپ کاملاً بسته اعلان اذان ارسال نمی‌شود. اوقات شرعی روی خود گوشی و با مرکز تقریبی شهر حساب می‌شود و هوا از Open-Meteo می‌آید.', 'The reminder works only while the app is open; no prayer alert is sent when the app is fully closed. Prayer times are calculated on this phone from the approximate city centre, and weather comes from Open-Meteo.')}</p>
      </article>
    </section>
  )
}
