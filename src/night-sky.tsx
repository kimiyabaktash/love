// 1.0.353.0 — Kimiya's real night sky for «ماه و ستاره‌های ما»:
// constellations computed locally from sidereal time (approximate),
// annual meteor showers from their known peak dates (local calendar),
// and the aurora Kp index fetched live online from NOAA SWPC (public,
// no key, CORS *). Nothing live is ever faked: offline shows the last
// cached Kp with its time, or an honest offline note.

export type Constellation = { id: string; nameFa: string; nameEn: string; raHours: number; decDeg: number }
export const CONSTELLATIONS: Constellation[] = [
  { id: 'orion', nameFa: 'جبار', nameEn: 'Orion', raHours: 5.6, decDeg: 0 },
  { id: 'taurus', nameFa: 'ثور', nameEn: 'Taurus', raHours: 4.7, decDeg: 19 },
  { id: 'gemini', nameFa: 'دوپیکر', nameEn: 'Gemini', raHours: 7.1, decDeg: 22 },
  { id: 'ursa-major', nameFa: 'دب اکبر', nameEn: 'Ursa Major', raHours: 11.3, decDeg: 55 },
  { id: 'cassiopeia', nameFa: 'ذات‌الکرسی', nameEn: 'Cassiopeia', raHours: 1.0, decDeg: 62 },
  { id: 'leo', nameFa: 'اسد', nameEn: 'Leo', raHours: 10.7, decDeg: 15 },
  { id: 'cygnus', nameFa: 'قو', nameEn: 'Cygnus', raHours: 20.6, decDeg: 42 },
  { id: 'lyra', nameFa: 'شلیاق', nameEn: 'Lyra', raHours: 18.8, decDeg: 36 },
  { id: 'scorpius', nameFa: 'عقرب', nameEn: 'Scorpius', raHours: 16.9, decDeg: -30 },
  { id: 'perseus', nameFa: 'برساوش', nameEn: 'Perseus', raHours: 3.4, decDeg: 45 },
  { id: 'andromeda', nameFa: 'زن برزنجیر', nameEn: 'Andromeda', raHours: 0.8, decDeg: 38 },
  { id: 'canis-major', nameFa: 'کلب اکبر', nameEn: 'Canis Major', raHours: 6.8, decDeg: -22 },
]

const rad = Math.PI / 180
// Local sidereal time in hours (simplified GMST formula, good to minutes).
export function localSiderealHours(date: Date, lonDeg: number): number {
  const jd = date.getTime() / 86400000 + 2440587.5
  const t = (jd - 2451545.0) / 36525
  let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * t * t
  gmst = ((gmst % 360) + 360) % 360
  return (((gmst + lonDeg) % 360) + 360) % 360 / 15
}

export type VisibleConstellation = Constellation & { altitude: number; azimuth: number; directionFa: string; directionEn: string }
const DIRECTIONS: [string, string][] = [
  ['شمال', 'north'], ['شمال‌شرق', 'northeast'], ['شرق', 'east'], ['جنوب‌شرق', 'southeast'],
  ['جنوب', 'south'], ['جنوب‌غرب', 'southwest'], ['غرب', 'west'], ['شمال‌غرب', 'northwest'],
]
export function visibleConstellations(latDeg: number, lonDeg: number, date: Date, minAltitude = 12): VisibleConstellation[] {
  const lst = localSiderealHours(date, lonDeg)
  const out: VisibleConstellation[] = []
  for (const c of CONSTELLATIONS) {
    const ha = ((lst - c.raHours + 12) % 24 + 24) % 24 - 12 // hour angle, hours
    const haRad = ha * 15 * rad
    const dec = c.decDeg * rad
    const lat = latDeg * rad
    const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(haRad)
    const altitude = Math.asin(Math.max(-1, Math.min(1, sinAlt))) / rad
    if (altitude < minAltitude) continue
    const y = -Math.cos(dec) * Math.sin(haRad)
    const x = Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(haRad)
    const azimuth = ((Math.atan2(y, x) / rad) + 360) % 360
    const [directionFa, directionEn] = DIRECTIONS[Math.round(azimuth / 45) % 8]
    out.push({ ...c, altitude, azimuth, directionFa, directionEn })
  }
  return out.sort((a, b) => b.altitude - a.altitude)
}

