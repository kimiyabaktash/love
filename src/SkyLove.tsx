import { useEffect, useRef, useState } from 'react'
import SectionArt from './SectionArt'
import { WORLD_LAND_PATH, IRAN_PATH, CANADA_PATH, mapProject } from './world-map'
import {
  DEFAULT_CITIES, PRAYER_LABELS, PRAYER_METHODS, SEASON_LABELS, bearingDeg, cityDateKey,
  compassLabel, dayPhase, DAY_PHASE_ICON, fetchWeather, fmtClock, haversineKm, minutesOfDayIn, moonPhase,
  moonRiseSet, nextPrayer, prayerTimes, searchCities, seasonInfo, sunArc, tzOffsetMinutes,
  upcomingSeasonalDays, weatherLabel, weatherScene,
  type DayPhase, type PrayerMethod, type SkyCity, type WeatherNow, type WeatherScene,
} from './sky-love'

type Props = {
  language: 'fa' | 'en'
  profile: 'Kimia' | 'Ramin'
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

// Golden dotted arc along the real great-circle route between the cities.
const greatCirclePath = (a: SkyCity, b: SkyCity) => {
  const rad = Math.PI / 180
  const va = [Math.cos(a.lat * rad) * Math.cos(a.lon * rad), Math.cos(a.lat * rad) * Math.sin(a.lon * rad), Math.sin(a.lat * rad)]
  const vb = [Math.cos(b.lat * rad) * Math.cos(b.lon * rad), Math.cos(b.lat * rad) * Math.sin(b.lon * rad), Math.sin(b.lat * rad)]
  const dot = Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]))
  const omega = Math.acos(dot)
  if (omega < 1e-6) return ''
  let d = ''; let prevX: number | null = null
  for (let i = 0; i <= 72; i++) {
    const t = i / 72
    const ka = Math.sin((1 - t) * omega) / Math.sin(omega); const kb = Math.sin(t * omega) / Math.sin(omega)
    const x = ka * va[0] + kb * vb[0]; const y = ka * va[1] + kb * vb[1]; const z = ka * va[2] + kb * vb[2]
    const lat = Math.asin(Math.max(-1, Math.min(1, z))) / rad; const lon = Math.atan2(y, x) / rad
    const pt = mapProject(lat, lon)
    d += (prevX == null || Math.abs(pt.x - prevX) > 180 ? 'M' : 'L') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1)
    prevX = pt.x
  }
  return d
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

