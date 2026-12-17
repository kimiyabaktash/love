import type { StickerDef } from './sticker-manifest'

/* Private sticker sync model.
 *
 * Images never live in this public repository. The manifest below is
 * stored only in the couple's private Google Drive space (through their
 * own Apps Script + secret key), and each optimized image is a separate
 * private Drive file named by its SHA-256 hash. Keeping blobs separate
 * from the shared JSON state makes sync incremental: a phone uploads or
 * downloads only hashes it does not already have, and an interrupted
 * transfer resumes with the remaining hashes instead of the whole pack.
 */

export const STICKER_SYNC_FORMAT = 'infinite-love-private-sticker-sync'

export type StickerSyncEntry = {
  id: string
  hash: string
  mime: string
  size: number
  updatedAt: string
  deletedAt?: string
  custom?: StickerDef
  person?: 'Kimia' | 'Ramin' | 'both'
  set?: number
  style?: 'faithful' | 'chibi'
  mood?: string
}

export type StickerSyncManifest = {
  format: typeof STICKER_SYNC_FORMAT
  version: 1
  entries: StickerSyncEntry[]
}

export type StickerSyncProgress = {
  phase: 'checking' | 'uploading' | 'downloading' | 'saving'
  done: number
  total: number
}

export type StickerSyncTransport = {
  pullManifest: () => Promise<{ manifest: StickerSyncManifest | null; rev?: string }>
  pushManifest: (manifest: StickerSyncManifest, baseRev?: string) => Promise<{ rev?: string }>
  hasBlob: (hash: string) => Promise<boolean>
  putBlob: (entry: StickerSyncEntry, blob: Blob) => Promise<void>
  getBlob: (entry: StickerSyncEntry) => Promise<Blob>
}

export class StickerSyncConflictError extends Error {
  constructor() { super('sticker-sync-conflict') }
}

const entryKey = (entry: StickerSyncEntry) => `${entry.id}|${entry.hash}|${entry.deletedAt ?? ''}`
const timeOf = (value?: string) => {
  const time = value ? Date.parse(value) : NaN
  return Number.isFinite(time) ? time : 0
}

export function emptyStickerManifest(): StickerSyncManifest {
  return { format: STICKER_SYNC_FORMAT, version: 1, entries: [] }
}

export function normalizeStickerManifest(value: unknown): StickerSyncManifest {
  if (!value || typeof value !== 'object') return emptyStickerManifest()
  const raw = value as Partial<StickerSyncManifest>
  if (raw.format !== STICKER_SYNC_FORMAT || !Array.isArray(raw.entries)) return emptyStickerManifest()
  const entries = raw.entries.filter((entry): entry is StickerSyncEntry => Boolean(
    entry && typeof entry === 'object'
    && typeof entry.id === 'string' && entry.id.length > 0 && entry.id.length <= 160
    && typeof entry.hash === 'string' && /^[a-f0-9]{64}$/.test(entry.hash)
    && typeof entry.mime === 'string' && entry.mime.startsWith('image/')
    && typeof entry.size === 'number' && Number.isFinite(entry.size) && entry.size >= 0
    && typeof entry.updatedAt === 'string',
  ))
  return { format: STICKER_SYNC_FORMAT, version: 1, entries: mergeStickerEntries(entries, []) }
}

/** Union of every known version/tombstone; nothing is dropped for being
 * missing on one phone, so concurrent imports from both sides survive. */
export function mergeStickerEntries(
  local: StickerSyncEntry[],
  remote: StickerSyncEntry[],
): StickerSyncEntry[] {
  const byKey = new Map<string, StickerSyncEntry>()
  for (const entry of [...remote, ...local]) {
    const key = entryKey(entry)
    const existing = byKey.get(key)
    if (!existing || timeOf(entry.updatedAt) >= timeOf(existing.updatedAt)) byKey.set(key, entry)
  }
  return [...byKey.values()].sort((a, b) =>
    a.id.localeCompare(b.id)
    || timeOf(a.updatedAt) - timeOf(b.updatedAt)
    || a.hash.localeCompare(b.hash)
    || String(a.deletedAt ?? '').localeCompare(String(b.deletedAt ?? '')))
}

export function mergeStickerManifests(
  local: StickerSyncManifest,
  remote: StickerSyncManifest | null | undefined,
): StickerSyncManifest {
  return {
    format: STICKER_SYNC_FORMAT,
    version: 1,
    entries: mergeStickerEntries(local.entries, remote?.entries ?? []),
  }
}

/** The visible version of each sticker: newest live entry, unless a
 * tombstone at least as new deleted it. Older versions stay in the
 * manifest (and their blobs stay private in Drive) for conflict safety. */
