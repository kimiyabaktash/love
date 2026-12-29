// Every media id referenced by records (memories, stickers, letters).
export function mediaRefs(state) {
  const ids = new Set()
  for (const name of ['memories', 'letters']) for (const r of state[name] || []) if (!r.deleted) for (const m of r.media || []) ids.add(m.id)
  for (const s of state.stickers || []) if (!s.deleted && s.mediaId) ids.add(s.mediaId)
  return [...ids]
}
