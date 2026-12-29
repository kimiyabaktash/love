// Minimal promise wrapper over one IndexedDB database with named object stores.
export function openDb(name, stores, version = 1) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, version)
    req.onupgradeneeded = () => stores.forEach(s => req.result.objectStoreNames.contains(s) || req.result.createObjectStore(s))
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export function run(db, store, mode, fn) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode)
    const req = fn(t.objectStore(store))
    t.oncomplete = () => resolve(req?.result)
    t.onerror = t.onabort = () => reject(t.error)
  })
}
