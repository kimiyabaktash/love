import { openDB, type IDBPDatabase } from 'idb'
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { STICKERS, type StickerCategoryId, type StickerDef, type StickerOwner } from './sticker-manifest'
import { isKimiaArtId, isPrivateStickerArtId, isBothArtId, isRaminArtId, parseBothArtId, parseKimiaArtId, parseRaminArtId } from './sticker-card-art'
import {
  STICKER_MAX_EDGE, STICKER_QUALITY_LADDER, STICKER_SLIM_VERSION,
  STICKER_TARGET_BYTES, stickerNeedsSlim,
} from './sticker-photo'

/* Private sticker vault — LOCAL to this phone.
 *
 * Cartoon-likeness sticker images are NEVER bundled in this public
 * repository or on GitHub Pages, and the library does not sync.
 * Images live once in the `blobs` store keyed by SHA-256 hash;
 * library records in `stickers` only point at a hash. When a sticker
 * is sent, its slimmed image travels with that send through the
 * couple's private Drive space (sticker-photo.ts / google-drive.ts);
 * a received sticker is cached here and added to this library.
 * Import/export pack remains the backup path.
 *
 * Every kept image is slimmed: transparent margins trimmed, at most
 * 512px on the long edge, WebP ~0.78 targeting <=90KB. Originals and
 * superseded versions are not kept (Kimiya, 2026-12-17).
 */

export type VaultRecord = {
  id: string
  hash?: string
  mime: string
  size?: number
  updatedAt: string
  custom?: StickerDef
  deletedAt?: string
  slimVersion?: number
  slimFailedAt?: string
  // Legacy fields (pre-1.0.361.0 records); read for migration only.
  blob?: Blob
  originalBlob?: Blob
  originalMime?: string
  versions?: Record<string, { blob: Blob; mime: string; hash: string; updatedAt: string; custom?: StickerDef }>
}

export type StickerBlobEntry = {
  hash: string
  blob: Blob
  mime: string
  size: number
  updatedAt: string
  /** Confirmed present in the couple's private Drive space. */
  uploaded?: boolean
  /** Sent while offline / upload failed; retry when possible. */
  pendingUpload?: boolean
}

export type VaultState = {
  urls: Record<string, string>
  hashUrls: Record<string, string>
  custom: StickerDef[]
  ids: string[]
  pendingHashes: string[]
}

const DB = 'infinite-love-private-stickers'
const STORE = 'stickers'
const BLOBS = 'blobs'
const PACK_FORMAT = 'infinite-love-private-stickers'
const MAX_IMAGE_BYTES = 8 * 1024 * 1024
const MAX_PACK_BYTES = 40 * 1024 * 1024

let dbPromise: Promise<IDBPDatabase> | null = null
const getDb = () => (dbPromise ??= openDB(DB, 2, {
  upgrade(database) {
    if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE, { keyPath: 'id' })
    if (!database.objectStoreNames.contains(BLOBS)) database.createObjectStore(BLOBS, { keyPath: 'hash' })
  },
}))

const knownIds = new Set(STICKERS.map((s) => s.id))
const CATEGORIES = new Set<string>(['greeting', 'romantic', 'fun', 'support', 'date', 'music'])
const OWNERS = new Set<string>(['Kimia', 'Ramin', 'both'])

/** Map an imported file name to a stable sticker id when possible. */
const RAMIN_FILE_IDS: Record<string, string> = {
  'ramin-01-thumbs-up': 'ramin-thumbs-up',
  'ramin-02-arms-crossed': 'ramin-arms-crossed',
  'ramin-03-thinking-yellow': 'ramin-thinking-yellow',
  'ramin-04-barbecue': 'ramin-barbecue',
  'ramin-05-video-call': 'ramin-video-call',
  'ramin-06-coffee-lake': 'ramin-coffee-lake',
  'ramin-07-hello-hearts': 'ramin-hello-hearts',
  'ramin-08-laughing': 'ramin-laughing',
  'ramin-09-thinking-red': 'ramin-thinking-red',
  'ramin-10-heart': 'ramin-heart',
  'ramin-11-laughing-2': 'ramin-laughing-2',
  'ramin-12-peace': 'ramin-peace',
}

