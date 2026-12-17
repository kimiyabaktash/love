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
  async function identity(api,keys,pair,allowCreate=false){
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
    const first=keys.device===source.first
    const result={...registered,self:first?registered.self:role(registered.self)}
    if(pair&&!KimiaDrive.equal(pair,result))throw Error('حساب یا نقش دستگاه با ثبت قبلی یکسان نیست.')
    if(!first){
      const seats=await api.list('seat')
      if(!seats.length){
        if(!window.confirm('ثبت این دستگاه برای '+result[result.self]+'؟'))throw Error('اتصال لغو شد.')
        await api.create('seat',await UsVault.seal(keys.identity,'seat',enc.encode(keys.device)))
        return identity(api,keys,result)
      }
      if(seats.length!==1||dec.decode(await UsVault.open(keys.identity,'seat',await api.download(seats[0].id)))!==keys.device)
        throw Error('ظرفیت دو دستگاه پر است. برای بازیابی از فایل پشتیبان استفاده کن.')
    }
    return result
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
  return {identity,read,publish,pack,unpack,heads}
})()
