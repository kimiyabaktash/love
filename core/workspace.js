import { HAFEZ_FALS, dailyHafezIndex, tehranDateKey } from '../tabs/home/poems.js'
import { SkyHomeCard } from '../tabs/sky/sky.js'
// Shared session only. Draft fields and validation stay inside each feature.
import { records } from './session.js'
import { SectionArt } from './ui/section.js'

export function setupFeatures() {
  Kimia.define('sky', out => Object.assign(out, { SkyHomeCard }))
  Kimia.define('ornaments', out => Object.assign(out, { HAFEZ_ORNAMENTS: window.kimiaOrnaments }))
  Kimia.define('poems', out => Object.assign(out, { HAFEZ_FALS, dailyHafezIndex, tehranDateKey }))
  Kimia.define('components/SectionArt', exports => Object.assign(exports, { default:SectionArt }))
}

function unavailable() {
  window.alert('این قابلیت در نسخهٔ پیش‌نمایش فعال نیست.')
}

export function useWorkspace(section, setSection) {
  const [profile,setProfile] = ViewState.state('Kimia')
  const [language,changeLanguage] = ViewState.state('fa')
  const [data,update] = ViewState.state(() => Kimia.get('app/helpers').normalizeState({ ...Kimia.get('app/helpers').initial, ...records }))
  // Preview presence lives only for this session. No network uploads.
  ViewState.watch(()=>{
    function stamp(){
      if(document.visibilityState !== 'visible') return
      const now = new Date().toISOString()
      update(old=>({...old,presence:{...old.presence,[profile]:now}}))
    }
    stamp()
    const timer = window.setInterval(stamp,180000)
    document.addEventListener('visibilitychange',stamp)
    return ()=>{
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange',stamp)
    }
  },[profile])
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
  async function handleVaultImport(files,kind) {
    if (kind !== 'images') return unavailable()
    const vault = Kimia.get('tabs/loveCards/sticker-vault')
    for (const file of Array.from(files || [])) {
      try {
        const {id,hash,url} = await vault.prepareSticker(file)
        setVaultUrls(old=>({...old,[id]:url}))
        setVaultHashUrls(old=>({...old,[hash]:url}))
        if (id.startsWith('custom-')) setCustomStickers(old=>[...old.filter(x=>x.id!==id),
          {id,owner:profile,category:'romantic',emoji:'💗',labelFa:'تصویر من',labelEn:'My image',captionFa:'',captionEn:''}])
      } catch { window.alert(tr('تصویر قابل خواندن نیست','Cannot read image')) }
    }
  }
  function handleVaultDelete(id) {
    if (!window.confirm(tr('تصویر حذف شود؟','Remove image?'))) return
    Kimia.get('tabs/loveCards/sticker-vault').forgetSticker(id)
    setVaultUrls(old=>{const next={...old};delete next[id];return next})
    setCustomStickers(old=>old.filter(s=>s.id!==id))
  }
  const [moodTab,setMoodTab] = ViewState.state('mine')
  const [periodCycles,setPeriodCycles] = ViewState.state([])
  const tr = (fa,en) => language === 'fa' ? fa : en
  const setData = ViewState.callback(write => {
    update(old => typeof write === 'function' ? write(old) : write)
  },[])
  function setShowProfileModal(open) {
    const next = profile === 'Kimia' ? 'Ramin' : 'Kimia'
    if (open && window.confirm(tr('تغییر نمای کاربر به ','Switch profile to ') + next + '؟')) setProfile(next)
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
    periodCycles,setPeriodCycles,setShowProfileModal,online:false,driveSession:false,
    driveUrl:'',driveKey:'',lastSynced:null,syncing:false,driveStatus:'',driveError:'',
    setDriveKey:unavailable,setDriveUrl:unavailable,syncWithDrive:unavailable,
    handleVaultImport,handleVaultExport:unavailable,handleVaultDelete,workDayView,setWorkDayView,openMailbox,setOpenMailbox,vaultUrls,vaultHashUrls,customStickers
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
