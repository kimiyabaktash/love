// Data source: validated collections with stable ids, authors, UTC timestamps, versions and tombstones.
// Every local change also lands in an outbox of operations, saved in the same write as the data itself.
import { newId } from './lib/id.js'
import { tick } from './lib/hlc.js'
import { createSyncHooks } from './data-sync.js'
import { SCHEMA_VERSION, COLLECTIONS, COUPLE, validProfile, validRecord } from './data-schema.js'

export { SCHEMA_VERSION, COLLECTIONS, COUPLE, validProfile, validRecord }
import { applyOp, META } from './lib/merge.js'

const COUPLE_FIELDS = ['names', 'careShare']

function emptySync() { return { deviceId: newId('dev'), hlc: '', outbox: [], staged: null, seq: 0, seen: {}, seeded: false, mediaUp: [] } }

function emptyState() {
  return { schema: SCHEMA_VERSION, coupleId: newId('couple'), profile: null, couple: null, sync: emptySync(), prefs: { calendar: 'shamsi', reads: {}, careShare: { status: false, daily: false, history: false }, notify: false, notified: {} },
    ...Object.fromEntries(COLLECTIONS.map(name => [name, []])) }
}

export function normalizeState(raw) {
  const base = emptyState()
  if (!raw || typeof raw !== 'object' || raw.schema !== SCHEMA_VERSION) return base
  const out = { ...base, coupleId: typeof raw.coupleId === 'string' ? raw.coupleId : base.coupleId,
    profile: validProfile(raw.profile) ? raw.profile : null, prefs: { ...base.prefs, ...(raw.prefs || {}) },
    couple: raw.couple && typeof raw.couple === 'object' ? raw.couple : null,
    sync: raw.sync && typeof raw.sync.deviceId === 'string' ? { ...base.sync, ...raw.sync } : base.sync }
  for (const name of COLLECTIONS) out[name] = Array.isArray(raw[name]) ? raw[name].filter(validRecord) : []
  return out
}

