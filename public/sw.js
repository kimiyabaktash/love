/* Infinite Love PWA service worker — v1.0.285.0
 * Network-first for same-origin assets, cache fallback for offline/5xx.
 * Pre-caches the hashed JS/CSS referenced by the deployed index.html.
 */
const CACHE_NAME = 'infinite-love-pwa-v285';
const APP_BASE = new URL('./', self.registration.scope);
const assetUrl = (path) => new URL(path, APP_BASE).toString();
const CORE_ASSETS = [
  assetUrl('./'),
  assetUrl('./index.html'),
  assetUrl('./manifest.webmanifest'),
  assetUrl('./manifest.json'),
  assetUrl('./icon-192.png'),
  assetUrl('./icon-512.png'),
  assetUrl('./favicon.png'),
  assetUrl('./assets/index.js'),
  assetUrl('./assets/index.css'),
  assetUrl('./404.html'),
  assetUrl('./version.json')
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
    // Only drop older caches once the new shell is verifiably complete;
    // otherwise keep them as an offline fallback so the app still opens.
    const cache = await caches.open(CACHE_NAME);
    const shellReady = await cache.match(assetUrl('./index.html')) &&
      await cache.match(assetUrl('./assets/index.js'));
    if (shellReady) {
      const keys = await caches.keys();
      await Promise.all(keys
        .filter(key => key.startsWith('infinite-love-') && key !== CACHE_NAME)
        .map(key => caches.delete(key)));
    }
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
    const isShellOrAsset = request.mode === 'navigate' ||
      /\/(?:index\.html|sw\.js|service-worker\.js|version\.json)$/.test(url.pathname) ||
      /\/assets\/[^/]+\.(?:js|css)$/.test(url.pathname);
    try {
      // Shell + entry assets bypass HTTP cache. Entry names are stable, so
      // no-store is what guarantees a new release replaces the old files;
      // a stale index can no longer reference a deleted hashed asset.
      const response = isShellOrAsset
        ? await fetch(url.toString(), {cache:'no-store', credentials:'same-origin'})
        : await fetch(request);
      if (response.ok) {
        if (!/\/version\.json$/.test(url.pathname)) await cacheSuccessful(cache, cacheKey, response);
        return response;
      }
      if (response.status === 404 && isShellOrAsset && request.mode !== 'navigate') {
        const cached = await cache.match(cacheKey) || await caches.match(request, {ignoreSearch:true}) || await caches.match(cacheKey);
        if (cached) return cached;
        // One direct retry in case Pages was mid-deployment.
        try {
          const retry = await fetch(url.toString(), {cache:'no-store', credentials:'same-origin'});
          if (retry.ok) { await cacheSuccessful(cache, cacheKey, retry); return retry; }
        } catch {}
        if (/\.css$/.test(url.pathname)) {
          return new Response('/* recovered: stylesheet temporarily unavailable */', {
            status:200, headers:{'Content-Type':'text/css; charset=utf-8','Cache-Control':'no-store'}
          });
        }
        if (/\.js$/.test(url.pathname)) {
          // Recovery script: purge CacheStorage + unregister SW only.
          // localStorage/IndexedDB (couple data, stickers) are untouched.
          const recovery = "(function(){var k='love-recover-285';try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}var jobs=[];try{if('caches' in window)jobs.push(caches.keys().then(function(keys){return Promise.all(keys.filter(function(x){return x.indexOf('infinite-love-')===0}).map(function(x){return caches.delete(x)}))}))}catch(e){}try{if('serviceWorker' in navigator)jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}))}catch(e){}Promise.all(jobs).then(function(){var u=new URL('./',location.href);u.searchParams.set('v',Date.now());u.searchParams.set('recover','285');location.replace(u.toString())})})();";
          return new Response(recovery, {
            status:200, headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'}
          });
        }
      }
      if (response.status >= 500) {
        const cached = await cache.match(cacheKey) || await caches.match(request, {ignoreSearch:true}) || await caches.match(cacheKey);
        if (cached) return cached;
      }
      return response;
    } catch {
      const cached = await cache.match(cacheKey) || await caches.match(request, {ignoreSearch:true}) || await caches.match(cacheKey);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const shell = await caches.match(assetUrl('./index.html'));
        if (shell) return shell;
      }
      return new Response('این فایل هنوز در حافظهٔ آفلاین موجود نیست. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.', {
        status:503, headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
      });
    }
  })());
});
