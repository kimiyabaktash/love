// «آسمان عشق» — pure sky logic: weather codes, prayer-time astronomy,
// distance/bearing for the longing compass, and best-call windows.
// Weather comes from Open-Meteo (no key); prayer times are computed
// on-device from the sun's position, so they work offline and no exact
// location ever leaves the phone. Only approximate city centres are used.

export type SkyCity = { id: string; nameFa: string; nameEn: string; lat: number; lon: number; tz: string }
export const DEFAULT_CITIES: [SkyCity, SkyCity] = [
  { id: 'isfahan', nameFa: 'اصفهان', nameEn: 'Isfahan', lat: 32.65, lon: 51.67, tz: 'Asia/Tehran' },
  { id: 'regina', nameFa: 'رجاینا', nameEn: 'Regina', lat: 50.45, lon: -104.62, tz: 'America/Regina' },
]

export type WeatherNow = {
  temp: number; feels: number; code: number; isDay: boolean
  todayMin: number; todayMax: number; sunrise: string; sunset: string
  hourly: { time: string; temp: number; code: number }[]
  daily: { date: string; min: number; max: number; code: number }[]
  fetchedAt: number
}

export const weatherLabel = (code: number, fa: boolean): { icon: string; label: string } => {
  const table: [number[], string, string, string][] = [
    [[0], '☀️', 'آفتابی', 'Sunny'], [[1], '🌤️', 'بیشتر آفتابی', 'Mostly sunny'],
    [[2], '⛅', 'نیمه‌ابری', 'Partly cloudy'], [[3], '☁️', 'ابری', 'Cloudy'],
    [[45, 48], '☁️', 'مه‌آلود', 'Foggy'], [[51, 53, 55, 56, 57], '🌦️', 'نم‌نم باران', 'Drizzle'],
    [[61, 63, 65, 66, 67, 80, 81, 82], '🌧️', 'بارانی', 'Rainy'],
    [[71, 73, 75, 77, 85, 86], '❄️', 'برفی', 'Snowy'],
    [[95, 96, 99], '⛈️', 'رعدوبرق', 'Thunderstorm'],
  ]
  for (const [codes, icon, faLabel, enLabel] of table)
    if (codes.includes(code)) return { icon, label: fa ? faLabel : enLabel }
  return { icon: '🌤️', label: fa ? 'هوای امروز' : "Today's weather" }
}

export type WeatherScene = 'clear' | 'cloudy' | 'rain' | 'snow' | 'fog' | 'storm'
// Background scene for a city card, from the real Open-Meteo weather code.
// Unknown codes return null so the card keeps its plain day/night sky and
// never invents a condition. A freezing partly/cloudy day (like Regina in
// Ramin's snowy photo at -11°) gets the snowy-ground scene even when no
// snow is falling right now; the written label stays the honest one.
export const weatherScene = (code: number, temp?: number): WeatherScene | null => {
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow'
  if ([95, 96, 99].includes(code)) return 'storm'
  if ([45, 48].includes(code)) return 'fog'
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rain'
  if (temp != null && temp <= -2 && [1, 2, 3].includes(code)) return 'snow'
  if ([2, 3].includes(code)) return 'cloudy'
  if ([0, 1].includes(code)) return 'clear'
  return null
}

export type WeatherArtKey = 'clear-day'|'clear-night'|'cloudy-day'|'cloudy-night'|'rain-day'|'rain-night'|'snow-day'|'snow-night'|'fog'|'storm'|'dawn'|'dusk'
// Watercolor background for a city card: real weather first, then the
// city's own phase. Dawn/dusk art shows for clear/cloudy skies; rain,
// snow, fog and storm keep their own scene in day/night variants.
export const weatherArtKey = (scene: WeatherScene | null, phase: DayPhase): WeatherArtKey => {
  if (scene === 'fog') return 'fog'
  if (scene === 'storm') return 'storm'
  if (scene === 'rain' || scene === 'snow') return (scene + (phase === 'night' || phase === 'dusk' ? '-night' : '-day')) as WeatherArtKey
  if (phase === 'dawn') return 'dawn'
  if (phase === 'dusk') return 'dusk'
  if (scene === 'cloudy') return phase === 'night' ? 'cloudy-night' : 'cloudy-day'
  return phase === 'night' ? 'clear-night' : 'clear-day'
}

