// A different database per hosted project. The v1 data remains read-only.
window.SecureStore=(()=>{
  if(typeof document==='undefined')return {}
  const vault=window.UsVault
  const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true})
  const name='us-encrypted-v2:'+new URL('.',document.baseURI).pathname
  let db,keys,revision=0,tail=Promise.resolve(),pending=0,failure
  const prefs=new Map()
  async function init(){
    db=await new Promise((resolve,reject)=>{
      const req=indexedDB.open(name,1)
      req.onupgradeneeded=()=>req.result.createObjectStore('records')
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
      req.onblocked=()=>reject(Error('پایگاه داده در پنجره دیگری باز است.'))
    })
    return raw('header')
  }
  function raw(key){
    return new Promise((resolve,reject)=>{
      const req=db.transaction('records').objectStore('records').get(key)
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
  }
  async function pack(key,value){
    let blob=value?.blob
    const header=encoder.encode(JSON.stringify(blob?{...value,blob:undefined}:value))
    const length=new DataView(new ArrayBuffer(4));length.setUint32(0,header.length)
    return vault.seal(keys.local,key,await new Blob([length,header,...(blob?[blob]:[])]).arrayBuffer())
  }
  async function unpack(key,value){
    if(value===undefined)return
    const data=await vault.open(keys.local,key,value)
    const end=4+new DataView(data).getUint32(0)
    const record=JSON.parse(decoder.decode(data.slice(4,end)))
    if(end<data.byteLength)record.blob=new Blob([data.slice(end)],{type:record.mime})
    return record
  }
  async function read(key){return unpack(key,await raw(key))}
  async function entries(prefix){
    const list=await new Promise((resolve,reject)=>{
      const req=db.transaction('records').objectStore('records').getAllKeys(IDBKeyRange.bound(prefix,prefix+'\uffff'))
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
    return Promise.all(list.map(async key=>[key,await read(key)]))
  }
  function enqueue(run){
    pending++
    const task=tail.then(()=>{if(failure)throw failure;return run()})
    tail=task.catch(error=>{failure=error;window.dispatchEvent(new Event('us-storage-error'))}).finally(()=>pending--)
    return task
  }
  async function flush(){await tail;if(failure)throw failure}
  async function assertCurrent(){
    await flush()
    if((await raw('revision')||0)!==revision)throw Error('داده‌ها در پنجره دیگری تغییر کرده‌اند. دوباره باز کن.')
  }
  async function persist(rows,header,first=false){
    const packed=await Promise.all(rows.map(async([k,v])=>[k,v===undefined?undefined:await pack(k,v)]))
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('records','readwrite'),store=tx.objectStore('records')
      const get=store.get('revision')
      get.onsuccess=()=>{
        if((get.result||0)!==revision){tx.abort();return}
        if(header){
          if(first)store.add(header,'header')
          else store.put(header,'header')
          store.put(keys,'remembered-keys')
        }
        for(const [k,v] of packed){
          if(v===undefined)store.delete(k)
          else if(k==='locked-pair')store.add(v,k)
          else store.put(v,k)
        }
        store.put(revision+1,'revision')
      }
      tx.oncomplete=()=>{revision++;resolve()}
      tx.onabort=()=>reject(tx.error||Error('داده‌های پنجره دیگر حفظ شد. صفحه را دوباره باز کن.'))
    })
  }
  async function activate(bundle,header,rows=[]){
    keys=bundle
    revision=await raw('revision')||0
    if(header)await persist(rows,header,true)
    for(const [key,val] of await entries('pref:'))prefs.set(key.slice(5),val)
  }
  const write=(k,v)=>enqueue(()=>persist([[k,v]]))
  function setPref(key,value){
    prefs.set(key,value)
    write('pref:'+key,value).catch(()=>{})
    return !failure
  }
  function save(state,extra={}){
    const snapshot=structuredClone(state)
    return enqueue(async()=>{
      const rows=[['workspace',snapshot]]
      const hour=Math.floor(Date.now()/3600000)
      if(await read('backup-hour')!==hour){
        const previous=await read('workspace')
        if(previous)rows.push(['hourly:'+hour%3,{data:previous,at:Date.now()}],['backup-hour',hour])
      }
      if(extra.recovery)rows.push(['before-restore',extra.recovery])
      if(extra.identity)rows.push(['locked-pair',extra.identity])
      if(extra.head)rows.push(['cloud-head',extra.head])
      if(Object.hasOwn(extra,'baseline'))rows.push(['drive-baseline',extra.baseline])
      for(const item of extra.images||[]){
        const key=item.id?'sticker:id:'+item.id:'sticker:hash:'+item.hash
        const old=await read(key)
        if(!old)rows.push([key,item])
        else if(old.hash!==item.hash)throw Error('تعارض تصویر استیکر')
      }
      await persist(rows)
    })
  }
  async function backup(state,remote){
    await assertCurrent()
    const previous=await read('before-sync')
    if(previous)await write('before-sync-previous',previous)
    await write('before-sync',{state,remote,savedAt:new Date().toISOString()})
  }
  window.addEventListener('beforeunload',e=>{if(pending||failure){e.preventDefault();e.returnValue=''}})
  async function resume(header){
    const bundle=await raw('remembered-keys')
    if(!bundle||bundle.device!==header.device)return false
    try{await vault.open(bundle.local,'check',header.check)}catch{return false}
    await activate(bundle)
    return true
  }
  // Session changes must not invalidate the shared workspace revision.
  async function driveSession(value){
    const id='private:google-session'
    if(value===undefined)return read(id)
    const encrypted=value===null?null:await pack(id,value)
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('records','readwrite'),store=tx.objectStore('records')
      if(encrypted)store.put(encrypted,id)
      else store.delete(id)
      tx.oncomplete=resolve
      tx.onabort=()=>reject(tx.error||Error('ذخیرهٔ نشست گوگل ممکن نشد.'))
    })
  }
  async function wipe(){
    await flush().catch(()=>{})
    db?.close()
    await new Promise((resolve,reject)=>{
      const req=indexedDB.deleteDatabase(name)
      req.onsuccess=resolve;req.onerror=()=>reject(req.error);req.onblocked=resolve
    })
    try{for(const key of Object.keys(localStorage))if(key.startsWith('us-'))localStorage.removeItem(key)}catch{}
  }
  return {driveSession,resume,init,activate,wipe,read,write,entries,remove:key=>write(key,undefined),save,flush,assertCurrent,backup,
    load:()=>read('workspace'),pref:key=>prefs.get(key)??null,setPref,delPref:key=>setPref(key,undefined),
    saveKeys:header=>persist([],header),deviceId:()=>keys.device,get keys(){return keys}}
})()
