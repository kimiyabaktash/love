// Offline cache: app shell and static assets, cache-first with network refresh.
const CACHE = 'us-rebuild-v2.2.1.0'
const SHELL = ['./', './index.html', './app.js', './tabs/tabs.css', './core/styles/base.css']

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(e.request)
    const fresh = fetch(e.request).then(res => { if (res.ok) cache.put(e.request, res.clone()); return res }).catch(() => hit)
    return hit || fresh
  }))
})
