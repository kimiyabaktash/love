// Each revision is immutable. Concurrent siblings (a fork) are merged into
// a new revision whose parent lists every fork tip, never overwritten.
window.UsCloud=(()=>{
  const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true})
  const role=self=>self==='woman'?'man':'woman'
  const parentIds=file=>String(file.appProperties?.parent||'').split(',').filter(Boolean)
  function tips(files){
    const parents=new Set(files.flatMap(parentIds))
    return files.filter(x=>!parents.has(x.id))
  }
  function heads(files){
    const found=tips(files)
    if(found.length>1)throw Error('نسخه‌های هم‌زمان در Drive وجود دارند. هر دو نسخه حفظ شد. قبل از ادامه پشتیبان بگیر.')
    return found[0]
  }
  const headKey=files=>tips(files).map(x=>x.id).sort().join(',')||null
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
  const mediaHash=text=>UsVault.digest(new Blob([text]))
  // Each photo is one encrypted Drive file, uploaded once. The snapshot names
  // it by hash, so a small edit no longer re-uploads every photo.
  async function uploadMedia(api,local,refs){
    const known={...await local.read('cloud-media')}
    const present=new Set((await api.list('media')).map(file=>file.id))
    const used={}
    for(const [text,{usMedia:hash}] of refs){
      if(!present.has(known[hash])){
        known[hash]=await api.create('media',await UsVault.seal(local.keys.shared,'media/'+hash,enc.encode(text)))
        // Remember each finished upload so an interrupted sync resumes here.
        await local.write('cloud-media',known)
      }
      used[hash]=known[hash]
    }
    return used
  }
  async function downloadMedia(api,keys,data,files,local){
    const hashes=UsMedia.hashes(data),texts=new Map()
    await UsMedia.pool(hashes,4,async hash=>{
      const saved=await local?.mediaText?.(hash)
      if(saved!==undefined){texts.set(hash,saved);return}
      if(typeof files?.[hash]!=='string')throw Error('فهرست عکس‌های نسخه ناقص است.')
      if(!api)throw Error('عکس‌های این فایل در Drive است؛ اول با گوگل وارد شو.')
      const text=dec.decode(await UsVault.open(keys.shared,'media/'+hash,await api.download(files[hash])))
      if(await mediaHash(text)!==hash)throw Error('یک عکس ناقص دریافت شد. دوباره تلاش کن.')
      texts.set(hash,text)
    })
    return UsMedia.join(data,texts)
  }
  async function pack(local,pair,data,parent,media){
    KimiaDrive.validate(data)
    const attachments=await KimiaBackup.collectImages({entries:async()=>[],read:local.read},data,UsVault.digest)
    const plain=KimiaBackup.create({format:media?'us-shared-v3':'us-shared-v2',id:pair.id,parent,data,attachments,...(media?{media}:{})})
    const result=await KimiaBackup.read(plain)
    if(!KimiaDrive.equal(result.data,data))throw Error('آزمون بازیابی فایل ناموفق بود.')
    return UsVault.seal(local.keys.shared,'snapshot',await plain.arrayBuffer())
  }
  // v3 = photos in separate files. An app that only knows v2 refuses it.
  async function unpack(keys,pair,blob,api,local){
    if(blob.size>105000000)throw Error('حجم فایل نامعتبر است.')
    const plain=new Blob([await UsVault.open(keys.shared,'snapshot',blob)])
    const value=await KimiaBackup.read(plain)
    if(!['us-shared-v2','us-shared-v3'].includes(value.format)||value.id!==pair.id||value.attachments?.library?.length!==0)throw Error('فایل مربوط به این زوج نیست.')
    const slim=KimiaDrive.validate(value.data)
    const data=value.format==='us-shared-v3'?await downloadMedia(api,keys,slim,value.media,local):slim
    const images=await KimiaBackup.unpackImages(value.attachments,data,UsVault.digest)
    return {data,images,parent:value.parent,media:value.media}
  }
  async function read(api,keys,pair,known,local,resolveFork){
    const files=await api.list('snapshot')
    const found=tips(files)
    const knownIds=known?String(known).split(',').filter(Boolean):[]
    if(knownIds.length&&!knownIds.every(id=>files.some(x=>x.id===id)))throw Error('نسخه قبلی در Drive پیدا نشد. عملیات متوقف شد.')
    if(!found.length)return {head:null,data:null,images:[]}
    if(found.length===1){
      const tip=found[0]
      // Nothing new on Drive: the verified copy of this revision is already here.
      const same=known===tip.id&&await local?.read('drive-baseline')
      if(same)return {head:tip.id,data:KimiaDrive.validate(same),images:[]}
      const packet=await unpack(keys,pair,await api.download(tip.id),api,local)
      if(packet.parent!==tip.appProperties.parent)throw Error('ترتیب نسخه‌ها معتبر نیست.')
      if(local&&packet.media)await local.write('cloud-media',{...await local.read('cloud-media'),...packet.media})
      return {...packet,head:tip.id}
    }
    // Fork: several concurrent tips (both phones uploaded from one parent).
    // Read every branch and let the caller merge them with its baseline and
    // local backup; a real record conflict there stops the sync with both
    // branches still preserved in Drive. Nothing is picked silently here.
    if(!resolveFork)throw Error('نسخه‌های هم‌زمان در Drive وجود دارند. هر دو نسخه حفظ شد. قبل از ادامه پشتیبان بگیر.')
    const branches=[],images=[],media={}
    for(const tip of found){
      const packet=await unpack(keys,pair,await api.download(tip.id),api,local)
      if(packet.parent!==tip.appProperties.parent)throw Error('ترتیب نسخه‌ها معتبر نیست.')
      branches.push(packet.data);images.push(...packet.images);Object.assign(media,packet.media||{})
    }
    const data=await resolveFork(branches)
    if(local&&Object.keys(media).length)await local.write('cloud-media',{...await local.read('cloud-media'),...media})
    return {head:found.map(x=>x.id).sort().join(','),fork:true,branches,data,images,media:Object.keys(media).length?media:undefined}
  }
  async function publish(api,local,pair,data,expected){
    const parent=expected||'root'
    const parts=await UsMedia.resolve(UsMedia.split(data),local.mediaHash||mediaHash)
    const media=parts.refs.size?await uploadMedia(api,local,parts.refs):undefined
    const blob=await pack(local,pair,parts.slim,parent,media)
    await local.assertCurrent()
    // expected is one tip id, or every fork tip id joined with commas; the
    // merge revision names them all as parents so the graph is single-tip.
    const expectedKey=expected?String(expected).split(',').filter(Boolean).sort().join(','):null
    if(headKey(await api.list('snapshot'))!==expectedKey)throw Error('نسخه تغییر کرد. دوباره دریافت کن.')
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
  return {identity,read,publish,pack,unpack,heads,tips,releaseSeat}
})()
