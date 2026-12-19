// Browser-only GIS token flow. Only the encrypted device store persists the short-lived grant.
window.UsGoogle=(()=>{
  const scopes=['drive.file','drive.appdata'].map(x=>'https://www.googleapis.com/auth/'+x)
  const root='https://www.googleapis.com/'
  let token='',expires=0,loading
  const active=()=>Boolean(token)&&Date.now()<expires
  let storage,sessionId=''
  function cookieId(){
    try{return document.cookie.match(/(?:^|; *)us_drive_id=([a-f0-9-]{36})(?:;|$)/)?.[1]||''}
    catch{return ''}
  }
  function setCookie(id){
    try{
      const path=new URL('.',document.baseURI).pathname
      const age=id?Math.ceil((expires-Date.now())/1000):0
      document.cookie='us_drive_id='+id+'; Path='+path+'; Max-Age='+age+'; Secure; SameSite=Strict'
    }catch{} // Storage-only fallback when cookies are disabled.
  }
  function clear(){token='';expires=0;sessionId=''}
  async function logout(){
    setCookie('')
    clear()
    if(storage)await storage.driveSession(null)
  }
  async function remember(local){
    storage=local
    if(!active())return
    sessionId=crypto.randomUUID()
    await local.driveSession({token,expires,client:window.US_GOOGLE_CLIENT_ID,sessionId})
    setCookie(sessionId)
  }
  async function restore(local){
    storage=local
    if(active())return
    const saved=await local.driveSession()
    if(!saved)return
    if(saved.client!==window.US_GOOGLE_CLIENT_ID||typeof saved.token!=='string'||
       !Number.isFinite(saved.expires)||saved.expires<=Date.now())return logout()
    const id=cookieId()
    // A stale cookie must not invalidate the authenticated device record.
    token=saved.token;expires=saved.expires
    sessionId=saved.sessionId||''
    if(sessionId&&id!==sessionId)setCookie(sessionId)
  }
  function prepare(){
    if(!window.US_GOOGLE_CLIENT_ID)return Promise.reject(Error('شناسه OAuth هنوز تنظیم نشده است.'))
    if(loading)return loading
    loading=new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='https://accounts.google.com/gsi/client'
      script.onload=()=>resolve()
      script.onerror=()=>{loading=null;reject(Error('اتصال به سرویس گوگل ممکن نیست.'))}
      document.head.append(script)
    })
    return loading
  }
  function login(){
    return new Promise((resolve,reject)=>{
      clear()
      const fail=()=>reject(Error('ورود لغو شد یا دسترسی به Drive تأیید نشد.'))
      const client=google.accounts.oauth2.initTokenClient({
        client_id:window.US_GOOGLE_CLIENT_ID,scope:scopes.join(' '),include_granted_scopes:false,
        error_callback:fail,callback:response=>{
          if(!response.access_token||!google.accounts.oauth2.hasGrantedAllScopes(response,...scopes))return fail()
          token=response.access_token;expires=Date.now()+Number(response.expires_in)*1000
          resolve()
        }
      })
      client.requestAccessToken({prompt:'select_account'})
    })
  }
  async function request(path,options={}){
    if(!active())throw Error('برای ادامه با گوگل وارد شو.')
    const url=new URL(path,root)
    if(url.origin!==new URL(root).origin||!/^\/(upload\/)?drive\/v3\//.test(url.pathname))throw Error('نشانی Drive نامعتبر است.')
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),120000)
    try{
      const res=await fetch(url,{...options,signal:ctrl.signal,credentials:'omit',cache:'no-store',
        headers:{...options.headers,Authorization:'Bearer '+token}})
      if(res.status===401)await logout()
      if(!res.ok)throw Error('درخواست Drive انجام نشد ('+res.status+'). نسخه محلی را حفظ کن.')
      return res
    }finally{clearTimeout(timer)}
  }
  async function list(kind){
    if(!['pair','seat','snapshot','folder','video'].includes(kind))throw Error('Invalid kind')
    const params=new URLSearchParams({spaces:['pair','seat'].includes(kind)?'appDataFolder':'drive',
      q:"trashed=false and appProperties has { key='usV2' and value='"+kind+"' }",
      pageSize:'1000',fields:'nextPageToken,incompleteSearch,files(id,appProperties,shared,createdTime)'})
    const files=[]
    do{
      const page=await (await request('drive/v3/files?'+params)).json()
      if(page.incompleteSearch||page.files.some(f=>f.shared))throw Error('فهرست ناقص است یا فایل اشتراک‌گذاری شده است.')
      files.push(...page.files)
      if(!page.nextPageToken)break
      params.set('pageToken',page.nextPageToken)
    }while(true)
    return files
  }
  async function download(id){
    if(!/^[\w-]+$/.test(id))throw Error('Invalid file id')
    const res=await request('drive/v3/files/'+id+'?alt=media')
    if(Number(res.headers.get('Content-Length'))>105000000)throw Error('فایل بزرگ است.')
    return res.blob()
  }
  async function folder(){
    const files=await list('folder')
    if(files.length)return files[0].id
    const res=await request('drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name:'Us · Encrypted backups',mimeType:'application/vnd.google-apps.folder',appProperties:{usV2:'folder'}})})
    return (await res.json()).id
  }
  async function create(kind,blob,properties={}){
    const hidden=kind==='pair'||kind==='seat'
    const meta={name:hidden?'us-'+kind+'.bin':'Us-'+new Date().toISOString().replaceAll(':','-')+'.us',
      parents:[hidden?'appDataFolder':await folder()],mimeType:'application/octet-stream',appProperties:{usV2:kind==='snapshot'?'pending':kind,...properties}}
    const init=await request('upload/drive/v3/files?uploadType=resumable&fields=id,shared',{
      method:'POST',headers:{'Content-Type':'application/json','X-Upload-Content-Type':meta.mimeType},body:JSON.stringify(meta)})
    const location=init.headers.get('Location')
    if(!location?.startsWith(root+'upload/drive/v3/files?'))throw Error('نشانی بارگذاری نامعتبر است.')
    const file=await (await request(location,{method:'PUT',headers:{'Content-Type':meta.mimeType},body:blob})).json()
    if(file.shared||await UsVault.digest(await download(file.id))!==await UsVault.digest(blob))
      throw Error('فایل بارگذاری‌شده تأیید نشد.')
    if(kind==='snapshot'){
      const published=await request('drive/v3/files/'+file.id+'?fields=id,appProperties',{method:'PATCH',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({appProperties:{usV2:kind,...properties}})})
      if((await published.json()).appProperties?.usV2!==kind)throw Error('نسخه تایید نشد.')
    }
    return file.id
  }
  return {remember,restore,prepare,login,active,logout,list,create,download}
})()
