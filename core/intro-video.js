// Partner intro video: encrypted in Drive, latest record per sender wins.
window.UsIntroVideo=(()=>{
  const partner=self=>self==='woman'?'man':'woman'
  async function latest(api,from){
    const files=(await api.list('video')).filter(f=>f.appProperties?.from===from)
      .sort((a,b)=>String(a.createdTime||'').localeCompare(String(b.createdTime||'')))
    return files[files.length-1]||null
  }
  async function upload(api,keys,pair,file,options={}){
    if(!file||!String(file.type).startsWith('video/'))throw Error('یک فایل ویدیویی انتخاب کن.')
    if(file.size>60000000)throw Error('ویدیو بزرگ است؛ حداکثر ۶۰ مگابایت.')
    const sealed=await UsVault.seal(keys.shared,'intro-video',await file.arrayBuffer())
    return api.create('video',sealed,{from:pair.self,mime:file.type,showAt:options.showAt||'',repeat:options.repeat==='every'?'every':'once'})
  }
  async function remove(api,keys,pair){
    const sealed=await UsVault.seal(keys.shared,'intro-video',new ArrayBuffer(0))
    return api.create('video',sealed,{from:pair.self,removed:'1'})
  }
  async function queue(api,pair){
    const files=(await api.list('video')).filter(f=>f.appProperties?.from===partner(pair.self))
      .sort((a,b)=>String(a.createdTime||'').localeCompare(String(b.createdTime||'')))
    const lastRemoved=files.map(f=>f.appProperties?.removed==='1').lastIndexOf(true)
    return files.slice(lastRemoved+1).filter(f=>!f.appProperties?.showAt||Date.parse(f.appProperties.showAt)<=Date.now())
  }
  async function album(api,pair){
    return (await api.list('video')).filter(f=>f.appProperties?.removed!=='1'&&
      (f.appProperties?.from===pair.self||!f.appProperties?.showAt||Date.parse(f.appProperties.showAt)<=Date.now()))
      .sort((a,b)=>String(b.createdTime||'').localeCompare(String(a.createdTime||'')))
      .map(f=>({id:f.id,from:f.appProperties?.from,createdTime:f.createdTime,mime:f.appProperties?.mime,showAt:f.appProperties?.showAt||'',repeat:f.appProperties?.repeat||'once'}))
  }
  async function fetchOne(api,keys,file){
    const plain=await UsVault.open(keys.shared,'intro-video',await api.download(file.id))
    return {id:file.id,blob:new Blob([plain],{type:file.appProperties?.mime||file.mime||'video/mp4'})}
  }
  async function fetchFor(api,keys,pair){
    const files=await queue(api,pair)
    return files.length?fetchOne(api,keys,files[files.length-1]):null
  }
  return {upload,remove,fetchFor,fetchOne,queue,album,latest}
})()
