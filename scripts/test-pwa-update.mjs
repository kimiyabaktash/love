// Simulates upgrading profiles stuck on old bundles (Kiwi 1.0.298.0,
// Chrome 1.0.310.0) to the rescue release: installation must be instant
// and network-free (the old complete-shell gate is what never finished
// on those profiles), activation must navigate silent old clients, and
// navigation/shell must be network-first with cache fallback offline.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert'

const BASE = 'https://kimiyabaktash.github.io/love/'
const code = fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8')
const currentCache = code.match(/const CACHE_NAME = '([^']+)'/)?.[1]
const currentVersion = code.match(/const APP_VERSION = '([^']+)'/)?.[1]
assert.ok(currentCache && currentVersion, 'current cache/version found')

function makeWorld({ oldCacheName = 'infinite-love-pwa-v298', failNetwork = false, clientReply = null } = {}) {
  const stores = new Map()
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map())
    const map = stores.get(name)
    return {
      async match(key) { const hit = map.get(typeof key === 'string' ? key : key.url); return hit?.clone() },
      async put(key, response) { map.set(typeof key === 'string' ? key : key.url, response) },
      async keys() { return [...map.keys()].map((url) => ({ url })) },
    }
  }
  const caches = {
    open,
    async keys() { return [...stores.keys()] },
    async delete(name) { return stores.delete(name) },
    async match(key) {
      const url = typeof key === 'string' ? key : key.url
      for (const map of stores.values()) {
        const hit = map.get(url.split('?')[0])
        if (hit) return hit.clone()
      }
      return undefined
    },
  }
  if (oldCacheName) {
    const old = new Map()
    old.set(BASE + 'index.html', new Response('OLD-HTML'))
    old.set(BASE + 'assets/index.js', new Response('OLD-JS'))
    old.set(BASE + 'assets/index.css', new Response('OLD-CSS'))
    old.set(BASE + 'assets/home-love-header.webp.b64.txt', new Response('QkFOTkVS'))
    stores.set(oldCacheName, old)
  }
  const listeners = {}
  const navigated = []
  const client = {
    url: BASE,
    navigate: async (u) => navigated.push(u),
    postMessage: (msg, ports) => {
      if (clientReply && ports?.[0]) ports[0].postMessage({ version: clientReply })
    },
  }
  const self = {
    registration: { scope: BASE },
    addEventListener: (type, fn) => { listeners[type] = fn },
    skipWaiting: async () => { self.skipped = true },
    clients: {
      claim: async () => { self.claimed = true },
      matchAll: async () => [client],
    },
  }
  const fetched = []
  const fetchMock = async (input) => {
    const url = typeof input === 'string' ? input : input.url
    fetched.push(url)
    if (failNetwork) throw new Error('offline')
    return new Response('NEW:' + url)
  }
  const sandbox = { self, caches, fetch: fetchMock, URL, Response, console, MessageChannel, setTimeout, clearTimeout }
  sandbox.globalThis = sandbox
  vm.createContext(sandbox)
  vm.runInContext(code, sandbox)
  const fire = async (type, event = {}) => {
    let waited
    listeners[type]({ waitUntil: (p) => { waited = p }, ...event })
    await waited
  }
  const doFetch = async (url, mode = 'cors') => {
    let result
    const waits = []
    listeners.fetch({ request: { url, method: 'GET', mode }, respondWith: (p) => { result = p }, waitUntil: (p) => waits.push(p) })
    const response = await result
    await Promise.allSettled(waits)
    return response
  }
  return { stores, self, fire, doFetch, navigated, fetched }
}

