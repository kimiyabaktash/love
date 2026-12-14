/* Infinite Love PWA service worker — v1.0.312.0
 * Cache-first ONLY from this release's cache. The previous worker fell
 * back to caches.match() across every old cache and activated even when
 * warming the new shell had failed, so Chrome could keep serving the
 * 1.0.297.0 bundle (white headers) forever while a fresh browser was
 * already correct. Now installation fails unless the complete new shell
 * (HTML + JS + CSS) downloaded, old banner files are migrated, and only
 * then are old caches dropped and clients claimed. Downloads have no
 * artificial timeout, so a slow connection is never bounced into a
 * recovery loop. Nothing here touches localStorage/IndexedDB.
 */
const CACHE_NAME = 'infinite-love-pwa-v312';
const APP_VERSION = '1.0.312.0';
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
  // GitHub Pages serves index/JS/CSS/sw.js with max-age=600 and the asset
  // names are stable, so a plain no-store fetch can still be answered by a
  // stale CDN edge for minutes after a deploy (1.0.311.0 was live at
  // 09:16:55Z and the phone still saw the old release at 09:19Z). A
  // release-scoped query is a different CDN cache key, so the new shell
  // is fetched from the origin immediately; it is stored under the
  // canonical URL below.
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

async function warmAppShell(cache) {
  // Essential shell in parallel (the JS+CSS are ~2.6MB together; on a
  // slow link a sequential download keeps the old release on screen and
  // closing the browser aborts the install) and with no artificial
  // timeout. Any failure rejects installation: the old worker keeps
  // serving its complete version and the browser retries the update on
  // the next check, instead of a half-installed worker claiming clients
  // and falling back to stale caches.
  await Promise.all(SHELL_ASSETS.map(async (url) => {
    const response = await fetchFresh(url);
    await cacheSuccessful(cache, url, response);
  }));
  await Promise.all(EXTRA_ASSETS.map(async (url) => {
    try {
      const response = await fetchFresh(url);
      await cacheSuccessful(cache, url, response);
    } catch {}
  }));
}

async function migrateReusableAssets(cache) {
  // Keep already-downloaded header banners (and icons) so upgrading does
  // not re-download them on a slow link. Shell files are never migrated:
  // they must be this release's copies.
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

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await warmAppShell(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shellReady = await cache.match(assetUrl('./index.html')) &&
      await cache.match(assetUrl('./assets/index.js')) &&
      await cache.match(assetUrl('./assets/index.css'));
    if (shellReady) {
      await migrateReusableAssets(cache);
      const keys = await caches.keys();
      await Promise.all(keys
        .filter(key => key.startsWith('infinite-love-') && key !== CACHE_NAME)
        .map(key => caches.delete(key)));
    }
    await self.clients.claim();
    // A client that already asked for this release (the old bundle's
    // update reload lands on ?v=299... before this worker activates)
    // gets one navigation to the clean URL now that the new shell is
    // complete, instead of staying on the old bundle for the session.
    if (shellReady) {
      const clients = await self.clients.matchAll({ type: 'window' });
      await Promise.all(clients.map(async (client) => {
        try {
          const url = new URL(client.url);
          if (url.searchParams.get('v') === APP_VERSION.replace(/\./g, '') ||
              url.searchParams.has('recover')) {
            await client.navigate(assetUrl('./'));
          }
        } catch {}
      }));
    }
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'GET_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ version: APP_VERSION, cache: CACHE_NAME });
  }
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function rescuePage() {
  const html = '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Infinite Love</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:linear-gradient(160deg,#fff4fa,#f3efff 55%,#eef8ff);font-family:system-ui,Tahoma,sans-serif"><main style="max-width:420px;text-align:center;background:rgba(255,255,255,.96);border-radius:24px;padding:28px 22px;box-shadow:0 14px 38px rgba(90,50,120,.18)"><div style="font-size:40px">💗</div><h1 style="font-size:20px;color:#9d174d">اپ موقتاً باز نشد</h1><p style="color:#5b435f;line-height:2">اطلاعاتتان پاک نشده است. اینترنت را بررسی کنید و دوباره تلاش کنید.</p><button id="recover" type="button" style="border:0;border-radius:99px;padding:12px 26px;background:linear-gradient(135deg,#f472b6,#db2777);color:#fff;font-weight:900;cursor:pointer">دوباره تلاش کن</button></main><script>document.getElementById("recover").onclick=function(){location.replace(new URL("./?v="+Date.now(),location.href).toString())};<\/script></body></html>';
  return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (!isAppRequest(url, request)) return;

  // version.json must always be live so the update check sees releases.
  if (/\/version\.json$/.test(url.pathname)) {
    event.respondWith(fetch(request, { cache: 'no-store' }).catch(() =>
      new Response('{"version":""}', { status: 503, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })));
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const isNavigate = request.mode === 'navigate';
    const cacheKey = isNavigate ? assetUrl('./index.html') : request.url.split('?')[0];

    // Cache-first from THIS release's cache only. Never fall back to an
    // older cache: that is what kept Chrome on the white-header bundle.
    const cached = await cache.match(cacheKey);
    if (cached) return cached;

    // Nothing cached yet: fetch with NO artificial timeout. Shell and
    // banner files bypass the HTTP cache so a stale copy cannot win.
    const fresh = isNavigate || isShellUrl(cacheKey) || /\.webp\.b64\.txt$/.test(url.pathname);
    try {
      const response = await fetch(fresh ? releaseUrl(cacheKey) : request, {
        cache: fresh ? 'no-store' : 'default',
        credentials: 'same-origin',
        headers: fresh ? { 'Cache-Control': 'no-cache' } : undefined,
      });
      if (response.ok) {
        await cacheSuccessful(cache, cacheKey, response);
        return response;
      }
      // A 404 during a Pages deploy swap gets one direct retry.
      if (response.status === 404 && !isNavigate) {
        const retry = await fetch(releaseUrl(cacheKey), { cache: 'no-store', credentials: 'same-origin', headers: { 'Cache-Control': 'no-cache' } });
        if (retry.ok) {
          await cacheSuccessful(cache, cacheKey, retry);
          return retry;
        }
      }
      if (isNavigate) return rescuePage();
      return response;
    } catch {
      if (isNavigate) {
        const shell = await cache.match(assetUrl('./index.html'));
        return shell || rescuePage();
      }
      // Honest failure: the splash stays up and offers manual retry.
      // Never fake an empty stylesheet or a recovery script.
      return new Response('asset temporarily unavailable', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
  })());
});
