const version="068aded8e1c20d23dc63"
const base=self.registration.scope
// Versioned runtime cache: `version` is a content hash of every app file,
// generated into sw.js at build time. Any file change means a new service
// worker and a new cache name, and activation deletes the old cache.
// Installing first stores the page and its start-up bundles, so a release that is
// waiting opens at once even offline; a failed download leaves the running
// version alone and is retried at the next check. install.js decides when the
// waiting worker takes over. Tab bundles are cached as they are first opened.
// Only same-origin GETs are cached; Google and Drive never pass through here.
const cacheName='us-'+(typeof version!=='undefined'?version:'dev')
// 1.1.0.137 — artwork files under core/public/assets/ (sticker sheets,
// envelopes, weather) never change in place, so they live in a stable
// cache that survives version updates instead of re-downloading after
// every release.
const assetCache='us-assets'
// core/artwork.js owns this one; its images do not change with a release.
const artworkCache='kimia-static-artwork-v1'
const shell=['./','./core/bundle/styles.js','./core/bundle/base.js','./core/bundle/app.js']
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await Promise.all(shell.map(async path=>{
    const url=new URL(path,base)
    // The query skips the host's ten-minute edge cache, so the page and its
    // bundles always come from the same release.
    const response=await fetchWithRetry(new Request(url.href+'?v='+cacheName))
    if(response.status!==200)throw Error('Shell download failed')
    await cache.put(url.href,response)
  }))
})()))
self.addEventListener('message',event=>{
  if(event.data==='us-skip-waiting')self.skipWaiting()
})
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(![cacheName,assetCache,artworkCache].includes(name))await caches.delete(name)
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