// Weather scene painted behind a city card's text: the picture follows the
// city's real weather (sunny, cloudy, rain, snow, fog, storm) and its own
// day/night phase. Decor only — aria-hidden and pointer-events none in CSS.
const sceneOf = (w: WeatherNow | null): WeatherScene | null => w ? weatherScene(w.code, w.temp) : null
const sceneClass = (w: WeatherNow | null) => { const sc = sceneOf(w); return sc ? ' sky-weather-' + sc : '' }
function WeatherSceneArt({ scene, phase }: { scene: WeatherScene | null; phase: DayPhase }) {
  if (!scene) return null
  const night = phase === 'night'
  const cloud = night ? 'rgba(205,218,255,.30)' : 'rgba(255,255,255,.90)'
  const cloudShade = night ? 'rgba(160,178,230,.24)' : 'rgba(226,242,255,.82)'
  const rain = night ? 'rgba(175,220,255,.60)' : 'rgba(64,138,198,.48)'
  const clouds = (ys: number[]) => ys.map((y, i) => (
    <g key={i} fill={i % 2 ? cloudShade : cloud}>
      <ellipse cx={i % 2 ? 238 : 62} cy={y} rx="52" ry="17" />
      <ellipse cx={i % 2 ? 214 : 88} cy={y - 10} rx="34" ry="15" />
      <ellipse cx={i % 2 ? 264 : 38} cy={y - 6} rx="30" ry="13" />
      <ellipse cx="150" cy={y + 4} rx="44" ry="14" />
    </g>
  ))
  const rainLines = (count: number) => Array.from({ length: count }, (_, i) => {
    const x = 18 + (i * 37) % 272; const y = 34 + (i * 29) % 112
    return <line key={i} x1={x} y1={y} x2={x - 7} y2={y + 19} stroke={rain} strokeWidth="2.4" strokeLinecap="round" />
  })
  const pine = (x: number, y: number, scale: number) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-3" y="8" width="6" height="14" rx="2" fill="#7a5a44" />
      <path d="M0 -38 L14 -10 L7 -10 L18 10 L-18 10 L-7 -10 L-14 -10 Z" fill={night ? '#2f5d6b' : '#5f9ea8'} />
      <path d="M0 -38 L9 -20 L-9 -20 Z M-13 -4 L13 -4 L17 6 L-17 6 Z" fill="rgba(255,255,255,.88)" />
    </g>
  )
  return (
    <svg className={'sky-weather-art sky-weather-art-' + scene} viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {scene === 'clear' && (night
        ? <g fill="#ffffff">{[[36,30],[84,18],[150,26],[216,16],[264,34],[58,66],[244,72]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%2?1.8:2.5} opacity=".9" />)}</g>
        : clouds([30]))}
      {scene === 'cloudy' && clouds([34, 158])}
      {(scene === 'rain' || scene === 'storm') && <>{clouds([30])}{rainLines(scene === 'storm' ? 12 : 18)}</>}
      {scene === 'storm' && <polygon points="152,54 132,96 149,96 137,132 174,88 155,88 170,54" fill="#ffd43b" stroke="#f08c00" strokeWidth="2" strokeLinejoin="round" opacity=".92" />}
      {scene === 'fog' && <g fill={night ? 'rgba(220,228,255,.30)' : 'rgba(255,255,255,.62)'}>
        {[42, 78, 114, 150].map((y, i) => <rect key={y} x={i % 2 ? 52 : 18} y={y} width="230" height="17" rx="8.5" />)}
      </g>}
      {scene === 'snow' && <>
        {night
          ? <g><circle cx="150" cy="26" r="13" fill="#fff4d6" opacity=".95" /><circle cx="157" cy="21" r="11" fill="#2b3d6e" opacity=".9" /></g>
          : <g><circle cx="150" cy="26" r="15" fill="#ffd43b" opacity=".95" /><circle cx="150" cy="26" r="23" fill="none" stroke="rgba(255,212,59,.45)" strokeWidth="5" /></g>}
        {clouds([42])}
        <g fill="#ffffff">{Array.from({ length: 26 }, (_, i) => {
          const x = 12 + (i * 43) % 282; const y = 16 + (i * 31) % 128
          return i % 4 === 0
            ? <text key={i} x={x} y={y} fontSize="13" textAnchor="middle" opacity=".95">❄</text>
            : <circle key={i} cx={x} cy={y} r={i % 3 ? 2.1 : 3.1} opacity=".92" />
        })}</g>
        <path d="M0 156 Q58 140 118 152 T300 148 V180 H0 Z" fill="rgba(255,255,255,.94)" />
        <path d="M0 168 Q80 154 160 164 T300 162 V180 H0 Z" fill="rgba(232,246,255,.96)" />
        {pine(34, 150, 1)}{pine(66, 158, .72)}{pine(96, 164, .55)}{pine(268, 150, 1.05)}{pine(234, 160, .68)}{pine(204, 164, .55)}
      </>}
    </svg>
  )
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
  const phases = cities.map((city, i) => dayPhase(prayerTimes(city, methods[i], now), minutesOfDayIn(city.tz, now)))
  const clock = (tz: string) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(now)
  return (
    <button type="button" className="sky-home-card" onClick={onOpen} aria-label={fa ? 'آسمان عشق؛ ساعت و هوای هر دو نفر' : 'Sky of Love; time and weather for both'}>
      <span className="sky-home-title"><span aria-hidden="true">☀️🌙</span> {fa ? 'آسمان عشق' : 'Sky of Love'}</span>
      <span className="sky-home-cities">
        {cities.map((city, i) => (
          <span key={city.id + i} className={'sky-home-city sky-phase-' + phases[i] + sceneClass(weathers[i]) + ' ' + (i === 0 ? 'is-kimia' : 'is-ramin')}>
            <WeatherSceneArt scene={sceneOf(weathers[i])} phase={phases[i]} />
            <small>{i === 0 ? '🩷' : '🩵'} {fa ? city.nameFa : city.nameEn} <span aria-hidden="true">{DAY_PHASE_ICON[phases[i]]}{phases[i] === 'night' ? '⭐' : ''}</span></small>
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

export default function SkyLove({ language, profile }: Props) {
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
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false)
  const [cityMsg, setCityMsg] = useState('')
  const searchRef = useRef<HTMLDivElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const [heading, setHeading] = useState<number | null>(null)
  const [compassMsg, setCompassMsg] = useState('')
  const [skyTab, setSkyTab] = useState<'weather'|'prayer'|'map'|'moon'|'sun'|'seasons'>(() => {
    const saved = load<string>('us-sky-tab', 'weather')
    return (['weather','prayer','map','moon','sun','seasons'].includes(saved) ? saved : 'weather') as 'weather'|'prayer'|'map'|'moon'|'sun'|'seasons'
  })
  const notifiedRef = useRef<string>('')

  useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 20000); return () => window.clearInterval(t) }, [])
  useEffect(() => { localStorage.setItem('us-sky-cities', JSON.stringify(cities)) }, [cities])
  useEffect(() => { localStorage.setItem('us-sky-tab', JSON.stringify(skyTab)) }, [skyTab])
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
    if (query.trim().length < 2) { setSearchError(tr('نام شهر رو کامل‌تر بنویس؛ مثلاً تهران یا Toronto.', 'Type more of the city name, e.g. Tehran.')); setSearched(false); return }
    setSearchError(''); setSearching(true); setSearched(false)
    try { setResults(await searchCities(query.trim())); setSearched(true) }
    catch { setResults([]); setSearchError(tr('جست‌وجوی شهر انجام نشد؛ اینترنت رو بررسی کن و دوباره تلاش کن. شهر قبلی‌ات سر جاش مونده.', 'City search failed; check your connection and try again. Your previous city is unchanged.')) }
    finally { setSearching(false) }
  }
  const openCitySearch = (i: 0 | 1) => {
    setSearchFor(i); setResults([]); setQuery(''); setSearchError(''); setSearched(false); setCityMsg('')
    window.setTimeout(() => {
      searchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      searchInputRef.current?.focus()
    }, 60)
  }

  const clock = (tz: string) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(now)
  const dateLine = (tz: string) => {
    const persian = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(now)
    const greg = new Intl.DateTimeFormat(fa ? 'fa-IR-u-ca-gregory' : 'en-CA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: tz }).format(now)
    return persian + ' · ' + greg
  }
  const project = (city: SkyCity) => { const pt = mapProject(city.lat, city.lon); return { x: pt.x / 360 * 100, y: pt.y / 145 * 100 } }
  // Pins keep a safe margin inside the frame: the heart is centred on the
  // city point and clamped away from every edge, and its label flips above
  // the heart near the bottom, so neither heart nor label is ever clipped.
  const clampPin = (pt: { x: number; y: number }) => ({
    x: Math.min(89, Math.max(11, pt.x)),
    y: Math.min(80, Math.max(18, pt.y)),
  })
  const p0 = clampPin(project(cities[0])); const p1 = clampPin(project(cities[1]))
  const dualDate = (d: Date) => {
    const persian = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d)
    const greg = new Intl.DateTimeFormat(fa ? 'fa-IR-u-ca-gregory' : 'en-CA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d)
    return persian + ' · ' + greg
  }
  const moon = moonPhase(now)

  return (
    <section className="sky-love" aria-label={tr('آسمان عشق', 'Sky of Love')}>
      <SectionArt kind="sky" />
      <div className="sky-head">
        <h3>☀️ {tr('آسمان عشق', 'Sky of Love')} 🌙</h3>
        <p>{tr('یک آسمان بالای سر هر دومونه؛ ساعت، هوا، طلوع و غروب و اوقات شرعی هر دو نفر، کنار هم 💗', 'One sky above us both: time, weather, sunrise, sunset and prayer times for both of us 💗')}</p>
      </div>

      <nav className="sky-tabs" role="tablist" aria-label={tr('بخش‌های آسمان عشق', 'Sky of Love sections')}>
        {([
          ['weather', '☀️', tr('ساعت و هوا', 'Time & weather')],
          ['prayer', '🕌', tr('اوقات شرعی', 'Prayer times')],
          ['map', '🧭', tr('نقشه و قطب‌نما', 'Map & compass')],
          ['moon', '🌙', tr('ماه و ستاره‌های ما', 'Our moon & stars')],
          ['sun', '🌅', tr('طلوع و غروب ما', 'Our sunrise & sunset')],
          ['seasons', '🍂', tr('فصل‌های ما', 'Our seasons')],
        ] as const).map(([id, icon, label]) => (
          <button key={id} type="button" role="tab" aria-selected={skyTab === id}
            className={'sky-tab sky-tab-' + id + (skyTab === id ? ' is-active' : '')}
            onClick={() => setSkyTab(id)}><span aria-hidden="true">{icon}</span> {label}</button>
        ))}
      </nav>

      {skyTab === 'weather' && <>
      {searchFor !== null && <div className="sky-search" ref={searchRef} role="dialog" aria-label={tr('انتخاب شهر', 'Choose a city')}>
        <h4>{tr('شهر تازه رو جست‌وجو کن', 'Search for a city')}</h4>
        <div className="sky-search-row">
          <input ref={searchInputRef} value={query} onChange={e => setQuery(e.target.value)} placeholder={tr('نام شهر…', 'City name…')} onKeyDown={e => { if (e.key === 'Enter') void doSearch() }} />
          <button type="button" className="primary-button" onClick={() => void doSearch()} disabled={searching}>{searching ? tr('در حال جست‌وجو…', 'Searching…') : tr('جست‌وجو', 'Search')}</button>
          <button type="button" className="soft-button" onClick={() => setSearchFor(null)}>{tr('لغو', 'Cancel')}</button>
        </div>
        {searchError && <p className="sky-stale" role="alert">{searchError}</p>}
        {searched && !results.length && !searchError && <p className="sky-stale" role="status">{tr('شهری با این نام پیدا نشد؛ املای فارسی یا انگلیسی‌اش رو امتحان کن. شهر قبلی‌ات سر جاش مونده.', 'No city found with that name; try the Persian or English spelling. Your previous city is unchanged.')}</p>}
        <div className="sky-search-results">
          {results.map(r => <button key={r.id} type="button" onClick={() => { setCities(old => { const nextC = [...old] as [SkyCity, SkyCity]; nextC[searchFor] = r; return nextC }); setSearchFor(null); setCityMsg(tr('شهر تازه ثبت شد: ', 'New city saved: ') + (fa ? r.nameFa : r.nameEn) + ' 💗') }}>
            📍 {r.nameFa} <small>{r.tz}</small></button>)}
        </div>
        <p className="sky-note">{tr('فقط مرکز تقریبی شهر انتخابی ذخیره می‌شه؛ لوکیشن دقیق هیچ‌وقت وارد اپ نمی‌شه.', 'Only the approximate city centre is saved; exact location never enters the app.')}</p>
      </div>}

      {cityMsg && <p className="sky-city-msg" role="status">{cityMsg}</p>}
      <div className="sky-cities">
        {cities.map((city, i) => {
          const w = weathers[i]; const t = times[i]; const arc = sunArc(t, minutesOfDayIn(city.tz, now)); const phase = dayPhase(t, minutesOfDayIn(city.tz, now))
          return (
            <article key={city.id + i} className={'sky-city sky-phase-' + phase + sceneClass(w.weather) + ' ' + (i === 0 ? 'is-kimia' : 'is-ramin') + (arc.isDay ? ' is-day' : ' is-night')}>
              <WeatherSceneArt scene={sceneOf(w.weather)} phase={phase} />
              <header>
                <span>{i === 0 ? '🩷' : '🩵'} {fa ? city.nameFa : city.nameEn} <span aria-hidden="true">{DAY_PHASE_ICON[dayPhase(t, minutesOfDayIn(city.tz, now))]}{dayPhase(t, minutesOfDayIn(city.tz, now)) === 'night' ? '⭐' : ''}</span></span>
                <button type="button" className="sky-change-city" onClick={() => openCitySearch(i as 0 | 1)}>{tr('تغییر شهر', 'Change city')}</button>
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

            </article>
          )
        })}
      </div>

      </>}


      {skyTab === 'prayer' && <>
      <div className="sky-cities sky-prayer-cities">
        {cities.map((city, i) => {
          const t = times[i]; const next = nextPrayer(t, minutesOfDayIn(city.tz, now))
          return (
            <article key={city.id + i} className={'sky-city sky-prayer-city ' + (i === 0 ? 'is-kimia' : 'is-ramin')}>
              <header><span>{i === 0 ? '🩷' : '🩵'} {fa ? city.nameFa : city.nameEn}</span><span>{clock(city.tz)}</span></header>
              {showPrayer ? <div className="sky-prayer">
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
              </div>
              : <p className="sky-note">{tr('نمایش اوقات شرعی برای تو خاموش است؛ از تنظیمات پایین روشنش کن.', 'Prayer times are hidden for you; turn them on in the settings below.')}</p>}
            </article>
          )
        })}
      </div>
      <article className="sky-prefs-card">
        <h4>⚙️ {tr('تنظیمات آسمان عشق', 'Sky of Love settings')}</h4>
        <label><input type="checkbox" checked={showPrayer} onChange={e => setShowPrayer(e.target.checked)} /> {tr('نمایش اوقات شرعی برای من', 'Show prayer times for me')}</label>
        <label><input type="checkbox" checked={remindPrayer} onChange={e => { setRemindPrayer(e.target.checked); if (e.target.checked && 'Notification' in window && Notification.permission === 'default') void Notification.requestPermission() }} /> {tr('یادآوری اذان وقتی اپ باز است', 'Prayer reminder while the app is open')}</label>
        <p className="sky-note">{tr('یادآوری فقط وقتی اپ باز است کار می‌کند؛ با اپ کاملاً بسته اعلان اذان ارسال نمی‌شود. اوقات شرعی روی خود گوشی و با مرکز تقریبی شهر حساب می‌شود و هوا از Open-Meteo می‌آید.', 'The reminder works only while the app is open; no prayer alert is sent when the app is fully closed. Prayer times are calculated on this phone from the approximate city centre, and weather comes from Open-Meteo.')}</p>
      </article>
      </>}

      {skyTab === 'map' && <>
      <article className="sky-map-card">
        <h4>💗 {tr('نقشه‌ی دو قلب', 'Map of two hearts')}</h4>
        <div className="sky-map" role="img" aria-label={tr('نقشه‌ی جهان با قلب صورتی و آبی و خط نورانی بین آن‌ها', 'World map with pink and blue hearts joined by a glowing line')}>
          <svg viewBox="0 0 360 145" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="skyOcean" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#bae6fd" /><stop offset="100%" stopColor="#e0f2fe" />
              </linearGradient>
            </defs>
            <rect width="360" height="145" fill="url(#skyOcean)" />
            <path d={WORLD_LAND_PATH} fill="#c9f2d6" stroke="rgba(90,140,115,.6)" strokeWidth=".5" strokeLinejoin="round" />
            <path d={CANADA_PATH} fill="#38bdf8" fillOpacity=".85" stroke="#0369a1" strokeWidth="1.1" strokeLinejoin="round" />
            <path d={IRAN_PATH} fill="#f472b6" fillOpacity=".9" stroke="#be185d" strokeWidth="1.1" strokeLinejoin="round" />
            <path d={greatCirclePath(cities[0], cities[1])} fill="none" stroke="rgba(255,255,255,.85)" strokeWidth="3.4" strokeDasharray="3.2 2.6" strokeLinecap="round" />
            <path d={greatCirclePath(cities[0], cities[1])} fill="none" stroke="#f59e0b" strokeWidth="1.9" strokeDasharray="3.2 2.6" strokeLinecap="round" />
          </svg>
          <span className={'sky-pin is-kimia' + (p0.y > 72 ? ' label-above' : '')} style={{ left: p0.x + '%', top: p0.y + '%' }}><span className="sky-pin-heart" aria-hidden="true">🩷</span><small>{fa ? cities[0].nameFa : cities[0].nameEn}</small></span>
          <span className={'sky-pin is-ramin' + (p1.y > 72 ? ' label-above' : '')} style={{ left: p1.x + '%', top: p1.y + '%' }}><span className="sky-pin-heart" aria-hidden="true">🩵</span><small>{fa ? cities[1].nameFa : cities[1].nameEn}</small></span>
        </div>
        <p className="sky-distance-line"><span>{tr('فاصله‌ی تقریبی', 'Approximate distance')} <b>{faNum(Math.round(distance).toLocaleString(fa ? 'fa-IR' : 'en-CA'), fa)} {tr('کیلومتر', 'km')}</b></span><span aria-hidden="true">·</span><span>{tr('اختلاف ساعت', 'Time difference')} <b>{faNum(diffH, fa)} {tr('ساعت', 'hours')}</b></span></p>
        <p className="sky-love-line">{tr('این همه راه، ولی دلمون به هم نزدیکه 💗', 'All this distance, yet our hearts are close 💗')}</p>
      </article>

      <article className="sky-compass-card">
        <h4>🧭 {tr('قطب‌نمای دلتنگی', 'Compass of longing')}</h4>
        <div className="sky-compass" role="img" aria-label={tr('قطب‌نمای واقعی با درجه‌بندی و عقربه‌ی قلبی به سمت عشق تو', 'Real compass with degree markings and a heart needle pointing to your love')}>
          <svg className="sky-compass-svg" viewBox="0 0 220 220" aria-hidden="true">
            <defs>
              <radialGradient id="skyCompassFace" cx="50%" cy="42%" r="65%">
                <stop offset="0%" stopColor="#ffffff" /><stop offset="55%" stopColor="#ffe4f1" /><stop offset="100%" stopColor="#d9f1ff" />
              </radialGradient>
              <linearGradient id="skyNeedlePink" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#f472b6" /><stop offset="100%" stopColor="#db2777" />
              </linearGradient>
              <linearGradient id="skyNeedleBlue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" /><stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
            </defs>
            <circle cx="110" cy="110" r="106" fill="url(#skyCompassFace)" stroke="#d8a94e" strokeWidth="3" />
            <circle cx="110" cy="110" r="98" fill="none" stroke="rgba(216,169,78,.55)" strokeWidth="1.4" />
            <circle cx="110" cy="110" r="76" fill="none" stroke="rgba(216,169,78,.4)" strokeWidth="1" strokeDasharray="2 4" />
            {Array.from({ length: 72 }, (_, i) => i * 5).map(deg => {
              const major = deg % 30 === 0; const mid = deg % 15 === 0
              const r1 = major ? 84 : mid ? 89 : 93; const r2 = 98
              const a = (deg - 90) * Math.PI / 180
              return <line key={deg} x1={110 + r1 * Math.cos(a)} y1={110 + r1 * Math.sin(a)} x2={110 + r2 * Math.cos(a)} y2={110 + r2 * Math.sin(a)}
                stroke={major ? '#b45309' : 'rgba(180,83,9,.55)'} strokeWidth={major ? 2.4 : mid ? 1.6 : 1} strokeLinecap="round" />
            })}
            <g className="sky-compass-rose" aria-hidden="true">
              {[0,45,90,135,180,225,270,315].map((deg, i) => (
                <path key={deg} transform={`rotate(${deg} 110 110)`}
                  d={i % 2 === 0 ? 'M110 42 L118 104 L110 96 L102 104 Z' : 'M110 58 L116 104 L110 97 L104 104 Z'}
                  fill={i % 2 === 0 ? 'rgba(216,169,78,.26)' : 'rgba(244,114,182,.16)'} stroke="rgba(180,83,9,.45)" strokeWidth=".8" />
              ))}
            </g>
            <g className="sky-compass-needle-group" style={{ transform: `rotate(${heading != null ? bearing - heading : bearing}deg)`, transformOrigin: '110px 110px' }}>
              <path d="M110 30 L122 110 L110 100 L98 110 Z" fill="url(#skyNeedlePink)" stroke="#9d174d" strokeWidth="1.4" strokeLinejoin="round" />
              <path d="M110 190 L120 110 L110 120 L100 110 Z" fill="url(#skyNeedleBlue)" stroke="#075985" strokeWidth="1.4" strokeLinejoin="round" />
              <text x="110" y="17" textAnchor="middle" className="sky-compass-heart">💗</text>
            </g>
            {([['N',110,44],['E',176,110],['S',110,176],['W',44,110]] as const).map(([letter,x,y]) => (
              <g key={letter} className="sky-compass-cardinal-badge">
                <circle cx={x} cy={y} r="14" />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="sky-compass-cardinal">{letter}</text>
              </g>
            ))}
            <circle cx="110" cy="110" r="11" fill="#f6c453" stroke="#b45309" strokeWidth="2" />
            <circle cx="110" cy="110" r="4" fill="#fff7e8" stroke="#b45309" strokeWidth="1.2" />
          </svg>
        </div>
        <p>{profile === 'Kimia'
          ? tr('رامین از اینجا به سمت ', 'Ramin is to the ') + compassLabel(bearing, fa) + tr(' دلت نشسته 🩵', ' from here 🩵')
          : tr('کیمیا از اینجا به سمت ', 'Kimia is to the ') + compassLabel(bearing, fa) + tr(' دلت نشسته 🩷', ' from here 🩷')}
          {' · '}{faNum(Math.round(bearing), fa)}°</p>
        <p className="sky-compass-guide">{profile === 'Kimia'
          ? tr('عقربه جهت جغرافیایی شهر رامین را نشان می‌دهد؛ در حالت زنده گوشی را صاف نگه دار و بچرخ تا قلب و عقربه بالای صفحه بیایند، آن‌وقت رو به سمت او ایستاده‌ای 🩵', 'The needle points toward Ramin’s city; in live mode hold the phone flat and turn until the heart and needle reach the top — then you are facing him 🩵')
          : tr('عقربه جهت جغرافیایی شهر کیمیا را نشان می‌دهد؛ در حالت زنده گوشی را صاف نگه دار و بچرخ تا قلب و عقربه بالای صفحه بیایند، آن‌وقت رو به سمت او ایستاده‌ای 🩷', 'The needle points toward Kimia’s city; in live mode hold the phone flat and turn until the heart and needle reach the top — then you are facing her 🩷')}</p>
        <button type="button" className="soft-button" onClick={() => void enableCompass()}>{tr('زنده‌کردن قطب‌نما با چرخش گوشی', 'Make the compass live with phone rotation')}</button>
        {compassMsg && <p className="sky-note" role="status">{compassMsg}</p>}
      </article>

      </>}

      {skyTab === 'moon' && <>
      <article className="sky-moon-card">
        <h4>🌙 {tr('ماه و ستاره‌های ما', 'Our moon & stars')}</h4>
        <div className="sky-moon-visual" role="img" aria-label={tr('شکل ماه امشب: ', 'Tonight’s moon: ') + (fa ? moon.nameFa : moon.nameEn)}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <radialGradient id="skyMoonFace" cx="42%" cy="40%" r="70%">
                <stop offset="0%" stopColor="#fffbe8" /><stop offset="70%" stopColor="#fde9b8" /><stop offset="100%" stopColor="#f6c453" />
              </radialGradient>
              <clipPath id="skyMoonClip"><circle cx="60" cy="60" r="44" /></clipPath>
            </defs>
            <circle cx="60" cy="60" r="44" fill="#2b2d5c" />
            <g clipPath="url(#skyMoonClip)">
              <ellipse cx={moon.phase01 < 0.5 ? 60 - 44 * (1 - moon.illumination * 2) : 60 + 44 * (moon.illumination * 2 - 1)} cy="60"
                rx={44 * Math.abs(1 - moon.illumination * 2) + 0.1} ry="44" fill="url(#skyMoonFace)" />
              {moon.illumination > 0.5 && <rect x={moon.phase01 < 0.5 ? 60 : 16} y="16" width="44" height="88" fill="url(#skyMoonFace)" />}
            </g>
            <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(246,196,83,.8)" strokeWidth="2" />
          </svg>
          <span className="sky-moon-stars" aria-hidden="true">✦ ✧ ⭐ ✦ ✧</span>
        </div>
        <p className="sky-moon-phase"><b>{moon.icon} {fa ? moon.nameFa : moon.nameEn}</b>
          {' · '}{tr('روشنایی ماه', 'Illumination')} <b>{faNum(Math.round(moon.illumination * 100), fa)}٪</b>
          {' · '}{tr('سن ماه', 'Moon age')} <b>{faNum(moon.ageDays.toFixed(1), fa)} {tr('روز', 'days')}</b></p>
        <p>{tr('ماه کامل بعدی', 'Next full moon')}: <b>{dualDate(moon.nextFull)}</b><br/>
          {tr('ماه نو بعدی', 'Next new moon')}: <b>{dualDate(moon.nextNew)}</b></p>
        <div className="sky-moon-cities">
          {cities.map((city, i) => {
            const mr = moonRiseSet(city, now)
            return <div key={city.id + i} className={'sky-moon-city ' + (i === 0 ? 'is-kimia' : 'is-ramin')}>
              <b>{i === 0 ? '🩷' : '🩵'} {fa ? city.nameFa : city.nameEn}</b>
              <span>{mr.rise != null
                ? '🌙 ' + tr('طلوع ماه', 'Moonrise') + ' ' + faNum(fmtClock(mr.rise), fa)
                : tr('امروز در این شهر طلوع ماه نداریم', 'No moonrise today in this city')}</span>
              <span>{mr.set != null
                ? '🌑 ' + tr('غروب ماه', 'Moonset') + ' ' + faNum(fmtClock(mr.set), fa)
                : tr('امروز در این شهر غروب ماه نداریم', 'No moonset today in this city')}</span>
            </div>
          })}
        </div>
        <p className="sky-love-line">{tr('هر جا که باشیم، امشب هر دو زیر همین ماهیم؛ ماه تو، ماه من 💗', 'Wherever we are, tonight we share the same moon 💗')}</p>
        <p className="sky-note">{tr('فاز و طلوع و غروب ماه روی خود گوشی و با مرکز تقریبی شهر حساب می‌شود و ممکن است چند دقیقه با جدول‌های رسمی فرق داشته باشد.', 'Moon phase and moonrise/moonset are calculated on this phone from the approximate city centre and may differ by a few minutes from official tables.')}</p>
      </article>
      </>}

      {skyTab === 'sun' && <>
      <div className="sky-cities">
        {cities.map((city, i) => {
          const t = times[i]; const arc = sunArc(t, minutesOfDayIn(city.tz, now)); const phase = dayPhase(t, minutesOfDayIn(city.tz, now)); const w = weathers[i]
          return (
            <article key={city.id + i} className={'sky-city sky-phase-' + phase + sceneClass(w.weather) + ' ' + (i === 0 ? 'is-kimia' : 'is-ramin') + (arc.isDay ? ' is-day' : ' is-night')}>
              <WeatherSceneArt scene={sceneOf(w.weather)} phase={phase} />
              <header><span>{i === 0 ? '🩷' : '🩵'} {fa ? city.nameFa : city.nameEn} <span aria-hidden="true">{DAY_PHASE_ICON[dayPhase(t, minutesOfDayIn(city.tz, now))]}</span></span><span>{clock(city.tz)}</span></header>
              <h4 className="sky-sun-title">🌅 {tr('طلوع و غروب', 'Sunrise & sunset')} {fa ? city.nameFa : city.nameEn}</h4>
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
            </article>
          )
        })}
      </div>
      </>}

      {skyTab === 'seasons' && <>
      <article className="sky-seasons-card">
        <h4>🍂 {tr('فصل‌های ما', 'Our seasons')}</h4>
        <div className="sky-season-cities">
          {cities.map((city, i) => {
            const info = seasonInfo(city, now); const w = weathers[i]
            const cur = SEASON_LABELS[info.current]; const nxt = SEASON_LABELS[info.next]
            return <div key={city.id + i} className={'sky-season-city sky-season-' + info.current + ' ' + (i === 0 ? 'is-kimia' : 'is-ramin')}>
              <b>{i === 0 ? '🩷' : '🩵'} {fa ? city.nameFa : city.nameEn}</b>
              <span className="sky-season-now">{cur.icon} {tr('الان', 'Now')}: {fa ? cur.fa : cur.en}
                {w.weather ? ' · ' + weatherLabel(w.weather.code, fa).icon + ' ' + faNum(w.weather.temp, fa) + '° ' + weatherLabel(w.weather.code, fa).label : ''}</span>
              <span>{tr('فصل بعدی', 'Next season')}: {nxt.icon} {fa ? nxt.fa : nxt.en} · {dualDate(info.nextStart)}
                {' ('}{faNum(info.daysToNext, fa)} {tr('روز دیگه', 'days to go')}{')'}</span>
            </div>
          })}
        </div>
        <h4 className="sky-season-days-title">✨ {tr('روزهای خاص فصل‌های پیش رو', 'Upcoming seasonal days')}</h4>
        <ul className="sky-season-days">
          {upcomingSeasonalDays(now).map(d => <li key={d.en + d.date.getTime()}>
            <span>{d.icon} <b>{fa ? d.fa : d.en}</b></span>
            <span>{dualDate(d.date)}{d.days === 0 ? ' · ' + tr('امروزه 💗', 'today 💗') : ' · ' + faNum(d.days, fa) + ' ' + tr('روز دیگه', 'days to go')}</span>
          </li>)}
        </ul>
        <p className="sky-love-line">{tr('فصل‌ها عوض می‌شن، ولی ما در همه‌ی فصل‌ها کنار همیم 💗', 'Seasons change, but we are together in every season 💗')}</p>
      </article>
      </>}

    </section>
  )
}