export async function fetchWeather(city: SkyCity): Promise<WeatherNow> {
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + city.lat + '&longitude=' + city.lon +
    '&current=temperature_2m,apparent_temperature,weather_code,is_day' +
    '&hourly=temperature_2m,weather_code&daily=temperature_2m_min,temperature_2m_max,weather_code,sunrise,sunset' +
    '&timezone=' + encodeURIComponent(city.tz) + '&forecast_days=5'
  const res = await fetch(url)
  if (!res.ok) throw new Error('weather ' + res.status)
  const j = await res.json()
  const nowIso: string = j.current.time
  const hourly: WeatherNow['hourly'] = []
  for (let i = 0; i < (j.hourly?.time?.length ?? 0) && hourly.length < 8; i++) {
    if (j.hourly.time[i] >= nowIso) hourly.push({ time: j.hourly.time[i], temp: Math.round(j.hourly.temperature_2m[i]), code: j.hourly.weather_code[i] })
  }
  return {
    temp: Math.round(j.current.temperature_2m), feels: Math.round(j.current.apparent_temperature),
    code: j.current.weather_code, isDay: j.current.is_day === 1,
    todayMin: Math.round(j.daily.temperature_2m_min[0]), todayMax: Math.round(j.daily.temperature_2m_max[0]),
    sunrise: j.daily.sunrise[0], sunset: j.daily.sunset[0], hourly,
    daily: (j.daily.time as string[]).map((date, i) => ({ date, min: Math.round(j.daily.temperature_2m_min[i]), max: Math.round(j.daily.temperature_2m_max[i]), code: j.daily.weather_code[i] })),
    fetchedAt: Date.now(),
  }
}

export type GeocodingResult = { id: number; name: string; latitude: number; longitude: number; timezone?: string; country?: string; admin1?: string }
export const mapGeocodingResults = (results: GeocodingResult[] | undefined): SkyCity[] =>
  (results ?? []).filter(r => Number.isFinite(r.latitude) && Number.isFinite(r.longitude)).map(r => ({
    id: 'city-' + r.id,
    nameFa: r.name + (r.country ? '، ' + r.country : ''),
    nameEn: r.name + (r.country ? ', ' + r.country : ''),
    lat: Math.round(r.latitude * 100) / 100, lon: Math.round(r.longitude * 100) / 100,
    tz: r.timezone || 'UTC',
  }))
export async function searchCities(query: string): Promise<SkyCity[]> {
  const q = query.trim().replace(/ي/g, 'ی').replace(/ك/g, 'ک')
  if (q.length < 2) return []
  const ask = async (language: string) => {
    const res = await fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(q) + '&count=8&language=' + language + '&format=json')
    if (!res.ok) throw new Error('geocoding ' + res.status)
    const j = await res.json()
    return mapGeocodingResults(j.results)
  }
  const faResults = await ask('fa')
  if (faResults.length) return faResults
  return ask('en')
}

// --- time helpers -----------------------------------------------------------
export const tzOffsetMinutes = (tz: string, at = new Date()): number => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(at)
  const v = Object.fromEntries(parts.map(p => [p.type, p.value]))
  const represented = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour, +v.minute, +v.second)
  return Math.round((represented - at.getTime()) / 60000)
}
export const cityNow = (tz: string, at = new Date()) => new Date(at.getTime() + tzOffsetMinutes(tz, at) * 60000)
export const cityDateKey = (tz: string, at = new Date()) => {
  const d = cityNow(tz, at)
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0')
}
export const fmtClock = (minutes: number) => {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
}
export const minutesOfDayIn = (tz: string, at = new Date()) => {
  const d = cityNow(tz, at); return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60
}

