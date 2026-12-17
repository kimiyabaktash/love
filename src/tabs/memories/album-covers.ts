// Watercolor album covers, lazy base64 text like the header banners
// so boot stays light; only covers actually shown are fetched.
export const ALBUM_COVERS = [
  { id: 'shiraz-garden', fa: 'باغ شیراز', en: 'Shiraz garden' },
  { id: 'journey', fa: 'سفر', en: 'Journey' },
  { id: 'tea', fa: 'چای دونفره', en: 'Tea for two' },
  { id: 'starry-night', fa: 'شب پرستاره', en: 'Starry night' },
  { id: 'spring', fa: 'بهار', en: 'Spring' },
  { id: 'autumn', fa: 'پاییز', en: 'Autumn' },
  { id: 'winter', fa: 'زمستان', en: 'Winter' },
  { id: 'music', fa: 'موسیقی سنتی', en: 'Traditional music' },
  { id: 'santur', fa: 'سنتور', en: 'Santur' },
  { id: 'qanun', fa: 'قانون', en: 'Qanun' },
  { id: 'tombak', fa: 'تنبک', en: 'Tombak' },
  { id: 'music-trio', fa: 'سنتور و قانون و تنبک', en: 'Santur, qanun and tombak' },
  { id: 'book-shiraz', fa: 'جلد باغ شیراز', en: 'Shiraz garden book' },
  { id: 'book-golomorgh', fa: 'جلد گل‌ومرغ', en: 'Golomorgh book' },
  { id: 'book-tea', fa: 'جلد چای دونفره', en: 'Tea for two book' },
  { id: 'book-letter', fa: 'جلد نامه و گل', en: 'Letter and flower book' },
  { id: 'book-music', fa: 'جلد سنتور و قانون', en: 'Santur and qanun book' },
  { id: 'book-journey-moon', fa: 'جلد سفر و ماه', en: 'Journey and moon book' },
  { id: 'book-yalda', fa: 'جلد انار و یلدا', en: 'Pomegranate and Yalda book' },
  { id: 'book-snow-house', fa: 'جلد خانه‌ی برفی', en: 'Snowy house book' },
] as const
export type AlbumCoverId = typeof ALBUM_COVERS[number]['id']
export const DEFAULT_ALBUM_COVER: AlbumCoverId = 'shiraz-garden'
export const albumCoverOf = (value: unknown): AlbumCoverId =>
  value === 'setar' || value === 'tar' || value === 'music-all' ? 'music-trio' : ALBUM_COVERS.some((c) => c.id === value) ? (value as AlbumCoverId) : DEFAULT_ALBUM_COVER
const loading = new Map<string, Promise<void>>()
export function loadAlbumCover(id: string) {
  const cover = albumCoverOf(id)
  if (loading.has(cover)) return
  loading.set(cover, (async () => {
    try {
      const res = await fetch(`./assets/cover-${cover}.webp.b64.txt`, { cache: 'force-cache' })
      if (!res.ok) return
      const bin = atob((await res.text()).trim())
      const bytes = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
      const url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }))
      document.documentElement.style.setProperty(`--cover-${cover}`, `url(${url})`)
    } catch { /* gradient fallback stays */ }
  })())
}

export const ALBUM_ENDINGS = [
  { id: 'back-cover', fa: 'پشت جلد', en: 'Back cover' },
  { id: 'golomorgh', fa: 'گل‌ومرغ', en: 'Gol-o-morgh' },
  { id: 'sunset-tea', fa: 'غروب و چای دونفره', en: 'Sunset tea for two' },
] as const
export type AlbumEndingId = typeof ALBUM_ENDINGS[number]['id']
export const albumEndingOf = (value: unknown): AlbumEndingId =>
  ALBUM_ENDINGS.some((e) => e.id === value) ? (value as AlbumEndingId) : 'back-cover'
const endingLoading = new Set<string>()
export function loadAlbumEnding(id: string) {
  const ending = albumEndingOf(id)
  if (ending === 'back-cover' || endingLoading.has(ending)) return
  endingLoading.add(ending)
  void (async () => {
    try {
      const res = await fetch(`./assets/ending-${ending}.webp.b64.txt`, { cache: 'force-cache' })
      if (!res.ok) return
      const bin = atob((await res.text()).trim())
      const bytes = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
      const url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }))
      document.documentElement.style.setProperty(`--ending-${ending}`, `url(${url})`)
    } catch { /* gradient fallback stays */ }
  })()
}
