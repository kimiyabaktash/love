import { HAFEZ_FALS, dailyHafezIndex, tehranDateKey } from '../tabs/home/poems.js'
import { SkyHomeCard } from '../tabs/sky/sky.js'
// Draft fields and validation stay inside each feature.
import { records } from './session.js'
import { SectionArt } from './ui/section.js'

export function setupFeatures() {
  Kimia.define('sky', out => Object.assign(out, { SkyHomeCard }))
  Kimia.define('ornaments', out => Object.assign(out, { HAFEZ_ORNAMENTS: window.kimiaOrnaments }))
  Kimia.define('poems', out => Object.assign(out, { HAFEZ_FALS, dailyHafezIndex, tehranDateKey }))
  Kimia.define('components/SectionArt', exports => Object.assign(exports, { default:SectionArt }))
}

export function useWorkspace(section, setSection) {
  const local=window.KimiaLocal, drive=window.KimiaDrive
  const {normalizeState,initial}=Kimia.get('app/helpers')
  const {mergeStates,stampChanges,restoreBackup}=Kimia.get('lib/sync-merge')
  const [profile,setProfile] = ViewState.state(()=>local.pref('profile')==='Ramin'?'Ramin':'Kimia')
  const [language,setLanguage] = ViewState.state(()=>local.pref('language')==='en'?'en':'fa')
  const changeLanguage=value=>{if(value==='fa'||value==='en'){local.setPref('language',value);setLanguage(value)}}
  const [onboardingStep,setOnboardingStep]=ViewState.state(()=>!['Kimia','Ramin'].includes(local.pref('profile'))?'profile':local.pref('onboarded')?'':'drive')
  const [data,update] = ViewState.state(() => normalizeState(window.KimiaLoadedState || { ...initial, ...records }))
  const latest=ViewState.ref(data)
  const lock=ViewState.ref(false)
  const [storageError,setStorageError]=ViewState.state('')
  const [online,setOnline]=ViewState.state(()=>navigator.onLine)
  const [driveUrl,writeDriveUrl]=ViewState.state(()=>window.KimiaLoadedConnection?.url||local.pref('drive-url')||'')
  const [driveKey,writeDriveKey]=ViewState.state(()=>window.KimiaLoadedConnection?.key||'')
  const [rememberKey,setRememberKey]=ViewState.state(()=>Boolean(window.KimiaLoadedConnection))
  const [driveSession,setDriveSession]=ViewState.state(false)
  const [driveStatus,setDriveStatus]=ViewState.state('هنوز متصل نشده است.')
  const [driveError,setDriveError]=ViewState.state('')
  const [syncing,setSyncing]=ViewState.state(false)
  const [syncKind,setSyncKind]=ViewState.state(null)
  const [lastSynced,setLastSynced]=ViewState.state(null)
  const [needsSync,setNeedsSync]=ViewState.state(true)
  const [autoUpload,writeAutoUpload]=ViewState.state(false)
  function setAutoUpload(value){writeAutoUpload(Boolean(value));setNextUploadAt(value?Date.now()+420000:0)}
  const [nextUploadAt,setNextUploadAt]=ViewState.state(0)
  const [clock,setClock]=ViewState.state(Date.now())
  const [showSyncLog,setShowSyncLog]=ViewState.state(false)
  const [syncLogs,setSyncLogs]=ViewState.state([])
  function resetConnection(){setDriveSession(false);setAutoUpload(false);setLastSynced(null);setDriveStatus('نیاز به اتصال مجدد');setDriveError('')}
  function setDriveUrl(value){if(lock.current)return;writeDriveUrl(value);resetConnection()}
  function setDriveKey(value){if(lock.current)return;writeDriveKey(value);resetConnection()}
  async function forgetCredential(){if(lock.current)return;try{await local.forgetConnection();window.KimiaLoadedConnection=null;writeDriveKey('');setRememberKey(false);resetConnection()}catch{setDriveError('حذف کلید ذخیره‌شده ناموفق بود.')}}
  async function reuseOriginalDevice(){if(lock.current)return;try{await local.useOriginalDevice();setSyncNotice('شناسه دستگاه نسخه اصلی بدون تغییر آن کپی شد.')}catch(error){setDriveError(error.message)}}
  function chooseProfile(value){
    if(lock.current||!['Kimia','Ramin'].includes(value))return
    setProfile(value);local.setPref('profile',value)
    setOnboardingStep(local.pref('onboarded')?'':'drive')
  }
  function finishOnboarding(){local.setPref('onboarded','1');setOnboardingStep('')}
  function commit(value){
    latest.current=value
    update(value)
    setNeedsSync(true)
    local.save(value).then(()=>setStorageError('')).catch(()=>setStorageError('ذخیره محلی ناموفق بود. پیش از خروج پشتیبان JSON بگیر؛ همگام‌سازی متوقف است.'))
  }
  ViewState.watch(()=>{
    const updateOnline=()=>setOnline(navigator.onLine)
    window.addEventListener('online',updateOnline)
    window.addEventListener('offline',updateOnline)
    const timer=setInterval(()=>setClock(Date.now()),10000)
    return()=>{window.removeEventListener('online',updateOnline);window.removeEventListener('offline',updateOnline);clearInterval(timer)}
  },[])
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
  const [vaultUrls,setVaultUrls] = ViewState.state({})
  const [vaultHashUrls,setVaultHashUrls] = ViewState.state({})
  const [customStickers,setCustomStickers] = ViewState.state([])
  const vault=()=>Kimia.get('tabs/loveCards/sticker-vault')
  function registerImage(item,includeLibrary=true){
    const url=URL.createObjectURL(item.blob)
    setVaultHashUrls(old=>old[item.hash]?(URL.revokeObjectURL(url),old):{...old,[item.hash]:url})
    if(includeLibrary&&item.id){
      const libraryUrl=URL.createObjectURL(item.blob)
      setVaultUrls(old=>{if(old[item.id])URL.revokeObjectURL(old[item.id]);return {...old,[item.id]:libraryUrl}})
      if(item.custom||item.id.startsWith('custom-'))setCustomStickers(old=>[...old.filter(x=>x.id!==item.id),
        {id:item.id,owner:item.owner||profile,category:'romantic',emoji:'💗',labelFa:'تصویر من',labelEn:'My image',captionFa:'',captionEn:'',...item.custom}])
    }
  }
  ViewState.watch(()=>{
    let alive=true
    void Promise.all([local.entries('sticker:id:'),local.entries('sticker:hash:')]).then(([library,hashes])=>{if(alive){for(const [,item] of library)registerImage(item);for(const [,item] of hashes)registerImage(item,false)}}).catch(()=>setStorageError('خواندن کتابخانه محلی استیکر ناموفق بود.'))
    return()=>{alive=false}
  },[])
  async function handleVaultImport(files,kind){
    if(lock.current)return
    try{
      const input=Array.from(files||[])
      const items=kind==='pack'?(input[0]?await window.KimiaBackup.readStickers(input[0]):[]):input.map(blob=>({blob}))
      let count=0
      for(const entry of items){const item=await vault().prepareSticker(entry.blob,profile,entry);if(item){registerImage(item);count++}}
      if(count)setSyncNotice(count+' تصویر در کتابخانه این دستگاه ذخیره شد.')
    }catch{setSyncNotice('ورود تصاویر یا پک کامل نشد؛ موارد ذخیره‌شده باقی می‌مانند.')}
  }
  async function handleVaultDelete(id){
    if(lock.current||!window.confirm('تصویر از کتابخانه این دستگاه حذف شود؟'))return
    try{
      await vault().forgetSticker(id)
      setVaultUrls(old=>{const next={...old};if(next[id])URL.revokeObjectURL(next[id]);delete next[id];return next})
      setCustomStickers(old=>old.filter(s=>s.id!==id))
    }catch{setSyncNotice('حذف تصویر ناموفق بود.')}
  }
  async function handleVaultExport(){
    try{
      const items=await local.entries('sticker:id:')
      const blob=await window.KimiaBackup.exportStickers(items.map(([,item])=>item))
      download(blob,'private-stickers.zip')
      setSyncNotice('فایل ZIP خصوصی استیکرها ساخته شد.')
    }catch{setSyncNotice('ساخت فایل پشتیبان استیکر ناموفق بود.')}
  }
  async function blobBase64(blob){
    const bytes=new Uint8Array(await blob.arrayBuffer());let binary=''
    for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768))
    return btoa(binary)
  }
  async function syncStickerBlobs(config,state,upload,remote){
    const alreadyShared=new Set((remote?.stickerSends||[]).map(x=>x.imageHash))
    let missing=0
    const sends=new Map((state.stickerSends||[]).filter(x=>/^[a-f0-9]{64}$/.test(x.imageHash||'')).map(x=>[x.imageHash,x]))
    for(const [hash,send] of sends){
      if(upload&&alreadyShared.has(hash))continue
      try{
      const localImage=await local.read('sticker:hash:'+hash)
      if(upload){
        const has=await drive.call(config,{action:'stickerBlobHas',hash})
        if(has.data?.exists)continue
        if(!localImage?.blob||localImage.blob.size>2*1024*1024)throw Error('تصویر همراه یکی از استیکرها آماده آپلود نیست.')
        await drive.call(config,{action:'stickerBlobPut',hash,mime:localImage.mime,dataBase64:await blobBase64(localImage.blob)})
      }else{
        if(localImage){registerImage(localImage,false);continue}
        const reply=await drive.call(config,{action:'stickerBlobGet',hash})
        const {mime,dataBase64}=reply.data||{}
        if(!['image/webp','image/png','image/jpeg','image/gif'].includes(mime)||typeof dataBase64!=='string'||dataBase64.length>Math.ceil(2*1024*1024*4/3)+8)throw Error('تصویر دریافتی نامعتبر')
        const binary=atob(dataBase64),bytes=Uint8Array.from(binary,x=>x.charCodeAt(0)),blob=new Blob([bytes],{type:mime})
        if(blob.size>2*1024*1024||await vault().stickerHash(blob)!==hash)throw Error('هش تصویر نامعتبر')
        const item={hash,mime,blob,size:blob.size}
        await local.write('sticker:hash:'+hash,item);registerImage(item,false)
      }
      }catch(error){if(upload)throw error;missing++}
    }
    if(missing)throw Error('برخی تصاویر هنوز دریافت نشده‌اند.')
  }
  const [moodTab,setMoodTab] = ViewState.state('mine')
  const [periodCycles,writePeriodCycles] = ViewState.state(()=>{
    try{const value=JSON.parse(local.pref('private-period-cycles')||'[]');return Array.isArray(value)?value:[]}catch{return []}
  })
  const setPeriodCycles=write=>writePeriodCycles(old=>{
    const next=typeof write==='function'?write(old):write
    if(!local.setPref('private-period-cycles',JSON.stringify(next)))setStorageError('ذخیره چرخه خصوصی ناموفق بود.')
    return next
  })
  const tr = (fa,en) => language === 'fa' ? fa : en
  function setData(write){
    if(lock.current||onboardingStep){setSyncNotice(tr('ابتدا راه‌اندازی یا همگام‌سازی را تمام کن.','Finish setup or sync first.'));return}
    const old=latest.current
    const next=typeof write==='function'?write(old):write
    if(next!==old)commit(stampChanges(old,next))
  }
  function setShowProfileModal(open){if(open&&!lock.current)setOnboardingStep('profile')}
  async function syncWithDrive(showNotice=false,kind='download'){
    if(lock.current)return false
    if(!driveUrl.trim()||!driveKey.trim()){setDriveError('آدرس اسکریپت و کلید مخفی را در تنظیمات وارد کن.');return false}
    const upload=kind==='upload'&&driveSession
    lock.current=true;setSyncing(true);setSyncKind(upload?'upload':'download');setDriveError('')
    setDriveStatus(upload?'در حال آپلود…':'در حال دریافت…')
    try{
      const url=drive.endpoint(driveUrl)
      const binding=await local.read('drive-binding')
      if(binding&&binding!==url)throw Error('این فضای محلی به اسکریپت دیگری متصل است. برای جلوگیری از ترکیب داده‌ها اتصال متوقف شد.')
      await local.flush()
      const snapshot={...latest.current,presence:{...latest.current.presence,[profile]:new Date().toISOString()}}
      const config={url,key:driveKey,deviceId:local.deviceId(),profile}
      const baseline=binding?await local.read('drive-baseline'):null
      const result=await drive.sync(config,snapshot,{
        upload,baseline,backup:local.backup,merge:mergeStates,normalize:normalizeState,
        beforePush:async (state,remote)=>{
          await local.assertCurrent()
          await syncStickerBlobs(config,state,true,remote)
          await local.assertCurrent()
        }
      })
      const next=normalizeState(result.state)
      await local.save(next,{binding:url,baseline:result.baseline===null?null:normalizeState(result.baseline)})
      local.setPref('drive-url',url)
      latest.current=next;update(next);setNeedsSync(!upload&&!drive.equal(next,result.baseline));setStorageError('')
      setDriveSession(true);setLastSynced(new Date().toISOString());setNextUploadAt(Date.now()+420000)
      let msg=upload?'اطلاعات با موفقیت آپلود شد.':'اطلاعات Drive دریافت شد؛ برای ارسال تغییرات آپلود را بزن.'
      try{
        if(rememberKey&&!window.KimiaLoadedConnection){await local.rememberConnection(url,driveKey);window.KimiaLoadedConnection={url,key:driveKey}}
        else if(!rememberKey){await local.forgetConnection();window.KimiaLoadedConnection=null}
        else if(window.KimiaLoadedConnection.key!==driveKey){await local.rememberConnection(url,driveKey);window.KimiaLoadedConnection={url,key:driveKey}}
      }catch{msg+=' ذخیره امن کلید ممکن نشد.'}
      try{await syncStickerBlobs(config,next,false)}catch{msg+=' برخی تصاویر استیکر هنوز دریافت نشده‌اند.'}
      setDriveStatus(msg);setSyncLogs(old=>[{ok:true,kind:upload?'upload':'download',at:new Date().toISOString(),message:msg},...old].slice(0,30))
      if(showNotice)setSyncNotice(msg)
      return true
    }catch(error){
      const msg=error instanceof Error?error.message:'اتصال ناموفق بود.'
      setDriveError(msg);setDriveStatus('همگام‌سازی ناموفق');setAutoUpload(false)
      setSyncLogs(old=>[{ok:false,kind,at:new Date().toISOString(),message:msg},...old].slice(0,30))
      if(showNotice)setSyncNotice(msg)
      return false
    }finally{lock.current=false;setSyncing(false);setSyncKind(null)}
  }
  const syncRef=ViewState.ref(syncWithDrive);syncRef.current=syncWithDrive
  ViewState.watch(()=>{if(!window.KimiaLoadedConnection||onboardingStep||!navigator.onLine)return;const timer=setTimeout(()=>void syncRef.current(false,'download'),1500);return()=>clearTimeout(timer)},[])
  ViewState.watch(()=>{
    if(!driveSession||!driveKey||!online)return
    const timer=setInterval(()=>{void syncRef.current(false,'download')},300000)
    return()=>clearInterval(timer)
  },[driveSession,driveKey,online])
  ViewState.watch(()=>{
    if(!driveSession||!autoUpload||!driveKey||!online)return
    const timer=setInterval(()=>{void syncRef.current(false,'upload')},420000)
    return()=>clearInterval(timer)
  },[driveSession,autoUpload,driveKey,online])
  function download(blob,name){
    const url=URL.createObjectURL(blob),a=document.createElement('a')
    a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  async function exportData(){
    download(window.KimiaBackup.create({format:'us-couple-backup',version:window.KimiaAppVersion,createdAt:new Date().toISOString(),data:latest.current,periodCycles}),'us-backup-'+new Date().toISOString().slice(0,10)+'.zip')
  }
  async function exportPreSync(){
    const item=await local.read('before-sync')
    if(!item)throw Error('هنوز پشتیبان پیش از همگام‌سازی وجود ندارد.')
    download(window.KimiaBackup.create({format:'us-couple-conflict-backup',version:window.KimiaAppVersion,...item}),'us-before-sync.zip')
  }
  async function restoreData(file){
    if(lock.current||!file)return false
    const parsed=await window.KimiaBackup.read(file)
    if(lock.current)return false
    if(!parsed||typeof parsed!=='object')throw Error('فایل پشتیبان نامعتبر است.')
    if(parsed.format==='us-couple-conflict-backup')throw Error('این فایل شامل دو نسخه است؛ برای بازیابی خودکار مناسب نیست.')
    const incoming=drive.validate(parsed.data??parsed)
    if(!window.confirm('رکوردهای فایل به اطلاعات فعلی اضافه می‌شوند. اگر بعداً آپلود کنی، با فضای مشترک همگام می‌شوند. ادامه می‌دهید؟'))return false
    lock.current=true;setSyncing(true)
    try{
      await local.backup(latest.current,incoming)
      const next=normalizeState(restoreBackup(latest.current,incoming))
      await local.save(next);latest.current=next;update(next);setNeedsSync(true)
      if(Array.isArray(parsed.periodCycles)){
        const cycles=Kimia.get('lib/state-normalize').normalizePeriodCycles(parsed.periodCycles)
        setPeriodCycles(current=>{const have=new Set(current.map(x=>x.id));return [...current,...cycles.filter(x=>!have.has(x.id))]})
      }
      return true
    }finally{lock.current=false;setSyncing(false)}
  }
  ViewState.watch(() => {
    const html = document.documentElement
    html.lang = language
    html.dir = language === 'fa' ? 'rtl' : 'ltr'
    html.dataset.sectionTheme = ({
      dates:calendarTab === 'events' ? 'calendar' : calendarTab,
      dreams:'dreams', memories:'album', fun:'questions', love:'letters', music:'music',
      money:'finance', shared:['shopping','home'].includes(sharedTab) ? 'finance' : sharedTab === 'trips' ? 'travel' : sharedTab === 'media' ? 'music' : openMailbox === 'future' ? 'time-capsule' : 'letters'
    })[section] || 'us'
  },[section,calendarTab,sharedTab,openMailbox,language])
  const props = {
    section,setSection,syncNotice,setSyncNotice,profile,setProfile,language,changeLanguage,tr,data,setData,setDataRaw:setData,
    sharedTab,setSharedTab,calendarTab,setCalendarTab,loveTab,setLoveTab,moodTab,setMoodTab,
    periodCycles,setPeriodCycles,setShowProfileModal,online,driveSession,driveUrl,driveKey,lastSynced,syncing,driveStatus,driveError,
    setDriveKey,setDriveUrl,syncWithDrive,storageError,needsSync,syncKind,autoUpload,setAutoUpload,nextUploadAt,clock,
    showSyncLog,setShowSyncLog,syncLogs,onboardingStep,chooseProfile,finishOnboarding,restoreData,exportData,exportPreSync,rememberKey,setRememberKey,forgetCredential,reuseOriginalDevice,
    handleVaultImport,handleVaultExport,handleVaultDelete,workDayView,setWorkDayView,openMailbox,setOpenMailbox,vaultUrls,vaultHashUrls,customStickers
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
