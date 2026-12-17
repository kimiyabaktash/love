// v1: couple-wide favorites use the original zero-based poem ID.
// Keep poems append-only. Export IDs, not the derived daily selection.
// Preview lifetime: one page. No personal records or cloud credentials.
export function memoryFavorites() {
  const ids = new Set()
  return {
    async list() { return [...ids] },
    async set(id, saved) {
      if (saved) ids.add(id)
      else ids.delete(id)
    }
  }
}

export function favoritesFor(source, size) {
  function validate(id) {
    if (!Number.isInteger(id) || id < 0 || id >= size) throw Error('Invalid poem ID')
  }
  return {
    async list() {
      const ids = await source.list()
      if (!Array.isArray(ids)) throw Error('Expected favorites list')
      ids.forEach(validate)
      return [...new Set(ids)]
    },
    async set(id, saved) {
      validate(id)
      if (typeof saved !== 'boolean') throw Error('Invalid favorite state')
      await source.set(id, saved)
    }
  }
}
