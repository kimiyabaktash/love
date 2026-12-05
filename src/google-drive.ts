import type { LocalState } from './types'

// Sync goes through a small Google Apps Script web app deployed by the couple
// from their own Gmail (see docs/apps-script/Code.gs). No OAuth client ID or
// Google Cloud Console setup is needed; the script URL + secret key are entered
// once in Settings on each device.

export type DriveConfig = { url: string; key: string }

async function callScript<T>(config: DriveConfig, payload: Record<string, unknown>): Promise<T> {
  if (!config.url.trim() || !config.key.trim()) throw new Error('آدرس اسکریپت و کلید مخفی را در تنظیمات وارد کن.')
  // text/plain avoids a CORS preflight, which Apps Script does not answer.
  const response = await fetch(config.url.trim(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, key: config.key.trim() }),
  })
  if (!response.ok) throw new Error(`Google Drive (${response.status})`)
  const result = await response.json() as { ok: boolean; error?: string; data?: T }
  if (!result.ok) throw new Error(result.error === 'unauthorized' ? 'کلید مخفی اشتباه است.' : `خطای اسکریپت: ${result.error ?? 'نامشخص'}`)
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

function readKnownIds(): Record<string, string[]> {
  try { return JSON.parse(localStorage.getItem(KNOWN_IDS_KEY) || '{}') } catch { return {} }
}

export async function syncSharedData(config: DriveConfig, local: LocalState): Promise<LocalState> {
  // Every array of records with stable IDs is merged generically, so new
  // sections are synced automatically. A record that existed at the last
  // successful sync but is now missing on one side counts as deleted.
  // When the same ID was edited on both devices, the local version wins.
  const remote = await pullSharedData(config)
  const known = readKnownIds()
  const localRec = local as unknown as Record<string, unknown>
  const remoteRec = (remote ?? {}) as Record<string, unknown>
  const combined: Record<string, unknown> = { ...remoteRec, ...localRec }
  const nextKnown: Record<string, string[]> = {}

  for (const key of new Set([...Object.keys(localRec), ...Object.keys(remoteRec)])) {
    const a = localRec[key]
    const b = remoteRec[key]
    if (!isKeyedArray(a ?? []) || !isKeyedArray(b ?? []) || (!Array.isArray(a) && !Array.isArray(b))) continue
    const localItems = (a ?? []) as Keyed[]
    const remoteItems = (b ?? []) as Keyed[]
    const legacyKey = (LEGACY_TOMBSTONES as Record<string, string>)[key]
    const legacy = legacyKey ? [...((localRec[legacyKey] as string[]) ?? []), ...((remoteRec[legacyKey] as string[]) ?? [])] : []
    const deleted = new Set<string>(legacy)
    const before = new Set(known[key] ?? [])
    const localIds = new Set(localItems.map((item) => item.id))
    const remoteIds = new Set(remoteItems.map((item) => item.id))
    before.forEach((id) => { if (!localIds.has(id) || (remote && !remoteIds.has(id))) deleted.add(id) })
    const map = new Map<string, Keyed>()
    remoteItems.forEach((item) => map.set(item.id, item))
    localItems.forEach((item) => map.set(item.id, item))
    const merged = [...map.values()].filter((item) => !deleted.has(item.id))
    combined[key] = merged
    nextKnown[key] = merged.map((item) => item.id)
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
  await pushSharedData(config, result)
  localStorage.setItem(KNOWN_IDS_KEY, JSON.stringify(nextKnown))
  return result
}
