import type { LocalState, SyncMeta } from './types'
import { mergePresence } from './presence.js'

// Conflict-free merge of two copies of the shared state.
//
// Rules (nothing is ever dropped just because it is missing on one side):
// - Every record that exists on either phone is kept.
// - A record is removed only if it has an explicit delete mark (tombstone)
//   that is newer than its last edit. Tombstones are written only when the
//   user deletes something (see stampChanges).
// - When both phones have the same record, the more recently edited copy wins.
//   Without edit times (older data) this phone's copy is kept.

type Keyed = { id: string }
type Rec = Record<string, unknown>
type Nested = Record<string, Record<string, number>>

// silentMoments: removed feature (1.0.348.0) — never merge/resurrect old records.
const SKIP = new Set(['syncMeta', 'lastSyncedAt', 'quizResponses', 'silentMoments'])
const LEGACY_TOMBSTONES: Record<string, string> = { dreams: 'deletedDreamIds', memories: 'deletedMemoryIds', events: 'deletedEventIds', music: 'deletedMusicIds', albums: 'deletedAlbumIds' }

export function isKeyedArray(value: unknown): value is Keyed[] {
  return Array.isArray(value) && value.every((item) => item !== null && typeof item === 'object' && typeof (item as Keyed).id === 'string')
}
const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === 'string')
const recordSection = (a: unknown, b: unknown) => (Array.isArray(a) || Array.isArray(b)) && isKeyedArray(a ?? []) && isKeyedArray(b ?? [])

function mergeNested(a: Nested = {}, b: Nested = {}): Nested {
  const out: Nested = {}
  for (const source of [a, b]) for (const [section, ids] of Object.entries(source ?? {})) {
    const target = (out[section] = out[section] ?? {})
    for (const [id, time] of Object.entries(ids ?? {})) if (typeof time === 'number' && !(target[id] >= time)) target[id] = time
  }
  return out
}
function mergeFlat(a: Record<string, number> = {}, b: Record<string, number> = {}): Record<string, number> {
  const out: Record<string, number> = { ...a }
  for (const [key, time] of Object.entries(b ?? {})) if (typeof time === 'number' && !(out[key] >= time)) out[key] = time
  return out
}

// Keep this phone's order; slot records only the other phone has next to their neighbours there.
function mergeOrder(localIds: string[], remoteIds: string[]): string[] {
  const result = [...localIds]
  const present = new Set(result)
  let insertAt = 0
  for (const id of remoteIds) {
    if (present.has(id)) { insertAt = result.indexOf(id) + 1; continue }
    result.splice(insertAt, 0, id); present.add(id); insertAt++
  }
  return result
}

function mergeRecords(section: string, local: Keyed[], remote: Keyed[], lm: SyncMeta, rm: SyncMeta, deleted: Nested, legacy: Set<string>): Keyed[] {
  const lMap = new Map(local.map((item) => [item.id, item]))
  const rMap = new Map(remote.map((item) => [item.id, item]))
  const lMod = lm.modified?.[section] ?? {}
  const rMod = rm.modified?.[section] ?? {}
  const dead = deleted[section] ?? {}
  const out: Keyed[] = []
  for (const id of mergeOrder(local.map((item) => item.id), remote.map((item) => item.id))) {
    const l = lMap.get(id), r = rMap.get(id)
    const lt = lMod[id], rt = rMod[id]
    const item = l && r && rt !== undefined && (lt === undefined || rt > lt) ? r : (l ?? r)
    const editedAt = Math.max(lt ?? 0, rt ?? 0)
    if (!item) continue
    // Old-style delete lists apply only to records never edited since this version.
    if (legacy.has(id) && editedAt === 0) continue
    if (dead[id] !== undefined && dead[id] >= editedAt) continue
    out.push(item)
  }
  return out
}

type Quiz = NonNullable<LocalState['quizResponses']>
function mergeQuiz(local: Quiz = {}, remote: Quiz = {}, remoteNewer: boolean): Quiz {
  const out: Quiz = {}
  for (const source of remoteNewer ? [local, remote] : [remote, local]) {
    for (const [pack, questions] of Object.entries(source ?? {})) {
      out[pack] = out[pack] ?? {}
      for (const [question, answers] of Object.entries(questions ?? {})) out[pack][question] = { ...(out[pack][question] ?? {}), ...answers }
    }
  }
  return out
}

