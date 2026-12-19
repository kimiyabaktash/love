// Partner intro video: encrypted in Drive, latest record per sender wins.
window.UsIntroVideo=(()=>{
  const partner=self=>self==='woman'?'man':'woman'
  async function latest(api,from){
    const files=(await api.list('video')).filter(f=>f.appProperties?.from===from)
      .sort((a,b)=>String(a.createdTime||'').localeCompare(String(b.createdTime||'')))
    return files[files.length-1]||null
  }
  async function upload(api,keys,pair,file){
    if(!file||!String(file.type).startsWith('video/'))throw Error('یک فایل ویدیویی انتخاب کن.')
    if(file.size>60000000)throw Error('ویدیو بزرگ است؛ حداکثر ۶۰ مگابایت.')
    const sealed=await UsVault.seal(keys.shared,'intro-video',await file.arrayBuffer())
    return api.create('video',sealed,{from:pair.self,mime:file.type})
  }
  async function remove(api,keys,pair){
    const sealed=await UsVault.seal(keys.shared,'intro-video',new ArrayBuffer(0))
    return api.create('video',sealed,{from:pair.self,removed:'1'})
  }
  async function fetchFor(api,keys,pair){
    const file=await latest(api,partner(pair.self))
    if(!file||file.appProperties?.removed==='1')return null
    const plain=await UsVault.open(keys.shared,'intro-video',await api.download(file.id))
    return {id:file.id,blob:new Blob([plain],{type:file.appProperties?.mime||'video/mp4'})}
  }
  return {upload,remove,fetchFor,latest}
})()
