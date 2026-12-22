// Static, non-personal artwork only. Cache Storage is independent of app data.
// Revision keys are the first 12 characters of each source Git blob SHA.
window.KimiaArtwork = (() => {
  // Non-browser data-contract tests load every classic script without a DOM.
  if (typeof document === 'undefined') return {prepare:async()=>{},warm:async()=>{}}
  const revisions = Object.freeze({
  "cover-autumn": "634aab567a76",
  "cover-book-golomorgh": "d1ae0687cca8",
  "cover-book-journey-moon": "d1a1be0cd961",
  "cover-book-letter": "a0e127be792f",
  "cover-book-music": "b7d67c15d4fb",
  "cover-book-shiraz": "2953f274948d",
  "cover-book-snow-house": "4f05934003c0",
  "cover-book-tea": "e80d6ddb85ba",
  "cover-book-yalda": "7add58d1f8f5",
  "cover-journey": "c9cc116281ab",
  "cover-music-trio": "58a7831919be",
  "cover-music": "f189b9dad469",
  "cover-qanun": "f072e6178351",
  "cover-santur": "956bc8d463d9",
  "cover-setar": "0a0c147414bb",
  "cover-shiraz-garden": "599962bb3cf9",
  "cover-spring": "833a98c1bdab",
  "cover-starry-night": "998404b14552",
  "cover-tar": "81032739578c",
  "cover-tea": "f027913b341e",
  "cover-tombak": "00afccde1df8",
  "cover-winter": "c5a245d8cae7",
  "ending-golomorgh": "eab735cf17d4",
  "ending-sunset-tea": "374069bf3365",
  "food-love-header": "acf44828dccc",
  "header-activity": "0e92a8d51a5e",
  "header-calendar": "e6b0caf98bbe",
  "header-dreams": "1dcd8b652b1f",
  "header-fun": "7d1ce07ab580",
  "header-future": "ed061b139962",
  "header-gifts": "d5cca70b3d9a",
  "header-know": "2ed612bb652f",
  "header-letters": "520100177aa6",
  "header-library": "38e0c5d73001",
  "header-money": "c89fbb16df9a",
  "header-mood": "347ce011dae3",
  "header-peace": "91c81c5b488e",
  "header-settings": "366245c348de",
  "header-shopping": "cb875b46ffe8",
  "header-sky": "bba673c13d4f",
  "header-special": "c1b8462717ed",
  "header-trips": "4c320a55ea7b",
  "home-love-header": "8cdec2b93456",
  "season-autumn": "aca800a0e8e2",
  "season-spring": "c1a59c563423",
  "season-summer": "a55197d487b8",
  "season-winter": "8e6984fa4418"
})
  const headers = Object.keys(revisions).filter(name=>! /^(cover|ending)-/.test(name))
  const albums = Object.keys(revisions).filter(name=>/^(cover|ending|season)-/.test(name) || name==='food-love-header')
  const routes = {
    home:['home-love-header'], sky:['header-sky'], mood:['header-mood'],
    memories:albums, fun:['header-fun','header-know','header-peace'],
    dreams:['header-dreams'], love:['header-gifts'],
    music:['header-library'],
    dates:['header-calendar','header-special'], money:['header-money'],
    shared:['header-letters','header-future','header-trips','header-shopping'],
    activity:['header-activity'], settings:['header-settings']
  }
  const root = document.documentElement.style
  const base = new URL('./core/public/assets/',document.baseURI)
  const http = /^https?:$/.test(base.protocol)
  const pending = new Map()
  const ready = new Map()
  let warming
  const cacheName = 'kimia-static-artwork-v1'
  const variable = name => '--'+(/^(cover|ending)-/.test(name)?name:'hdr-'+name)
  const sourceUrl = name => {
    const url = new URL(name+'.webp',base)
    if(http) url.searchParams.set('v',revisions[name])
    return url.href
  }
  const cache = http ? Promise.resolve().then(()=>window.caches?.open(cacheName)).catch(()=>null) : Promise.resolve(null)
  // Prevent CSS from starting duplicate image requests while the cache is checked.
  // An invalid custom property also preserves existing gradient fallbacks.
  for(const name of Object.keys(revisions)) root.setProperty(variable(name),'initial')
  function decode(url) {
    return new Promise((resolve,reject)=>{
      const img = new Image()
      const timeout = setTimeout(()=>finish(new Error('Image timeout')),12000)
      let finished = false
      function finish(error) {
        if(finished) return
        finished=true
        clearTimeout(timeout)
        img.onload=img.onerror=null
        if(error) reject(error)
        else resolve(img)
      }
      img.onload=()=> {
        if(typeof img.decode==='function') img.decode().then(()=>finish(),()=>finish())
        else finish()
      }
      img.onerror=()=>finish(new Error('Image unavailable'))
      img.src=url
    })
  }
  async function imageResponse(response) {
    if(!response?.ok) throw Error('Artwork unavailable')
    const blob=await response.blob()
    const bytes=new Uint8Array(await blob.slice(0,12).arrayBuffer())
    if(bytes.length!==12 || String.fromCharCode(...bytes.slice(0,4))!=='RIFF' ||
       String.fromCharCode(...bytes.slice(8,12))!=='WEBP') throw Error('Invalid artwork')
    return blob.type==='image/webp'?blob:new Blob([blob],{type:'image/webp'})
  }
  async function fromCache(url) {
    const store=await cache
    if(!store) return null
    let response
    try { response=await store.match(url) } catch {}
    if(response) {
      try { return await imageResponse(response) }
      catch { try { await store.delete(url) } catch {} }
    }
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),12000)
    try {
      const response=await fetch(url,{cache:'force-cache',signal:controller.signal})
      const blob=await imageResponse(response.clone())
      // A full cache, privacy mode or denied storage must not block rendering.
      try { await store.put(url,response) } catch {}
      return blob
    } finally { clearTimeout(timer) }
  }
  function prepareOne(name) {
    if(ready.has(name)) return Promise.resolve(true)
    if(pending.has(name)) return pending.get(name)
    const url=sourceUrl(name)
    const task=(async()=>{
      let objectUrl
      try {
        const blob=await fromCache(url)
        if(blob) objectUrl=URL.createObjectURL(blob)
        const displayUrl=objectUrl || url
        await decode(displayUrl)
        root.setProperty(variable(name),'url("'+displayUrl+'")')
        ready.set(name,displayUrl)
        return true
      } catch {
        if(objectUrl) URL.revokeObjectURL(objectUrl)
        // No indefinite navigation lock if the network is down or an image is missing.
        root.setProperty(variable(name),'url("'+url+'")')
        return false
      }
    })().finally(()=>pending.delete(name))
    pending.set(name,task)
    return task
  }
  async function pool(names,limit) {
    let cursor=0
    await Promise.all(Array.from({length:Math.min(limit,names.length)},async()=>{
      while(cursor<names.length) await prepareOne(names[cursor++])
    }))
  }
  function prepare(section) { return pool(routes[section]||[],4) }
  function warm() {
    if(warming) return warming
    // Warming decodes every header/cover image; doing it right after entry
    // fought the first scroll for CPU, so it waits for an idle moment.
    // The currently visible tab has priority either way.
    const names=[...new Set([...headers,...albums])]
    warming=new Promise(resolve=>{
      const run=()=>pool(names,2).then(resolve,resolve)
      if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:15000})
      else setTimeout(run,4000)
    }).finally(()=>{warming=null})
    return warming
  }
  return {prepare,warm}
})()
