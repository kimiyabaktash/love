const version="f477adf1ea4d8d151882"
const base=self.registration.scope
// Versioned runtime cache: `version` is a content hash of every app file,
// generated into sw.js at build time. Any file change means a new service
// worker and a new cache name, and activation deletes the old cache, so the
// app opens instantly from cache yet can never stay stuck on an old version:
// install.js checks for a new worker on every open/return/online and reloads
// once when it takes over. Files are cached as they are first fetched (no
// bulk precache download), and only same-origin GETs are cached; Google and
// Drive traffic never passes through here.
const cacheName='us-'+(typeof version!=='undefined'?version:'dev')
// 1.1.0.137 — artwork files under core/public/assets/ (sticker sheets,
// envelopes, weather) never change in place, so they live in a stable
// cache that survives version updates instead of re-downloading after
// every release.
const assetCache='us-assets'
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('message',event=>{
  if(event.data==='us-skip-waiting')self.skipWaiting()
})
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name!==cacheName&&name!==assetCache)await caches.delete(name)
  await self.clients.claim()
})()))
// A single dropped request on a flaky connection must not block the app:
// retry network misses with backoff, and if the page itself still cannot
// load and nothing is cached yet, keep retrying on its own.
async function fetchWithRetry(request){
  const attempts=request.mode==='navigate'?6:4
  for(let tries=0;;tries++){
    try{
      const response=await fetch(request.clone(),{cache:'no-store'})
      if(response.status<500||tries>=attempts-1)return response
    }catch(error){
      if(tries>=attempts-1)throw error
    }
    await new Promise(resolve=>setTimeout(resolve,500*2**tries))
  }
}
async function cacheFirst(request){
  const key=new URL(request.url)
  const cache=await caches.open(key.pathname.includes('/core/public/assets/')?assetCache:cacheName)
  key.search='';key.hash=''
  const hit=await cache.match(key.href)
  if(hit)return hit
  const response=await fetchWithRetry(request)
  if(response.status===200)await cache.put(key.href,response.clone()).catch(()=>{})
  return response
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(base))return
  if(event.request.headers?.get('range'))return
  event.respondWith(cacheFirst(event.request).catch(()=>{
    if(event.request.mode==='navigate')
      return new Response('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>عشق بی‌نهایت</title><p>اتصال اینترنت ضعیف است؛ اپ خودش دوباره تلاش می‌کند…</p><script>setTimeout(()=>location.reload(),3000)</script>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})
    return Response.error()
  }))
})
