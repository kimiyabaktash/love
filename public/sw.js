/* Infinite Love PWA service worker — v1.0.217.0
 * Network-first for same-origin assets, cache fallback for offline/5xx.
 * Pre-caches the hashed JS/CSS referenced by the deployed index.html.
 */
const CACHE_NAME = 'infinite-love-pwa-v217';
const APP_BASE = new URL('./', self.registration.scope);
const assetUrl = (path) => new URL(path, APP_BASE).toString();
const CORE_ASSETS = [
  assetUrl('./'),
  assetUrl('./index.html'),
  assetUrl('./manifest.webmanifest'),
  assetUrl('./manifest.json'),
  assetUrl('./icon-192.png'),
  assetUrl('./icon-512.png'),
  assetUrl('./favicon.png')
];
const isAppRequest = (url, request) =>
  request.method === 'GET' &&
  url.origin === APP_BASE.origin &&
  url.pathname.startsWith(APP_BASE.pathname);
async function cacheSuccessful(cache, request, response) {
  if (response && response.ok && (response.type === 'basic' || response.type === 'default')) {
    await cache.put(request, response.clone());
  }
  return response;
}
async function warmAppShell(cache) {
  let html = '';
  try {
    const response = await fetch(assetUrl('./index.html'), {cache:'no-store'});
    if (response.ok) {
      html = await response.clone().text();
      await cacheSuccessful(cache, assetUrl('./index.html'), response);
    }
  } catch {}
  await Promise.all(CORE_ASSETS.map(async (url) => {
    try {
      const response = await fetch(url, {cache:'no-store'});
      if (response.ok) await cacheSuccessful(cache, url, response);
    } catch {}
  }));
  // Vite emits content-hashed entry JS/CSS URLs into index.html. Cache them
  // during installation so an offline or transient 503 visit has a usable shell.
  const references = [...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)]
    .map(match => new URL(match[1], APP_BASE).toString())
    .filter(url => new URL(url).origin === APP_BASE.origin &&
      new URL(url).pathname.startsWith(APP_BASE.pathname));
  await Promise.all([...new Set(references)].map(async (url) => {
    try {
      const response = await fetch(url, {cache:'no-store'});
      if (response.ok) await cacheSuccessful(cache, url, response);
    } catch {}
  }));
}
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await warmAppShell(cache);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('infinite-love-') && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (!isAppRequest(url, request)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cacheKey = request.mode === 'navigate' ? assetUrl('./index.html') : request;
    try {
      // Navigations and the shell must bypass the HTTP cache: GitHub Pages
      // serves HTML with max-age=600, which otherwise pins phones to the
      // previous release for up to ten minutes after each publish.
      const response = request.mode === 'navigate'
        ? await fetch(request, {cache:'no-store'})
        : await fetch(request);
      // GitHub Pages/CDN may return a transient 5xx while the previous
      // deployment is being replaced. Prefer a known-good cached response.
      if (response.ok) {
        await cacheSuccessful(cache, cacheKey, response);
        return response;
      }
      if (response.status >= 500) {
        const cached = await cache.match(cacheKey) || await cache.match(request, {ignoreSearch:true});
        if (cached) return cached;
      }
      return response;
    } catch {
      const cached = await cache.match(cacheKey) || await cache.match(request, {ignoreSearch:true});
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const shell = await cache.match(assetUrl('./index.html'));
        if (shell) return shell;
      }
      return new Response('این فایل هنوز در حافظهٔ آفلاین موجود نیست. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.', {
        status:503, headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
      });
    }
  })());
});
