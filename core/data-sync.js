// The data source's sync side: seeding, numbered outbox batches and applying remote ops.
// Used only by core/services/sync-protocol.js; tabs never call these.
import { newId } from './lib/id.js'
import { tick, receive } from './lib/hlc.js'
import { applyOp, META } from './lib/merge.js'
import { COLLECTIONS, COUPLE, validRecord } from './data-schema.js'

export function createSyncHooks({ getState, commit, clock, me }) {
  // A full-record op for seeding; its base is the record's known clocks, so the other side sees an ordinary edit.
  function seedOp(next, coll, r, set) {
    const hlc = tick(next.sync.hlc, clock().getTime(), next.sync.deviceId)
    const op = { opId: newId('op'), coll, id: r.id, hlc, at: r.updatedAt || clock().toISOString(), by: r.editedBy || r.author || me(), set, base: r.clocks || {},
      create: { coupleId: next.coupleId, author: r.author || me(), createdAt: r.createdAt || clock().toISOString() } }
    return { op, sync: { ...next.sync, hlc, outbox: [...next.sync.outbox, op] } }
  }

  return {
    syncMeta: () => getState().sync,
    setCouple(coupleId) {
      const state = getState()
      commit({ ...state, coupleId, ...Object.fromEntries(COLLECTIONS.map(n => [n, state[n].map(r => ({ ...r, coupleId }))])) })
    },
    // Queue every existing record once, so data made before linking reaches the other device.
    seed() {
      let next = getState()
      if (next.sync.seeded) return
      for (const name of COLLECTIONS) {
        const recs = next[name].map(r => {
          const set = Object.fromEntries(Object.entries(r).filter(([k]) => !META.includes(k) || k === 'deleted'))
          const { op, sync } = seedOp(next, name, r, set)
          next = { ...next, sync }
          return { ...r, clocks: { ...(r.clocks || {}), ...Object.fromEntries(Object.keys(set).map(k => [k, op.hlc])) } }
        })
        next = { ...next, [name]: recs }
      }
      if (next.profile) {
        const { op, sync } = seedOp(next, COUPLE, next.couple || { id: 'couple' }, { names: next.profile.names, careShare: next.prefs.careShare })
        next = { ...next, couple: applyOp(next.couple, op).rec, sync }
      }
      commit({ ...next, sync: { ...next.sync, seeded: true } })
    },
    // Freeze pending ops into one numbered batch. A retry reuses the number, so an upload is never doubled.
    stageBatch() {
      const state = getState(), s = state.sync
      if (s.staged) return s.staged
      if (!s.outbox.length) return null
      const staged = { seq: s.seq + 1, ops: s.outbox }
      commit({ ...state, sync: { ...s, staged, outbox: [] } })
      return staged
    },
    ackBatch(seq) {
      const state = getState(), s = state.sync
      if (s.staged?.seq === seq) commit({ ...state, sync: { ...s, staged: null, seq } })
    },
    applyRemote(device, seq, ops) {
      const state = getState(), s = state.sync
      if (device === s.deviceId || (s.seen[device] || 0) >= seq) return false
      let next = { ...state }, hlc = s.hlc
      for (const op of ops) {
        hlc = receive(hlc, op.hlc, clock().getTime(), s.deviceId)
        if (op.coll === COUPLE) next = applyCouple(next, op)
        else if (COLLECTIONS.includes(op.coll)) next = applyRecord(next, op)
      }
      commit({ ...next, sync: { ...next.sync, hlc, seen: { ...s.seen, [device]: seq } } })
      return true
    },
    markMediaUploaded(ids) {
      const state = getState()
      commit({ ...state, sync: { ...state.sync, mediaUp: [...new Set([...state.sync.mediaUp, ...ids])] } })
    }
  }
}

function applyRecord(state, op) {
  const list = state[op.coll]
  const current = list.find(r => r.id === op.id) || null
  const { rec, changed } = applyOp(current, op)
  if (!changed || !validRecord(rec)) return state
  return { ...state, [op.coll]: current ? list.map(r => r.id === op.id ? rec : r) : [...list, rec] }
}

// Couple-wide settings (names, cycle-share permissions) are one shared record mirrored into profile and prefs.
function applyCouple(state, op) {
  const { rec, changed } = applyOp(state.couple, op)
  if (!changed) return state
  const prefs = rec.careShare ? { ...state.prefs, careShare: rec.careShare } : state.prefs
  const profile = state.profile && rec.names ? { ...state.profile, names: rec.names } : state.profile
  return { ...state, couple: rec, prefs, profile }
}