export function stickerIdFromFileName(name: string): string {
  const stem = name.split('/').pop()!.replace(/\.[a-z0-9]+$/i, '').toLowerCase()
    .replace(/[\s_]+/g, '-').replace(/-\(\d+\)$/, '').replace(/-+$/, '')
  if (RAMIN_FILE_IDS[stem]) return RAMIN_FILE_IDS[stem]
  if (isKimiaArtId(stem) || isRaminArtId(stem) || isBothArtId(stem)) return stem
  if (knownIds.has(stem)) return stem
  const unnumbered = stem.replace(/^(kimia|ramin|both)-\d+-/, '$1-')
  if (RAMIN_FILE_IDS[unnumbered]) return RAMIN_FILE_IDS[unnumbered]
  if (knownIds.has(unnumbered)) return unnumbered
  const slug = stem.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return slug ? `custom-${slug}` : `custom-${crypto.randomUUID().slice(0, 8)}`
}

export async function stickerHash(blob: Blob): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

/* --- Slimming: trim transparent margins, cap the long edge, WebP. --- */

type Crop = { x: number; y: number; width: number; height: number }

/** Alpha bounding box (with a small padding) of a decoded image. */
function alphaCrop(bitmap: ImageBitmap): Crop {
  const full: Crop = { x: 0, y: 0, width: bitmap.width, height: bitmap.height }
  try {
    const probeEdge = 512
    const scale = Math.min(1, probeEdge / Math.max(bitmap.width, bitmap.height))
    const w = Math.max(1, Math.round(bitmap.width * scale))
    const h = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = w; canvas.height = h
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return full
    ctx.drawImage(bitmap, 0, 0, w, h)
    const data = ctx.getImageData(0, 0, w, h).data
    let minX = w, minY = h, maxX = -1, maxY = -1
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 8) {
          if (x < minX) minX = x
          if (x > maxX) maxX = x
          if (y < minY) minY = y
          if (y > maxY) maxY = y
        }
      }
    }
    if (maxX < 0) return full
    // Fully opaque (e.g. a JPEG photo): nothing to trim.
    if (minX === 0 && minY === 0 && maxX === w - 1 && maxY === h - 1) return full
    const pad = Math.max(2, Math.round(Math.max(w, h) * 0.02))
    minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad)
    maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad)
    const inv = 1 / scale
    return {
      x: Math.floor(minX * inv),
      y: Math.floor(minY * inv),
      width: Math.min(bitmap.width, Math.ceil((maxX - minX + 1) * inv)),
      height: Math.min(bitmap.height, Math.ceil((maxY - minY + 1) * inv)),
    }
  } catch {
    return full
  }
}

function encodeCanvas(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality))
}

/**
 * Slim one sticker image: trim transparent margins, at most 512px on
 * the long edge, WebP quality ladder targeting <=90KB. Animated GIFs
 * are kept untouched so their animation never breaks (small ones are
 * already light; a huge GIF stays as-is rather than becoming a still).
 * Throws on undecodable input so migration can leave a record intact.
 */
