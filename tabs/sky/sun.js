// Solar position, sunrise/sunset and prayer times (NOAA-style approximation, accurate to about a minute).
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI

export const METHODS = { tehran: { name: 'مؤسسه ژئوفیزیک تهران', fajr: 17.7, isha: 14, maghrib: 4.5 },
  mwl: { name: 'اتحادیه جهانی مسلمانان', fajr: 18, isha: 17, maghrib: 0 }, isna: { name: 'ISNA آمریکای شمالی', fajr: 15, isha: 15, maghrib: 0 } }

function solar(dayKey) {
  const jd = Date.parse(dayKey + 'T12:00:00Z') / 86400000 + 2440587.5
  const d = jd - 2451545
  const g = rad((357.529 + 0.98560028 * d) % 360)
  const q = (280.459 + 0.98564736 * d) % 360
  const L = rad((q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) % 360)
  const e = rad(23.439 - 0.00000036 * d)
  const ra = deg(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L))) / 15
  const decl = Math.asin(Math.sin(e) * Math.sin(L))
  let eqt = q / 15 - ((ra + 24) % 24)
  eqt = ((eqt + 12) % 24 + 24) % 24 - 12
  return { decl, eqt }
}

// Hours (UTC) when the sun is `angle` degrees below the horizon; `side` -1 morning, +1 evening.
function timeAt(angle, side, lat, lon, s) {
  const noon = 12 - lon / 15 - s.eqt
  const cosH = (-Math.sin(rad(angle)) - Math.sin(rad(lat)) * Math.sin(s.decl)) / (Math.cos(rad(lat)) * Math.cos(s.decl))
  if (cosH < -1 || cosH > 1) return null
  return noon + side * deg(Math.acos(cosH)) / 15
}

function asrTime(lat, lon, s) {
  const noon = 12 - lon / 15 - s.eqt
  const a = deg(Math.atan(1 / (1 + Math.tan(Math.abs(rad(lat) - s.decl)))))
  const cosH = (Math.sin(rad(a)) - Math.sin(rad(lat)) * Math.sin(s.decl)) / (Math.cos(rad(lat)) * Math.cos(s.decl))
  return cosH < -1 || cosH > 1 ? null : noon + deg(Math.acos(cosH)) / 15
}

const toDate = (dayKey, hours) => hours == null ? null : new Date(Date.parse(dayKey + 'T00:00:00Z') + hours * 3600000)

export function sunTimes(dayKey, lat, lon) {
  const s = solar(dayKey)
  return { sunrise: toDate(dayKey, timeAt(0.833, -1, lat, lon, s)), noon: toDate(dayKey, 12 - lon / 15 - s.eqt), sunset: toDate(dayKey, timeAt(0.833, 1, lat, lon, s)) }
}

export function prayerTimes(dayKey, lat, lon, methodId = 'tehran') {
  const m = METHODS[methodId] || METHODS.tehran, s = solar(dayKey)
  const sunset = timeAt(0.833, 1, lat, lon, s)
  return { fajr: toDate(dayKey, timeAt(m.fajr, -1, lat, lon, s)), sunrise: toDate(dayKey, timeAt(0.833, -1, lat, lon, s)),
    dhuhr: toDate(dayKey, 12 - lon / 15 - s.eqt + 1 / 60), asr: toDate(dayKey, asrTime(lat, lon, s)), sunset: toDate(dayKey, sunset),
    maghrib: toDate(dayKey, m.maghrib ? timeAt(m.maghrib, 1, lat, lon, s) : sunset), isha: toDate(dayKey, timeAt(m.isha, 1, lat, lon, s)) }
}