export function createDataSource(store, initial, clock = () => new Date()) {
  let state = normalizeState(initial)
  const listeners = new Set()
  let lastError = null

  const notify = () => listeners.forEach(fn => fn(state))

  // Saves may be sync (memory) or async (vault). Async failures surface through lastError and a re-render.
  function commit(next) {
    state = next
    const result = store.save(state)
    if (typeof result?.then === 'function') {
      result.then(r => { const err = r.ok ? null : r.error; if (err !== lastError) { lastError = err; notify() } })
      notify()
      return { ok: true, pending: result }
    }
    lastError = result.ok ? null : result.error
    notify()
    return result
  }

  function assertCollection(name) {
    if (!COLLECTIONS.includes(name)) throw new Error('unknown collection ' + name)
  }

  const me = () => state.profile?.self || 'a'
  const stamp = () => tick(state.sync.hlc, clock().getTime(), state.sync.deviceId)

  // Build the op for a local change and apply it through the same merge used for remote ops.
  function localChange(name, record, set, extra = {}) {
    const hlc = stamp()
    const base = { deleted: record?.clocks?.deleted ?? null }
    for (const f of Object.keys(record?.clocks || {})) if (f in set || set.deleted) base[f] = record.clocks[f]
    const op = { opId: newId('op'), coll: name, id: record?.id ?? extra.id, hlc, at: clock().toISOString(), by: me(), set, base, ...extra }
    const { rec } = applyOp(record, op)
    return { rec, op, sync: { ...state.sync, hlc, outbox: [...state.sync.outbox, op] } }
  }

  function writeRecord(name, rec, sync) {
    const list = state[name]
    const exists = list.some(r => r.id === rec.id)
    commit({ ...state, sync, [name]: exists ? list.map(r => r.id === rec.id ? rec : r) : [...list, rec] })
  }

  function coupleChange(set) {
    const { rec, sync } = localChange(COUPLE, state.couple, set, state.couple ? {} : { id: 'couple', create: { coupleId: state.coupleId, author: me(), createdAt: clock().toISOString() } })
    return { couple: rec, sync }
  }

  const visible = r => !r.deleted
  const userFields = fields => Object.fromEntries(Object.entries(fields).filter(([k]) => !META.includes(k)))

  return {
    get state() { return state },
    get lastError() { return lastError },
    subscribe(fn, signal) {
      listeners.add(fn)
      signal?.addEventListener('abort', () => listeners.delete(fn))
      return () => listeners.delete(fn)
    },
    list(name) {
      assertCollection(name)
      return state[name].filter(visible).sort((x, y) => y.createdAt.localeCompare(x.createdAt))
    },
    get(name, id) { assertCollection(name); return state[name].find(r => r.id === id && visible(r)) || null },
    add(name, fields) {
      assertCollection(name)
      const now = clock().toISOString()
      const id = newId(name.slice(0, 3))
      const { rec, sync } = localChange(name, null, userFields(fields), { id, create: { coupleId: state.coupleId, author: me(), createdAt: now } })
      writeRecord(name, rec, sync)
      return rec
    },
    update(name, id, fields) {
      assertCollection(name)
      const current = state[name].find(r => r.id === id)
      if (!current) return
      const { rec, sync } = localChange(name, current, userFields(fields))
      writeRecord(name, rec, sync)
    },
    remove(name, id) {
      assertCollection(name)
      const current = state[name].find(r => r.id === id)
      if (!current || current.deleted) return
      const { rec, sync } = localChange(name, current, { deleted: true })
      writeRecord(name, rec, sync)
    },
    setProfile(profile) {
      if (!validProfile(profile)) throw new Error('invalid profile')
      const namesChanged = JSON.stringify(profile.names) !== JSON.stringify(state.profile?.names)
      const shared = namesChanged ? coupleChange({ names: profile.names }) : {}
      commit({ ...state, ...shared, profile })
    },
    setPref(key, value) {
      const shared = COUPLE_FIELDS.includes(key) ? coupleChange({ [key]: value }) : {}
      commit({ ...state, ...shared, prefs: { ...state.prefs, [key]: value } })
    },

    // Conflicts the couple still has to choose between.
    conflicts() {
      return COLLECTIONS.flatMap(name => state[name].filter(r => r.conflicts && Object.keys(r.conflicts).length)
        .flatMap(r => Object.entries(r.conflicts).map(([field, other]) => ({ name, id: r.id, field, current: field === 'deleted' ? false : r[field], other, record: r }))))
    },
    resolveConflict(name, id, field, keep) {
      assertCollection(name)
      const current = state[name].find(r => r.id === id)
      const other = current?.conflicts?.[field]
      if (!other) return
      const value = keep === 'other' ? other.value : field === 'deleted' ? false : current[field]
      const { rec, sync } = localChange(name, current, { [field]: value }, { resolves: [field] })
      delete rec.conflicts[field]
      writeRecord(name, rec, sync)
    },

    ...createSyncHooks({ getState: () => state, commit, clock, me }),

    exportBackup() {
      const { sync, ...rest } = state
      return JSON.stringify({ kind: 'us-backup', exportedAt: clock().toISOString(), state: rest }, null, 2)
    },
    previewBackup(text) {
      const parsed = JSON.parse(text)
      if (parsed?.kind !== 'us-backup' || parsed.state?.schema !== SCHEMA_VERSION) throw new Error('invalid backup')
      const next = normalizeState(parsed.state)
      return { next, counts: Object.fromEntries(COLLECTIONS.map(n => [n, next[n].filter(r => !r.deleted).length])) }
    },
    // A restore keeps this device's sync identity and queues the restored records as ordinary changes.
    restore(next) {
      const previous = state
      const restored = { ...normalizeState(next), sync: { ...state.sync, seeded: false, outbox: [] } }
      const result = commit(restored)
      if (!result.ok) commit(previous)
      return result
    }
  }
}

