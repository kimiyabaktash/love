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


export async function syncSharedData(config: DriveConfig, local: LocalState): Promise<LocalState> {
  // Merge records by stable ID so entries created on either phone are retained.
  // Local versions win when the same record ID was edited on both devices.
  const remote = await pullSharedData(config)
  const merge = <T extends { id: string }>(a: T[], b: T[]) => {
    const map = new Map<string, T>()
    b.forEach((item) => map.set(item.id, item))
    a.forEach((item) => map.set(item.id, item))
    return [...map.values()]
  }
  const deletedDreamIds = [...new Set([...(local.deletedDreamIds ?? []), ...(remote?.deletedDreamIds ?? [])])]
  const deletedDreamSet = new Set(deletedDreamIds)
  const deletedMemoryIds = [...new Set([...(local.deletedMemoryIds ?? []), ...(remote?.deletedMemoryIds ?? [])])]
  const deletedMemorySet = new Set(deletedMemoryIds)
  const deletedEventIds = [...new Set([...(local.deletedEventIds ?? []), ...(remote?.deletedEventIds ?? [])])]
  const deletedEventSet = new Set(deletedEventIds)
  const deletedMusicIds = [...new Set([...(local.deletedMusicIds ?? []), ...(remote?.deletedMusicIds ?? [])])]
  const deletedMusicSet = new Set(deletedMusicIds)
  const combined: LocalState = remote ? {
    moods: merge(local.moods, remote.moods ?? []),
    dreams: merge(local.dreams, remote.dreams ?? []).filter((dream) => !deletedDreamSet.has(dream.id)),
    memories: merge(local.memories, remote.memories ?? []).filter((memory) => !deletedMemorySet.has(memory.id)),
    albums: merge(local.albums ?? [], remote.albums ?? []),
    events: merge(local.events ?? [], remote.events ?? []).filter((event) => !deletedEventSet.has(event.id)),
    music: merge(local.music ?? [], remote.music ?? []).filter((track) => !deletedMusicSet.has(track.id)),
    deletedMusicIds,
    deletedDreamIds,
    deletedMemoryIds,
    deletedEventIds,
  } : { ...local, deletedDreamIds, deletedMemoryIds, deletedEventIds, deletedMusicIds }
  await pushSharedData(config, combined)
  return combined
}
