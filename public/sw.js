const CACHE = 'us-shell-v4';
const BASE = '/love/';
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([BASE, BASE + 'manifest.webmanifest', BASE + 'favicon.svg', BASE + 'icon.svg'])));
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  if (url.pathname.includes('/api/')) return;
  // Let the browser fetch JS/CSS chunks directly. Never answer a missing module with index.html.
  if (['script', 'style', 'worker', 'sharedworker'].includes(event.request.destination)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(BASE, copy));
      }
      return response;
    }).catch(() => caches.match(BASE)));
  }
});
