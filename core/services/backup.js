// Encrypted, versioned backup with media manifest and integrity checks. Restore is preview-first with rollback.
import { keyFromRecovery, seal, open, sha256Hex, toB64, fromB64, isRecoveryKey } from './crypto.js'
import { getMedia, putMedia } from './media.js'
import { mediaRefs } from '../lib/media-refs.js'

export const BACKUP_KIND = 'us-backup-encrypted', BACKUP_VERSION = 1

export async function exportBackup(data, recoveryKey) {
  if (!isRecoveryKey(recoveryKey)) throw new Error('کلید بازیابی ۶۴ رقمی درست نیست.')
  const media = []
  for (const id of mediaRefs(data.state)) {
    const blob = await getMedia(id)
    if (!blob) continue
    const bytes = new Uint8Array(await blob.arrayBuffer())
    media.push({ id, type: blob.type, sha256: await sha256Hex(bytes), b64: toB64Chunked(bytes) })
  }
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await keyFromRecovery(recoveryKey, salt)
  const box = await seal(key, { state: data.state, media, exportedAt: new Date().toISOString() })
  return JSON.stringify({ kind: BACKUP_KIND, version: BACKUP_VERSION, salt: toB64(salt), box })
}

export async function readBackup(text, recoveryKey, data) {
  const file = JSON.parse(text)
  if (file?.kind !== BACKUP_KIND) throw new Error('این فایل پشتیبان این اپ نیست.')
  if (file.version > BACKUP_VERSION) throw new Error('این پشتیبان از نسخه‌ی جدیدتر اپ است.')
  const key = await keyFromRecovery(recoveryKey, fromB64(file.salt))
  const payload = await open(key, file.box).catch(() => { throw new Error('کلید بازیابی با این پشتیبان نمی‌خواند.') })
  const { next, counts } = data.previewBackup(JSON.stringify({ kind: 'us-backup', state: payload.state }))
  const media = []
  for (const m of payload.media || []) {
    const bytes = fromB64(m.b64)
    if (await sha256Hex(bytes) !== m.sha256) throw new Error('یکی از فایل‌های پشتیبان خراب است.')
    media.push({ id: m.id, blob: new Blob([bytes], { type: m.type }) })
  }
  const have = new Set(media.map(m => m.id))
  const missing = mediaRefs(next).filter(id => !have.has(id)).length
  return { next, counts, media, missing }
}

export async function applyBackup(data, preview) {
  const previous = data.state
  try {
    for (const m of preview.media) await putMedia(m.id, m.blob)
    const r = data.restore(preview.next)
    if (r.pending && !(await r.pending).ok) throw new Error('write')
    return { ok: true }
  } catch {
    data.restore(previous)
    return { ok: false }
  }
}

function toB64Chunked(bytes) {
  let out = ''
  for (let i = 0; i < bytes.length; i += 0x8000) out += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(out)
}
