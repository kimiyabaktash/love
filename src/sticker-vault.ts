import { openDB } from 'idb'
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { STICKERS, type StickerCategoryId, type StickerDef, type StickerOwner } from './sticker-manifest'
import { isKimiaArtId, isPrivateStickerArtId, parseKimiaArtId } from './sticker-card-art'

/* Private sticker vault.
 *
 * Cartoon-likeness sticker images are NEVER bundled in this public
 * repository or on GitHub Pages. They live only in this device's
 * IndexedDB and travel between the couple's phones as a pack file
 * (.zip with manifest.json) that each phone imports once. Sent-sticker
 * events sync only the sticker id + caption; each device resolves the
 * image from its own vault, with an emoji placeholder as fallback. */

export type VaultRecord = { id: string; blob: Blob; mime: string; updatedAt: string; custom?: StickerDef }
export type VaultState = { urls: Record<string, string>; custom: StickerDef[]; ids: string[] }

const DB = 'infinite-love-private-stickers'
const STORE = 'stickers'
const PACK_FORMAT = 'infinite-love-private-stickers'
const MAX_IMAGE_BYTES = 8 * 1024 * 1024
const MAX_PACK_BYTES = 40 * 1024 * 1024

let dbPromise: ReturnType<typeof openDB> | null = null
const getDb = () => (dbPromise ??= openDB(DB, 1, {
  upgrade(database) { if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE, { keyPath: 'id' }) },
}))

const knownIds = new Set(STICKERS.map((s) => s.id))
const CATEGORIES = new Set<string>(['greeting', 'romantic', 'fun', 'support', 'date', 'music'])
const OWNERS = new Set<string>(['Kimia', 'Ramin', 'both'])

/** Map an imported file name to a stable sticker id when possible. */
/* The 12 prepared Ramin cartoon files map to their love cards, so
 * importing the photos/pack puts each sticker on its own card. */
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
  if (isKimiaArtId(stem)) return stem
  if (knownIds.has(stem)) return stem
  // Prepared assets are named like ramin-01-thumbs-up / kimia-02-salam.
  const unnumbered = stem.replace(/^(kimia|ramin|both)-\d+-/, '$1-')
  if (RAMIN_FILE_IDS[unnumbered]) return RAMIN_FILE_IDS[unnumbered]
  if (knownIds.has(unnumbered)) return unnumbered
  const slug = stem.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return slug ? `custom-${slug}` : `custom-${crypto.randomUUID().slice(0, 8)}`
}

async function shrinkImage(file: Blob): Promise<{ blob: Blob; mime: string }> {
  if (!file.type.startsWith('image/')) throw new Error('not-image')
  if (file.size > MAX_IMAGE_BYTES) throw new Error('too-large')
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && (file.type === 'image/webp' || file.type === 'image/png')) { bitmap.close(); return { blob: file, mime: file.type } }
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('canvas')
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.9))
    if (blob && blob.type === 'image/webp') return { blob, mime: 'image/webp' }
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (png) return { blob: png, mime: 'image/png' }
    return { blob: file, mime: file.type }
  } catch (error) {
    if (error instanceof Error && (error.message === 'not-image' || error.message === 'too-large')) throw error
    return { blob: file, mime: file.type }
  }
}

const GENERIC_LABEL_FA = 'استیکر عاشقانه'
const GENERIC_LABEL_EN = 'Love sticker'
/* Imported photos saved from chats often carry numeric/file-like names
 * (e.g. 1000069523). Never show a file name as a card title. */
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

export async function loadVault(): Promise<VaultState> {
  const records = (await (await getDb()).getAll(STORE)) as VaultRecord[]
  const urls: Record<string, string> = {}
  const custom: StickerDef[] = []
  for (const record of records) {
    urls[record.id] = URL.createObjectURL(record.blob)
    if (record.custom && !knownIds.has(record.id) && !isPrivateStickerArtId(record.id)) custom.push(cleanCustomDef(record.custom))
  }
  return { urls, custom, ids: records.map((r) => r.id) }
}

async function saveRecord(id: string, file: Blob, custom?: StickerDef): Promise<void> {
  const { blob, mime } = await shrinkImage(file)
  const record: VaultRecord = { id, blob, mime, updatedAt: new Date().toISOString(), ...(custom ? { custom } : {}) }
  await (await getDb()).put(STORE, record)
}

export async function deleteVaultSticker(id: string): Promise<void> {
  await (await getDb()).delete(STORE, id)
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
    /* Legacy private packs were plain zips of named images. Their stable
     * file names (kimia-p3-03-hello-faithful, ramin-07-hello-hearts)
     * still identify the artwork, so import them without a manifest. */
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

/** Export the whole private vault as a pack file for backup / partner. */
export async function exportStickerPack(allDefs: StickerDef[]): Promise<Blob> {
  const records = (await (await getDb()).getAll(STORE)) as VaultRecord[]
  if (!records.length) throw new Error('vault-empty')
  const defs = new Map(allDefs.map((d) => [d.id, d]))
  const files: Record<string, Uint8Array> = {}
  const entries: PackEntry[] = []
  for (const record of records) {
    const ext = record.mime === 'image/webp' ? 'webp' : record.mime === 'image/jpeg' ? 'jpg' : record.mime === 'image/gif' ? 'gif' : 'png'
    const path = `stickers/${record.id}.${ext}`
    files[path] = new Uint8Array(await record.blob.arrayBuffer())
    const def = record.custom ?? defs.get(record.id)
    const art = parseKimiaArtId(record.id)
    entries.push({ id: record.id, file: path, owner: def?.owner ?? (art ? 'Kimia' : undefined), category: def?.category, labelFa: def?.labelFa, labelEn: def?.labelEn, captionFa: def?.captionFa, captionEn: def?.captionEn, emoji: def?.emoji, ...(art ? { person: 'Kimia', set: art.set, mood: art.mood, style: art.style } : {}) })
  }
  files['manifest.json'] = strToU8(JSON.stringify({ format: PACK_FORMAT, version: 1, exportedAt: new Date().toISOString(), stickers: entries }, null, 2))
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, [bytes, { level: name === 'manifest.json' ? 6 : 0 }]])))
  return new Blob([zip], { type: 'application/zip' })
}
