import type { LocalState } from './types'

// Sync goes through a small Google Apps Script web app deployed by the couple
// from their own Gmail (see docs/apps-script/Code.gs). No OAuth client ID or
// Google Cloud Console setup is needed; the script URL + secret key are entered
// once in Settings on each device.

// Stable random ID for this phone, used by the script to allow at most two devices.
export function getDeviceId(): string {
  let id = localStorage.getItem('us-device-id')
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('us-device-id', id) }
  return id
}

export type DriveConfig = { url: string; key: string }

async function callScript<T>(config: DriveConfig, payload: Record<string, unknown>): Promise<T> {
  if (!config.url.trim() || !config.key.trim()) throw new Error('آدرس اسکریپت و کلید مخفی را در تنظیمات وارد کن.')
  // text/plain avoids a CORS preflight, which Apps Script does not answer.
  let response: Response
  try {
    response = await fetch(config.url.trim(), {
    method: 'POST',
    signal: AbortSignal.timeout(45000),
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, key: config.key.trim(), deviceId: getDeviceId(), profile: localStorage.getItem('us-profile') || '' }),
    })
  } catch (error) {
    if (error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError')) throw new Error('پاسخی از اسکریپت گوگل نیامد (بیش از ۴۵ ثانیه). اینترنت یا اسکریپت را بررسی کن.')
    throw new Error('ارسال درخواست به اسکریپت گوگل ممکن نشد. آدرس اسکریپت یا اینترنت را بررسی کن.')
  }
  if (!response.ok) throw new Error(`اسکریپت گوگل خطا داد (کد ${response.status}). مطمئن شو Web App با دسترسی Anyone منتشر شده است.`)
  let result: { ok: boolean; error?: string; data?: T }
  try { result = await response.json() } catch { throw new Error('پاسخ اسکریپت قابل خواندن نبود؛ احتمالاً آدرس اسکریپت اشتباه است یا دسترسی Anyone نیست.') }
  if (!result.ok) {
    if (result.error === 'unauthorized') throw new Error('کلید مخفی اشتباه است.')
    if (result.error === 'device_limit') throw new Error('ظرفیت این فضای مشترک پر است؛ فقط دو گوشی می‌توانند وصل شوند. اگر گوشی عوض شده، صاحب اسکریپت باید resetDevices را اجرا کند.')
    throw new Error(`خطای اسکریپت: ${result.error ?? 'نامشخص'}`)
  }
  return result.data as T
}

export function pullSharedData(config: DriveConfig): Promise<LocalState | null> {
  return callScript<LocalState | null>(config, { action: 'pull' })
}

export async function pushSharedData(config: DriveConfig, data: LocalState): Promise<void> {
  await callScript(config, { action: 'push', data: { ...data, lastSyncedAt: new Date().toISOString() } })
}


type Keyed = { id: string }
const KNOWN_IDS_KEY = 'us-drive-known-ids'
const LEGACY_TOMBSTONES = { dreams: 'deletedDreamIds', memories: 'deletedMemoryIds', events: 'deletedEventIds', music: 'deletedMusicIds' } as const

function isKeyedArray(value: unknown): value is Keyed[] {
  return Array.isArray(value) && value.every((item) => item && typeof item === 'object' && typeof (item as Keyed).id === 'string')
}

function itemHash(item: unknown): string {
  const text = JSON.stringify(item)
  let hash = 5381
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0
  return `${text.length}:${hash}`
}

// id → hash of the record as it was at the last successful sync.
function readKnownIds(): Record<string, Record<string, string>> {
  try {
    const raw = JSON.parse(localStorage.getItem(KNOWN_IDS_KEY) || '{}') as Record<string, string[] | Record<string, string>>
    const out: Record<string, Record<string, string>> = {}
    for (const [key, value] of Object.entries(raw)) out[key] = Array.isArray(value) ? Object.fromEntries(value.map((id) => [id, ''])) : value
    return out
  } catch { return {} }
}

