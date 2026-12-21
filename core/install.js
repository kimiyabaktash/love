if(typeof document!=='undefined'&&location.protocol!=='file:'){
  const status=value=>{window.usCacheStatus=value;window.dispatchEvent(new Event('us-cache'))}
  status('در حال بررسی آخرین نسخه…')
  if('serviceWorker' in navigator){
    const hadController=Boolean(navigator.serviceWorker.controller)
    let reloading=false
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(!hadController||reloading)return
      reloading=true
      status('نسخه جدید فعال شد؛ در حال تازه‌سازی…')
      location.reload()
    })
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
      const check=()=>{
        if(reg.waiting){
          status('در حال فعال‌سازی نسخه جدید…')
          reg.waiting.postMessage('us-skip-waiting')
        }
        else if(reg.installing)status('در حال دریافت نسخه جدید…')
        else if(reg.active)status('اپ از کش نسخه‌ای فوری باز می‌شود؛ نسخه جدید خودکار بررسی و فعال می‌شود.')
        else status('بررسی نسخه جدید انجام نشد. با اینترنت دوباره باز کن.')
      }
      const track=worker=>worker?.addEventListener('statechange',check)
      reg.addEventListener('updatefound',()=>track(reg.installing))
      track(reg.installing)
      check()
      navigator.serviceWorker.ready.then(check)
      const update=()=>{if(navigator.onLine)reg.update().catch(()=>{})}
      update()
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()})
      window.addEventListener('online',update)
      setInterval(update,3600000)
    }).catch(()=>status('بررسی نسخه جدید انجام نشد. اتصال اینترنت را بررسی کن.'))
  }else status('این مرورگر سرویس‌ورکر را پشتیبانی نمی‌کند.')
}