// 1) Stuck 298 profile (silent old client): install succeeds even though
//    it must not download the shell, activation navigates the old client,
//    navigation + JS serve the NEW release, banner migrates, old cache
//    drops once the new shell is complete.
{
  const w = makeWorld({ oldCacheName: 'infinite-love-pwa-v298' })
  await w.fire('install')
  assert.equal(w.self.skipped, true, 'instant skipWaiting, no shell gate')
  assert.equal(w.fetched.filter((u) => /index\.html|assets\/index\.(js|css)/.test(u)).length, 0,
    'install downloads no shell')
  await w.fire('activate')
  assert.equal(w.self.claimed, true)
  assert.deepEqual(w.navigated, [BASE], 'silent old client navigated to clean URL')
  const nav = await w.doFetch(BASE, 'navigate')
  assert.match(await nav.text(), /^NEW:/, 'navigation network-first serves new shell')
  const js = await w.doFetch(BASE + 'assets/index.js?v=' + currentVersion)
  assert.match(await js.text(), /^NEW:/, 'JS network-first serves new bundle, never OLD-JS')
  const css = await w.doFetch(BASE + 'assets/index.css?v=' + currentVersion)
  assert.match(await css.text(), /^NEW:/, 'CSS network-first serves new bundle')
  assert.deepEqual([...w.stores.keys()], [currentCache], 'old cache dropped after shell complete')
  const banner = await w.doFetch(BASE + 'assets/home-love-header.webp.b64.txt')
  assert.equal(await banner.text(), 'QkFOTkVS', 'banner migrated, not re-downloaded')
  console.log('PASS: stuck 298 profile upgrades via instant install + client navigation')
}

// 2) Stuck 310 profile, network down during install/activate: install
//    still succeeds (rescue cannot depend on the network), and offline
//    navigation falls back to the cached shell instead of a dead page.
{
  const w = makeWorld({ oldCacheName: 'infinite-love-pwa-v310', failNetwork: true })
  await w.fire('install')
  assert.equal(w.self.skipped, true, 'install succeeds offline')
  await w.fire('activate')
  assert.deepEqual(w.navigated, [BASE], 'old client navigated even offline')
  const nav = await w.doFetch(BASE, 'navigate')
  assert.equal(await nav.text(), 'OLD-HTML', 'offline navigation falls back to cached shell')
  console.log('PASS: stuck 310 profile installs offline, cached shell still opens')
}

// 3) Client already on the current version is left alone (no reload
//    disrupting typing), and rescue.html is served as itself.
{
  const w = makeWorld({ oldCacheName: null, clientReply: currentVersion })
  await w.fire('install')
  await w.fire('activate')
  assert.deepEqual(w.navigated, [], 'current client not navigated')
  const rescue = await w.doFetch(BASE + 'rescue.html', 'navigate')
  assert.match(await rescue.text(), /rescue\.html/, 'rescue page served, not the app shell')
  const shellFetches = w.fetched.filter((u) => /love-release=/.test(u))
  assert.ok(shellFetches.length > 0, 'release-scoped URLs bypass CDN cache')
  console.log('PASS: current client untouched, rescue page reachable')
}

// 4) Page-side guards: version reply handler, watchdog timeouts and
//    one-time auto-rescue, rescue param in index, settings rescue button.
{
  const main = fs.readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8')
  assert.match(main, /event\.ports\?\.\[0\]/, 'page answers GET_VERSION')
  assert.match(main, /AbortSignal\.timeout\(8000\)/, 'version fetch cannot hang the watchdog')
  assert.match(main, /us-update-failed-/, 'failed activations counted')
  assert.match(main, /us-update-rescued-/, 'auto-rescue once per target version')
  assert.match(main, /register\('\.\/sw\.js\?v=' \+ encodeURIComponent\(scriptVersion\)/, 'versioned sw registration')
  const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.match(index, /love-rescue/, 'rescue link handled in inline boot script')
  const app = fs.readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
  assert.match(app, /__loveRecover/, 'settings update button uses rescue flow')
  const rescue = fs.readFileSync(new URL('../public/rescue.html', import.meta.url), 'utf8')
  assert.match(rescue, /unregister/, 'rescue page unregisters workers')
  assert.doesNotMatch(rescue, /localStorage\.clear|indexedDB\.deleteDatabase/, 'rescue page never deletes data')
  console.log('PASS: watchdog timeouts, auto-rescue and rescue link guards')
}

console.log('PWA update simulation passed')
