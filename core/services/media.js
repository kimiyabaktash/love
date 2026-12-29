// Media service: validates, resizes and keeps photos, videos and stickers in IndexedDB, separate from record data.
import { openDb, run } from './idb.js'

const DB = 'us-rebuild-media', STORE = 'files'
const MAX_BYTES = 60 * 1024 * 1024
const TYPES = /^(image\/(jpeg|png|webp|gif|heic|heif)|video\/(mp4|webm|quicktime))$/
let dbPromise = null
const db = () => (dbPromise ??= openDb(DB, [STORE]))
const tx = async (mode, fn) => run(await db(), STORE, mode, fn)

export function validateFile(file) {
  if (!TYPES.test(file.type)) return 'نوع فایل پشتیبانی نمی‌شود.'
  if (file.size > MAX_BYTES) return 'فایل بزرگ‌تر از ۶۰ مگابایت است.'
  return ''
}

async function resizeImage(file, max) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return file
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = new OffscreenCanvas(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale))
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.convertToBlob({ type: 'image/webp', quality: 0.86 })
}

export async function saveMedia(file, { max = 1600 } = {}) {
  const problem = validateFile(file)
  if (problem) throw new Error(problem)
  const blob = await resizeImage(file, max)
  const id = 'm_' + crypto.randomUUID()
  await putMedia(id, blob)
  return { id, type: blob.type }
}

export async function putMedia(id, blob) {
  try { await tx('readwrite', s => s.put(blob, id)) }
  catch (e) { throw new Error(e?.name === 'QuotaExceededError' ? 'حافظه دستگاه پر است.' : 'ذخیره فایل ناموفق بود.') }
}

export const getMedia = id => tx('readonly', s => s.get(id)).catch(() => null)

const urls = new Map()
export async function mediaUrl(id) {
  if (urls.has(id)) return urls.get(id)
  const blob = await getMedia(id)
  const url = blob ? URL.createObjectURL(blob) : ''
  if (url) urls.set(id, url)
  return url
}
