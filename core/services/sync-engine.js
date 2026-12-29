// When and whether to sync: triggers, single-flight lock, offline and auth states, backoff.
// The data source stays usable offline; this only moves queued changes when it can.
import { syncRound } from './sync-protocol.js'
import { AuthError } from './drive.js'
import { getMedia, putMedia } from './media.js'

const IDLE = 60000, MAX_BACKOFF = 5 * 60000

export function createSyncEngine({ data, store, auth, drive }) {
  const listeners = new Set()
  let status = { state: 'local', at: null, detail: '' }
  let key = null, running = false, again = false, timer = null, failures = 0
  const abort = new AbortController()

  const set = next => { status = { ...status, ...next }; listeners.forEach(fn => fn(status)) }
  const media = { get: getMedia, put: putMedia }

  function schedule(ms) { clearTimeout(timer); timer = setTimeout(run, ms) }

  async function run() {
    if (running) { again = true; return }
    const folder = data.state.prefs.syncFolder
    if (!key || !folder) return set({ state: 'local' })
    if (!auth.configured()) return set({ state: 'unconfigured' })
    if (!navigator.onLine) return set({ state: 'offline' })
    if (!auth.token()) return set({ state: auth.linked ? 'renewing' : 'unlinked' })
    running = true
    set({ state: 'syncing' })
    try {
      const round = () => syncRound({ data, drive, key, folder, media, signal: abort.signal })
      const report = navigator.locks ? await navigator.locks.request('us-sync', round) : await round()
      failures = 0
      set({ state: report.outdated ? 'outdated' : report.corrupt ? 'damaged' : 'synced', at: new Date().toISOString(), detail: '' })
      schedule(IDLE)
    } catch (error) {
      if (abort.signal.aborted) return
      if (error instanceof AuthError) { auth.invalidate(); set({ state: 'renewing' }) }
      else { failures++; set({ state: navigator.onLine ? 'error' : 'offline' }); schedule(Math.min(MAX_BACKOFF, 2000 * 2 ** failures)) }
    } finally {
      running = false
      if (again) { again = false; schedule(500) }
    }
  }

  return {
    get status() { return status },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
    async start() {
      key = await store.keys.get('couple').catch(() => null)
      if (key) data.seed()
      let pending = 0
      data.subscribe(state => { const n = state.sync.outbox.length; if (n && n !== pending) schedule(1500); pending = n })
      addEventListener('online', run, { signal: abort.signal })
      addEventListener('offline', () => set({ state: 'offline' }), { signal: abort.signal })
      document.addEventListener('visibilitychange', () => { if (!document.hidden) run() }, { signal: abort.signal })
      auth.tryQuietStart()
      run()
    },
    // Called once per device, from onboarding or settings, with the couple's recovery key already turned into a key.
    async adoptKey(cryptoKey, identity) {
      await store.keys.put('couple', cryptoKey)
      key = cryptoKey
      if (data.state.coupleId !== identity.coupleId) data.setCouple(identity.coupleId)
      data.setPref('syncFolder', identity.folder)
      data.seed()
      run()
    },
    onToken: () => run(),
    syncNow: run,
    get hasKey() { return !!key },
    get auth() { return auth },
    stop() { abort.abort(); clearTimeout(timer) }
  }
}
