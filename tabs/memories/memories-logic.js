// Album cover gallery and memory search.
export const ALBUM_COVERS = [
  ['cover-spring.webp', 'بهار'], ['cover-autumn.webp', 'پاییز'], ['cover-winter.webp', 'زمستان'], ['cover-starry-night.webp', 'شب پرستاره'],
  ['cover-shiraz-garden.webp', 'باغ شیراز'], ['cover-journey.webp', 'سفر'], ['cover-tea.webp', 'چای'], ['cover-music.webp', 'موسیقی'],
  ['cover-scene-aurora.webp', 'شفق'], ['cover-scene-sea-boat.webp', 'دریا'], ['cover-scene-isfahan-bridge.webp', 'پل اصفهان'],
  ['cover-scene-haft-seen.webp', 'هفت‌سین'], ['cover-scene-birthday.webp', 'تولد'], ['cover-scene-cottage.webp', 'کلبه'],
  ['cover-book-golomorgh.webp', 'گل‌ومرغ'], ['cover-book-yalda.webp', 'یلدا']]

export function memoryMatches(memory, query, albums) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const album = albums.find(a => a.id === memory.albumId)?.title
  return [memory.title, memory.note, memory.date, album].some(v => typeof v === 'string' && v.toLowerCase().includes(q))
}

export const FRAMES = [['seasonal', 'فصلی'], ['golomorgh', 'گل‌ومرغ'], ['polaroid', 'پولاروید'], ['cinematic', 'سینمایی'], ['minimal', 'مینیمال']]
export const ENDINGS = [['back', 'پشت جلد'], ['golomorgh', 'گل‌ومرغ'], ['sunset', 'غروب باغ شیراز']]
export const PHOTO_SIZES = [['small', 'کوچک'], ['medium', 'متوسط'], ['large', 'بزرگ']]

// Back-cover image for a cover set (its "-frame" image maps to its "-back" image); others fall back to the sunset ending.
export function endingImage(album) {
  if (album.ending === 'golomorgh') return 'ending-golomorgh.webp'
  if (album.ending === 'sunset') return 'ending-sunset-tea.webp'
  const m = /^cover-set-(.+)-(frame|front)\.webp$/.exec(album.cover || '')
  return m ? `cover-set-${m[1]}-back.webp` : 'ending-sunset-tea.webp'
}

export function seasonFrame(dateKey) {
  const month = Number((dateKey || '').slice(5, 7)) || 1
  return month >= 3 && month <= 5 ? 'spring' : month <= 8 && month >= 6 ? 'summer' : month >= 9 && month <= 11 ? 'autumn' : 'winter'
}
