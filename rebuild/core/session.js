// Preview only. Never read existing accounts, caches, or local storage.
const values = new Map()
export const skySession = {
  getItem(key) { return values.get(key) ?? null },
  setItem(key, serialized) { values.set(key, serialized) }
}
export const records = { letters: [], memories: [], stickerSends: [] }
export const favorites = new Set()
