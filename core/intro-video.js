// Partner intro video: encrypted in Drive, latest record per sender wins.
window.UsIntroVideo=(()=>{
  const partner=self=>self==='woman'?'man':'woman'
  const deletedIds=files=>new Set(files.filter(f=>f.appProperties?.deleted).map(f=>f.appProperties.deleted))
  async function latest(api,from){
    const files=(await api.list('video')).filter(f=>f.appProperties?.from===from&&!f.appProperties?.seen&&!f.appProperties?.deleted)
      .sort((a,b)=>String(a.createdTime||'').localeCompare(String(b.createdTime||'')))
    return files[files.length-1]||null
  }
  async function upload(api,keys,pair,file,options={}){
    if(!file||!String(file.type).startsWith('video/'))throw Error('یک فایل ویدیویی انتخاب کن.')
    if(file.size>60000000)throw Error('ویدیو بزرگ است؛ حداکثر ۶۰ مگابایت.')
    const sealed=await UsVault.seal(keys.shared,'intro-video',await file.arrayBuffer())
    return api.create('video',sealed,{from:pair.self,mime:file.type,showAt:options.showAt||'',repeat:'once'})
  }
  async function remove(api,keys,pair){
    const sealed=await UsVault.seal(keys.shared,'intro-video',new ArrayBuffer(0))
    return api.create('video',sealed,{from:pair.self,removed:'1'})
  }
  async function queue(api,pair){
    const all=await api.list('video'),gone=deletedIds(all)
    const files=all.filter(f=>f.appProperties?.from===partner(pair.self)&&!f.appProperties?.seen&&!f.appProperties?.deleted&&!gone.has(f.id))
      .sort((a,b)=>String(a.createdTime||'').localeCompare(String(b.createdTime||'')))
    const lastRemoved=files.map(f=>f.appProperties?.removed==='1').lastIndexOf(true)
    return files.slice(lastRemoved+1).filter(f=>!f.appProperties?.showAt||Date.parse(f.appProperties.showAt)<=Date.now())
  }
  async function album(api,pair){
    const all=await api.list('video'),gone=deletedIds(all)
    return all.filter(f=>f.appProperties?.removed!=='1'&&!f.appProperties?.seen&&!f.appProperties?.deleted&&!gone.has(f.id)&&
      (f.appProperties?.from===pair.self||!f.appProperties?.showAt||Date.parse(f.appProperties.showAt)<=Date.now()))
      .sort((a,b)=>String(b.createdTime||'').localeCompare(String(a.createdTime||'')))
      .map(f=>({id:f.id,from:f.appProperties?.from,createdTime:f.createdTime,mime:f.appProperties?.mime,showAt:f.appProperties?.showAt||'',repeat:f.appProperties?.repeat||'once'}))
  }
  // Seen is recorded in Drive, not only on this device, so the film plays
  // exactly once for the partner even after exit, re-entry or a new device.
  async function markSeen(api,keys,pair,filmId){
    const sealed=await UsVault.seal(keys.shared,'intro-video',new ArrayBuffer(0))
    return api.create('video',sealed,{from:pair.self,seen:filmId})
  }
  async function seenIds(api,pair){
    return new Set((await api.list('video'))
      .filter(f=>f.appProperties?.from===pair.self&&f.appProperties?.seen)
      .map(f=>f.appProperties.seen))
  }
  // Deleting a film writes a tombstone in Drive: it leaves both albums and
  // never plays at entry again.
  async function removeOne(api,keys,pair,filmId){
    const sealed=await UsVault.seal(keys.shared,'intro-video',new ArrayBuffer(0))
    return api.create('video',sealed,{from:pair.self,deleted:filmId})
  }
  async function fetchOne(api,keys,file){
    const plain=await UsVault.open(keys.shared,'intro-video',await api.download(file.id))
    return {id:file.id,blob:new Blob([plain],{type:file.appProperties?.mime||file.mime||'video/mp4'})}
  }
  async function fetchFor(api,keys,pair){
    const files=await queue(api,pair)
    return files.length?fetchOne(api,keys,files[files.length-1]):null
  }
  // Due films the partner has not seen yet; queue() already hides films
  // whose showAt is still in the future.
  const dueUnseen=(files,seen)=>files.filter(f=>!seen.has(f.id))
  // The film loading page may stand in for the tabs only once a due,
  // unseen film is actually known to exist for this partner (confirmed
  // by the Drive list, or remembered locally from an earlier check) or
  // is already downloaded and waiting to play. Checking alone, with no
  // film registered, never gates the app.
  const gateOpen=({pair,driveSession,pendingIds,seenIds:seen,queueLength})=>
    Boolean(pair&&driveSession&&(queueLength>0||pendingIds.some(id=>!seen.includes(id))))
  return {upload,remove,removeOne,fetchFor,fetchOne,queue,album,latest,markSeen,seenIds,dueUnseen,gateOpen}
})()
