// Local persistence. The vault store keeps state encrypted in IndexedDB with a non-extractable device key.
import { openDb, run } from './idb.js'
import { newDeviceKey, seal, open } from './crypto.js'

const DB = 'us-rebuild-vault'
const LEGACY_KEY = 'us-rebuild-state-v1'

export async function createVaultStore() {
  const db = await openDb(DB, ['keys', 'state'])
  let key = await run(db, 'keys', 'readonly', s => s.get('device'))
  if (!key) { key = await newDeviceKey(); await run(db, 'keys', 'readwrite', s => s.put(key, 'device')) }
  let chain = Promise.resolve()
  return {
    async load() {
      const box = await run(db, 'state', 'readonly', s => s.get('current'))
      if (box) return open(key, box)
      const legacy = localStorage.getItem(LEGACY_KEY)
      if (!legacy) return null
      const state = JSON.parse(legacy)
      const sealed = await seal(key, state)
      await run(db, 'state', 'readwrite', s => s.put(sealed, 'current'))
      localStorage.removeItem(LEGACY_KEY)
      return state
    },
    save(state) {
      chain = chain.then(async () => {
        const box = await seal(key, state)
        await run(db, 'state', 'readwrite', s => s.put(box, 'current'))
        localStorage.removeItem(LEGACY_KEY)
        return { ok: true }
      }).catch(error => ({ ok: false, error: error?.name === 'QuotaExceededError' ? 'quota' : 'write' }))
      return chain
    },
    async wipe() { await run(db, 'state', 'readwrite', s => s.clear()) },
    // Named non-extractable CryptoKeys (e.g. the couple key). IndexedDB keeps the key object, never its bytes.
    keys: {
      get: name => run(db, 'keys', 'readonly', s => s.get(name)),
      put: (name, cryptoKey) => run(db, 'keys', 'readwrite', s => s.put(cryptoKey, name)),
      remove: name => run(db, 'keys', 'readwrite', s => s.delete(name))
    }
  }
}

export function createMemoryStore() {
  let snapshot = null
  const keys = new Map()
  return { load: () => snapshot && structuredClone(snapshot), save: state => { snapshot = structuredClone(state); return { ok: true } },
    keys: { get: async n => keys.get(n), put: async (n, k) => { keys.set(n, k) }, remove: async n => { keys.delete(n) } } }
}
