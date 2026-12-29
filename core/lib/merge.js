// Field-level merge of one operation into one record. Pure and idempotent for an op applied once per device.
// Rules: a field changed only on one side is taken; the same field changed on both sides keeps the later
// value and stores the other in `conflicts` for the couple to choose; an edit concurrent with a delete wins.
export const META = ['id', 'coupleId', 'author', 'createdAt', 'updatedAt', 'version', 'deleted', 'clocks', 'conflicts', 'editedBy']

export function applyOp(record, op) {
  let rec = record ? { ...record, clocks: { ...(record.clocks || {}) }, conflicts: { ...(record.conflicts || {}) } } : null
  if (!rec) {
    if (!op.create) return { rec: null, changed: false }
    rec = { ...op.create, id: op.id, deleted: false, version: 0, clocks: {}, conflicts: {} }
  }
  let changed = false
  const base = op.base || {}
  if (op.set.deleted === true) return applyDelete(rec, op, base)
  if (rec.deleted && rec.clocks.deleted !== base.deleted && rec.clocks.deleted !== op.hlc) {
    rec.deleted = false
    rec.conflicts.deleted = { value: true, clock: rec.clocks.deleted, by: rec.editedBy }
    rec.clocks.deleted = later(rec.clocks.deleted, op.hlc)
    changed = true
  }
  for (const [field, value] of Object.entries(op.set)) {
    if (META.includes(field) && field !== 'deleted') continue
    const local = rec.clocks[field] ?? null
    if (local === op.hlc) continue
    const sequential = local === null || local === (base[field] ?? null)
    if (sequential) {
      if ((op.hlc || '') < (local || '')) continue
      rec[field] = value
      rec.clocks[field] = op.hlc
      if (op.resolves?.includes(field)) delete rec.conflicts[field]
    } else if (same(rec[field], value)) {
      rec.clocks[field] = later(local, op.hlc)
    } else {
      const incomingWins = op.hlc > local
      const loser = incomingWins ? { value: rec[field], clock: local, by: rec.editedBy || rec.author } : { value, clock: op.hlc, by: op.by }
      if (incomingWins) { rec[field] = value; rec.clocks[field] = op.hlc }
      rec.conflicts[field] = loser
    }
    changed = true
  }
  if (changed) finish(rec, op)
  return { rec, changed }
}

function applyDelete(rec, op, base) {
  if (rec.deleted || rec.clocks.deleted === op.hlc) return { rec, changed: false }
  const editedSince = Object.entries(rec.clocks).some(([f, c]) => f !== 'deleted' && c !== (base[f] ?? null) && c > (base[f] ?? ''))
  if (editedSince) {
    rec.conflicts.deleted = { value: true, clock: op.hlc, by: op.by }
  } else {
    rec.deleted = true
    if (op.resolves?.includes('deleted')) delete rec.conflicts.deleted
  }
  rec.clocks.deleted = later(rec.clocks.deleted, op.hlc)
  finish(rec, op)
  return { rec, changed: true }
}

function finish(rec, op) {
  rec.version = (rec.version || 0) + 1
  rec.updatedAt = op.at || rec.updatedAt
  if (op.by) rec.editedBy = op.by
}

const later = (a, b) => (a || '') > (b || '') ? a : b
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

export const hasConflicts = rec => !!rec.conflicts && Object.keys(rec.conflicts).length > 0
