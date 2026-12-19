const version="d39dc773a63a7374e6e4"
const base=self.registration.scope
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('message',event=>{
  if(event.data==='us-skip-waiting')self.skipWaiting()
})
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())await caches.delete(name)
  await self.clients.claim()
})()))
// No version cache by design, so every open comes from the network; a single
// dropped request on a flaky connection must not block the app. Retry with
// backoff, and if the page itself still cannot load, keep retrying on its own.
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
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(base))return
  event.respondWith(fetchWithRetry(event.request).catch(()=>{
    if(event.request.mode==='navigate')
      return new Response('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>عشق بی‌نهایت</title><p>اتصال اینترنت ضعیف است؛ اپ خودش دوباره تلاش می‌کند…</p><script>setTimeout(()=>location.reload(),3000)</script>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})
    return Response.error()
  }))
})