export async function slimStickerImage(file: Blob): Promise<{ blob: Blob; mime: string }> {
  if (!file.type.startsWith('image/')) throw new Error('not-image')
  if (file.size > MAX_IMAGE_BYTES) throw new Error('too-large')
  if (file.type === 'image/gif') return { blob: file, mime: file.type }
  const bitmap = await createImageBitmap(file)
  try {
    const crop = alphaCrop(bitmap)
    const trimmed = crop.width < bitmap.width || crop.height < bitmap.height
    // Already slim and nothing to trim: keep the exact bytes.
    if (!trimmed && file.type === 'image/webp' && file.size <= STICKER_TARGET_BYTES
      && Math.max(bitmap.width, bitmap.height) <= STICKER_MAX_EDGE) {
      return { blob: file, mime: file.type }
    }
    let best: { blob: Blob; mime: string } | null = null
    for (const edge of [STICKER_MAX_EDGE, 448, 384]) {
      const scale = Math.min(1, edge / Math.max(crop.width, crop.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(crop.width * scale))
      canvas.height = Math.max(1, Math.round(crop.height * scale))
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('canvas')
      ctx.drawImage(bitmap, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height)
      for (const quality of STICKER_QUALITY_LADDER) {
        const blob = await encodeCanvas(canvas, 'image/webp', quality)
        if (!blob || blob.type !== 'image/webp') break
        if (!best || blob.size < best.blob.size) best = { blob, mime: 'image/webp' }
        if (blob.size <= STICKER_TARGET_BYTES) return best
        if (edge !== STICKER_MAX_EDGE && quality <= 0.58) break
      }
      if (best && edge === 384) break
      // No WebP encoder (older Safari): PNG at shrinking edges.
      if (!best) {
        const png = await encodeCanvas(canvas, 'image/png')
        if (png) {
          best = { blob: png, mime: 'image/png' }
          if (png.size <= STICKER_TARGET_BYTES) return best
        }
      }
    }
    if (best && best.blob.size < file.size) return best
    if (!trimmed && Math.max(bitmap.width, bitmap.height) <= STICKER_MAX_EDGE) {
      return { blob: file, mime: file.type }
    }
    return best ?? { blob: file, mime: file.type }
  } finally {
    bitmap.close()
  }
}

const GENERIC_LABEL_FA = 'استیکر عاشقانه'
const GENERIC_LABEL_EN = 'Love sticker'
function cleanStickerLabel(label: string | undefined, fallback: string): string {
  const value = (label ?? '').trim()
  if (!value) return fallback
  if (/^[\d\s._-]+$/.test(value)) return fallback
  if (/^[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)+$/.test(value)) return fallback
  if (/\.(png|jpe?g|webp|gif)$/i.test(value)) return fallback
  return value
}
function cleanCustomDef(def: StickerDef): StickerDef {
  return { ...def, labelFa: cleanStickerLabel(def.labelFa, GENERIC_LABEL_FA), labelEn: cleanStickerLabel(def.labelEn, GENERIC_LABEL_EN) }
}

async function putBlobEntry(entry: StickerBlobEntry): Promise<void> {
  const db = await getDb()
  const existing = await db.get(BLOBS, entry.hash) as StickerBlobEntry | undefined
  await db.put(BLOBS, {
    ...entry,
    uploaded: entry.uploaded ?? existing?.uploaded,
    pendingUpload: entry.pendingUpload ?? existing?.pendingUpload,
  })
}

export async function loadVault(): Promise<VaultState> {
  const db = await getDb()
  const [records, blobEntries] = await Promise.all([
    db.getAll(STORE) as Promise<VaultRecord[]>,
    db.getAll(BLOBS) as Promise<StickerBlobEntry[]>,
  ])
  const byHash = new Map(blobEntries.map((entry) => [entry.hash, entry]))
  const urls: Record<string, string> = {}
  const hashUrls: Record<string, string> = {}
  const custom: StickerDef[] = []
  const urlFor = (hash: string | undefined, inline: Blob | undefined): string | undefined => {
    if (hash && hashUrls[hash]) return hashUrls[hash]
    const blob = (hash ? byHash.get(hash)?.blob : undefined) ?? inline
    if (!blob) return undefined
    const url = URL.createObjectURL(blob)
    if (hash) hashUrls[hash] = url
    return url
  }
  for (const entry of blobEntries) urlFor(entry.hash, undefined)
  for (const record of records) {
    if (record.deletedAt) continue
    const url = urlFor(record.hash, record.blob)
    if (url) urls[record.id] = url
    if (record.custom && !knownIds.has(record.id) && !isPrivateStickerArtId(record.id)) {
      custom.push(cleanCustomDef(record.custom))
    }
  }
  return {
    urls, hashUrls, custom,
    ids: Object.keys(urls),
    pendingHashes: blobEntries.filter((e) => e.pendingUpload && !e.uploaded).map((e) => e.hash),
  }
}

async function saveRecord(id: string, file: Blob, custom?: StickerDef): Promise<void> {
  const db = await getDb()
  const existing = await db.get(STORE, id) as VaultRecord | undefined
  let slim: { blob: Blob; mime: string }
  let slimVersion: number | undefined = STICKER_SLIM_VERSION
  try {
    slim = await slimStickerImage(file)
  } catch (error) {
    if (error instanceof Error && (error.message === 'not-image' || error.message === 'too-large')) throw error
    slim = { blob: file, mime: file.type }
    slimVersion = undefined
  }
  const hash = await stickerHash(slim.blob)
  await putBlobEntry({
    hash, blob: slim.blob, mime: slim.mime, size: slim.blob.size,
    updatedAt: new Date().toISOString(),
  })
  const record: VaultRecord = {
    id, hash, mime: slim.mime, size: slim.blob.size,
    updatedAt: new Date().toISOString(),
    ...(custom ? { custom } : existing?.custom ? { custom: existing.custom } : {}),
    ...(slimVersion ? { slimVersion } : {}),
  }
  await db.put(STORE, record)
}

/** Delete from THIS phone's library only; sent history keeps its image. */
export async function deleteVaultSticker(id: string): Promise<void> {
  const db = await getDb()
  const existing = await db.get(STORE, id) as VaultRecord | undefined
  if (!existing) return
  const now = new Date().toISOString()
  const { blob: _b, originalBlob: _o, originalMime: _m, versions: _v, ...rest } = existing
  await db.put(STORE, { ...rest, deletedAt: now, updatedAt: now, slimVersion: STICKER_SLIM_VERSION })
}

export type StickerImageRef = { hash: string; mime: string; size: number; blob: Blob; uploaded: boolean }

/** The slimmed image behind a library id, slimming legacy records first. */
export async function getStickerImage(id: string): Promise<StickerImageRef | null> {
  const db = await getDb()
  let record = await db.get(STORE, id) as VaultRecord | undefined
  if (!record || record.deletedAt) return null
  if (stickerNeedsSlim({
    slimVersion: record.slimVersion,
    hasOriginal: Boolean(record.originalBlob),
    hasVersions: Boolean(record.versions && Object.keys(record.versions).length),
  })) {
    await migrateRecord(record).catch(() => undefined)
    record = await db.get(STORE, id) as VaultRecord | undefined
    if (!record || record.deletedAt) return null
  }
  const entry = record.hash ? await db.get(BLOBS, record.hash) as StickerBlobEntry | undefined : undefined
  const blob = entry?.blob ?? record.blob
  if (!blob) return null
  const hash = record.hash ?? await stickerHash(blob)
  if (!entry) {
    await putBlobEntry({ hash, blob, mime: record.mime, size: blob.size, updatedAt: new Date().toISOString() })
  }
  return { hash, mime: entry?.mime ?? record.mime, size: blob.size, blob, uploaded: Boolean(entry?.uploaded) }
}

export async function markStickerUploadPending(hash: string): Promise<void> {
  const db = await getDb()
  const entry = await db.get(BLOBS, hash) as StickerBlobEntry | undefined
  if (!entry || entry.uploaded) return
  await db.put(BLOBS, { ...entry, pendingUpload: true })
}

export async function markStickerUploaded(hash: string): Promise<void> {
  const db = await getDb()
  const entry = await db.get(BLOBS, hash) as StickerBlobEntry | undefined
  if (!entry) return
  await db.put(BLOBS, { ...entry, uploaded: true, pendingUpload: false })
}

export async function pendingStickerUploads(): Promise<StickerImageRef[]> {
  const entries = await (await getDb()).getAll(BLOBS) as StickerBlobEntry[]
  return entries
    .filter((entry) => entry.pendingUpload && !entry.uploaded)
    .map((entry) => ({ hash: entry.hash, mime: entry.mime, size: entry.size, blob: entry.blob, uploaded: false }))
}

/**
 * Cache a sticker image received with a send and add it to this
 * phone's library (unless already present or locally deleted), so it
 * can be sent back. The image is already slimmed by the sender; the
 * background migration re-checks it like any other record.
 */
export async function saveReceivedSticker(options: {
  id: string
  hash: string
  mime: string
  blob: Blob
  custom?: StickerDef
}): Promise<void> {
  const db = await getDb()
  await putBlobEntry({
    hash: options.hash, blob: options.blob, mime: options.mime,
    size: options.blob.size, updatedAt: new Date().toISOString(), uploaded: true,
  })
  const existing = await db.get(STORE, options.id) as VaultRecord | undefined
  if (existing) return
  const record: VaultRecord = {
    id: options.id, hash: options.hash, mime: options.mime, size: options.blob.size,
    updatedAt: new Date().toISOString(),
    ...(options.custom ? { custom: cleanCustomDef(options.custom) } : {}),
  }
  await db.put(STORE, record)
}

/* --- One-time slimming migration of the existing vault. --- */

async function migrateRecord(record: VaultRecord): Promise<boolean> {
  const db = await getDb()
  if (record.deletedAt) {
    const { blob: _b, originalBlob: _o, originalMime: _m, versions: _v, ...rest } = record
    await db.put(STORE, { ...rest, slimVersion: STICKER_SLIM_VERSION })
    return true
  }
  const entry = record.hash ? await db.get(BLOBS, record.hash) as StickerBlobEntry | undefined : undefined
  const source = record.originalBlob ?? record.blob ?? entry?.blob
  if (!source) return false
  const slim = await slimStickerImage(source)
  const hash = await stickerHash(slim.blob)
  await putBlobEntry({
    hash, blob: slim.blob, mime: slim.mime, size: slim.blob.size,
    updatedAt: new Date().toISOString(),
    uploaded: hash === record.hash ? entry?.uploaded : undefined,
    pendingUpload: hash === record.hash ? entry?.pendingUpload : undefined,
  })
  const next: VaultRecord = {
    id: record.id, hash, mime: slim.mime, size: slim.blob.size,
    updatedAt: record.updatedAt,
    ...(record.custom ? { custom: record.custom } : {}),
    slimVersion: STICKER_SLIM_VERSION,
  }
  await db.put(STORE, next)
  return true
}

const yieldToUi = () => new Promise<void>((resolve) => {
  const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback
  if (idle) idle(() => resolve())
  else window.setTimeout(resolve, 0)
})

/**
 * Background, idempotent, resumable: slim every legacy record and
 * drop originals/old versions. A record that fails stays untouched
 * and is retried on a later open, never blocking startup.
 */
export async function migrateVaultSlim(): Promise<{ migrated: number; failed: number }> {
  const db = await getDb()
  const records = await db.getAll(STORE) as VaultRecord[]
  let migrated = 0
  let failed = 0
  for (const record of records) {
    const needs = stickerNeedsSlim({
      slimVersion: record.slimVersion,
      hasOriginal: Boolean(record.originalBlob),
      hasVersions: Boolean(record.versions && Object.keys(record.versions).length),
      mime: record.mime,
      size: record.size,
    })
    if (!needs) continue
    if (record.slimFailedAt && Date.now() - Date.parse(record.slimFailedAt) < 7 * 24 * 3600_000) continue
    try {
      if (await migrateRecord(record)) migrated++
      else failed++
    } catch {
      failed++
      const current = await db.get(STORE, record.id) as VaultRecord | undefined
      if (current) await db.put(STORE, { ...current, slimFailedAt: new Date().toISOString() }).catch(() => undefined)
    }
    await yieldToUi()
  }
  return { migrated, failed }
}

type PackEntry = { id: string; file: string; owner?: string; category?: string; labelFa?: string; labelEn?: string; captionFa?: string; captionEn?: string; emoji?: string; person?: string; set?: number; mood?: string; style?: string }

function defFromPackEntry(entry: PackEntry): StickerDef | undefined {
  if (knownIds.has(entry.id) || isPrivateStickerArtId(entry.id)) return undefined
  return {
    id: entry.id,
    owner: (OWNERS.has(entry.owner ?? '') ? entry.owner : 'both') as StickerOwner,
    category: (CATEGORIES.has(entry.category ?? '') ? entry.category : 'romantic') as StickerCategoryId,
    emoji: entry.emoji || '💗',
    labelFa: cleanStickerLabel(entry.labelFa, GENERIC_LABEL_FA),
    labelEn: cleanStickerLabel(entry.labelEn, GENERIC_LABEL_EN),
    captionFa: entry.captionFa || cleanStickerLabel(entry.labelFa, GENERIC_LABEL_FA),
    captionEn: entry.captionEn || cleanStickerLabel(entry.labelEn, GENERIC_LABEL_EN),
  }
}

/** Import a private sticker pack (.zip with manifest.json). Returns count. */
export async function importStickerPack(file: File): Promise<number> {
  if (file.size > MAX_PACK_BYTES) throw new Error('pack-too-large')
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()))
  const manifestRaw = files['manifest.json']
  let entries: PackEntry[]
  if (manifestRaw) {
    const manifest = JSON.parse(strFromU8(manifestRaw)) as { format?: string; stickers?: PackEntry[] }
    if (manifest.format !== PACK_FORMAT || !Array.isArray(manifest.stickers)) throw new Error('pack-bad-format')
    entries = manifest.stickers
  } else {
    /* Legacy private packs were plain zips of named images; their stable
     * file names still identify the artwork. */
    entries = Object.keys(files)
      .filter((name) => /\.(png|jpe?g|webp|gif)$/i.test(name) && !name.startsWith('__MACOSX/'))
      .map((name) => ({ id: stickerIdFromFileName(name), file: name }))
    if (!entries.length) throw new Error('pack-no-manifest')
  }
  let count = 0
  for (const entry of entries) {
    if (!entry || typeof entry.id !== 'string' || typeof entry.file !== 'string') continue
    const bytes = files[entry.file]
    if (!bytes) continue
    const ext = entry.file.split('.').pop()?.toLowerCase()
    const mime = ext === 'webp' ? 'image/webp' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'gif' ? 'image/gif' : 'image/png'
    await saveRecord(entry.id, new Blob([bytes.buffer as ArrayBuffer], { type: mime }), defFromPackEntry(entry))
    count++
  }
  if (!count) throw new Error('pack-empty')
  return count
}

