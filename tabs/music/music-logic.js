// Pure helpers for the library.
export function matches(record, query) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [record.title, record.artist, record.lyrics, record.memory].some(v => typeof v === 'string' && v.toLowerCase().includes(q))
}

export function embedFor(link) {
  if (!link) return ''
  try {
    const url = new URL(link)
    if (url.hostname.endsWith('youtube.com') && url.searchParams.get('v')) return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(url.searchParams.get('v'))
    if (url.hostname === 'youtu.be') return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(url.pathname.slice(1))
    if (url.hostname === 'open.spotify.com') return 'https://open.spotify.com/embed' + url.pathname
  } catch { return '' }
  return ''
}