// --- prayer times (on-device astronomy, PrayTimes-style) -------------------
export type PrayerMethod = 'tehran' | 'jafari' | 'isna' | 'mwl' | 'makkah' | 'karachi' | 'egypt'
export const PRAYER_METHODS: { id: PrayerMethod; fa: string; en: string }[] = [
  { id: 'tehran', fa: 'تهران (مؤسسه ژئوفیزیک)', en: 'Tehran' },
  { id: 'jafari', fa: 'جعفری (شیعی)', en: 'Jafari' },
  { id: 'isna', fa: 'آمریکای شمالی (ISNA)', en: 'ISNA (North America)' },
  { id: 'mwl', fa: 'رابطه‌ی جهانی مسلمانان', en: 'Muslim World League' },
  { id: 'makkah', fa: 'ام‌القری (مکه)', en: 'Umm al-Qura (Makkah)' },
  { id: 'karachi', fa: 'کراچی', en: 'Karachi' },
  { id: 'egypt', fa: 'مصر', en: 'Egypt' },
]
const METHOD_ANGLES: Record<PrayerMethod, { fajr: number; isha: number; maghrib: number }> = {
  tehran: { fajr: 17.7, isha: 14, maghrib: 4.5 }, jafari: { fajr: 16, isha: 14, maghrib: 4 },
  isna: { fajr: 15, isha: 15, maghrib: 0 }, mwl: { fajr: 18, isha: 17, maghrib: 0 },
  makkah: { fajr: 18.5, isha: -90, maghrib: 0 }, karachi: { fajr: 18, isha: 18, maghrib: 0 },
  egypt: { fajr: 19.5, isha: 17.5, maghrib: 0 },
}
const rad = (d: number) => d * Math.PI / 180
const deg = (r: number) => r * 180 / Math.PI
const fixAngle = (a: number) => ((a % 360) + 360) % 360
const fixHour = (h: number) => ((h % 24) + 24) % 24

function sunPosition(julian: number) {
  const d = julian - 2451545.0
  const g = fixAngle(357.529 + 0.98560028 * d)
  const q = fixAngle(280.459 + 0.98564736 * d)
  const l = fixAngle(q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g)))
  const e = 23.439 - 0.00000036 * d
  const ra = fixHour(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(l)), Math.cos(rad(l)))) / 15)
  const decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(l))))
  const eqt = q / 15 - ra
  return { decl, eqt }
}

