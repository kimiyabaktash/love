// Simulates upgrading a Chrome profile stuck on the old (white-header)
// bundle: an old cache holds the old shell + downloaded banners, the new
// worker must install only with a complete shell, migrate banners, drop
// old caches, and never serve the old shell again.
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert'

const BASE = 'https://kimiyabaktash.github.io/love/'
const code = fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8')
const currentCache = code.match(/const CACHE_NAME = '([^']+)'/)?.[1]
assert.ok(currentCache, 'current cache name found')
const currentVersionQuery = code.match(/const APP_VERSION = '([^']+)'/)?.[1]?.replace(/\./g, '')
assert.ok(currentVersionQuery, 'current app version found')

function makeWorld({ failShell = false, oldProfile = true } = {}) {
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
    async match() { throw new Error('global caches.match must not be used') },
  }
  // Old profile: v297 cache with old shell and one downloaded banner.
  const old = new Map()
  old.set(BASE + 'index.html', new Response('OLD-HTML'))
  old.set(BASE + 'assets/index.js', new Response('OLD-JS'))
  old.set(BASE + 'assets/index.css', new Response('OLD-CSS'))
  old.set(BASE + 'assets/home-love-header.webp.b64.txt', new Response('QkFOTkVS'))
  if (oldProfile) stores.set('infinite-love-pwa-v297', old)

  const listeners = {}
  const navigated = []
  const self = {
    registration: { scope: BASE },
    addEventListener: (type, fn) => { listeners[type] = fn },
    skipWaiting: async () => { self.skipped = true },
    clients: {
      claim: async () => { self.claimed = true },
      matchAll: async () => [{ url: BASE + '?v=' + currentVersionQuery + '&t=1', navigate: async (u) => navigated.push(u) }],
    },
  }
  const fetched = []
  const fetchMock = async (input) => {
    const url = typeof input === 'string' ? input : input.url
    fetched.push(url)
    if (failShell && url.includes('assets/index.css')) return new Response('nope', { status: 503 })
    return new Response('NEW:' + url)
  }
  const sandbox = { self, caches, fetch: fetchMock, URL, Response, console }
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
    listeners.fetch({ request: { url, method: 'GET', mode }, respondWith: (p) => { result = p }, waitUntil: () => {} })
    return result
  }
  return { stores, self, fire, doFetch, navigated, fetched }
}

// 1) Complete shell: installs, migrates banner, drops old cache, claims,
//    navigates the stuck ?v= client, and serves only the new shell.
{
  const w = makeWorld()
  await w.fire('install')
  assert.equal(w.self.skipped, true, 'skipWaiting after complete shell')
  await w.fire('activate')
  assert.equal(w.self.claimed, true)
  assert.deepEqual([...w.stores.keys()], [currentCache], 'old cache dropped')
  const banner = await w.doFetch(BASE + 'assets/home-love-header.webp.b64.txt')
  assert.equal(await banner.text(), 'QkFOTkVS', 'banner migrated, not re-downloaded')
  const nav = await w.doFetch(BASE, 'navigate')
  assert.match(await nav.text(), /^NEW:/, 'navigation serves new shell, never OLD-HTML')
  const js = await w.doFetch(BASE + 'assets/index.js')
  assert.match(await js.text(), /^NEW:/, 'JS serves new bundle, never OLD-JS')
  assert.deepEqual(w.navigated, [BASE], 'stuck ?v= client navigated to clean URL once')
  console.log('PASS: old Chrome profile upgrades to the new shell')
}

// 2) Incomplete shell download: installation rejects, old worker/cache
//    remain untouched so the app keeps opening and update retries later.
{
  const w = makeWorld({ failShell: true })
  await assert.rejects(() => w.fire('install'), /fresh fetch failed/)
  assert.equal(w.self.skipped, undefined, 'no skipWaiting on incomplete shell')
  assert.ok(w.stores.has('infinite-love-pwa-v297'), 'old cache preserved')
  console.log('PASS: incomplete download keeps the old complete version')
}

// 3) Second browser with no previous cache: the release-scoped shell
//    URLs bypass the 600s GitHub Pages CDN cache, install completes and
//    navigation serves the new shell immediately.
{
  const w = makeWorld({ oldProfile: false })
  await w.fire('install')
  await w.fire('activate')
  const shellFetches = w.fetched.filter((u) => /index\.html|assets\/index\.(js|css)/.test(u))
  assert.equal(shellFetches.length, 3, 'shell fetched once each')
  for (const url of shellFetches) {
    assert.match(url, /[?&]love-release=\d+\.\d+\.\d+\.\d+/, 'release-scoped URL bypasses CDN cache: ' + url)
  }
  const nav = await w.doFetch(BASE, 'navigate')
  assert.match(await nav.text(), /^NEW:/, 'second browser serves new shell')
  const versioned = await w.doFetch(BASE + 'assets/index.js?v=1.0.312.0')
  assert.match(await versioned.text(), /^NEW:/, 'versioned asset URL hits the shell cache')
  console.log('PASS: second browser installs the new shell via release URLs')
}

// 4) Page-side watchdog guards: versioned worker registration on a live
//    version mismatch, no love-ready gate, short retry throttle, and
//    versioned asset URLs in the built HTML.
{
  const main = fs.readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8')
  assert.match(main, /register\('\.\/sw\.js\?v=' \+ encodeURIComponent\(scriptVersion\)/, 'versioned sw registration')
  assert.match(main, /registerServiceWorker\(liveVersion\)/, 'watchdog registers the live release worker')
  assert.doesNotMatch(main, /classList\.contains\('love-ready'\)\) return/, 'update check not gated on reveal')
  assert.match(main, /Date\.now\(\) - last < 10000/, 'short retry throttle')
  const vite = fs.readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8')
  assert.match(vite, /assets\\\/index\\\.\(\?:js\|css\)/, 'asset URLs versioned in HTML')
  console.log('PASS: page watchdog discovers the new worker without CDN delay')
}

console.log('PWA update simulation passed')
