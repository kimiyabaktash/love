/* Infinite Love PWA service worker — v1.0.352.0
 * Rescue release for profiles stuck on old bundles (Kiwi on 1.0.298.0,
 * Chrome on 1.0.310.0 while 1.0.312.0 was live).
 *
 * Root cause: since 1.0.299.0 installation was gated on downloading the
 * complete ~2.6MB shell first. On a slow link, or when the browser is
 * closed/backgrounded after seeing the old version, that install never
 * finishes, the new worker goes redundant and the old worker keeps
 * serving its cache-first shell forever. The 1.0.298.0 page watchdog
 * made it worse: it reloaded immediately after registration.update()
 * resolved (before install completed) and a sessionStorage guard then
 * blocked any retry for that session.
 *
 * Fix: installation is now instant and cannot fail on the network — no
 * shell warm-up gates skipWaiting. Activation claims clients and
 * navigates any window that does not report this version (old bundles
 * have no version-reply handler, so they are navigated) to the clean
 * URL. Navigation and shell assets are network-first with a
 * release-scoped URL (bypasses the 600s GitHub Pages CDN cache) and
 * fall back to cache only when the network fails, so the first load
 * after activation is the new release and later loads work offline
 * from cache. Old caches are dropped only once the new shell is
 * complete in this release's cache; downloaded banners migrate.
 * Nothing here touches localStorage/IndexedDB (data, stickers,
 * permissions, sync).
 */
const CACHE_NAME = 'infinite-love-pwa-v332';
const APP_VERSION = '1.0.352.0';
const APP_BASE = new URL('./', self.registration.scope);
const assetUrl = (path) => new URL(path, APP_BASE).toString();
const SHELL_ASSETS = [
  assetUrl('./index.html'),
  assetUrl('./assets/index.js'),
  assetUrl('./assets/index.css'),
];
const EXTRA_ASSETS = [
  assetUrl('./manifest.webmanifest'),
  assetUrl('./manifest.json'),
  assetUrl('./icon-192.png'),
  assetUrl('./icon-512.png'),
  assetUrl('./favicon.png'),
  assetUrl('./404.html'),
  assetUrl('./rescue.html'),
];
const isAppRequest = (url, request) =>
  request.method === 'GET' &&
  url.origin === APP_BASE.origin &&
  url.pathname.startsWith(APP_BASE.pathname);
const isShellUrl = (url) => SHELL_ASSETS.includes(url.split('?')[0]);

async function cacheSuccessful(cache, key, response) {
  if (response && response.ok && (response.type === 'basic' || response.type === 'default')) {
    await cache.put(key, response.clone());
  }
  return response;
}

function releaseUrl(url) {
  const fresh = new URL(url);
  fresh.searchParams.set('love-release', APP_VERSION);
  return fresh.toString();
}

async function fetchFresh(url) {
  const response = await fetch(releaseUrl(url), {
    cache: 'no-store',
    credentials: 'same-origin',
    headers: { 'Cache-Control': 'no-cache' },
  });
  if (!response.ok) throw new Error('fresh fetch failed: ' + response.status + ' ' + url);
  return response;
}

async function migrateReusableAssets(cache) {
  const keys = await caches.keys();
  for (const key of keys) {
    if (!key.startsWith('infinite-love-') || key === CACHE_NAME) continue;
    const old = await caches.open(key);
    for (const request of await old.keys()) {
      const url = new URL(request.url);
      const reusable = /\.webp\.b64\.txt$/.test(url.pathname) ||
        /\/(icon-192|icon-512|favicon)\.png$/.test(url.pathname);
      if (!reusable) continue;
      if (await cache.match(request.url)) continue;
      const response = await old.match(request);
      if (response) await cache.put(request.url, response.clone());
    }
  }
}

