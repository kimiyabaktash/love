// v1: couple-wide ordered city IDs. Back up the IDs, never derived times.
// Current catalog uses approximate city centres from the original Sky tab.
export const places = [
  { id: 'isfahan', city: 'اصفهان', lat: 32.65, lon: 51.67, tz: 'Asia/Tehran' },
  { id: 'regina', city: 'رجاینا', lat: 50.45, lon: -104.62, tz: 'America/Regina' },
  { id: 'tehran', city: 'تهران', lat: 35.69, lon: 51.39, tz: 'Asia/Tehran' }
]
export function resolvePair(ids) {
  if (!Array.isArray(ids) || ids.length !== 2) throw Error('Expected two cities')
  return ids.map(id => {
    const place = places.find(item => item.id === id)
    if (!place) throw Error('Unknown city')
    return { ...place }
  })
}
export function previewPlaces() {
  let ids = ['isfahan', 'regina']
  return {
    async read() { return [...ids] },
    async save(next) { ids = resolvePair(next).map(place => place.id) }
  }
}
