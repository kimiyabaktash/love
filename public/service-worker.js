const CACHE_NAME = 'infinite-love-v112';
const APP_SCOPE = new URL(self.registration.scope);
const APP_URL = (path) => new URL(path, APP_SCOPE).toString();
const ASSETS = [
  APP_URL('./'),
  APP_URL('./index.html'),
  APP_URL('./manifest.webmanifest'),
  APP_URL('./manifest.json'),
  APP_URL('./icon-192.png'),
  APP_URL('./icon-512.png'),
  APP_URL('./favicon.png')
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(ASSETS.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'reload' });
        if (response.ok) await cache.put(url, response);
      } catch (error) {
        console.warn('Unable to precache PWA asset:', url, error);
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('infinite-love-') && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== APP_SCOPE.origin || !url.href.startsWith(APP_SCOPE.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(APP_URL('./index.html'), response.clone());
        return response;
      } catch {
        return (await cache.match(APP_URL('./index.html'))) || Response.error();
      }
    }

    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') await cache.put(request, response.clone());
    return response;
  })());
});
