/* Infinite Love PWA service worker — v1.0.297.0
 * Cache-first for the app shell and entry assets, so a slow connection
 * opens the last complete version immediately instead of re-downloading
 * several MB (the old network-first handler aborted JS/CSS fetches after
 * 7s, which a slow phone could never beat, and bounced into recovery).
 * A new release installs into a fresh cache in the background and only
 * activates once its shell is complete; the old cache keeps serving
 * until then. Nothing here touches localStorage/IndexedDB.
 */
const CACHE_NAME = 'infinite-love-pwa-v297';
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

async function cacheSuccessful(cache, key, response) {
  if (response && response.ok && (response.type === 'basic' || response.type === 'default')) {
    await cache.put(key, response.clone());
  }
  return response;
}

async function warmAppShell(cache) {
  // Essential shell first, one file at a time and with no artificial
  // timeout: on a slow link these downloads simply take as long as they
  // take, while the previous worker keeps serving the old version.
  // (The old warmer fetched every asset twice, in parallel, with an 8s
  // abort — competing with the page's own boot download.)
  for (const url of SHELL_ASSETS) {
    try {
      const response = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
      if (response.ok) await cacheSuccessful(cache, url, response);
    } catch {}
  }
  await Promise.all(EXTRA_ASSETS.map(async (url) => {
    try {
      const response = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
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
    // Only drop older caches once the new shell is verifiably complete
    // (HTML + JS + CSS); otherwise keep them as the serving fallback.
    const cache = await caches.open(CACHE_NAME);
    const shellReady = await cache.match(assetUrl('./index.html')) &&
      await cache.match(assetUrl('./assets/index.js')) &&
      await cache.match(assetUrl('./assets/index.css'));
    if (shellReady) {
      const keys = await caches.keys();
      await Promise.all(keys
        .filter(key => key.startsWith('infinite-love-') && key !== CACHE_NAME)
        .map(key => caches.delete(key)));
    }
    await self.clients.claim();
  })());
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

    // Cache-first: a complete cached copy opens instantly, whatever the
    // network is doing. Fresh copies arrive via the next worker install.
    const cached = await cache.match(cacheKey) ||
      await caches.match(cacheKey, { ignoreSearch: true });
    if (cached) {
      // Quietly refresh the shell HTML in the background so the next
      // visit starts from the newest index (small file, after boot).
      if (isNavigate) {
        event.waitUntil(fetch(assetUrl('./index.html'), { cache: 'no-store', credentials: 'same-origin' })
          .then(response => cacheSuccessful(cache, cacheKey, response))
          .catch(() => {}));
      }
      return cached;
    }

    // Nothing cached yet: fetch with NO artificial timeout. A slow
    // download that finishes beats a fast abort that loops recovery.
    try {
      const response = await fetch(request, { credentials: 'same-origin' });
      if (response.ok) {
        await cacheSuccessful(cache, cacheKey, response);
        return response;
      }
      // A 404 during a Pages deploy swap gets one direct retry.
      if (response.status === 404 && !isNavigate) {
        const retry = await fetch(url.toString(), { cache: 'no-store', credentials: 'same-origin' });
        if (retry.ok) {
          await cacheSuccessful(cache, cacheKey, retry);
          return retry;
        }
      }
      if (isNavigate) return rescuePage();
      return response;
    } catch {
      if (isNavigate) {
        const shell = await caches.match(assetUrl('./index.html'), { ignoreSearch: true });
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