export type PrayerTimes = { fajr: number; sunrise: number; dhuhr: number; sunset: number; maghrib: number; isha: number; midnight: number }
// All values are minutes from local midnight in the city's timezone.
export function prayerTimes(city: SkyCity, method: PrayerMethod, at = new Date()): PrayerTimes {
  const local = cityNow(city.tz, at)
  const y = local.getUTCFullYear(), mo = local.getUTCMonth() + 1, da = local.getUTCDate()
  const julian = Date.UTC(y, mo - 1, da) / 86400000 + 2440587.5 - city.lon / 360
  const { decl, eqt } = sunPosition(julian)
  const noon = fixHour(12 - eqt)
  const hourAngle = (angle: number) => {
    const cosH = (-Math.sin(rad(angle)) - Math.sin(rad(decl)) * Math.sin(rad(city.lat))) /
      (Math.cos(rad(decl)) * Math.cos(rad(city.lat)))
    if (cosH < -1 || cosH > 1) return NaN
    return deg(Math.acos(cosH)) / 15
  }
  const angles = METHOD_ANGLES[method]
  const sunrise = noon - hourAngle(0.833)
  const sunset = noon + hourAngle(0.833)
  const fajr = noon - hourAngle(angles.fajr)
  const maghrib = angles.maghrib > 0 ? noon + hourAngle(angles.maghrib) : sunset
  const isha = angles.isha < 0 ? maghrib + Math.abs(angles.isha) / 60 : noon + hourAngle(angles.isha)
  const midnight = (method === 'tehran' || method === 'jafari')
    ? sunset + fixHour(fajr + 24 - sunset) / 2
    : sunset + fixHour(sunrise + 24 - sunset) / 2
  const shift = tzOffsetMinutes(city.tz, at) / 60 - city.lon / 15
  const toMin = (h: number) => fixHour(h + shift) * 60
  return { fajr: toMin(fajr), sunrise: toMin(sunrise), dhuhr: toMin(noon), sunset: toMin(sunset), maghrib: toMin(maghrib), isha: toMin(isha), midnight: toMin(midnight) }
}

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'sunset' | 'maghrib' | 'isha' | 'midnight'
export const PRAYER_LABELS: { key: PrayerKey; fa: string; en: string }[] = [
  { key: 'fajr', fa: 'اذان صبح', en: 'Fajr' }, { key: 'sunrise', fa: 'طلوع آفتاب', en: 'Sunrise' },
  { key: 'dhuhr', fa: 'اذان ظهر', en: 'Dhuhr' }, { key: 'sunset', fa: 'غروب آفتاب', en: 'Sunset' },
  { key: 'maghrib', fa: 'اذان مغرب', en: 'Maghrib' }, { key: 'isha', fa: 'اذان عشا', en: 'Isha' },
  { key: 'midnight', fa: 'نیمه‌شب شرعی', en: 'Midnight' },
]
// Next prayer event from a minutes-of-day "now"; wraps to tomorrow's fajr.
export function nextPrayer(times: PrayerTimes, nowMinutes: number): { key: PrayerKey; at: number; inMinutes: number; tomorrow: boolean } {
  const order: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'sunset', 'maghrib', 'isha', 'midnight']
  const sorted = order.map(key => ({ key, at: times[key] })).sort((a, b) => a.at - b.at)
  for (const item of sorted) if (item.at > nowMinutes) return { ...item, inMinutes: item.at - nowMinutes, tomorrow: false }
  const first = sorted[0]
  return { key: first.key, at: first.at, inMinutes: first.at + 1440 - nowMinutes, tomorrow: true }
}

// --- distance / bearing -----------------------------------------------------
export function haversineKm(a: SkyCity, b: SkyCity): number {
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}
export function bearingDeg(a: SkyCity, b: SkyCity): number {
  const dLon = rad(b.lon - a.lon)
  const y = Math.sin(dLon) * Math.cos(rad(b.lat))
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(dLon)
  return fixAngle(deg(Math.atan2(y, x)))
}
export const compassLabel = (bearing: number, fa: boolean): string => {
  const dirsFa = ['شمال', 'شمال‌شرقی', 'شرق', 'جنوب‌شرقی', 'جنوب', 'جنوب‌غربی', 'غرب', 'شمال‌غربی']
  const dirsEn = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest']
  const i = Math.round(fixAngle(bearing) / 45) % 8
  return fa ? dirsFa[i] : dirsEn[i]
}

// --- sun arc ----------------------------------------------------------------
export function sunArc(times: PrayerTimes, nowMinutes: number) {
  const dayLength = Math.max(0, times.sunset - times.sunrise)
  const progress = dayLength > 0 ? Math.min(1, Math.max(0, (nowMinutes - times.sunrise) / dayLength)) : 0
  const isDay = nowMinutes >= times.sunrise && nowMinutes <= times.sunset
  const nextEvent = isDay
    ? { kind: 'sunset' as const, inMinutes: times.sunset - nowMinutes }
    : { kind: 'sunrise' as const, inMinutes: (nowMinutes < times.sunrise ? times.sunrise - nowMinutes : times.sunrise + 1440 - nowMinutes) }
  return { dayLength, progress, isDay, nextEvent }
}

// --- living day/night phase (real sunrise/sunset, not fixed hours) ----------
export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night'
export function dayPhase(times: PrayerTimes, nowMinutes: number): DayPhase {
  if (nowMinutes >= times.sunrise - 60 && nowMinutes < times.sunrise + 60) return 'dawn'
  if (nowMinutes >= times.sunset - 60 && nowMinutes < times.sunset + 60) return 'dusk'
  if (nowMinutes >= times.sunrise + 60 && nowMinutes < times.sunset - 60) return 'day'
  return 'night'
}
export const DAY_PHASE_ICON: Record<DayPhase, string> = { dawn: '🌅', day: '☀️', dusk: '🌇', night: '🌙' }