async function dropOldCachesWhenShellComplete(cache) {
  const shellReady = await cache.match(assetUrl('./index.html')) &&
    await cache.match(assetUrl('./assets/index.js')) &&
    await cache.match(assetUrl('./assets/index.css'));
  if (!shellReady) return false;
  await migrateReusableAssets(cache);
  const keys = await caches.keys();
  await Promise.all(keys
    .filter(key => key.startsWith('infinite-love-') && key !== CACHE_NAME)
    .map(key => caches.delete(key)));
  return true;
}

function clientVersion(client) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => { if (!settled) { settled = true; resolve(value); } };
    let channel = null;
    const timer = setTimeout(() => { try { channel?.port1.close(); } catch {} finish(''); }, 1200);
    try {
      channel = new MessageChannel();
      channel.port1.onmessage = (event) => {
        clearTimeout(timer);
        try { channel.port1.close(); } catch {}
        const version = event.data && event.data.version;
        finish(typeof version === 'string' ? version : '');
      };
      client.postMessage({ type: 'GET_VERSION' }, [channel.port2]);
    } catch {
      clearTimeout(timer);
      finish('');
    }
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(EXTRA_ASSETS.map(async (url) => {
      try { await cacheSuccessful(cache, url, await fetchFresh(url)); } catch {}
    }));
    await self.clients.claim();
    const clients = await self.clients.matchAll({ type: 'window' });
    await Promise.all(clients.map(async (client) => {
      try {
        if (await clientVersion(client) !== APP_VERSION) {
          await client.navigate(assetUrl('./'));
        }
      } catch {}
    }));
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ version: APP_VERSION, cache: CACHE_NAME });
  }
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function rescuePage() {
  const html = '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Infinite Love</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:linear-gradient(160deg,#fff4fa,#f3efff 55%,#eef8ff);font-family:system-ui,Tahoma,sans-serif"><main style="max-width:420px;text-align:center;background:rgba(255,255,255,.96);border-radius:24px;padding:28px 22px;box-shadow:0 14px 38px rgba(90,50,120,.18)"><div style="font-size:40px">💗</div><h1 style="font-size:20px;color:#9d174d">اپ موقتاً باز نشد</h1><p style="color:#5b435f;line-height:2">اطلاعاتتان پاک نشده است. اینترنت را بررسی کنید و دوباره تلاش کنید.</p><button id="recover" type="button" style="border:0;border-radius:99px;padding:12px 26px;background:linear-gradient(135deg,#f472b6,#db2777);color:#fff;font-weight:900;cursor:pointer">دوباره تلاش کن</button></main><script>document.getElementById("recover").onclick=function(){location.replace(new URL("./?love-rescue=1&v="+Date.now(),location.href).toString())};<\/script></body></html>';
  return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (!isAppRequest(url, request)) return;

  if (/\/version\.json$/.test(url.pathname)) {
    event.respondWith(fetch(request, { cache: 'no-store' }).catch(() =>
      new Response('{"version":""}', { status: 503, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })));
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const isNavigate = request.mode === 'navigate';
    const isRescue = /\/rescue\.html$/.test(url.pathname);
    const cacheKey = isNavigate && !isRescue ? assetUrl('./index.html') : request.url.split('?')[0];
    // Banners are cache-first: migrated copies must not re-download.
    const networkFirst = isNavigate || isShellUrl(cacheKey);

    if (networkFirst) {
      try {
        const response = await fetchFresh(cacheKey);
        await cacheSuccessful(cache, cacheKey, response);
        if (isShellUrl(cacheKey) || isNavigate) {
          event.waitUntil(dropOldCachesWhenShellComplete(cache).catch(() => {}));
        }
        return response;
      } catch {
        const cached = await cache.match(cacheKey) ||
          await caches.match(cacheKey, { ignoreSearch: true });
        if (cached) return cached;
        if (isNavigate) return rescuePage();
        return new Response('asset temporarily unavailable', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
        });
      }
    }

    const cached = await cache.match(cacheKey);
    if (cached) return cached;
    try {
      const response = await fetch(request, { credentials: 'same-origin' });
      if (response.ok) await cacheSuccessful(cache, cacheKey, response);
      return response;
    } catch {
      return new Response('asset temporarily unavailable', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
  })());
});