/** Import loose sticker images. Known file names map to known ids. */
export async function importStickerImages(files: File[], category: StickerCategoryId, owner: StickerOwner): Promise<number> {
  let count = 0
  for (const file of files) {
    const id = stickerIdFromFileName(file.name)
    const custom = knownIds.has(id) || isPrivateStickerArtId(id) ? undefined : {
      id, owner, category, emoji: '💗',
      labelFa: GENERIC_LABEL_FA, labelEn: GENERIC_LABEL_EN,
      captionFa: '💗', captionEn: '💗',
    } satisfies StickerDef
    await saveRecord(id, file, custom)
    count++
  }
  return count
}

/** Export this phone's library as a pack file (backup). */
export async function exportStickerPack(allDefs: StickerDef[]): Promise<Blob> {
  const db = await getDb()
  const records = ((await db.getAll(STORE)) as VaultRecord[]).filter((record) => !record.deletedAt)
  if (!records.length) throw new Error('vault-empty')
  const defs = new Map(allDefs.map((d) => [d.id, d]))
  const files: Record<string, Uint8Array> = {}
  const entries: PackEntry[] = []
  for (const record of records) {
    const entry = record.hash ? await db.get(BLOBS, record.hash) as StickerBlobEntry | undefined : undefined
    const blob = entry?.blob ?? record.blob
    if (!blob) continue
    const mime = entry?.mime ?? record.mime
    const ext = mime === 'image/webp' ? 'webp' : mime === 'image/jpeg' ? 'jpg' : mime === 'image/gif' ? 'gif' : 'png'
    const path = `stickers/${record.id}.${ext}`
    files[path] = new Uint8Array(await blob.arrayBuffer())
    const def = record.custom ?? defs.get(record.id)
    const art = parseKimiaArtId(record.id)
    const raminArt = parseRaminArtId(record.id)
    const bothArt = parseBothArtId(record.id)
    entries.push({ id: record.id, file: path, owner: def?.owner ?? (art ? 'Kimia' : raminArt ? 'Ramin' : bothArt ? 'both' : undefined), category: def?.category, labelFa: def?.labelFa, labelEn: def?.labelEn, captionFa: def?.captionFa, captionEn: def?.captionEn, emoji: def?.emoji, ...(art ? { person: 'Kimia', set: art.set, mood: art.mood, style: art.style } : raminArt ? { person: 'Ramin', set: raminArt.set, mood: raminArt.mood, style: raminArt.style } : bothArt ? { person: 'both', set: bothArt.set, mood: bothArt.mood, style: bothArt.style } : {}) })
  }
  if (!entries.length) throw new Error('vault-empty')
  files['manifest.json'] = strToU8(JSON.stringify({ format: PACK_FORMAT, version: 1, exportedAt: new Date().toISOString(), stickers: entries }, null, 2))
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, [bytes, { level: name === 'manifest.json' ? 6 : 0 }]])))
  return new Blob([zip], { type: 'application/zip' })
}
