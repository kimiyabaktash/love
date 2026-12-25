// Browser-only GIS token flow. Google access tokens live about an hour and
// this static app gets no refresh token, so the encrypted device store keeps
// the short-lived grant, a "linked" flag and the account's login_hint (its
// email, on this device only): when the token expires the app renews it with
// prompt:'none' + login_hint, which shows no account chooser at all, instead
// of forgetting the account and forcing a fresh sign-in every entry.
// prompt:'' alone still made Google show the account picker on phones with
// several accounts, because it did not know which account the app uses.
// Only an explicit logout (disconnect / exit device) clears the link,
// recorded as linked:false so auto-renewal never resurrects a session the
// user deliberately ended.
window.UsGoogle=(()=>{
  const scopes=['drive.file','drive.appdata'].map(x=>'https://www.googleapis.com/auth/'+x)
  const root='https://www.googleapis.com/'
  let token='',expires=0,loading,renewing,lastRenewAt=0
  let storage,sessionId='',hint='',linked=null // true: renew silently; false: opted out; null: unknown
  const active=()=>Boolean(token)&&Date.now()<expires
  const fresh=()=>active()&&expires-Date.now()>5*60*1000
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
  function clearToken(){token='';expires=0;sessionId=''}
  async function persist(){
    if(!storage){setCookie(active()?sessionId:'');return}
    if(active()){
      sessionId=crypto.randomUUID()
      await storage.driveSession({token,expires,client:window.US_GOOGLE_CLIENT_ID,sessionId,linked:true,hint})
      setCookie(sessionId)
    }else{
      // Keep only the link flag and hint, never an expired token.
      await storage.driveSession({client:window.US_GOOGLE_CLIENT_ID,linked,hint:linked?hint:''})
      setCookie('')
    }
  }
  async function logout(){
    linked=false
    hint=''
    clearToken()
    await persist()
  }
  // Learn which account this device uses, so Google can skip its account
  // picker on renewal. Best effort with the existing Drive scopes; a failure
  // keeps the previous hint and never blocks sign-in. Raw fetch on purpose:
  // request() would try to renew on a 401 and deadlock inside renew().
  async function learnHint(){
    try{
      const res=await fetch(root+'drive/v3/about?fields=user(emailAddress)',
        {credentials:'omit',cache:'no-store',headers:{Authorization:'Bearer '+token}})
      const email=res.ok?(await res.json())?.user?.emailAddress:''
      if(typeof email==='string'&&email.includes('@')&&email.length<=254)hint=email
    }catch{} // Offline or blocked: renewal falls back to the one-tap button.
  }
  async function remember(local){
    storage=local
    if(!active())return
    linked=true
    await learnHint()
    await persist()
  }
  async function restore(local){
    storage=local
    if(active())return
    const saved=await local.driveSession()
    if(!saved)return
    if(saved.client!==window.US_GOOGLE_CLIENT_ID)return logout()
    if(saved.linked===false&&!saved.token){linked=false;hint='';return}
    linked=Boolean(saved.linked||saved.token)
    hint=typeof saved.hint==='string'&&saved.hint.includes('@')&&saved.hint.length<=254?saved.hint:''
    if(typeof saved.token==='string'&&Number.isFinite(saved.expires)&&saved.expires>Date.now()){
      token=saved.token;expires=saved.expires;sessionId=saved.sessionId||''
      if(sessionId&&cookieId()!==sessionId)setCookie(sessionId)
      return
    }
    // Expired grant: drop the dead token but remember the account is linked
    // so renew() can reconnect without an account chooser.
    clearToken()
    await persist()
  }
  function prepare(){
    if(!window.US_GOOGLE_CLIENT_ID)return Promise.reject(Error('شناسه OAuth هنوز تنظیم نشده است.'))
    if(window.google?.accounts?.oauth2)return Promise.resolve()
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
  // choose:true forces the account picker, only for first registration /
  // joining a new device where picking the couple account matters.
  // silent:true is prompt:'none' — Google shows no screen at all and either
  // returns a token for the hinted, already-granted account or fails.
  // Otherwise prompt:'' + login_hint reuses that same account with no
  // chooser; it needs a user tap so the popup is not blocked.
  function login(options={}){
    return new Promise((resolve,reject)=>{
      const fail=()=>reject(Error('ورود لغو شد یا دسترسی به Drive تأیید نشد.'))
      const prompt=options.choose?'select_account':options.silent?'none':''
      const client=google.accounts.oauth2.initTokenClient({
        client_id:window.US_GOOGLE_CLIENT_ID,scope:scopes.join(' '),include_granted_scopes:false,
        prompt,...(!options.choose&&hint?{login_hint:hint}:{}),
        error_callback:fail,callback:response=>{
          if(!response.access_token||!google.accounts.oauth2.hasGrantedAllScopes(response,...scopes))return fail()
          token=response.access_token;expires=Date.now()+Number(response.expires_in)*1000
          linked=true
          resolve()
        }
      })
      client.requestAccessToken({prompt,...(!options.choose&&hint?{login_hint:hint}:{})})
    })
  }
  // Silent renewal of an expired / soon-to-expire grant. Best effort: a
  // blocked popup or a signed-out Google session resolves false and the
  // caller falls back to reconnecting on the user's next tap (gesture:true,
  // prompt:'' + hint, still no account chooser) or the sign-in button.
  // Attempts are cooled down so timers never spam Google popups.
  function renew(force=false,gesture=false){
    if(fresh())return Promise.resolve(true)
    if(linked===false||(linked===null&&!force))return Promise.resolve(false)
    // A tap during a silent attempt that the popup blocker stops still gets
    // its gesture attempt right after, while the tap activation lasts.
    if(renewing)return gesture?renewing.then(ok=>ok||renew(true,true)):renewing
    if(!force&&Date.now()-lastRenewAt<60000)return Promise.resolve(active())
    lastRenewAt=Date.now()
    renewing=(async()=>{
      try{
        await prepare()
        await login({silent:!gesture})
        if(storage)await remember(storage)
        return active()
      }catch{return false}finally{renewing=null}
    })()
    return renewing
  }
  async function request(path,options={},retried=false){
    if(!active()&&!await renew())throw Error('برای ادامه با گوگل وارد شو.')
    const url=new URL(path,root)
    if(url.origin!==new URL(root).origin||!/^\/(upload\/)?drive\/v3\//.test(url.pathname))throw Error('نشانی Drive نامعتبر است.')
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),120000)
    try{
      const res=await fetch(url,{...options,signal:ctrl.signal,credentials:'omit',cache:'no-store',
        headers:{...options.headers,Authorization:'Bearer '+token}})
      if(res.status===401){
        clearToken()
        if(!retried&&await renew(true))return request(path,options,true)
        await persist().catch(()=>{})
      }
      if(!res.ok)throw Error('درخواست Drive انجام نشد ('+res.status+'). نسخه محلی را حفظ کن.')
      return res
    }finally{clearTimeout(timer)}
  }
  async function list(kind){
    if(!['pair','seat','snapshot','folder','video','media'].includes(kind))throw Error('Invalid kind')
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
  return {remember,restore,prepare,login,renew,active,logout,list,create,download,
    linked:()=>linked===true,optedOut:()=>linked===false}
})()
