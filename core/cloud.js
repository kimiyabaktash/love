// Each revision is immutable. Concurrent siblings are detected, never overwritten.
window.UsCloud=(()=>{
  const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true})
  const role=self=>self==='woman'?'man':'woman'
  function heads(files){
    const parents=new Set(files.map(x=>x.appProperties.parent))
    const tips=files.filter(x=>!parents.has(x.id))
    if(files.length&&tips.length!==1)throw Error('نسخه‌های هم‌زمان در Drive وجود دارند. هر دو نسخه حفظ شد. قبل از ادامه پشتیبان بگیر.')
    return tips[0]
  }
  async function seatHolders(api,keys,registered,source){
    const holders={[registered.self]:source.first}
    const seats=(await api.list('seat')).slice().sort((a,b)=>String(a.createdTime||'').localeCompare(String(b.createdTime||'')))
    for(const seat of seats){
      const seatRole=['woman','man'].includes(seat.appProperties?.role)?seat.appProperties.role:role(registered.self)
      holders[seatRole]=dec.decode(await UsVault.open(keys.identity,'seat',await api.download(seat.id)))
    }
    return holders
  }
  async function identity(api,keys,pair,allowCreate=false,entryMode='join'){
    const list=await api.list('pair')
    if(list.length>1)throw Error('چند ثبت هم‌زمان پیدا شد. عملیات متوقف شد.')
    if(!list.length){
      if(!allowCreate)return null
      if(!pair||(await api.list('snapshot')).length||(await api.list('seat')).length)throw Error('مشخصات قبلی پیدا نشد. برای جلوگیری از بازنویسی ثبت متوقف شد.')
      const data={...pair,first:keys.device}
      await api.create('pair',await UsVault.seal(keys.identity,'pair',enc.encode(JSON.stringify(data))))
      return identity(api,keys,pair)
    }
    const source=JSON.parse(dec.decode(await UsVault.open(keys.identity,'pair',await api.download(list[0].id))))
    const registered=window.validatePair(source)
    const holders=await seatHolders(api,keys,registered,source)
    const mine=['woman','man'].find(seatRole=>holders[seatRole]===keys.device)
    if(mine){
      const result={...registered,self:mine}
      if(pair&&!KimiaDrive.equal(pair,result))throw Error('حساب یا نقش دستگاه با ثبت قبلی یکسان نیست.')
      return result
    }
    if(pair)throw Error('این دستگاه دیگر صاحب این نقش نیست. برای جایگزینی، هنگام ورود گزینه جایگزینی دستگاه قبلی را انتخاب کن.')
    const claim=async seatRole=>{
      await api.create('seat',await UsVault.seal(keys.identity,'seat',enc.encode(keys.device)),{role:seatRole})
      return identity(api,keys,null)
    }
    const partner=role(registered.self)
    if(entryMode==='replace'){
      const occupied=[registered.self,partner].filter(seatRole=>holders[seatRole])
      for(const seatRole of occupied){
        if(window.confirm('این دستگاه جایگزین دستگاه '+registered[seatRole]+' شود؟ دستگاه قبلی دیگر همگام نمی‌شود.'))
          return claim(seatRole)
      }
      throw Error('اتصال لغو شد.')
    }
    if(!holders[partner]){
      if(window.confirm('ثبت این دستگاه برای '+registered[partner]+'؟'))return claim(partner)
      throw Error('اتصال لغو شد.')
    }
    throw Error('ظرفیت دو دستگاه پر است. برای جایگزینی دستگاه، هنگام ورود گزینه جایگزینی دستگاه قبلی را انتخاب کن.')
  }
  async function pack(local,pair,data,parent){
    KimiaDrive.validate(data)
    const attachments=await KimiaBackup.collectImages({entries:async()=>[],read:local.read},data,UsVault.digest)
    const plain=KimiaBackup.create({format:'us-shared-v2',id:pair.id,parent,data,attachments})
    const result=await KimiaBackup.read(plain)
    if(!KimiaDrive.equal(result.data,data))throw Error('آزمون بازیابی فایل ناموفق بود.')
    return UsVault.seal(local.keys.shared,'snapshot',await plain.arrayBuffer())
  }
  async function unpack(keys,pair,blob){
    if(blob.size>105000000)throw Error('حجم فایل نامعتبر است.')
    const plain=new Blob([await UsVault.open(keys.shared,'snapshot',blob)])
    const value=await KimiaBackup.read(plain)
    if(value.format!=='us-shared-v2'||value.id!==pair.id||value.attachments?.library?.length!==0)throw Error('فایل مربوط به این زوج نیست.')
    const data=KimiaDrive.validate(value.data)
    const images=await KimiaBackup.unpackImages(value.attachments,data,UsVault.digest)
    return {data,images,parent:value.parent}
  }
  async function read(api,keys,pair,known){
    const files=await api.list('snapshot')
    const tip=heads(files)
    if(known&&!files.some(x=>x.id===known))throw Error('نسخه قبلی در Drive پیدا نشد. عملیات متوقف شد.')
    if(!tip)return {head:null,data:null,images:[]}
    const packet=await unpack(keys,pair,await api.download(tip.id))
    if(packet.parent!==tip.appProperties.parent)throw Error('ترتیب نسخه‌ها معتبر نیست.')
    return {...packet,head:tip.id}
  }
  async function publish(api,local,pair,data,expected){
    const parent=expected||'root'
    const blob=await pack(local,pair,data,parent)
    await local.assertCurrent()
    if((heads(await api.list('snapshot'))?.id||null)!==expected)throw Error('نسخه تغییر کرد. دوباره دریافت کن.')
    const id=await api.create('snapshot',blob,{parent})
    if(heads(await api.list('snapshot'))?.id!==id)throw Error('ثبت نسخه تأیید نشد. دوباره دریافت کن.')
    return id
  }
  async function releaseSeat(api,keys,pair){
    const list=await api.list('pair')
    if(list.length!==1)throw Error('ثبت زوج پیدا نشد.')
    const source=JSON.parse(dec.decode(await UsVault.open(keys.identity,'pair',await api.download(list[0].id))))
    const registered=window.validatePair(source)
    const holders=await seatHolders(api,keys,registered,source)
    // Already released or replaced by another device: nothing to free,
    // and exiting must not disturb the current holder's seat.
    if(holders[pair.self]!==keys.device)return
    await api.create('seat',await UsVault.seal(keys.identity,'seat',enc.encode('')),{role:pair.self})
  }
  return {identity,read,publish,pack,unpack,heads,releaseSeat}
})()
