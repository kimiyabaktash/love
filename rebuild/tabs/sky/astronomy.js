export const tzOffsetMinutes = (tz, at = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(at)
  const v = Object.fromEntries(parts.map(p => [p.type, p.value]))
  const represented = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour, +v.minute, +v.second)
  return Math.round((represented - at.getTime()) / 60000)
}
export const cityNow = (tz, at = new Date()) => new Date(at.getTime() + tzOffsetMinutes(tz, at) * 60000)
export const cityDateKey = (tz, at = new Date()) => {
  const d = cityNow(tz, at)
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0')
}
export const fmtClock = (minutes) => {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
}
export const minutesOfDayIn = (tz, at = new Date()) => {
  const d = cityNow(tz, at); return d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60
}

// --- prayer times (on-device astronomy, PrayTimes-style) -------------------

export const PRAYER_METHODS = [
  { id: 'tehran', fa: 'تهران (مؤسسه ژئوفیزیک)', en: 'Tehran' },
  { id: 'jafari', fa: 'جعفری (شیعی)', en: 'Jafari' },
  { id: 'isna', fa: 'آمریکای شمالی (ISNA)', en: 'ISNA (North America)' },
  { id: 'mwl', fa: 'رابطه‌ی جهانی مسلمانان', en: 'Muslim World League' },
  { id: 'makkah', fa: 'ام‌القری (مکه)', en: 'Umm al-Qura (Makkah)' },
  { id: 'karachi', fa: 'کراچی', en: 'Karachi' },
  { id: 'egypt', fa: 'مصر', en: 'Egypt' },
]
const METHOD_ANGLES = {
  tehran: { fajr: 17.7, isha: 14, maghrib: 4.5 }, jafari: { fajr: 16, isha: 14, maghrib: 4 },
  isna: { fajr: 15, isha: 15, maghrib: 0 }, mwl: { fajr: 18, isha: 17, maghrib: 0 },
  makkah: { fajr: 18.5, isha: -90, maghrib: 0 }, karachi: { fajr: 18, isha: 18, maghrib: 0 },
  egypt: { fajr: 19.5, isha: 17.5, maghrib: 0 },
}
const rad = (d) => d * Math.PI / 180
const deg = (r) => r * 180 / Math.PI
const fixAngle = (a) => ((a % 360) + 360) % 360
const fixHour = (h) => ((h % 24) + 24) % 24

function sunPosition(julian) {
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


// All values are minutes from local midnight in the city's timezone.
export function prayerTimes(city, method, at = new Date())              {
  const local = cityNow(city.tz, at)
  const y = local.getUTCFullYear(), mo = local.getUTCMonth() + 1, da = local.getUTCDate()
  const julian = Date.UTC(y, mo - 1, da) / 86400000 + 2440587.5 - city.lon / 360
  const { decl, eqt } = sunPosition(julian)
  const noon = fixHour(12 - eqt)
  const hourAngle = (angle) => {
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
  const toMin = (h) => fixHour(h + shift) * 60
  return { fajr: toMin(fajr), sunrise: toMin(sunrise), dhuhr: toMin(noon), sunset: toMin(sunset), maghrib: toMin(maghrib), isha: toMin(isha), midnight: toMin(midnight) }
}


export const PRAYER_LABELS = [
  { key: 'fajr', fa: 'اذان صبح', en: 'Fajr' }, { key: 'sunrise', fa: 'طلوع آفتاب', en: 'Sunrise' },
  { key: 'dhuhr', fa: 'اذان ظهر', en: 'Dhuhr' }, { key: 'sunset', fa: 'غروب آفتاب', en: 'Sunset' },
  { key: 'maghrib', fa: 'اذان مغرب', en: 'Maghrib' }, { key: 'isha', fa: 'اذان عشا', en: 'Isha' },
  { key: 'midnight', fa: 'نیمه‌شب شرعی', en: 'Midnight' },
]
export function haversineKm(a, b)         {
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}
export function bearingDeg(a, b)         {
  const dLon = rad(b.lon - a.lon)
  const y = Math.sin(dLon) * Math.cos(rad(b.lat))
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(dLon)
  return fixAngle(deg(Math.atan2(y, x)))
}
export const compassLabel = (bearing, fa) => {
  const dirsFa = ['شمال', 'شمال‌شرقی', 'شرق', 'جنوب‌شرقی', 'جنوب', 'جنوب‌غربی', 'غرب', 'شمال‌غربی']
  const dirsEn = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest']
  const i = Math.round(fixAngle(bearing) / 45) % 8
  return fa ? dirsFa[i] : dirsEn[i]
}
const SYNODIC = 29.530588853
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14) // 2000-01-06 18:14 UTC





export function moonPhase(at = new Date())            {
  const age = (((at.getTime() - KNOWN_NEW_MOON) / 86400000) % SYNODIC + SYNODIC) % SYNODIC
  const phase01 = age / SYNODIC
  const illumination = (1 - Math.cos(2 * Math.PI * phase01)) / 2
  const names = [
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
