const version="ed639cb6cf76c0137f5a"
const base=self.registration.scope
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('message',event=>{
  if(event.data==='us-skip-waiting')self.skipWaiting()
})
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(base))return
  event.respondWith(fetch(event.request,{cache:'no-store'}).catch(()=>{
    if(event.request.mode==='navigate')
      return new Response('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>عشق بی‌نهایت</title><p>برای باز شدن اپ اینترنت لازم است. اتصال را وصل کن و دوباره باز کن.</p>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})
    return Response.error()
  }))
})
