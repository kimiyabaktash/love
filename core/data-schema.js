// Shape of the stored state: collection names, schema version and record/profile validation.
export const SCHEMA_VERSION = 1
export const COLLECTIONS = ['moods', 'memories', 'albums', 'dreams', 'cards', 'music', 'events', 'cycles',
  'expenses', 'letters', 'quiz', 'disputes', 'wheel', 'tasks', 'fals', 'shopping', 'trips', 'goals', 'stickers']
export const COUPLE = '_couple'

export function validProfile(p) {
  return !!p && typeof p.self === 'string' && ['a', 'b'].includes(p.self) &&
    typeof p.names?.a === 'string' && p.names.a.trim() !== '' && typeof p.names?.b === 'string' && p.names.b.trim() !== ''
}

export function validRecord(r) {
  return !!r && typeof r.id === 'string' && typeof r.author === 'string' && typeof r.createdAt === 'string' &&
    typeof r.updatedAt === 'string' && Number.isInteger(r.version) && typeof r.deleted === 'boolean'
}