export function mergeStates(local: LocalState, remote: LocalState | null | undefined): LocalState {
  if (!remote || typeof remote !== 'object') return local
  const L = local as unknown as Rec
  const R = remote as unknown as Rec
  const lm = local.syncMeta ?? {}
  const rm = remote.syncMeta ?? {}
  const meta: SyncMeta = { modified: mergeNested(lm.modified, rm.modified), deleted: mergeNested(lm.deleted, rm.deleted), fields: mergeFlat(lm.fields, rm.fields) }
  const out: Rec = {}
  for (const key of new Set([...Object.keys(L), ...Object.keys(R)])) {
    if (SKIP.has(key)) continue
    const a = L[key], b = R[key]
    if (recordSection(a, b)) {
      const legacyKey = LEGACY_TOMBSTONES[key]
      const legacy = new Set<string>(legacyKey ? [...((isStringArray(L[legacyKey]) ? L[legacyKey] : []) as string[]), ...((isStringArray(R[legacyKey]) ? R[legacyKey] : []) as string[])] : [])
      out[key] = mergeRecords(key, (a ?? []) as Keyed[], (b ?? []) as Keyed[], lm, rm, meta.deleted ?? {}, legacy)
    } else if ((a === undefined || isStringArray(a)) && (b === undefined || isStringArray(b))) {
      out[key] = [...new Set([...((a ?? []) as string[]), ...((b ?? []) as string[])])]
    } else {
      const lt = lm.fields?.[key] ?? 0, rt = rm.fields?.[key] ?? 0
      out[key] = b !== undefined && (a === undefined || rt > lt) ? b : a
    }
  }
  const presence = mergePresence(local.presence, remote.presence)
  if (Object.keys(presence).length) out.presence = presence
  if (local.quizResponses || remote.quizResponses) out.quizResponses = mergeQuiz(local.quizResponses, remote.quizResponses, (rm.fields?.quizResponses ?? 0) > (lm.fields?.quizResponses ?? 0))
  out.syncMeta = meta
  return out as unknown as LocalState
}

const json = (value: unknown) => JSON.stringify(value)

// Record what the user changed on this phone: edit times for added/edited
// records and delete marks for removed ones. Call for every local edit.
export function stampChanges(prev: LocalState, next: LocalState, now = Date.now()): LocalState {
  if (prev === next) return next
  const P = prev as unknown as Rec
  const N = next as unknown as Rec
  const base = next.syncMeta ?? prev.syncMeta ?? {}
  const modified: Nested = { ...(base.modified ?? {}) }
  const deleted: Nested = { ...(base.deleted ?? {}) }
  const fields: Record<string, number> = { ...(base.fields ?? {}) }
  let changed = false
  for (const key of new Set([...Object.keys(P), ...Object.keys(N)])) {
    if (key === 'syncMeta' || key === 'lastSyncedAt' || key === 'presence') continue // presence never stamps as a user edit
    const a = P[key], b = N[key]
    if (a === b) continue
    if (recordSection(a, b)) {
      const before = new Map(((a ?? []) as Keyed[]).map((item) => [item.id, item]))
      const after = new Set(((b ?? []) as Keyed[]).map((item) => item.id))
      before.forEach((_, id) => { if (!after.has(id)) { deleted[key] = { ...(deleted[key] ?? {}), [id]: now }; changed = true } })
      for (const item of (b ?? []) as Keyed[]) {
        const old = before.get(item.id)
        if (!old || (old !== item && json(old) !== json(item))) { modified[key] = { ...(modified[key] ?? {}), [item.id]: now }; changed = true }
      }
    } else if (json(a) !== json(b)) { fields[key] = now; changed = true }
  }
  return changed ? { ...next, syncMeta: { modified, deleted, fields } } : next
}

// Restoring a backup adds its records back (even ones deleted since) and never removes anything.
export function restoreBackup(current: LocalState, backup: LocalState, now = Date.now()): LocalState {
  const B = backup as unknown as Rec
  const C = current as unknown as Rec
  const modified: Nested = {}
  for (const [key, value] of Object.entries(B)) {
    if (SKIP.has(key) || !isKeyedArray(value)) continue
    const have = new Set(isKeyedArray(C[key]) ? (C[key] as Keyed[]).map((item) => item.id) : [])
    for (const item of value) if (!have.has(item.id)) modified[key] = { ...(modified[key] ?? {}), [item.id]: now }
  }
  const backupSide: Rec = { ...B, syncMeta: { modified } }
  const currentSide: Rec = { ...C }
  for (const [key, legacyKey] of Object.entries(LEGACY_TOMBSTONES)) {
    delete backupSide[legacyKey]
    const restored = modified[key]
    if (restored && isStringArray(currentSide[legacyKey])) currentSide[legacyKey] = (currentSide[legacyKey] as string[]).filter((id) => !(id in restored))
  }
  return mergeStates(currentSide as unknown as LocalState, backupSide as unknown as LocalState)
}
