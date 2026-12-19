// The reference splash is shown until the first real tab is rendered.
// Never delete local data, artwork cache, or the original app's service worker.
window.KimiaBoot=(()=>{
  if(typeof document==='undefined')return {ready(){},fail(){}}
  const status=text=>{const el=document.getElementById('love-boot-status');if(el)el.textContent=text}
  let shown=false,slow,late
  function fail(text){
    if(shown)return
    status(text||'باز شدن اپ انجام نشد؛ اینترنت یا فضای ذخیره‌سازی را بررسی کنید.')
    document.getElementById('love-boot-retry')?.classList.add('show')
  }
  function ready(){
    if(shown)return
    shown=true;clearTimeout(slow);clearTimeout(late)
    document.documentElement.classList.add('love-ready')
    document.getElementById('love-boot-splash')?.remove()
  }
  window.__loveRecover=()=>{
    const u=new URL(location.href)
    if(u.protocol==='file:')return location.reload()
    u.searchParams.set('v',Date.now())
    location.replace(u.href)
  }
  slow=setTimeout(()=>{if(!shown)status('اتصال کند است؛ اپ هنوز در حال باز شدن است.')},15000)
  late=setTimeout(()=>fail('باز شدن اپ طول کشید. دوباره تلاش کنید؛ اطلاعات پاک نمی‌شود.'),90000)
  window.addEventListener('error',event=>{
    if(shown)return
    // Tab chunks/styles retry themselves; only a final failure surfaces.
    if(event.target?.dataset?.retryable)return
    if(event.target?.tagName==='SCRIPT'||event.target?.tagName==='LINK'||event.error)fail()
  },true)
  window.addEventListener('unhandledrejection',()=>{if(!shown)fail()})
  async function stylesReady(){
    await Promise.all([...document.querySelectorAll('link[data-boot-css]')].map(link=>new Promise((resolve,reject)=>{
      if(link.dataset.failed)return reject(Error('Stylesheet failed'))
      if(link.sheet){link.media='all';return resolve()}
      const timer=setTimeout(()=>reject(Error('Stylesheet timed out')),90000)
      link.addEventListener('load',()=>{clearTimeout(timer);link.media='all';resolve()},{once:true})
      link.addEventListener('error',()=>{clearTimeout(timer);reject(Error('Stylesheet failed'))},{once:true})
    })))
  }
  return {ready,fail,stylesReady}
})()