// ---- Meteor showers: known annual peaks (local calendar, approximate)
export type MeteorShower = { id: string; nameFa: string; nameEn: string; peakMonth: number; peakDay: number; zhr: number; windowDays: number }
export const METEOR_SHOWERS: MeteorShower[] = [
  { id: 'quadrantids', nameFa: 'ربعی', nameEn: 'Quadrantids', peakMonth: 1, peakDay: 3, zhr: 80, windowDays: 6 },
  { id: 'lyrids', nameFa: 'شلیاقی', nameEn: 'Lyrids', peakMonth: 4, peakDay: 22, zhr: 18, windowDays: 7 },
  { id: 'eta-aquariids', nameFa: 'اتا دلوی', nameEn: 'Eta Aquariids', peakMonth: 5, peakDay: 6, zhr: 50, windowDays: 14 },
  { id: 'perseids', nameFa: 'برساوشی', nameEn: 'Perseids', peakMonth: 8, peakDay: 12, zhr: 100, windowDays: 20 },
  { id: 'orionids', nameFa: 'جباری', nameEn: 'Orionids', peakMonth: 10, peakDay: 21, zhr: 20, windowDays: 14 },
  { id: 'leonids', nameFa: 'اسدی', nameEn: 'Leonids', peakMonth: 11, peakDay: 17, zhr: 15, windowDays: 7 },
  { id: 'geminids', nameFa: 'جوزایی', nameEn: 'Geminids', peakMonth: 12, peakDay: 14, zhr: 120, windowDays: 10 },
  { id: 'ursids', nameFa: 'دب اصغری', nameEn: 'Ursids', peakMonth: 12, peakDay: 22, zhr: 10, windowDays: 6 },
]
export type NextShower = { shower: MeteorShower; peak: Date; daysUntil: number; active: boolean }
export function nextMeteorShower(now: Date): NextShower {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let best: NextShower | null = null
  for (const shower of METEOR_SHOWERS) {
    for (const year of [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1]) {
      const peak = new Date(year, shower.peakMonth - 1, shower.peakDay)
      const daysUntil = Math.round((peak.getTime() - today.getTime()) / 86400000)
      const active = Math.abs(daysUntil) <= shower.windowDays
      if (daysUntil < -shower.windowDays) continue
      const candidate = { shower, peak, daysUntil, active }
      if (!best || (candidate.active && !best.active) || (candidate.active === best.active && candidate.daysUntil < best.daysUntil)) best = candidate
    }
  }
  return best!
}

// ---- Aurora Kp (live online, NOAA SWPC)
export const KP_URL = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'
export type KpReading = { kp: number; timeTag: string }
export function parseKp(json: unknown): KpReading | null {
  if (!Array.isArray(json)) return null
  for (let i = json.length - 1; i >= 0; i--) {
    const row = json[i] as { time_tag?: unknown; Kp?: unknown }
    const kp = typeof row?.Kp === 'number' ? row.Kp : Number(row?.Kp)
    if (typeof row?.time_tag === 'string' && Number.isFinite(kp)) return { kp, timeTag: row.time_tag }
  }
  return null
}
export type AuroraLevel = 'none' | 'low' | 'possible' | 'likely' | 'strong'
export function auroraLevel(kp: number, latDeg: number): AuroraLevel {
  const lat = Math.abs(latDeg)
  if (lat >= 45) return kp >= 7 ? 'strong' : kp >= 5 ? 'likely' : kp >= 4 ? 'possible' : kp >= 3 ? 'low' : 'none'
  if (lat >= 38) return kp >= 8 ? 'possible' : kp >= 6 ? 'low' : 'none'
  return kp >= 9 ? 'low' : 'none'
}
export const AURORA_LABEL_FA: Record<AuroraLevel, string> = {
  none: 'امشب شفق دیده نمی‌شود', low: 'شانس شفق کم است', possible: 'شفق ممکن است دیده شود',
  likely: 'شفق به احتمال زیاد دیده می‌شود', strong: 'شفق قوی در راه است',
}
export const AURORA_LABEL_EN: Record<AuroraLevel, string> = {
  none: 'No aurora expected tonight', low: 'Low aurora chance', possible: 'Aurora may be visible',
  likely: 'Aurora likely visible', strong: 'Strong aurora likely',
}

// Deterministic starfield (no image download); twinkle via CSS,
// disabled under prefers-reduced-motion.
const STARS = Array.from({ length: 110 }, (_, i) => {
  const x = ((i * 73.7) % 100)
  const y = ((i * 41.3 + 17) % 100)
  const size = 1 + ((i * 7) % 3)
  const delay = (i % 9) * 0.45
  return { x, y, size, delay }
})
export function Starfield() {
  return <div className="sky-starfield" aria-hidden="true">
    {STARS.map((s, i) => <i key={i} style={{ left: s.x + '%', top: s.y + '%', width: s.size, height: s.size, animationDelay: s.delay + 's' }} />)}
  </div>
}
