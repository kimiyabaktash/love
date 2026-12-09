const CACHE_NAME = 'infinite-love-pwa-v145';
const APP_BASE = new URL('./', self.registration.scope);
const assetUrl = (path) => new URL(path, APP_BASE).toString();
const APP_SHELL = [
  assetUrl('./'),
  assetUrl('./index.html'),
  assetUrl('./manifest.webmanifest'),
  assetUrl('./manifest.json'),
  assetUrl('./icon-192.png'),
  assetUrl('./icon-512.png')
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(APP_SHELL.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'reload' });
        if (response.ok) await cache.put(url, response);
      } catch {
        // Retry optional shell resources during the next online visit.
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith('infinite-love-') && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== APP_BASE.origin ||
      !url.pathname.startsWith(APP_BASE.pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(assetUrl('./index.html'), response.clone());
        return response;
      } catch {
        return (await cache.match(assetUrl('./index.html'))) ||
          new Response('برنامه در حال حاضر آفلاین است. اتصال اینترنت را بررسی کنید.', {
            status: 503, headers: {'Content-Type':'text/plain; charset=utf-8'}
          });
      }
    }
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') await cache.put(request, response.clone());
      return response;
    } catch {
      return (await cache.match(request)) || new Response('', {status:503,statusText:'Offline'});
    }
  })());
});
