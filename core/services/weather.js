// Live weather from open-meteo (no key, no personal data sent beyond city coordinates). Cached for 30 minutes.
const TTL = 30 * 60000, KEY = 'us-weather-cache'

const SCENES = [[[0, 1], 'clear'], [[2, 3], 'cloudy'], [[45, 48], 'fog'], [[51, 67, 80, 81, 82], 'rain'], [[71, 77, 85, 86], 'snow'], [[95, 99], 'storm']]
export const LABELS = { clear: 'صاف', cloudy: 'ابری', fog: 'مه', rain: 'بارانی', snow: 'برفی', storm: 'طوفانی' }

export function kindOf(code) {
  for (const [codes, kind] of SCENES) if (codes.length === 2 ? code >= codes[0] && code <= codes[1] : codes.includes(code)) return kind
  return code >= 51 && code <= 67 ? 'rain' : code >= 71 && code <= 86 ? 'snow' : 'cloudy'
}

export function sceneFile(kind, isDay) {
  if (kind === 'fog' || kind === 'storm') return `weather-${kind}.webp`
  return `weather-${kind}-${isDay ? 'day' : 'night'}.webp`
}

export async function fetchWeather(city, signal) {
  const cache = JSON.parse(localStorage.getItem(KEY) || '{}')
  const hit = cache[city.id]
  if (hit && Date.now() - hit.at < TTL) return hit.value
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error('weather ' + res.status)
  const json = await res.json()
  const value = { temp: json.current.temperature_2m, feels: json.current.apparent_temperature, kind: kindOf(json.current.weather_code),
    isDay: !!json.current.is_day, max: json.daily.temperature_2m_max[0], min: json.daily.temperature_2m_min[0] }
  try { localStorage.setItem(KEY, JSON.stringify({ ...cache, [city.id]: { at: Date.now(), value } })) } catch {}
  return value
}
