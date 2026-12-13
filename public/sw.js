/* Infinite Love PWA service worker — v1.0.296.0
 * Network-first for same-origin assets, cache fallback for offline/5xx.
 * Pre-caches the hashed JS/CSS referenced by the deployed index.html.
 */
const CACHE_NAME = 'infinite-love-pwa-v296';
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
function fetchWithTimeout(input, init, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(input, {...init, signal: controller.signal}).finally(() => clearTimeout(timer));
}
function rescuePage() {
  const html = '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Infinite Love</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:linear-gradient(160deg,#fff4fa,#f3efff 55%,#eef8ff);font-family:system-ui,Tahoma,sans-serif"><main style="max-width:420px;text-align:center;background:rgba(255,255,255,.96);border-radius:24px;padding:28px 22px;box-shadow:0 14px 38px rgba(90,50,120,.18)"><div style="font-size:40px">💗</div><h1 style="font-size:20px;color:#9d174d">اپ موقتاً باز نشد</h1><p style="color:#5b435f;line-height:2">اطلاعاتتان پاک نشده است. با دکمه‌ی زیر فقط حافظه‌ی موقت فایل‌های اپ پاک و نسخه‌ی تازه گرفته می‌شود.</p><button id="recover" type="button" style="border:0;border-radius:99px;padding:12px 26px;background:linear-gradient(135deg,#f472b6,#db2777);color:#fff;font-weight:900;cursor:pointer">گرفتن نسخه‌ی تازه و باز کردن اپ</button></main><script>document.getElementById("recover").onclick=function(){var jobs=[];try{if("caches" in window)jobs.push(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k.indexOf("infinite-love-")===0}).map(function(k){return caches.delete(k)}))}))}catch(e){}try{if("serviceWorker" in navigator)jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}))}catch(e){}Promise.race([Promise.all(jobs),new Promise(function(r){setTimeout(r,4000)})]).then(function(){var u=new URL("./",location.href);u.searchParams.set("v",Date.now());u.searchParams.set("recover","287");location.replace(u.toString())})};<\/script></body></html>';
  return new Response(html, {status:200, headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
async function cacheSuccessful(cache, request, response) {
  if (response && response.ok && (response.type === 'basic' || response.type === 'default')) {
    await cache.put(request, response.clone());
  }
  return response;
}
async function warmAppShell(cache) {
  let html = '';
  try {
    const response = await fetchWithTimeout(assetUrl('./index.html'), {cache:'no-store'}, 8000);
    if (response.ok) {
      html = await response.clone().text();
      await cacheSuccessful(cache, assetUrl('./index.html'), response);
    }
  } catch {}
  await Promise.all(CORE_ASSETS.map(async (url) => {
    try {
      const response = await fetchWithTimeout(url, {cache:'no-store'}, 8000);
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
      const response = await fetchWithTimeout(url, {cache:'no-store'}, 8000);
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
        ? await fetchWithTimeout(url.toString(), {cache:'no-store', credentials:'same-origin'}, request.mode === 'navigate' ? 3500 : 7000)
        : await fetchWithTimeout(request, {}, 10000);
      if (response.ok) {
        if (!/\/version\.json$/.test(url.pathname)) await cacheSuccessful(cache, cacheKey, response);
        return response;
      }
      if (response.status === 404 && isShellOrAsset && request.mode !== 'navigate') {
        const cached = await cache.match(cacheKey) || await caches.match(request, {ignoreSearch:true}) || await caches.match(cacheKey);
        if (cached) return cached;
        // One direct retry in case Pages was mid-deployment.
        try {
          const retry = await fetchWithTimeout(url.toString(), {cache:'no-store', credentials:'same-origin'}, 7000);
          if (retry.ok) { await cacheSuccessful(cache, cacheKey, retry); return retry; }
        } catch {}
        if (/\.css$/.test(url.pathname)) {
          // Never fake an empty stylesheet: the splash must stay up and
          // the watchdog recover, instead of revealing an unstyled app.
          return new Response('stylesheet temporarily unavailable', {
            status:503, headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
          });
        }
        if (/\.js$/.test(url.pathname)) {
          // Recovery script: purge CacheStorage + unregister SW only.
          // localStorage/IndexedDB (couple data, stickers) are untouched.
          const recovery = "(function(){var k='love-recover-287';try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}var jobs=[];try{if('caches' in window)jobs.push(caches.keys().then(function(keys){return Promise.all(keys.filter(function(x){return x.indexOf('infinite-love-')===0}).map(function(x){return caches.delete(x)}))}))}catch(e){}try{if('serviceWorker' in navigator)jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}))}catch(e){}Promise.all(jobs).then(function(){var u=new URL('./',location.href);u.searchParams.set('v',Date.now());u.searchParams.set('recover','287');location.replace(u.toString())})})();";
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
        // Network hung and no cached shell: serve a working rescue page
        // instead of leaving the phone on the splash screen forever.
        return rescuePage();
      }
      if (/\.css$/.test(url.pathname)) return new Response('stylesheet timed out',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
      if (/\.js$/.test(url.pathname)) {
        const recovery = "(function(){var k='love-recover-287';try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}var jobs=[];try{if('caches' in window)jobs.push(caches.keys().then(function(keys){return Promise.all(keys.filter(function(x){return x.indexOf('infinite-love-')===0}).map(function(x){return caches.delete(x)}))}))}catch(e){}try{if('serviceWorker' in navigator)jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}))}catch(e){}Promise.all(jobs).then(function(){var u=new URL('./',location.href);u.searchParams.set('v',Date.now());u.searchParams.set('recover','287');location.replace(u.toString())})})();";
        return new Response(recovery,{status:200,headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'}});
      }
      return new Response('این فایل هنوز در حافظهٔ آفلاین موجود نیست. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.', {
        status:503, headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
      });
    }
  })());
});
