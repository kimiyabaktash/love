import { HAFEZ_FALS, dailyHafezIndex, tehranDateKey } from '../tabs/home/poems.js'
import { SkyHomeCard } from '../tabs/sky/sky.js'
// Draft fields and validation stay inside each feature.
import { records } from './session.js'
import { SectionArt } from './ui/section.js'

export function setupFeatures() {
  Kimia.define('sky', out => Object.assign(out, { SkyHomeCard }))
  Kimia.define('poems', out => Object.assign(out, { HAFEZ_FALS, dailyHafezIndex, tehranDateKey }))
  Kimia.define('components/SectionArt', exports => Object.assign(exports, { default:SectionArt }))
}

export function useWorkspace(section, setSection) {
  const local=window.KimiaLocal, drive=window.KimiaDrive
  const {normalizeState,initial}=Kimia.get('app/helpers')
  const {mergeStates,stampChanges,restoreBackup}=Kimia.get('lib/sync-merge')
  const {stampPresence,PRESENCE_STAMP_MS}=Kimia.get('lib/presence')
  const pair=window.Couple
  const profile=pair?.self==='man'?'Ramin':'Kimia'
  const [language,setLanguage] = ViewState.state(()=>local.pref('language')==='en'?'en':'fa')
  const changeLanguage=value=>{if(value==='fa'||value==='en'){local.setPref('language',value);setLanguage(value)}}
  const onboardingStep=pair?'':'names'
  const [data,update] = ViewState.state(() => window.KimiaLoadedState ? drive.preserveRecords(window.KimiaLoadedState,normalizeState(window.KimiaLoadedState)) : normalizeState({ ...initial, ...records }))
  const latest=ViewState.ref(data)
  const lock=ViewState.ref(false)
  const [storageError,setStorageError]=ViewState.state('')
  const [online,setOnline]=ViewState.state(()=>navigator.onLine)
  const [driveSession,setDriveSession]=ViewState.state(()=>UsGoogle.active())
  const [googleReady,setGoogleReady]=ViewState.state(false)
  const [cacheStatus,setCacheStatus]=ViewState.state(()=>window.usCacheStatus||'')
  const [driveStatus,setDriveStatus]=ViewState.state(()=>UsGoogle.active()?'نشست گوگل فعال است.':UsGoogle.linked()?'نشست گوگل تمام شده است؛ در حال اتصال دوباره…':'هنوز متصل نشده است.')
  const [driveError,setDriveError]=ViewState.state('')
  const [syncing,setSyncing]=ViewState.state(false)
  const [syncKind,setSyncKind]=ViewState.state(null)
  const [lastSynced,setLastSynced]=ViewState.state(null)
  const [needsSync,setNeedsSync]=ViewState.state(true)
  const [autoUpload,writeAutoUpload]=ViewState.state(()=>local.pref("drive-auto-upload")!==false)
  function setAutoUpload(value){
    local.setPref('drive-auto-upload',Boolean(value))
    writeAutoUpload(Boolean(value))
  }
  const [nextUploadAt,setNextUploadAt]=ViewState.state(0)
  const [showSyncLog,setShowSyncLog]=ViewState.state(false)
  const [syncLogs,setSyncLogs]=ViewState.state([])
  const registration=ViewState.ref(null)
  async function registerPair(payload){
    if(lock.current||pair)throw Error('ثبت قبلاً انجام شده است.')
    const {action,self,names,nonce,confirmed}=payload
    if(action==='pairStart'){
      registration.current={self,names,nonce:crypto.randomUUID(),step:1}
      return registration.current.nonce
    }
    const draft=registration.current
    if(!draft||nonce!==draft.nonce||draft.self!==self||!drive.equal(names,draft.names))throw Error('اطلاعات تأیید نشد.')
    if(action!=='pairCommit'||draft.step!==1||!confirmed)throw Error('تأیید نهایی لازم است.')
    lock.current=true;setSyncing(true)
    try{
      const identity=window.validatePair({...names,self,id:crypto.randomUUID()})
      await local.save(latest.current,{identity})
      if(UsGoogle.active()){
        try{
          const registered=await UsCloud.identity(UsGoogle,local.keys,identity,true)
          if(!drive.equal(identity,registered))throw Error('ثبت ابری تأیید نشد.')
          await local.write('cloud-linked',true)
          const head=await UsCloud.publish(UsGoogle,local,identity,latest.current,null)
          await local.save(latest.current,{head,baseline:latest.current})
        }catch(e){window.alert('ثبت محلی انجام شد. برای تکمیل ثبت در تنظیمات دوباره به گوگل وصل شو. '+e.message)}
      }
      await local.flush()
      location.reload()
    }finally{lock.current=false;setSyncing(false);flushPendingWrites()}
  }
  ViewState.watch(()=>{
    const fail=()=>setStorageError('ذخیره محلی ناموفق بود. قبل از خروج پشتیبان بگیر.')
    const cache=()=>setCacheStatus(window.usCacheStatus||'')
    window.addEventListener('us-storage-error',fail);window.addEventListener('us-cache',cache)
    return ()=>{window.removeEventListener('us-storage-error',fail);window.removeEventListener('us-cache',cache)}
  },[])
  function commit(value){
    latest.current=value
    update(value)
    setNeedsSync(true)
    local.save(value).then(()=>setStorageError('')).catch(()=>setStorageError('ذخیره محلی ناموفق بود. پیش از خروج پشتیبان رمزگذاری‌شده بگیر؛ همگام‌سازی متوقف است.'))
  }
  ViewState.watch(()=>{
    const updateOnline=()=>setOnline(navigator.onLine)
    window.addEventListener('online',updateOnline)
    window.addEventListener('offline',updateOnline)
    // Renew the hour-long Google grant before it lapses (and on return to
    // the app); only fall back to the sign-in button when silent renewal
    // is not possible.
    const check=()=>{
      if(driveSession&&navigator.onLine&&!document.hidden)void UsGoogle.renew().then(ok=>{
        if(ok)setDriveSession(true)
        else if(!UsGoogle.active()){
          setDriveSession(false)
          setDriveStatus('مجوز گوگل پایان یافت؛ با اولین لمس خودش بدون انتخاب حساب وصل می‌شود.')
        }
      })
    }
    const timer=setInterval(check,10000)
    document.addEventListener('visibilitychange',check)
    return()=>{window.removeEventListener('online',updateOnline);window.removeEventListener('offline',updateOnline);document.removeEventListener('visibilitychange',check);clearInterval(timer)}
  },[driveSession,autoUpload])
  const [syncNotice,setSyncNotice] = ViewState.state('')
  ViewState.watch(()=>{
    if (!syncNotice) return
    const timer = window.setTimeout(()=>setSyncNotice(''),3500)
    return ()=>window.clearTimeout(timer)
  },[syncNotice])
  const [sharedTab,setSharedTab] = ViewState.state('letters')
  const [calendarTab,setCalendarTab] = ViewState.state('events')
  const [loveTab,setLoveTab] = ViewState.state('cards')
  const [workDayView,setWorkDayView] = ViewState.state('programs')
  const [openMailbox,setOpenMailbox] = ViewState.state(null)
  const [moodTab,setMoodTab] = ViewState.state('mine')
  const [periodCycles,writePeriodCycles] = ViewState.state(()=>{
    try{const value=JSON.parse(local.pref('private-period-cycles')||'[]');return Array.isArray(value)?value:[]}catch{return []}
  })
  const setPeriodCycles=write=>writePeriodCycles(old=>{
    const next=typeof write==='function'?write(old):write
    if(!local.setPref('private-period-cycles',JSON.stringify(next))){setStorageError('ذخیره چرخه خصوصی ناموفق بود.');window.alert('ذخیره چرخه خصوصی ناموفق بود. قبل از خروج پشتیبان بگیر.')}
    return next
  })
  const tr = (fa,en) => language === 'fa' ? fa : en
  // Writes tapped during a sync used to be dropped while the form still
  // closed and cleared, so a new song/event vanished and had to be typed
  // again. Queue them instead and apply them on the merged state the
  // moment the sync lock releases.
  const pendingWrites=ViewState.ref([])
  function flushPendingWrites(){
    if(lock.current||!pendingWrites.current.length)return
    const writes=pendingWrites.current;pendingWrites.current=[]
    for(const write of writes){
      const old=latest.current
      const next=typeof write==='function'?write(old):write
      if(next!==old)commit(stampChanges(old,next))
    }
  }
  function setData(write){
    if(onboardingStep){setSyncNotice(tr('ابتدا راه‌اندازی را تمام کن.','Finish setup first.'));return}
    if(lock.current){pendingWrites.current.push(write);setSyncNotice(tr('همگام‌سازی در جریان است؛ ثبتت نگه داشته شد و بلافاصله بعدش ذخیره می‌شود.','Syncing now; your entry is kept and saved right after.'));return}
    const old=latest.current
    const next=typeof write==='function'?write(old):write
    if(next!==old)commit(stampChanges(old,next))
  }
  // Presence: stamp only this device owner's profile on entry, on
  // return to the app and periodically while it stays open. The stamp
  // is saved locally without re-rendering (so typing is never
  // disturbed) and travels with the next regular sync; syncWithDrive
  // re-stamps right before it reads the state, so an upload always
  // carries a fresh time. Presence alone never marks the app unsaved.
  function stampOwnPresence(){
    if(!pair||onboardingStep||document.hidden)return
    const old=latest.current
    const seen=old.presence?.[profile]
    if(seen&&Date.now()-new Date(seen).getTime()<30000)return
    const next=stampPresence(old,profile,new Date().toISOString())
    if(next===old)return
    latest.current=next
    local.save(next).catch(()=>{})
  }
  ViewState.watch(()=>{
    if(!pair)return
    stampOwnPresence()
    const timer=setInterval(stampOwnPresence,PRESENCE_STAMP_MS)
    document.addEventListener('visibilitychange',stampOwnPresence)
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',stampOwnPresence)}
  },[])
  async function loginGoogle(){
    if(lock.current)return
    setDriveError('')
    try{
      if(!googleReady){
        await UsGoogle.prepare()
        setGoogleReady(true)
      }
      // A remembered account reconnects with its hint and no account
      // chooser; the picker is only for a device that never linked one.
      if(!(UsGoogle.linked()&&await UsGoogle.renew(true,true))){
        await UsGoogle.login()
        await UsGoogle.remember(local)
      }
      setDriveSession(true)
      setDriveStatus('نشست گوگل فعال است.')
      await syncWithDrive(true,'download')
    }catch(e){setDriveError(e.message);setDriveSession(UsGoogle.active())}
  }
  const [introQueue,setIntroQueue]=ViewState.state([])
  const introVideo=introQueue[0]||null
  const [replayVideo,setReplayVideo]=ViewState.state(null)
  const [introAlbum,setIntroAlbum]=ViewState.state([])
  const [videoNotice,setVideoNotice]=ViewState.state('')
  const videoChecking=ViewState.ref(false)
  const seenVideoIds=()=>{
    try{const ids=JSON.parse(local.pref('intro-video-seen-ids')||'[]');if(Array.isArray(ids))return ids}catch{}
    const legacy=local.pref('intro-video-seen');return legacy?[legacy]:[]
  }
  // Ids of due, unseen films confirmed on an earlier check. Remembering
  // them lets the loading page appear at once on the next entry, while
  // an entry with nothing registered never shows it at all.
  const pendingVideoIds=()=>{
    try{const ids=JSON.parse(local.pref('intro-video-pending-ids')||'[]');if(Array.isArray(ids))return ids}catch{}
    return []
  }
  const [introPending,setIntroPending]=ViewState.state(()=>pendingVideoIds())
  const rememberPending=ids=>{
    setIntroPending(ids)
    local.setPref('intro-video-pending-ids',JSON.stringify(ids))
  }
  async function checkIntroVideos(){
    if(!pair||!UsGoogle.active()||videoChecking.current)return
    videoChecking.current=true
    try{
      const seen=new Set([...seenVideoIds(),...await UsIntroVideo.seenIds(UsGoogle,pair).catch(()=>[])])
      // Every intro film plays exactly once for the partner, even ones
      // saved with the old repeat-every-entry option.
      const files=UsIntroVideo.dueUnseen(await UsIntroVideo.queue(UsGoogle,pair),seen)
      // Only now, with a due film confirmed, may the loading page gate
      // the tabs while it downloads; no film means no loading page.
      rememberPending(files.map(f=>f.id))
      for(const file of files){
        const found=await UsIntroVideo.fetchOne(UsGoogle,local.keys,file)
        setIntroQueue(old=>old.some(v=>v.id===found.id)?old:[...old,{id:found.id,url:URL.createObjectURL(found.blob)}])
      }
      setIntroAlbum(await UsIntroVideo.album(UsGoogle,pair).catch(()=>[]))
    }catch{
      // A failed check/download must not trap the user behind the film
      // loading page; the next entry or visibility return retries.
      if(!introQueue.length)rememberPending([])
    }finally{videoChecking.current=false}
  }
  ViewState.watch(()=>{
    if(!pair||!driveSession)return
    checkIntroVideos()
    const visible=()=>{if(!document.hidden)checkIntroVideos()}
    document.addEventListener('visibilitychange',visible)
    return ()=>document.removeEventListener('visibilitychange',visible)
  },[driveSession])
  // Seen is recorded the moment playback starts, so closing or reloading
  // mid-film never makes it play again on the next entry.
  const markedSeen=ViewState.ref(new Set())
  function startIntroVideo(){
    if(!introVideo||markedSeen.current.has(introVideo.id))return
    markedSeen.current.add(introVideo.id)
    local.setPref('intro-video-seen-ids',JSON.stringify([...new Set([...seenVideoIds(),introVideo.id])]))
    if(UsGoogle.active())UsIntroVideo.markSeen(UsGoogle,local.keys,pair,introVideo.id).catch(()=>{})
  }
  function finishIntroVideo(){
    if(!introVideo)return
    URL.revokeObjectURL(introVideo.url)
    rememberPending(pendingVideoIds().filter(id=>id!==introVideo.id))
    setIntroQueue(old=>old.slice(1))
    // After the film, the app opens on its main page.
    if(introQueue.length<=1)setSection('home')
  }
  // The film loading page stands in for the tabs only while a due,
  // unseen film is known to exist or is waiting to play. With no film
  // registered the tabs load immediately and no loading page flashes.
  const introGate=UsIntroVideo.gateOpen({pair,driveSession,pendingIds:introPending,seenIds:seenVideoIds(),queueLength:introQueue.length})
  async function playAlbumVideo(item){
    if(!UsGoogle.active()){setVideoNotice('اول با گوگل وارد شو.');return}
    try{
      // The whole film downloads first; say so, or the tap looks broken.
      setVideoNotice('در حال آماده‌سازی فیلم… چند لحظه صبر کن.')
      const found=await UsIntroVideo.fetchOne(UsGoogle,local.keys,item)
      setReplayVideo({id:found.id,url:URL.createObjectURL(found.blob)})
      setVideoNotice('')
    }catch(e){setVideoNotice('پخش فیلم نشد: '+e.message)}
  }
  function finishReplayVideo(){
    if(replayVideo){URL.revokeObjectURL(replayVideo.url);setReplayVideo(null)}
  }
  async function uploadIntroVideo(file,options={}){
    if(!file)return false
    if(!UsGoogle.active()){setVideoNotice('اول با گوگل وارد شو تا ویدیو برای شریکت ذخیره شود.');return false}
    try{
      setVideoNotice('در حال ذخیره ویدیو…')
      await UsIntroVideo.upload(UsGoogle,local.keys,pair,file,options)
      setVideoNotice(options.showAt?'فیلم زمان‌بندی شد؛ تا وقتش نرسد طرف مقابل آن را نمی‌بیند.':'فیلم در آلبوم ذخیره شد؛ شریکت با ورودش آن را می‌بیند.');checkIntroVideos()
      return true
    }catch(e){setVideoNotice(e.message);return false}
  }
  async function deleteAlbumVideo(item){
    if(!UsGoogle.active()){setVideoNotice('اول با گوگل وارد شو.');return}
    try{
      await UsIntroVideo.removeOne(UsGoogle,local.keys,pair,item.id)
      rememberPending(pendingVideoIds().filter(id=>id!==item.id))
      if(replayVideo?.id===item.id)finishReplayVideo()
      setIntroAlbum(old=>old.filter(v=>v.id!==item.id))
      setVideoNotice('فیلم حذف شد.')
    }catch(e){setVideoNotice(e.message)}
  }
  async function removeIntroVideo(){
    if(!UsGoogle.active()){setVideoNotice('اول با گوگل وارد شو.');return}
    try{await UsIntroVideo.remove(UsGoogle,local.keys,pair);setVideoNotice('ویدیوهای دیده‌نشده‌ی تو لغو شدند؛ نسخه‌ی آلبوم می‌ماند.')}
    catch(e){setVideoNotice(e.message)}
  }
  async function exitDevice(){
    if(lock.current)return
    if(!window.confirm('از این دستگاه خارج شوی؟ اطلاعات این مرورگر پاک می‌شود و صندلی نقش تو آزاد می‌شود تا دستگاه بعدی بدون جایگزینی وارد شود.'))return
    if(!window.confirm('مطمئنی؟ اگر اطلاعات همگام‌نشده داری اول آپلود یا پشتیبان بگیر.'))return
    try{
      if(UsGoogle.active()&&pair)await UsCloud.releaseSeat(UsGoogle,local.keys,pair)
      else if(pair&&!window.confirm('نشست گوگل فعال نیست؛ صندلی آزاد نمی‌شود و دستگاه بعدی باید جایگزینی کند. باز هم خارج شوی؟'))return
      await local.wipe()
      location.reload()
    }catch(e){window.alert('خروج کامل نشد: '+e.message)}
  }
  async function disconnect(){
    setDriveSession(false)
    try{await UsGoogle.logout()}catch{setDriveError('حذف نشست ذخیره‌شده ممکن نشد. دسترسی را در حساب گوگل لغو کن.');return}
    setDriveStatus('نشست محلی گوگل بسته شد.')
  }
  async function syncWithDrive(showNotice=false,kind='download'){
    if(lock.current||!pair)return false
    if(!UsGoogle.active()){setDriveSession(false);return false}
    const upload=kind==='upload'
    lock.current=true;setSyncing(true);setSyncKind(upload?'upload':'download');setDriveError('')
    try{
      await local.assertCurrent()
      const linked=await local.read('cloud-linked')
      let identity=await UsCloud.identity(UsGoogle,local.keys,pair)
      if(!identity){
        if(linked||await local.read('cloud-head'))throw Error('مشخصات حساب قبلی پیدا نشد. حساب را بررسی کن.')
        if(!window.confirm('ثبت یک‌باره نام و نقش هر دو نفر در Drive حساب انتخاب‌شده؟ '+pair.woman+' / '+pair.man))throw Error('اتصال لغو شد.')
        identity=await UsCloud.identity(UsGoogle,local.keys,pair,true)
      }
      if(!drive.equal(identity,pair))throw Error('نقش دستگاه تأیید نشد.')
      const known=await local.read('cloud-head')
      const baseline=await local.read('drive-baseline')
      const editingRaw=latest.current
      const editing=document.hidden?editingRaw:stampPresence(editingRaw,profile,new Date().toISOString())
      const snapshot=drive.validate(editing)
      const clean=value=>drive.preserveRecords(value,drive.validate(normalizeState(value)))
      // Fork in Drive (both phones uploaded from one parent): back up the
      // local copy and every branch first, then merge branches against the
      // last synced baseline. A record edited on both sides stops here with
      // everything preserved; the merged result is published on upload as
      // one revision naming every fork tip as parent.
      const resolveFork=async branches=>{
        await local.backup(snapshot,branches)
        return branches.map(clean).reduce((merged,branch)=>clean(drive.combine(merged,branch,baseline&&clean(baseline),mergeStates)))
      }
      const remote=await UsCloud.read(UsGoogle,local.keys,pair,known,local,resolveFork)
      if(!remote.fork)await local.backup(snapshot,remote.data)
      const incoming=remote.data?clean(remote.data):null
      const next=incoming?clean(drive.combine(clean(snapshot),incoming,baseline&&clean(baseline),mergeStates)):clean(snapshot)
      if(!incoming&&!known&&upload&&!window.confirm('اولین نسخه رمزگذاری‌شده در این حساب ذخیره شود؟'))throw Error('ارسال لغو شد.')
      for(const image of remote.images){
        if(!await local.read('sticker:hash:'+image.hash))await local.write('sticker:hash:'+image.hash,image)
      }
      let head=remote.head
      const dirty=!drive.equal(next,incoming)
      // A fresher presence stamp alone is not an unsaved user edit:
      // it must ride uploads, but never flag the app as unsaved.
      const stripPresence=value=>value?{...value,presence:undefined}:value
      const dirtyContent=!drive.equal(stripPresence(next),stripPresence(incoming))
      if(upload&&(dirty||remote.fork))head=await UsCloud.publish(UsGoogle,local,pair,next,remote.head)
      const checkEdits=()=>{
        if(latest.current!==editingRaw&&!drive.equal(stripPresence(latest.current),stripPresence(editing)))throw Error('هنگام همگام‌سازی تغییر جدیدی ثبت شد. تغییرات محلی حفظ شدند.')
      }
      checkEdits()
      await local.save(next,{baseline:upload?next:incoming,head})
      if(!linked)await local.write('cloud-linked',true)
      checkEdits()
      latest.current=next;update(next);setNeedsSync(!upload&&(dirtyContent||remote.fork))
      setDriveSession(true);setLastSynced(new Date().toISOString())
      const msg=upload?'همگام‌سازی و بررسی نسخه انجام شد.':dirtyContent?'دریافت انجام شد. برای ارسال تغییرات آپلود را بزن.':'داده‌ها به‌روز هستند.'
      setDriveStatus(msg);setSyncLogs(old=>[{ok:true,kind,at:new Date().toISOString(),message:msg},...old].slice(0,30))
      if(showNotice)setSyncNotice(msg)
      return true
    }catch(error){
      setDriveError(error.message);setDriveStatus(UsGoogle.active()?'ورود گوگل برقرار است. همگام‌سازی انجام نشد.':'همگام‌سازی متوقف شد.')
      if(!UsGoogle.active())setDriveSession(false)
      if(showNotice)setSyncNotice(error.message)
      return false
    }finally{lock.current=false;setSyncing(false);setSyncKind(null);flushPendingWrites()}
  }
  const syncRef=ViewState.ref(syncWithDrive);syncRef.current=syncWithDrive
  ViewState.watch(()=>{
    if(!pair||!online||driveSession)return
    let cancelled=false
    local.read('cloud-linked').then(async cloudLinked=>{
      if(cancelled||(!cloudLinked&&!UsGoogle.linked()))return
      // Reconnect the remembered account on entry, no account chooser.
      // An explicit disconnect (optedOut) is never auto-reconnected.
      if(!UsGoogle.optedOut()&&await UsGoogle.renew(true)){
        if(!cancelled){setGoogleReady(true);setDriveSession(true);setDriveStatus('نشست گوگل فعال است.')}
        return
      }
      await UsGoogle.prepare()
      if(!cancelled){
        setGoogleReady(true)
        if(!UsGoogle.optedOut())setDriveStatus('نشست گوگل تمام شده است؛ با اولین لمس خودش بدون انتخاب حساب وصل می‌شود.')
      }
    }).catch(()=>{})
    return ()=>{cancelled=true}
  },[driveSession,online])
  // If the browser blocked the silent renewal popup on entry, reconnect on
  // the first natural tap anywhere in the app: the tap lets Google's popup
  // open and the remembered hint closes it again with no account chooser,
  // so she never has to tap her Gmail. Once per entry; an explicit
  // disconnect is never reconnected this way.
  ViewState.watch(()=>{
    if(!pair||!online||driveSession||!UsGoogle.linked()||UsGoogle.optedOut())return
    let cancelled=false
    const tap=()=>{
      document.removeEventListener('pointerdown',tap,true)
      void UsGoogle.renew(true,true).then(ok=>{
        if(cancelled||!ok)return
        setGoogleReady(true);setDriveSession(true);setDriveStatus('نشست گوگل فعال است.')
      })
    }
    document.addEventListener('pointerdown',tap,true)
    return ()=>{cancelled=true;document.removeEventListener('pointerdown',tap,true)}
  },[driveSession,online])
  ViewState.watch(()=>{
    if(!pair||!driveSession||!online)return
    let disposed=false
    const resume=async()=>{
      if(document.hidden||lock.current||!UsGoogle.active())return
      try{
        const linked=await local.read('cloud-linked')
        const head=linked&&await local.read('cloud-head')
        if(disposed||!linked||document.hidden||lock.current)return
        await syncRef.current(false,autoUpload&&head?'upload':'download')
      }catch(e){if(!disposed)setDriveError(e.message)}
    }
    void resume()
    document.addEventListener('visibilitychange',resume)
    // Presence rides this cadence: download at most every three
    // minutes and upload at most every four, inside the ten-minute
    // online window, so a partner who is in the app shows as online.
    const pull=setInterval(()=>void syncRef.current(false,'download'),180000)
    let push
    if(autoUpload){
      setNextUploadAt(Date.now()+240000)
      push=setInterval(()=>{
        setNextUploadAt(Date.now()+240000)
        void syncRef.current(false,'upload')
      },240000)
    }
    return ()=>{
      disposed=true
      document.removeEventListener('visibilitychange',resume)
      clearInterval(pull);clearInterval(push)
    }
  },[driveSession,autoUpload,online])
  function download(blob,name){
    const url=URL.createObjectURL(blob),a=document.createElement('a')
    a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  async function exportData(){
    const data=latest.current
    const privateStickers=await window.KimiaBackup.collectImages(local,data,UsVault.digest)
    const careLog=local.pref('session:us-care-log-private')
    await exportEncrypted({format:'us-private-v2',device:local.deviceId(),pair,data,periodCycles,privateStickers,careLog,
      head:await local.read('cloud-head'),baseline:await local.read('drive-baseline')},'us-private')
  }
  async function exportEncrypted(value,name){
    const archive=window.KimiaBackup.create({...value,createdAt:new Date().toISOString(),version:window.KimiaAppVersion})
    const encrypted=await UsVault.seal(local.keys.backup,'backup',await archive.arrayBuffer())
    const check=await UsAccess.readBackup(encrypted,local.keys)
    if(!drive.equal(check.data,value.data)||!drive.equal(check.privateStickers,value.privateStickers))throw Error('پشتیبان تأیید نشد.')
    download(encrypted,name+'-'+new Date().toISOString().slice(0,10)+'.usbackup')
  }
  async function exportHourly(){
    const list=(await local.entries('hourly:')).map(([,v])=>v).sort((a,b)=>b.at-a.at)
    if(!list.length)throw Error('هنوز نسخه خودکار محلی ساخته نشده است.')
    for(const item of list){
      if(!confirm('دریافت اطلاعات مشترک ذخیره‌شده در '+new Date(item.at).toLocaleString('fa-IR')+'؟'))continue
      const images=await KimiaBackup.collectImages({entries:async()=>[],read:local.read},item.data,UsVault.digest)
      return exportEncrypted({format:'us-hourly',pair,data:item.data,privateStickers:images},'us-auto')
    }
  }
  async function exportPreSync(){
    const item=await local.read('before-sync')
    if(!item)throw Error('هنوز پشتیبانی وجود ندارد.')
    await exportEncrypted({format:'us-before-sync',pair,data:item.state,remote:item.remote},'us-before-sync')
  }
  async function restoreData(file){
    if(lock.current||!file)return false
    const parsed=file.name.endsWith('.usbackup')?await UsAccess.readBackup(file,local.keys):
      file.name.endsWith('.us')?await UsCloud.unpack(local.keys,pair,file,UsGoogle.active()?UsGoogle:null,local):await window.KimiaBackup.read(file)
    if(parsed.pair&&!drive.equal(pair,parsed.pair))throw Error('پشتیبان خصوصی متعلق به این نقش نیست.')
    if(lock.current)return false
    if(!parsed||typeof parsed!=='object')throw Error('فایل پشتیبان نامعتبر است.')
    if(parsed.format==='us-couple-conflict-backup')throw Error('این فایل شامل دو نسخه است؛ برای بازیابی خودکار مناسب نیست.')
    const incoming=drive.validate(parsed.data??parsed)
    if(!window.confirm('رکوردهای فایل به اطلاعات فعلی اضافه می‌شوند. اگر بعداً آپلود کنی، با فضای مشترک همگام می‌شوند. ادامه می‌دهید؟'))return false
    lock.current=true;setSyncing(true)
    try{
      await local.backup(latest.current,incoming)
      const images=parsed.images&&file.name.endsWith(".us")?parsed.images:await window.KimiaBackup.unpackImages(parsed.privateStickers,incoming,UsVault.digest)
      const next=drive.validate(normalizeState(restoreBackup(latest.current,incoming)))
      drive.preserveRecords(latest.current,next)
      drive.preserveRecords(incoming,next)
      const oldCare=local.pref('session:us-care-log-private')
      if(parsed.careLog!=null){
        if(typeof parsed.careLog!=='string'||typeof JSON.parse(parsed.careLog)?.date!=='string')throw Error('گزارش خصوصی نامعتبر است.')
        if(oldCare&&oldCare!==parsed.careLog&&!window.confirm('گزارش مراقبت این دستگاه حفظ شود و سایر اطلاعات بازیابی شوند؟'))return false
      }
      const cycles=Kimia.get('lib/state-normalize').normalizePeriodCycles(parsed.periodCycles??[])
      if(parsed.periodCycles!=null&&(!Array.isArray(parsed.periodCycles)||cycles.length!==parsed.periodCycles.length||new Set(cycles.map(c=>c.id)).size!==cycles.length))throw Error('دادهٔ چرخه ناقص است.')
      const existing=new Map(periodCycles.map(c=>[c.id,c]))
      if(cycles.some(c=>existing.has(c.id)&&!drive.equal(c,existing.get(c.id)))&&!window.confirm('چرخه‌های هم‌نام متفاوت هستند. نسخه این دستگاه حفظ و فقط موارد جدید اضافه شوند؟'))return false
      const recovery={data:latest.current,periodCycles,careLog:oldCare}
      await local.save(next,{images,recovery})
      latest.current=next;update(next);setNeedsSync(true)
      const have=new Set(periodCycles.map(x=>x.id))
      const restored=[...periodCycles,...cycles.filter(x=>!have.has(x.id))]
      if(restored.length>periodCycles.length){
        if(!local.setPref('private-period-cycles',JSON.stringify(restored)))throw Error('داده مشترک برگشت اما ذخیره چرخه کامل نشد. فایل را نگه دار.')
        writePeriodCycles(restored)
      }
      if(!oldCare&&parsed.careLog&&!local.setPref('session:us-care-log-private',parsed.careLog))throw Error('ذخیره گزارش خصوصی کامل نشد. فایل را نگه دار.')
      await local.flush()
      return true
    }finally{lock.current=false;setSyncing(false);flushPendingWrites()}
  }
  ViewState.watch(() => {
    const html = document.documentElement
    html.lang = language
    html.dir = language === 'fa' ? 'rtl' : 'ltr'
    html.dataset.sectionTheme = ({
      dates:calendarTab === 'events' ? 'calendar' : calendarTab,
      mood:'mood', dreams:'dreams', memories:'album', fun:'questions', love:'letters', music:'music',
      money:'finance', shared:['shopping','home'].includes(sharedTab) ? 'finance' : sharedTab === 'trips' ? 'travel' : sharedTab === 'media' ? 'music' : openMailbox === 'future' ? 'time-capsule' : 'letters'
    })[section] || 'us'
  },[section,calendarTab,sharedTab,openMailbox,language])
  const props = {
    section,setSection,syncNotice,setSyncNotice,profile,language,changeLanguage,tr,data,setData,setDataRaw:setData,
    sharedTab,setSharedTab,calendarTab,setCalendarTab,loveTab,setLoveTab,moodTab,setMoodTab,
    periodCycles,setPeriodCycles,online,driveSession,googleReady,cacheStatus,lastSynced,syncing,driveStatus,driveError,
    loginGoogle,disconnect,exitDevice,introVideo,introGate,startIntroVideo,finishIntroVideo,replayVideo,finishReplayVideo,introAlbum,playAlbumVideo,uploadIntroVideo,removeIntroVideo,deleteAlbumVideo,videoNotice,syncWithDrive,storageError,needsSync,syncKind,autoUpload,setAutoUpload,nextUploadAt,
    showSyncLog,setShowSyncLog,syncLogs,onboardingStep,registerPair,restoreData,exportData,exportPreSync,exportHourly,
    workDayView,setWorkDayView,openMailbox,setOpenMailbox
  }
  const activity = Kimia.get('tabs/activity/model').useModel(props)
  const mood = Kimia.get('lib/state-normalize')
  const moodRecords = ViewState.memo(() => mood.normalizeMoods(data.moods).map(item => ({
    ...item,labels:mood.moodLabelsOf(item),options:mood.MOOD_OPTIONS
  })),[data.moods])
  const scores = mood.summarizeMoodRange(moodRecords, mood.moodPeriodRange('day'))
  return {...props,...activity,moodRecords,
    activities:activity.allActivities.filter(a=>a.author!==profile).slice(0,3),
    week:mood.buildMoodTrend(moodRecords,'week'),
    todayScore:scores.every(s=>s.score!==null) ? Math.round(scores.reduce((sum,s)=>sum+s.score,0)/2) : null
  }
}