// --- moon phase + moonrise/moonset (on-device astronomy) -------------------
const SYNODIC = 29.530588853
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14) // 2000-01-06 18:14 UTC
export type MoonPhase = {
  ageDays: number; illumination: number; phase01: number
  nameFa: string; nameEn: string; icon: string
  nextFull: Date; nextNew: Date
}
export function moonPhase(at = new Date()): MoonPhase {
  const age = (((at.getTime() - KNOWN_NEW_MOON) / 86400000) % SYNODIC + SYNODIC) % SYNODIC
  const phase01 = age / SYNODIC
  const illumination = (1 - Math.cos(2 * Math.PI * phase01)) / 2
  const names: [string, string, string][] = [
    ['ماه نو', 'New moon', '🌑'], ['هلال افزاینده', 'Waxing crescent', '🌒'],
    ['تربیع اول', 'First quarter', '🌓'], ['ماه افزاینده', 'Waxing gibbous', '🌔'],
    ['ماه کامل', 'Full moon', '🌕'], ['ماه کاهنده', 'Waning gibbous', '🌖'],
    ['تربیع آخر', 'Last quarter', '🌗'], ['هلال کاهنده', 'Waning crescent', '🌘'],
  ]
  const [nameFa, nameEn, icon] = names[Math.floor(((phase01 + 1 / 16) % 1) * 8)]
  const toFull = ((SYNODIC / 2 - age) % SYNODIC + SYNODIC) % SYNODIC || SYNODIC
  const toNew = (SYNODIC - age) % SYNODIC || SYNODIC
  return {
    ageDays: age, illumination, phase01, nameFa, nameEn, icon,
    nextFull: new Date(at.getTime() + toFull * 86400000),
    nextNew: new Date(at.getTime() + toNew * 86400000),
  }
}
// Low-precision geocentric moon position (Meeus, simplified): good to a
// few arc-minutes, plenty for moonrise/moonset to the nearest minutes.
function moonRaDec(at: Date) {
  const d = at.getTime() / 86400000 + 2440587.5 - 2451545.0
  const L = fixAngle(218.316 + 13.176396 * d)
  const M = fixAngle(134.963 + 13.064993 * d)
  const F = fixAngle(93.272 + 13.229350 * d)
  const lon = L + 6.289 * Math.sin(rad(M))
  const lat = 5.128 * Math.sin(rad(F))
  const e = 23.439 - 0.0000004 * d
  const ra = fixHour(deg(Math.atan2(
    Math.sin(rad(lon)) * Math.cos(rad(e)) - Math.tan(rad(lat)) * Math.sin(rad(e)),
    Math.cos(rad(lon)))) / 15)
  const dec = deg(Math.asin(
    Math.sin(rad(lat)) * Math.cos(rad(e)) +
    Math.cos(rad(lat)) * Math.sin(rad(e)) * Math.sin(rad(lon))))
  return { ra, dec }
}
function moonAltitude(city: SkyCity, at: Date): number {
  const { ra, dec } = moonRaDec(at)
  const d = at.getTime() / 86400000 + 2440587.5 - 2451545.0
  const gmst = fixHour(18.697374558 + 24.06570982441908 * d)
  const hourAngle = rad(fixAngle((gmst + city.lon / 15 - ra) * 15))
  return deg(Math.asin(
    Math.sin(rad(city.lat)) * Math.sin(rad(dec)) +
    Math.cos(rad(city.lat)) * Math.cos(rad(dec)) * Math.cos(hourAngle)))
}
// Moonrise/moonset as minutes from local midnight in the city's timezone
// for the city's current local day; null when the moon does not cross the
// horizon that day (reported honestly in the UI, never invented).
export function moonRiseSet(city: SkyCity, at = new Date()): { rise: number | null; set: number | null } {
  const offset = tzOffsetMinutes(city.tz, at)
  const local = cityNow(city.tz, at)
  const localMidnightUtc = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - offset * 60000
  const horizon = -0.583 // moon centre altitude at rise/set (refraction + semidiameter)
  let rise: number | null = null; let set: number | null = null
  let prev = moonAltitude(city, new Date(localMidnightUtc)) - horizon
  for (let m = 10; m <= 1440; m += 10) {
    const cur = moonAltitude(city, new Date(localMidnightUtc + m * 60000)) - horizon
    if (prev < 0 && cur >= 0 && rise == null) rise = m - 10 + 10 * (-prev) / (cur - prev)
    if (prev >= 0 && cur < 0 && set == null) set = m - 10 + 10 * prev / (prev - cur)
    prev = cur
  }
  return { rise, set }
}

