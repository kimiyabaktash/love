if(typeof document!=='undefined'&&location.protocol!=='file:'){
  const status=value=>{window.usCacheStatus=value;window.dispatchEvent(new Event('us-cache'))}
  status('در حال آماده‌سازی اجرای آفلاین…')
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
      const check=()=>{
        if(reg.waiting)status('نسخه جدید آماده است. همه پنجره‌های اپ را ببند و دوباره باز کن.')
        else if(reg.active)status('فایل‌های برنامه برای اجرای آفلاین آماده‌اند.')
        else if(!reg.installing)status('دانلود آفلاین کامل نشد. با اینترنت دوباره باز کن.')
      }
      reg.installing?.addEventListener('statechange',check)
      check()
      navigator.serviceWorker.ready.then(check)
    }).catch(()=>status('نصب آفلاین انجام نشد. اتصال HTTPS و فضای مرورگر را بررسی کن.'))
  }else status('این مرورگر نصب آفلاین را پشتیبانی نمی‌کند.')
}
