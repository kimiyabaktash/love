/* Photo-like sticker sending (Kimiya, 2026-12-17).
 *
 * The sticker library is LOCAL to each phone — there is no library
 * sync and no manifest. When a sticker is sent, its (slimmed) image
 * travels with that one send, like a photo message: the image blob is
 * stored once in the couple's private Drive space under its SHA-256
 * hash, and the shared send record carries only the hash. Re-sending
 * the same sticker reuses the same hash, so nothing uploads twice.
 * The receiver downloads only the images of sends it displays and
 * caches them in its local vault, which also adds the sticker to the
 * receiver's library so they can send it back.
 *
 * Images never live in this public repository or on GitHub Pages, and
 * never as base64 inside the shared JSON state.
 */

export type StickerBlobTransport = {
  hasBlob: (hash: string) => Promise<boolean>
  putBlob: (hash: string, mime: string, blob: Blob) => Promise<void>
  getBlob: (hash: string, mime: string) => Promise<Blob>
}

/** Slimming targets for every sticker image kept/sent by the app. */
export const STICKER_MAX_EDGE = 512
export const STICKER_TARGET_BYTES = 90 * 1024
export const STICKER_WEBP_QUALITY = 0.78
/** Quality ladder tried until the encoded image fits the target. */
export const STICKER_QUALITY_LADDER = [0.78, 0.68, 0.58, 0.48] as const
/** Animated GIFs at or under this size keep their animation untouched. */
export const STICKER_GIF_KEEP_BYTES = 512 * 1024
/** Vault records slimmed by the current pipeline carry this version. */
export const STICKER_SLIM_VERSION = 2

export const isStickerHash = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-f0-9]{64}$/.test(value)

/**
 * Does a stored sticker image still need the slimming migration?
 * Records already processed by the current pipeline (slimVersion)
 * never re-encode; anything carrying an original/old versions, or
 * encoded by the old 768px pipeline, does.
 */
export function stickerNeedsSlim(record: {
  slimVersion?: number
  hasOriginal?: boolean
  hasVersions?: boolean
  mime?: string
  size?: number
}): boolean {
  if (record.slimVersion === STICKER_SLIM_VERSION && !record.hasOriginal && !record.hasVersions) return false
  return true
}

/** Next quality to try, or null when the ladder is exhausted. */
export function nextStickerQuality(tried: number, size: number): number | null {
  if (size <= STICKER_TARGET_BYTES) return null
  const next = STICKER_QUALITY_LADDER.find((q) => q < tried)
  return next ?? null
}

export type StickerSendImageRef = {
  id: string
  author: string
  createdAt: string
  imageHash?: string
}

/**
 * Which send images to fetch first: the latest send of each author
 * (home card), then the most recent sends (history head). Hashes are
 * deduplicated and already-cached ones are skipped, so the same
 * sticker sent many times downloads once.
 */
export function stickerImageFetchOrder<T extends StickerSendImageRef>(
  sends: T[],
  cachedHashes: ReadonlySet<string>,
  recentCount = 3,
): string[] {
  const sorted = [...sends].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  const order: string[] = []
  const seen = new Set<string>()
  const push = (send: T | undefined) => {
    const hash = send?.imageHash
    if (!hash || !isStickerHash(hash) || cachedHashes.has(hash) || seen.has(hash)) return
    seen.add(hash)
    order.push(hash)
  }
  for (const author of ['Kimia', 'Ramin']) push(sorted.find((s) => s.author === author))
  for (const send of sorted.slice(0, recentCount)) push(send)
  return order
}

/** Every distinct image hash referenced by sends that is not cached. */
export function missingStickerImageHashes<T extends StickerSendImageRef>(
  sends: T[],
  cachedHashes: ReadonlySet<string>,
): string[] {
  const missing: string[] = []
  const seen = new Set<string>()
  for (const send of sends) {
    const hash = send.imageHash
    if (!hash || !isStickerHash(hash) || cachedHashes.has(hash) || seen.has(hash)) continue
    seen.add(hash)
    missing.push(hash)
  }
  return missing
}

/**
 * Upload one sticker image exactly once: known-uploaded hashes and
 * hashes already present in the private space are not re-uploaded.
 * Returns true when the image is confirmed present remotely.
 */
export async function ensureStickerImageUploaded(options: {
  hash: string
  mime: string
  blob: Blob
  knownUploaded: boolean
  transport: StickerBlobTransport
}): Promise<boolean> {
  const { hash, mime, blob, knownUploaded, transport } = options
  if (knownUploaded) return true
  if (await transport.hasBlob(hash)) return true
  await transport.putBlob(hash, mime, blob)
  return true
}