// --- seasons + seasonal special days ---------------------------------------
export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter'
export const SEASON_LABELS: Record<SeasonId, { fa: string; en: string; icon: string }> = {
  spring: { fa: 'بهار', en: 'Spring', icon: '🌸' },
  summer: { fa: 'تابستان', en: 'Summer', icon: '☀️' },
  autumn: { fa: 'پاییز', en: 'Autumn', icon: '🍂' },
  winter: { fa: 'زمستان', en: 'Winter', icon: '❄️' },
}
// Approximate season starts (equinoxes/solstices); southern hemisphere flips.
const SEASON_STARTS_NORTH: { month: number; day: number; season: SeasonId }[] = [
  { month: 3, day: 20, season: 'spring' }, { month: 6, day: 21, season: 'summer' },
  { month: 9, day: 22, season: 'autumn' }, { month: 12, day: 21, season: 'winter' },
]
const FLIP: Record<SeasonId, SeasonId> = { spring: 'autumn', summer: 'winter', autumn: 'spring', winter: 'summer' }
export function seasonInfo(city: SkyCity, at = new Date()) {
  const local = cityNow(city.tz, at)
  const y = local.getUTCFullYear()
  const southern = city.lat < 0
  const starts = SEASON_STARTS_NORTH.flatMap(s => [y - 1, y, y + 1].map(year => ({
    date: new Date(Date.UTC(year, s.month - 1, s.day)),
    season: southern ? FLIP[s.season] : s.season,
  }))).sort((a, b) => a.date.getTime() - b.date.getTime())
  const today = Date.UTC(y, local.getUTCMonth(), local.getUTCDate())
  const current = [...starts].reverse().find(s => s.date.getTime() <= today) ?? starts[0]
  const next = starts.find(s => s.date.getTime() > today) ?? starts[starts.length - 1]
  return {
    current: current.season, next: next.season, nextStart: next.date,
    daysToNext: Math.round((next.date.getTime() - today) / 86400000),
  }
}
export type SeasonalDay = { fa: string; en: string; icon: string; month: number; day: number }
export const SEASONAL_DAYS: SeasonalDay[] = [
  { fa: 'نوروز', en: 'Nowruz', icon: '🌷', month: 3, day: 20 },
  { fa: 'روز موسیقی', en: 'Music Day', icon: '🎵', month: 6, day: 21 },
  { fa: 'شب یلدا', en: 'Yalda Night', icon: '🍉', month: 12, day: 21 },
  { fa: 'کریسمس', en: 'Christmas', icon: '🎄', month: 12, day: 25 },
  { fa: 'روز ولنتاین', en: "Valentine's Day", icon: '💗', month: 2, day: 14 },
]
export function upcomingSeasonalDays(at = new Date(), count = 4) {
  const y = at.getUTCFullYear()
  const today = Date.UTC(y, at.getUTCMonth(), at.getUTCDate())
  return SEASONAL_DAYS.flatMap(d => [y, y + 1].map(year => ({
    ...d, date: new Date(Date.UTC(year, d.month - 1, d.day)),
  }))).filter(d => d.date.getTime() >= today)
    .sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, count)
    .map(d => ({ ...d, days: Math.round((d.date.getTime() - today) / 86400000) }))
}
