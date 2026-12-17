// Isolated from the original React application's database, settings and cache.
// A revision check prevents a second tab from overwriting a newer local state.
window.KimiaLocal = (() => {
  const prefix='kimia-native-v1:'
  let dbPromise, revision=0, queue=Promise.resolve(), failure=null
  function db() {
    if(!dbPromise) dbPromise=new Promise((resolve,reject)=>{
      const request=indexedDB.open('kimia-native-v1',1)
      request.onupgradeneeded=()=>request.result.createObjectStore('records')
      request.onsuccess=()=>resolve(request.result)
      request.onerror=()=>reject(request.error)
      request.onblocked=()=>reject(Error('Local database is blocked'))
    })
    return dbPromise
  }
  async function read(key) {
    const database=await db()
    return new Promise((resolve,reject)=>{
      const tx=database.transaction('records','readonly'), req=tx.objectStore('records').get(key)
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
      tx.onabort=()=>reject(tx.error)
    })
  }
  async function write(key,value) {
    const database=await db()
    return new Promise((resolve,reject)=>{
      const tx=database.transaction('records','readwrite')
      tx.objectStore('records').put(value,key)
      tx.oncomplete=()=>resolve()
      tx.onabort=tx.onerror=()=>reject(tx.error||Error('Storage write failed'))
    })
  }
  async function remove(key) {
    const database=await db()
    return new Promise((resolve,reject)=>{
      const tx=database.transaction('records','readwrite')
      tx.objectStore('records').delete(key)
      tx.oncomplete=()=>resolve()
      tx.onabort=tx.onerror=()=>reject(tx.error||Error('Storage delete failed'))
    })
  }
  async function entries(prefix) {
    const database=await db()
    return new Promise((resolve,reject)=>{
      const tx=database.transaction('records','readonly'), out=[]
      const req=tx.objectStore('records').openCursor()
      req.onsuccess=()=>{
        const cursor=req.result
        if(!cursor) return
        if(typeof cursor.key==='string'&&cursor.key.startsWith(prefix)) out.push([cursor.key,cursor.value])
        cursor.continue()
      }
      tx.oncomplete=()=>resolve(out)
      tx.onabort=tx.onerror=()=>reject(tx.error||Error('Storage read failed'))
    })
  }
  async function load() {
    const item=await read('workspace')
    if(item!==undefined&&(!item||!Number.isSafeInteger(item.rev)||!item.state||!Array.isArray(item.state.moods))) throw Error('Stored workspace is invalid')
    revision=item?.rev||0
    return item?.state
  }
  let pending=0
  window.addEventListener?.('beforeunload',event=>{
    if(!pending&&!failure)return
    event.preventDefault()
    event.returnValue=''
  })
  function save(state,metadata={}) {
    const snapshot=structuredClone(state), extra=structuredClone(metadata)
    const task=queue.then(async()=>{
      if(failure) throw failure
      const database=await db()
      await new Promise((resolve,reject)=>{
        const tx=database.transaction('records','readwrite'), store=tx.objectStore('records')
        const req=store.get('workspace')
        let stale=false,collision=false
        req.onsuccess=()=>{
          if((req.result?.rev||0)!==revision){stale=true;tx.abort();return}
          for(const item of extra.images||[]){
            const key=item.id?'sticker:id:'+item.id:'sticker:hash:'+item.hash
            const check=store.get(key)
            check.onsuccess=()=>{
              if(!check.result)store.add(item,key)
              else if(check.result.hash!==item.hash){collision=true;tx.abort()}
            }
          }
          if(extra.recovery)store.put(extra.recovery,'before-restore')
          store.put({rev:revision+1,state:snapshot},'workspace')
          if(Object.hasOwn(extra,'binding'))store.put(extra.binding,'drive-binding')
          if(Object.hasOwn(extra,'baseline'))store.put(extra.baseline,'drive-baseline')
        }
        tx.oncomplete=()=>{revision++;resolve()}
        tx.onabort=tx.onerror=()=>reject(collision?Error('شناسه استیکر تکراری با تصویر متفاوت است. بازیابی لغو شد.'):stale?Error('اطلاعات در پنجره دیگری تغییر کرده؛ پیش از ادامه صفحه را دوباره باز کن.'):tx.error||Error('ذخیره محلی ناموفق بود.'))
      })
    })
    pending++
    queue=task.catch(error=>{failure=error}).finally(()=>{pending--})
    return task
  }
  async function flush(){await queue;if(failure)throw failure}
  async function assertCurrent(){
    await flush()
    if(((await read('workspace'))?.rev||0)!==revision)throw Error('اطلاعات در پنجره دیگری تغییر کرده؛ ابتدا صفحه را دوباره باز کن.')
  }
  async function backup(state,remote){
    await assertCurrent()
    const previous=await read('before-sync')
    if(previous) await write('before-sync-previous',previous)
    await write('before-sync',{savedAt:new Date().toISOString(),state,remote})
  }
  function pref(key){try{return localStorage.getItem(prefix+key)}catch{return null}}
  function setPref(key,value){try{localStorage.setItem(prefix+key,String(value));return true}catch{return false}}
  function delPref(key){try{localStorage.removeItem(prefix+key)}catch{}}
  function deviceId(){
    let id=pref('device-id')
    if(!id){id=crypto.randomUUID();if(!setPref('device-id',id))throw Error('شناسه دستگاه ذخیره نشد.')}
    return id
  }
  async function rememberConnection(url,secret){
    if(!crypto.subtle)throw Error('Secure storage unavailable')
    const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
    const iv=crypto.getRandomValues(new Uint8Array(12))
    const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(url)},key,new TextEncoder().encode(secret))
    await write('drive-credential',{url,key,iv,cipher})
  }
  async function readConnection(){
    const item=await read('drive-credential')
    if(!item)return null
    const binding=await read('drive-binding')
    if(item.url!==binding)return null
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:item.iv,additionalData:new TextEncoder().encode(item.url)},item.key,item.cipher)
    return {url:item.url,key:new TextDecoder().decode(raw)}
  }
  async function forgetConnection(){await remove('drive-credential')}
  async function useOriginalDevice(){
    if(await read('drive-binding'))throw Error('اتصال این فضای محلی قبلاً ثبت شده است.')
    const original=localStorage.getItem('us-device-id')
    if(typeof original!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(original))throw Error('شناسه نسخه اصلی در این مرورگر یافت نشد.')
    if(!setPref('device-id',original))throw Error('ذخیره شناسه دستگاه ناموفق بود.')
  }
  return {load,save,flush,assertCurrent,backup,read,write,remove,entries,pref,setPref,delPref,deviceId,rememberConnection,readConnection,forgetConnection,useOriginalDevice}
})()
