const CACHE = 'us-shell-v58';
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
  // JS and CSS assets are fingerprinted by Vite; always let the browser fetch them directly.
  if (['script', 'style', 'worker', 'sharedworker'].includes(event.request.destination)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(new Request(event.request, { cache: 'no-store' })).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(BASE, copy));
      }
      return response;
    }).catch(() => caches.match(BASE)));
  }
});
