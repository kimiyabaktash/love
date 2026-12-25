// Same revision-guarded Apps Script protocol as the reference app.
// No OAuth token, account password or shared secret is stored here or logged.
window.KimiaDrive = (() => {
  const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value)
  const ignored=new Set(['syncMeta','lastSyncedAt','presence','silentMoments'])
  const dangerous=new Set(['__proto__','constructor','prototype'])
  const privateFields=new Set(['periodCycles','careLogLocal','driveKey','driveUrl','syncKey','accessToken','refreshToken','password','clientSecret'])
  function safeObject(value,depth=0) {
    if(depth>100) throw Error('Invalid data depth')
    if(Array.isArray(value)){for(const x of value)safeObject(x,depth+1);return}
    if(record(value))for(const [key,x] of Object.entries(value)){
      if(dangerous.has(key)||privateFields.has(key)||key==='careLog'||key==='privateStickers')throw Error('Invalid data key')
      safeObject(x,depth+1)
    }
  }
  function validate(state) {
    if(!record(state)||!Array.isArray(state.moods)||state.moods.some(row=>!record(row)))throw Error('ساختار اطلاعات دریافتی معتبر نیست.')
    safeObject(state)
    for(const [key,items] of Object.entries(state)){
      if(!Array.isArray(items)||/^deleted.*Ids$/.test(key)||!items.length)continue
      if(!items.every(record)){if(items.every(x=>typeof x==='string')&&key!=='moods')continue;throw Error('رکورد نامعتبر: '+key)}
      const ids=new Set()
      for(const item of items){
        if(!record(item)||typeof item.id!=='string'||!item.id||ids.has(item.id)||dangerous.has(item.id))throw Error('شناسه رکورد نامعتبر است.')
        ids.add(item.id)
      }
    }
    return state
  }
  function preserveRecords(source,result){
    for(const [key,rows] of Object.entries(source)){
      if(!Array.isArray(rows)||!rows.length||!rows.every(record))continue
      const ids=new Set((result[key]||[]).map(row=>row.id))
      if(rows.some(row=>!ids.has(row.id)))throw Error('تعداد یا شناسه رکوردها پس از خواندن تغییر کرد. عملیات متوقف شد: '+key)
    }
    return result
  }
  function endpoint(raw){
    const u=new URL(raw.trim())
    if(u.protocol!=='https:'||u.hostname!=='script.google.com'||u.username||u.password||u.port||!/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname))throw Error('آدرس کامل Web App گوگل باید به /exec ختم شود.')
    u.search='';u.hash=''
    return u.href
  }
  class Conflict extends Error {}
  async function call(config,payload,transport=fetch){
    const url=endpoint(config.url)
    if(!config.key.trim())throw Error('کلید مخفی را وارد کن.')
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000)
    try{
      const response=await transport(url,{method:'POST',mode:'cors',credentials:'omit',redirect:'follow',cache:'no-store',headers:{'Content-Type':'text/plain;charset=utf-8'},signal:controller.signal,body:JSON.stringify({...payload,key:config.key.trim(),deviceId:config.deviceId,profile:config.profile,pairId:config.pairId})})
      if(!response.ok)throw Error('پاسخ Google Apps Script ناموفق بود: '+response.status)
      let result
      try{result=await response.json()}catch{throw Error('پاسخ اسکریپت JSON نیست؛ آدرس و انتشار Web App را بررسی کن.')}
      if(!record(result)||typeof result.ok!=='boolean')throw Error('پاسخ اسکریپت معتبر نیست.')
      if(!result.ok){
        if(result.error==='pair_locked')throw Error('مشخصات قبلاً ثبت شده است. دوباره متصل شو.')
        if(result.error==='pair_retry')throw Error('نام‌ها یا زمان تأیید معتبر نیست. ثبت را از ابتدا شروع کن.')
        if(result.error==='pair_required')throw Error('ابتدا مشخصات قفل‌شده را از اسکریپت دریافت کن.')
        if(result.error==='conflict')throw new Conflict('Revision conflict')
        if(result.error==='unauthorized')throw Error('کلید مخفی اشتباه است.')
        if(result.error==='device_limit')throw Error('ظرفیت دو دستگاه پر است؛ صاحب اسکریپت باید دستگاه‌های قدیمی را مدیریت کند.')
        if(result.error==='sticker blob missing')throw Error('تصویر استیکر هنوز در Drive موجود نیست.')
        throw Error('اسکریپت درخواست را رد کرد؛ نسخه و تنظیمات اسکریپت را بررسی کن.')
      }
      return result
    }finally{clearTimeout(timer)}
  }
  // Same result as comparing canonical JSON, without serializing every photo.
  function equal(a,b){
    if(a===b)return true
    if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((item,i)=>equal(item??null,b[i]??null))
    if(record(a)&&record(b)){
      const keys=Object.keys(a).filter(key=>a[key]!==undefined)
      return keys.length===Object.keys(b).filter(key=>b[key]!==undefined).length&&
        keys.every(key=>b[key]!==undefined&&Object.hasOwn(b,key)&&equal(a[key],b[key]))
    }
    return JSON.stringify(a)===JSON.stringify(b)
  }
  const keyed=v=>Array.isArray(v)&&v.every(x=>record(x)&&typeof x.id==='string')
  // A concurrent edit/delete is not silently resolved by the old last-writer-wins
  // merge. Both copies are saved before this check and the sync is stopped.
  function conflicts(local,remote,base){
    if(!remote)return []
    const out=[]
    for(const key of new Set([...Object.keys(local),...Object.keys(remote)])){
      if(ignored.has(key)||/^deleted.*Ids$/.test(key))continue
      const a=local[key],b=remote[key],c=base?.[key]
      if(equal(a,b))continue
      if(keyed(a??[])&&keyed(b??[])&&(Array.isArray(a)||Array.isArray(b))){
        const lm=new Map((a||[]).map(x=>[x.id,x])),rm=new Map((b||[]).map(x=>[x.id,x])),bm=new Map((keyed(c)?c:[]).map(x=>[x.id,x]))
        for(const id of new Set([...lm.keys(),...rm.keys(),...bm.keys()])){
          const l=lm.get(id),r=rm.get(id),old=bm.get(id)
          if(equal(l,r))continue
          if(base){
            if(!equal(l,old)&&!equal(r,old))out.push(key+':'+id)
          }else{
            const edited=local.syncMeta?.modified?.[key]?.[id]||local.syncMeta?.deleted?.[key]?.[id]
            if(edited&&((r&&(l||local.syncMeta?.deleted?.[key]?.[id]))||(l&&remote.syncMeta?.deleted?.[key]?.[id])))out.push(key+':'+id)
          }
        }
      }else if(base ? !equal(a,c)&&!equal(b,c) : local.syncMeta?.fields?.[key]&&b!==undefined)out.push(key)
    }
    return out
  }
  function combine(local,remote,baseline,merge){
      const clashes=conflicts(local,remote,baseline)
      if(clashes.length)throw Error('تعارض اطلاعات در '+clashes.length+' رکورد/بخش؛ هر دو نسخه در پشتیبان محلی حفظ شدند. همگام‌سازی متوقف شد.')
      const merged=remote?validate(merge(remote,local)):local
      if(remote&&!baseline){
        // On first contact no common ancestor can prove which copy wins.
        for(const [key,rows] of Object.entries(local)){
          if(!keyed(rows)||!rows.length)continue
          const selected=new Map((merged[key]||[]).map(x=>[x.id,x]))
          for(const row of rows){
            if((key==='wheelItems'||key==='careIdeas')&&!local.syncMeta?.modified?.[key]?.[row.id])continue
            if(!equal(selected.get(row.id),row))
              throw Error('تعارض رکورد محلی در اولین اتصال: '+key)
          }
        }
        preserveRecords(remote,merged)
      }
      if(remote&&baseline){
        // Check one-sided changes against the selected merge result: a skewed clock must not erase a newer edit.
        for(const key of new Set([...Object.keys(local),...Object.keys(remote)])){
          if(ignored.has(key)||/^deleted.*Ids$/.test(key))continue
          const a=local[key],b=remote[key],c=baseline[key]
          if(keyed(a??[])&&keyed(b??[])&&(Array.isArray(a)||Array.isArray(b))){
            const maps=[a,b,c,merged[key]].map(v=>new Map((keyed(v)?v:[]).map(x=>[x.id,x])))
            for(const id of new Set([...maps[0].keys(),...maps[1].keys(),...maps[2].keys()])){
              const [l,r,o,m]=maps.map(map=>map.get(id))
              if(equal(l,r)){
                if(!equal(m,l))throw Error('حذف ناخواسته هنگام ادغام: '+key)
                continue
              }
              if(equal(l,o)&&r!==undefined&&!equal(m,r)||equal(r,o)&&l!==undefined&&!equal(m,l))throw Error('ادغام نسخه‌ها ممکن است یک ویرایش را حذف کند؛ ادغام متوقف شد.')
              if(o!==undefined&&equal(l,o)&&r===undefined&&remote.syncMeta?.deleted?.[key]?.[id]&&m!==undefined||o!==undefined&&equal(r,o)&&l===undefined&&local.syncMeta?.deleted?.[key]?.[id]&&m!==undefined)throw Error('تعارض زمان حذف؛ ادغام متوقف شد.')
            }
          }else if(key!=='quizResponses'&&((equal(a,c)&&b!==undefined&&!equal(merged[key],b))||(equal(b,c)&&a!==undefined&&!equal(merged[key],a))))throw Error('تعارض زمان ویرایش؛ ادغام متوقف شد.')
        }
      }
      return merged
  }
  async function sync(config,local,{upload=false,baseline=null,backup,merge,normalize=x=>x,beforePush,checkIdentity,transport=fetch}){
    validate(local)
    for(let i=0;i<4;i++){
      const pulled=await call(config,{action:'pull'},transport)
      if(typeof pulled.rev!=='string'||!/^\d+$/.test(pulled.rev)||!Object.hasOwn(pulled,'data'))throw Error('اسکریپت کنترل نسخه معتبر ندارد؛ آپلود متوقف شد.')
      checkIdentity?.(pulled.identity)
      const raw=pulled.data===null?null:validate(pulled.data)
      await backup(local,raw)
      const remote=raw===null?null:preserveRecords(raw,validate(normalize(raw)))
      if((baseline||pulled.rev!=='0')&&remote===null)throw Error('فایل مشترک Drive پیدا نشد؛ برای جلوگیری از بازنویسی ناخواسته همگام‌سازی متوقف شد.')
      const merged=combine(local,remote,baseline,merge)
      if(!upload)return {state:merged,baseline:remote,rev:pulled.rev}
      await beforePush?.(merged,remote)
      try{
        const state={...merged,lastSyncedAt:new Date().toISOString()}
        const pushed=await call(config,{action:'push',baseRev:pulled.rev,data:state},transport)
        if(typeof pushed.rev!=='string'||!/^\d+$/.test(pushed.rev)||BigInt(pushed.rev)<=BigInt(pulled.rev))throw Error('تأیید نسخه آپلود دریافت نشد؛ قبل از تلاش مجدد دریافت کن.')
        return {state,baseline:state,rev:pushed.rev}
      }catch(error){if(!(error instanceof Conflict))throw error}
    }
    throw Error('نسخه Drive هم‌زمان تغییر کرد؛ آپلود انجام نشد.')
  }
  return {combine,preserveRecords,endpoint,validate,conflicts,sync,call,equal}
})()
