// A new release downloads in the background and waits. It takes over only when
// the app is opened, when a not-yet-opened tab is entered, or on return after a
// long pause with nothing typed; never in the middle of someone's work.
if(typeof document!=='undefined'&&location.protocol!=='file:'){
  const LONG_PAUSE=30*60*1000,OPENING=5000
  const status=value=>{window.usCacheStatus=value;window.dispatchEvent(new Event('us-cache'))}
  status('در حال بررسی آخرین نسخه…')
  if('serviceWorker' in navigator){
    let registration,requested=false,replaced=false,hiddenAt=0
    const hadController=Boolean(navigator.serviceWorker.controller)
    const typing=()=>[...document.querySelectorAll('input,textarea')].some(el=>
      el.offsetParent&&!['checkbox','radio','hidden','button','submit'].includes(el.type)&&el.value!==el.defaultValue&&el.value!=='')
    async function apply(){
      if(!replaced&&!registration?.waiting)return false
      // Unsaved work always wins over an update.
      try{await window.KimiaLocal?.flush?.()}catch{return false}
      if(replaced)location.reload()
      else{
        requested=true
        status('در حال فعال‌سازی نسخه جدید…')
        registration.waiting.postMessage('us-skip-waiting')
        // If the browser never hands over, keep the running version usable.
        await new Promise(resolve=>setTimeout(resolve,4000))
        requested=false
        return false
      }
      return true
    }
    window.UsUpdate={apply}
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(requested)location.reload()
      else if(hadController)replaced=true // Another window applied it.
    })
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
      registration=reg
      const check=()=>{
        if(reg.waiting)status('نسخه جدید آماده است و دفعه بعد که اپ را باز کنی فعال می‌شود.')
        else if(reg.installing)status('در حال دریافت نسخه جدید…')
        else if(reg.active)status('اپ از حافظه همین دستگاه باز می‌شود؛ نسخه جدید خودکار آماده می‌شود.')
        else status('بررسی نسخه جدید انجام نشد. با اینترنت دوباره باز کن.')
      }
      const track=worker=>worker?.addEventListener('statechange',check)
      reg.addEventListener('updatefound',()=>{track(reg.installing);check()})
      track(reg.installing)
      check()
      if(reg.waiting&&performance.now()<OPENING)void apply()
      navigator.serviceWorker.ready.then(check)
      const update=()=>{if(navigator.onLine)reg.update().catch(()=>{})}
      update()
      document.addEventListener('visibilitychange',()=>{
        if(document.hidden){hiddenAt=Date.now();return}
        if(hiddenAt&&Date.now()-hiddenAt>LONG_PAUSE&&!typing())void apply()
        update()
      })
      window.addEventListener('online',update)
      setInterval(update,3600000)
    }).catch(()=>status('بررسی نسخه جدید انجام نشد. اتصال اینترنت را بررسی کن.'))
  }else status('این مرورگر سرویس‌ورکر را پشتیبانی نمی‌کند.')
}
