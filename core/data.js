import { previewPlaces, resolvePair } from './places.js'
import { memoryFavorites } from '../tabs/home/contract.js'

// Contract v1 for read-only projections. Persisted records belong to their features.
// readShell() -> Promise<{unread: number}>
// readHome() -> Promise<{people: [string,string], since: string|null}>
// since is a local calendar day (YYYY-MM-DD), never a UTC instant.
export function previewSource() {
  return {
    places: previewPlaces(),
    favorites: memoryFavorites(),
    async readPreview(key) { return (await import("../tabs/home/previews.js")).sample(key) },
    async readShell() { return { unread: 0 } },
    async readHome() { return { people: ['نفر اول', 'نفر دوم'], since: null } }
  }
}

export function checkedSource(source) {
  return {
    favorites: source.favorites,
    async readPlaces() { return resolvePair(await source.places.read()) },
    async savePlaces(ids) { await source.places.save(resolvePair(ids).map(x => x.id)) },
    async readPreview(key, signal) {
      if (key === 'sky') {
        const pair = resolvePair(await source.places.read())
        return pair.map(({ city, tz }) => ({city, zone: tz}))
      }
      return source.readPreview(key, signal)
    },
    async readShell() {
      const { unread } = await source.readShell()
      if (!Number.isSafeInteger(unread) || unread < 0) throw Error('Invalid unread count')
      return { unread }
    },
    async readHome() {
      const { people, since } = await source.readHome()
      if (!Array.isArray(people) || people.length !== 2 ||
          !people.every(name => typeof name === 'string' && name.trim())) {
        throw Error('Invalid names')
      }
      if (since !== null && (typeof since !== 'string' ||
          !/^\d{4}-\d{2}-\d{2}$/.test(since) ||
          new Date(since).toISOString().slice(0,10) !== since)) throw Error('Invalid day')
      return { people: [...people], since }
    }
  }
}
