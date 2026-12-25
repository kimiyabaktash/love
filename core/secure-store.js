// A different database per hosted project. The v1 data remains read-only.
window.SecureStore=(()=>{
  if(typeof document==='undefined')return {}
  const vault=window.UsVault,media=window.UsMedia
  const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true})
  const name='us-encrypted-v2:'+new URL('.',document.baseURI).pathname
  let db,keys,revision=0,tail=Promise.resolve(),pending=0,failure
  const prefs=new Map()
  // Photo text <-> hash, shared with the live state so comparisons stay cheap;
  // savedMedia lists the photo records this database already holds.
  const mediaIds=new Map(),mediaTexts=new Map()
  let savedMedia=new Set(),openedSplit=false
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
  async function mediaHash(text){
    if(!mediaIds.has(text)){
      const id=await vault.digest(new Blob([text]))
      mediaIds.set(text,id);mediaTexts.set(id,text)
    }
    return mediaIds.get(text)
  }
  async function pack(key,value,label=key){
    let blob=value?.blob
    const header=encoder.encode(JSON.stringify(blob?{...value,blob:undefined}:value))
    const length=new DataView(new ArrayBuffer(4));length.setUint32(0,header.length)
    return vault.seal(keys.local,label,await new Blob([length,header,...(blob?[blob]:[])]).arrayBuffer())
  }
  // A record whose photos live in media: rows is stored as {v:3,body} under
  // its own seal label. An older cached app cannot open it and stops, instead
  // of reading the references as missing photos and dropping them.
  async function readSlim(key){
    const value=await raw(key)
    return value?.v===3?unpack('v3:'+key,value.body):unpack(key,value)
  }
  async function loadMedia(ids){
    await media.pool([...ids].filter(id=>!mediaTexts.has(id)),6,async id=>{
      const value=await raw('media:'+id)
      if(!value)return
      const text=decoder.decode(await vault.open(keys.local,'media:'+id,value))
      mediaIds.set(text,id);mediaTexts.set(id,text)
    })
  }
  async function unpack(label,value){
    if(value===undefined)return
    const data=await vault.open(keys.local,label,value)
    const end=4+new DataView(data).getUint32(0)
    const record=JSON.parse(decoder.decode(data.slice(4,end)))
    if(end<data.byteLength)record.blob=new Blob([data.slice(end)],{type:record.mime})
    return record
  }
  async function read(key){
    const slim=await readSlim(key),ids=media.hashes(slim)
    if(!ids.size)return slim
    await loadMedia(ids)
    return media.join(slim,mediaTexts)
  }
  function keysOf(prefix){
    return new Promise((resolve,reject)=>{
      const req=db.transaction('records').objectStore('records').getAllKeys(IDBKeyRange.bound(prefix,prefix+'\uffff'))
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>reject(req.error)
    })
  }
  async function entries(prefix){
    const list=await keysOf(prefix)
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
  class Snapshot{constructor(value){this.parts=media.split(value)}}
  async function persist(rows,header,first=false){
    const packed=[],added=new Map()
    for(const [k,v] of rows){
      if(v===undefined){packed.push([k,undefined]);continue}
      const parts=await media.resolve(v instanceof Snapshot?v.parts:media.split(v),mediaHash)
      for(const [text,{usMedia:id}] of parts.refs){
        if(!savedMedia.has(id)&&!added.has(id))added.set(id,await vault.seal(keys.local,'media:'+id,encoder.encode(text)))
      }
      packed.push([k,parts.refs.size||parts.kept.size?{v:3,body:await pack(k,parts.slim,'v3:'+k)}:await pack(k,parts.slim)])
    }
    // Photos commit in the same transaction as the records naming them.
    for(const [id,sealed] of added)packed.push(['media:'+id,sealed])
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
      tx.oncomplete=()=>{
        revision++
        for(const id of added.keys())savedMedia.add(id)
        for(const [k,v] of packed)if(v===undefined&&k.startsWith('media:'))savedMedia.delete(k.slice(6))
        resolve()
      }
      tx.onabort=()=>reject(tx.error||Error('داده‌های پنجره دیگر حفظ شد. صفحه را دوباره باز کن.'))
    })
  }
  async function activate(bundle,header,rows=[]){
    keys=bundle
    revision=await raw('revision')||0
    savedMedia=new Set((await keysOf('media:')).map(key=>key.slice(6)))
    openedSplit=(await raw('workspace'))?.v===3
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
    const snapshot=new Snapshot(state)
    return enqueue(async()=>{
      const rows=[['workspace',snapshot]]
      const hour=Math.floor(Date.now()/3600000)
      const hourly=await read('backup-hour')!==hour
      if(hourly){
        const previous=await readSlim('workspace')
        if(previous)rows.push(['hourly:'+hour%3,{data:previous,at:Date.now()}],['backup-hour',hour])
      }
      const stored=await raw('workspace')
      if(stored&&stored.v!==3&&snapshot.parts.refs.size)await keepOriginal(stored)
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
      // Housekeeping only: a failure here must never block saving.
      if(hourly)await sweep().catch(()=>{})
    })
  }
  // The untouched pre-split record stays until a later session has opened the
  // split one successfully (see sweep).
  function keepOriginal(value){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('records','readwrite')
      tx.objectStore('records').put(value,'original-workspace')
      tx.oncomplete=resolve
      tx.onabort=()=>reject(tx.error||Error('نسخه پشتیبان پیش از انتقال عکس‌ها ذخیره نشد.'))
    })
  }
  // Drop photos no remaining record names. Any unreadable record aborts it.
  async function sweep(){
    const used=new Set()
    for(const key of await keysOf('')){
      if(/^(?:media:|sticker:|pref:|header$|revision$|remembered-keys$|original-workspace$|private:)/.test(key))continue
      media.hashes(await readSlim(key),used)
    }
    const unused=[...savedMedia].filter(id=>!used.has(id))
    const rows=unused.map(id=>['media:'+id,undefined])
    if(openedSplit&&await raw('original-workspace'))rows.push(['original-workspace',undefined])
    if(!rows.length)return
    await persist(rows)
    for(const id of unused){mediaIds.delete(mediaTexts.get(id));mediaTexts.delete(id)}
  }
  async function backup(state,remote){
    await assertCurrent()
    const previous=await readSlim('before-sync')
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
  return {mediaHash,mediaText:async id=>{await loadMedia([id]);return mediaTexts.get(id)},driveSession,resume,init,activate,wipe,read,write,entries,remove:key=>write(key,undefined),save,flush,assertCurrent,backup,
    load:()=>read('workspace'),pref:key=>prefs.get(key)??null,setPref,delPref:key=>setPref(key,undefined),
    saveKeys:header=>persist([],header),deviceId:()=>keys.device,get keys(){return keys}}
})()
