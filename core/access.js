// Existing v1 storage is opened for migration only. Never clear the old DB.
window.UsAccess=(()=>{
  async function migrate(legacy,rows,secret){
    const state=await legacy.load(),locked=await legacy.read('locked-pair')
    if(!state&&!locked)throw Error('داده قدیمی در این مرورگر نیست. فایل پشتیبان را از تنظیمات وارد کن.')
    if(!locked?.identity)throw Error('ابتدا ثبت دو نفر را در نسخه قدیمی کامل کن.')
    const identity=window.validatePair(locked.identity)

    rows.push(['locked-pair',identity])
    let imported=state
    if(secret.trim()){
      const config={url:locked.url,key:secret,deviceId:legacy.pref('device-id'),pairId:identity.id,profile:identity.self==='man'?'Ramin':'Kimia'}
      if(!config.deviceId)throw Error('شناسه قدیمی دستگاه در دسترس نیست.')
      const result=await KimiaDrive.sync(config,state||{moods:[]},{
        baseline:await legacy.read('drive-baseline'),merge:Kimia.get('lib/sync-merge').mergeStates,
        backup:async(local,remote)=>rows.push(['legacy-safety',{local,remote}]),
        checkIdentity:value=>{if(!KimiaDrive.equal(value,identity))throw Error('مشخصات نسخه قبلی متفاوت است.')}
      })
      imported=result.state
      const hashes=new Set((imported.stickerSends||[]).map(s=>s.imageHash).filter(Boolean))
      for(const hash of hashes){
        if(await legacy.read('sticker:hash:'+hash))continue
        const {data}=await KimiaDrive.call(config,{action:'stickerBlobGet',hash})
        if(!/^image\/(webp|png|gif|jpeg)$/.test(data.mime)||data.dataBase64.length>3000000)throw Error('تصویر نامعتبر است.')
        const blob=new Blob([Uint8Array.from(atob(data.dataBase64),c=>c.charCodeAt(0))],{type:data.mime})
        if(await UsVault.digest(blob)!==hash)throw Error('تصویر ناقص است.')
        rows.push(['sticker:hash:'+hash,{hash,blob,size:blob.size,mime:data.mime}])
      }
      const check=await KimiaDrive.call(config,{action:'pull'})
      if(check.rev!==result.rev||!KimiaDrive.equal(check.data,result.baseline))throw Error('داده قدیمی تغییر کرد. دوباره تلاش کن.')
    }
    if(imported)rows.push(['workspace',KimiaDrive.validate(imported)])
    for(const [k,v] of await legacy.entries('sticker:')){
      if(!v.blob||await UsVault.digest(v.blob)!==v.hash)throw Error('تصویر قبلی ناقص است.')
      rows.push([k,v])
    }
    for(const key of ['language','private-period-cycles','session:us-care-log-private','sky:us-sky-cities','sky:us-sky-methods']){
      const value=legacy.pref(key)
      if(value!==null)rows.push(['pref:'+key,value])
    }
    await legacy.assertCurrent()
  }
  async function importBackup(file,keys,rows){
    const data=await readBackup(file,keys)
    if(data.format!=='us-private-v2')throw Error('پشتیبان کامل رمزگذاری‌شده را انتخاب کن.')
    const pair=window.validatePair(data.pair)
    if(!confirm('بازیابی اطلاعات خصوصی '+pair[pair.self]+' روی این دستگاه؟'))throw Error('لغو شد.')
    rows.push(['locked-pair',pair],['workspace',KimiaDrive.validate(data.data)])
    const images=await KimiaBackup.unpackImages(data.privateStickers,data.data,UsVault.digest)
    for(const item of images)rows.push([item.id?'sticker:id:'+item.id:'sticker:hash:'+item.hash,item])
    if(Array.isArray(data.periodCycles))rows.push(['pref:private-period-cycles',JSON.stringify(data.periodCycles)])
    if(data.careLog)rows.push(['pref:session:us-care-log-private',data.careLog])
    if(data.head)rows.push(['cloud-head',data.head])
    if(data.baseline)rows.push(['drive-baseline',data.baseline])
    if(!/^[a-zA-Z0-9._-]{5,128}$/.test(data.device))throw Error('شناسه پشتیبان معتبر نیست.')
    return data.device
  }
  async function readBackup(file,keys){
    if(file.size>105000000)throw Error('حجم پشتیبان بیش از حد است.')
    const plain=await UsVault.open(keys.backup,'backup',file)
    return KimiaBackup.read(new Blob([plain]))
  }
  async function enter(){
    const local=window.SecureStore,legacy=window.KimiaLocal
    const header=await local.init()
    if(header&&await local.resume(header)){
      window.KimiaLocal=local
      KimiaBoot.ready()
      return
    }
    const root=document.getElementById('root')
    const form=document.createElement('form')
    form.className='profile-welcome-modal us-gate'
    const overlay=document.createElement('div')
    overlay.className='profile-welcome-overlay'
    overlay.append(form);root.textContent='';root.append(overlay)
    form.innerHTML=`
      <div class="profile-welcome-heart">♥</div>
      <h2>فضای خصوصی دو نفره</h2>
      <label>روش ورود<select name="mode"></select></label>
      <div data-part="key"><p>کلید بازیابی را جدا از گوشی و Drive نگه دار و فقط با شریکت در میان بگذار. بدون آن بازیابی روی دستگاه جدید ممکن نیست.</p>
      <code dir="ltr"></code></div>
      <label data-part="code">کلید بازیابی ۶۴ رقمی<input name="code" dir="ltr" autocomplete="off" spellcheck="false"></label>
      <label data-part="legacy">کلید اسکریپت قبلی برای دریافت یک‌باره از Drive، اختیاری<input name="old" type="password" autocomplete="off"></label>
      <label data-part="file">فایل پشتیبان خصوصی<input name="backup" type="file" accept=".usbackup"></label>
      <label>رمز محلی دستگاه، حداقل ۱۲ نویسه<input type="password" name="pass" autocomplete="off" required minlength="12"></label>
      <label data-part="again">تکرار رمز دستگاه<input type="password" name="again" autocomplete="off"></label>
      <label><input type="checkbox" name="remember" style="width:auto;min-height:0"> در این مرورگر وارد بمانم</label>
      <small>با فعال کردن این گزینه، هرکس به این مرورگر دسترسی داشته باشد می‌تواند اطلاعات اپ را بدون رمز ببیند.</small>
      <p data-status role="alert"></p>
      <button type="submit" class="primary-button">ادامه</button>
      <a href="./privacy.html" target="_blank" rel="noopener">حریم خصوصی</a><small data-cache></small>`
    const fields=form.elements,button=form.querySelector('button'),status=form.querySelector('[data-status]')
    const options=header?[['open','باز کردن آفلاین'],['reset','بازیابی رمز دستگاه']]:[
      ['new','ساخت فضای جدید آفلاین'],['google','ثبت فضای جدید با گوگل'],['join','ورود با گوگل برای دستگاه دوم'],['legacy','انتقال از نسخه قبلی همین مرورگر'],
      ['restore','بازیابی پشتیبان رمزگذاری‌شده']]
    for(const [id,text] of options)fields.mode.add(new Option(text,id))
    const secret=header?'':UsVault.recovery()
    const show=(key,visible)=>form.querySelector('[data-part="'+key+'"]').hidden=!visible
    let generation=0
    function render(){
      const mode=fields.mode.value,create=['new','legacy','google'].includes(mode),useGoogle=['google','join'].includes(mode),turn=++generation
      show('legacy',mode==='legacy');show('key',create);show('code',mode!=='open');show('again',mode!=='open');show('file',mode==='restore')
      form.querySelector('code').textContent=create?secret:''
      fields.code.value='';status.textContent=''
      button.textContent=useGoogle?'ورود با گوگل':'ادامه'
      button.disabled=useGoogle
      if(useGoogle)UsGoogle.prepare().then(()=>{if(turn===generation)button.disabled=false}).catch(error=>{if(turn===generation)status.textContent=error.message})
    }
    fields.mode.onchange=render
    const cache=()=>form.querySelector('[data-cache]').textContent=window.usCacheStatus||''
    window.addEventListener('us-cache',cache)
    render();cache();KimiaBoot.ready()
    await new Promise(resolve=>{
      form.onsubmit=async event=>{
        event.preventDefault()
        if(button.disabled)return
        button.disabled=fields.mode.disabled=true
        status.textContent='در حال بررسی…'
        try{
          const mode=fields.mode.value,password=fields.pass.value,code=fields.code.value.trim().toLowerCase()
          if(mode!=='open'&&password!==fields.again.value)throw Error('رمزها یکسان نیستند.')
          if(['new','legacy','google'].includes(mode)&&code!==secret)throw Error('کلید نمایش داده‌شده را ذخیره و دقیق وارد کن.')
          if(mode==='open')await local.activate(await UsVault.unlock(header,password))
          else if(mode==='reset'){
            const reset=await UsVault.reset(header,code,password)
            await local.activate(reset.bundle);await local.reset(reset.header)
          }else{
            if(mode==='join'||mode==='google')await UsGoogle.login()
            if(mode==='google'&&((await UsGoogle.list('pair')).length||(await UsGoogle.list('snapshot')).length))
              throw Error('این حساب قبلاً ثبت شده است. ورود دستگاه دوم یا بازیابی را انتخاب کن.')
            let result=await UsVault.create(code,password)
            const rows=[]
            if(mode==='legacy')await migrate(legacy,rows,fields.old.value)
            if(mode==='restore'){
              if(!fields.backup.files[0])throw Error('فایل پشتیبان را انتخاب کن.')
              const device=await importBackup(fields.backup.files[0],result.bundle,rows)
              result=await UsVault.create(code,password,device)
            }
            if(mode==='join'){
              const pair=await UsCloud.identity(UsGoogle,result.bundle,null)
              if(!pair)throw Error('دستگاه اول باید ابتدا اطلاعات را به Drive بفرستد.')
              const packet=await UsCloud.read(UsGoogle,result.bundle,pair)
              rows.push(['locked-pair',pair],['cloud-linked',true])
              if(packet.data){
                rows.push(['workspace',packet.data],['drive-baseline',packet.data],['cloud-head',packet.head])
                for(const item of packet.images)rows.push(['sticker:hash:'+item.hash,item])
              }
            }
            const staged=rows.find(([key])=>key==='workspace')
            if(staged){
              const clean=Kimia.get('app/helpers').normalizeState(staged[1])
              KimiaDrive.preserveRecords(staged[1],KimiaDrive.validate(clean))
            }
            await local.activate(result.bundle,result.header,rows)
          }
          try{await local.remember(fields.remember.checked)}
          catch{window.alert('تنظیم ورود ذخیره نشد. برای تغییر آن دوباره از تنظیمات اقدام کن.')}
          window.KimiaLocal=local
          window.removeEventListener('us-cache',cache)
          root.textContent='';resolve()
        }catch(e){UsGoogle.logout();status.textContent=e.message;button.disabled=fields.mode.disabled=false}
      }
    })
  }
  return {enter,readBackup}
})()
