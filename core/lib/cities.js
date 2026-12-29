// The couple's two cities, shared by the sky tab and the home summary.
import { hourIn } from './dates.js'

export const CITIES = [
  { id: 'isfahan', name: 'اصفهان', zone: 'Asia/Tehran', lat: 32.65, lon: 51.67, who: 'a' },
  { id: 'regina', name: 'رجاینا', zone: 'America/Regina', lat: 50.45, lon: -104.61, who: 'b' }]

export function sceneFor(date, zone) {
  const h = hourIn(date, zone)
  if (h >= 5 && h < 7) return 'weather-dawn.webp'
  if (h >= 7 && h < 17) return 'weather-clear-day.webp'
  if (h >= 17 && h < 20) return 'weather-dusk.webp'
  return 'weather-clear-night.webp'
}