export async function syncSharedData(config: DriveConfig, local: LocalState, upload = true): Promise<LocalState> {
  // Every array of records with stable IDs is merged generically, so new
  // sections are synced automatically. A record that existed at the last
  // successful sync but is now missing on one side counts as deleted.
  // When the same ID was edited on both devices, the local version wins.
  const remote = await pullSharedData(config)
  const known = readKnownIds()
  const localRec = local as unknown as Record<string, unknown>
  const remoteRec = (remote ?? {}) as Record<string, unknown>
  const combined: Record<string, unknown> = { ...remoteRec, ...localRec }
  const nextKnown: Record<string, Record<string, string>> = {}

  for (const key of new Set([...Object.keys(localRec), ...Object.keys(remoteRec)])) {
    const a = localRec[key]
    const b = remoteRec[key]
    if (!isKeyedArray(a ?? []) || !isKeyedArray(b ?? []) || (!Array.isArray(a) && !Array.isArray(b))) continue
    const localItems = (a ?? []) as Keyed[]
    const remoteItems = (b ?? []) as Keyed[]
    const legacyKey = (LEGACY_TOMBSTONES as Record<string, string>)[key]
    const legacy = legacyKey ? [...((localRec[legacyKey] as string[]) ?? []), ...((remoteRec[legacyKey] as string[]) ?? [])] : []
    const deleted = new Set<string>(legacy)
    const knownHashes = known[key] ?? {}
    const before = new Set(Object.keys(knownHashes))
    const localIds = new Set(localItems.map((item) => item.id))
    const remoteIds = new Set(remoteItems.map((item) => item.id))
    before.forEach((id) => { if (!localIds.has(id) || (remote && !remoteIds.has(id))) deleted.add(id) })
    const map = new Map<string, Keyed>()
    remoteItems.forEach((item) => map.set(item.id, item))
    // A local record overrides the remote one only if it was changed on this
    // device since the last sync; otherwise edits from the other phone win.
    localItems.forEach((item) => {
      const unchangedLocally = knownHashes[item.id] !== undefined && knownHashes[item.id] === itemHash(item)
      if (!(unchangedLocally && map.has(item.id))) map.set(item.id, item)
    })
    const merged = [...map.values()].filter((item) => !deleted.has(item.id))
    combined[key] = merged
    nextKnown[key] = Object.fromEntries(merged.map((item) => [item.id, itemHash(item)]))
    if (legacyKey) combined[legacyKey] = [...new Set(legacy)]
  }

  // Quiz answers: nested object keyed by pack → question → partner.
  const quiz: NonNullable<LocalState['quizResponses']> = {}
  for (const source of [remote?.quizResponses ?? {}, local.quizResponses ?? {}]) {
    for (const [pack, questions] of Object.entries(source)) {
      quiz[pack] = quiz[pack] ?? {}
      for (const [question, answers] of Object.entries(questions)) quiz[pack][question] = { ...(quiz[pack][question] ?? {}), ...answers }
    }
  }
  combined.quizResponses = quiz
  delete combined.lastSyncedAt

  const result = combined as unknown as LocalState
  // Download-only refresh: merge without uploading and without moving the
  // "last synced" baseline, so local-only records are not mistaken for deletions.
  if (!upload) return result
  await pushSharedData(config, result)
  localStorage.setItem(KNOWN_IDS_KEY, JSON.stringify(nextKnown))
  return result
}

// Re-apply edits made locally while a sync request was in flight on top of the
// merged result: records added/edited since `snapshot` win, records deleted
// since `snapshot` stay deleted.
export function rebaseLocalChanges(snapshot: LocalState, current: LocalState, merged: LocalState): LocalState {
  const snap = snapshot as unknown as Record<string, unknown>
  const cur = current as unknown as Record<string, unknown>
  const result: Record<string, unknown> = { ...(merged as unknown as Record<string, unknown>) }
  for (const key of Object.keys(cur)) {
    if (cur[key] === snap[key]) continue
    const before = snap[key]
    const now = cur[key]
    if (!Array.isArray(now) || !isKeyedArray(now) || !isKeyedArray(before ?? []) || !isKeyedArray(result[key] ?? [])) { result[key] = now; continue }
    const beforeMap = new Map(((before ?? []) as Keyed[]).map((item) => [item.id, item]))
    const nowIds = new Set(now.map((item) => item.id))
    const map = new Map(((result[key] ?? []) as Keyed[]).map((item) => [item.id, item]))
    beforeMap.forEach((_, id) => { if (!nowIds.has(id)) map.delete(id) })
    now.forEach((item) => { if (beforeMap.get(item.id) !== item) map.set(item.id, item) })
    result[key] = [...map.values()]
  }
  return result as unknown as LocalState
}