export function activeStickerEntries(entries: StickerSyncEntry[]): StickerSyncEntry[] {
  const byId = new Map<string, StickerSyncEntry[]>()
  for (const entry of entries) byId.set(entry.id, [...(byId.get(entry.id) ?? []), entry])
  const active: StickerSyncEntry[] = []
  for (const versions of byId.values()) {
    const live = versions.filter((entry) => !entry.deletedAt)
      .sort((a, b) => timeOf(b.updatedAt) - timeOf(a.updatedAt) || b.hash.localeCompare(a.hash))
    const newest = live[0]
    if (!newest) continue
    const deletedAt = Math.max(0, ...versions.map((entry) => timeOf(entry.deletedAt)))
    if (deletedAt >= timeOf(newest.updatedAt) && deletedAt > 0) continue
    active.push(newest)
  }
  return active.sort((a, b) => a.id.localeCompare(b.id))
}

export function stickerManifestFingerprint(manifest: StickerSyncManifest): string {
  return mergeStickerEntries(manifest.entries, [])
    .map((entry) => `${entryKey(entry)}|${entry.updatedAt}|${entry.size}`)
    .join('\n')
}

export type StickerSyncResult = {
  manifest: StickerSyncManifest
  uploaded: number
  downloaded: number
  active: number
}

/**
 * One incremental sync round. Blobs move before the manifest is pushed,
 * so a manifest never points at an image that is not in Drive yet. If the
 * other phone pushes a manifest in between, the revision guard rejects
 * ours and we merge again; already-transferred hashes are skipped.
 */
export async function syncStickerLibrary(options: {
  localEntries: StickerSyncEntry[]
  localBlobs: Map<string, Blob>
  transport: StickerSyncTransport
  saveDownloaded: (entry: StickerSyncEntry, blob: Blob) => Promise<void>
  applyManifest: (manifest: StickerSyncManifest) => Promise<void>
  onProgress?: (progress: StickerSyncProgress) => void
}): Promise<StickerSyncResult> {
  const { localEntries, localBlobs, transport, saveDownloaded, applyManifest, onProgress } = options
  let uploaded = 0
  let downloaded = 0
  const knownLocalHashes = new Set(localBlobs.keys())

  for (let attempt = 0; attempt < 4; attempt++) {
    onProgress?.({ phase: 'checking', done: 0, total: 0 })
    const remote = await transport.pullManifest()
    const merged = mergeStickerManifests(
      { format: STICKER_SYNC_FORMAT, version: 1, entries: localEntries },
      remote.manifest,
    )

    // Upload every live version this phone has that Drive does not.
    // Tombstones carry no new blob; their image stays in Drive so an
    // accidental delete can be undone by re-importing.
    const uploadCandidates = merged.entries.filter((entry) =>
      !entry.deletedAt && localBlobs.has(entry.hash))
    const toUpload: StickerSyncEntry[] = []
    for (const entry of uploadCandidates) {
      if (!(await transport.hasBlob(entry.hash))) toUpload.push(entry)
    }
    // One transfer per hash even if several ids share identical artwork.
    const uniqueUploads = [...new Map(toUpload.map((entry) => [entry.hash, entry])).values()]
    for (let index = 0; index < uniqueUploads.length; index++) {
      const entry = uniqueUploads[index]
      onProgress?.({ phase: 'uploading', done: index, total: uniqueUploads.length })
      await transport.putBlob(entry, localBlobs.get(entry.hash)!)
      uploaded++
      onProgress?.({ phase: 'uploading', done: index + 1, total: uniqueUploads.length })
    }

    // Download only the visible version of each sticker this phone lacks.
    const active = activeStickerEntries(merged.entries)
    const toDownload = active.filter((entry) => !knownLocalHashes.has(entry.hash))
    for (let index = 0; index < toDownload.length; index++) {
      const entry = toDownload[index]
      onProgress?.({ phase: 'downloading', done: index, total: toDownload.length })
      const blob = await transport.getBlob(entry)
      await saveDownloaded(entry, blob)
      knownLocalHashes.add(entry.hash)
      downloaded++
      onProgress?.({ phase: 'downloading', done: index + 1, total: toDownload.length })
    }

    const remoteFingerprint = remote.manifest ? stickerManifestFingerprint(remote.manifest) : ''
    if (stickerManifestFingerprint(merged) !== remoteFingerprint) {
      onProgress?.({ phase: 'saving', done: 0, total: 1 })
      try {
        await transport.pushManifest(merged, remote.rev)
      } catch (error) {
        if (error instanceof StickerSyncConflictError) continue
        throw error
      }
    }
    await applyManifest(merged)
    return { manifest: merged, uploaded, downloaded, active: active.length }
  }
  throw new Error('گوشی دیگر هم‌زمان در حال همگام‌سازی استیکرها بود؛ چند لحظه بعد خودکار دوباره تلاش می‌شود و چیزی پاک نشده است.')
}
