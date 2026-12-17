// Shared session only. Draft fields and validation stay inside each feature.
import { records } from './session.js'
import { SectionArt } from '../ui/section.js'

export function setupFeatures() {
  Kimia.define('components/SectionArt', exports => Object.assign(exports, { __esModule:true, default:SectionArt }))
}

function unavailable() {
  window.alert('این قابلیت در نسخهٔ پیش‌نمایش فعال نیست.')
}

export function useWorkspace(section, setSection) {
  const [profile,setProfile] = React.useState('Kimia')
  const [language,changeLanguage] = React.useState('fa')
  const [data,update] = React.useState(() => ({ ...Kimia.get('app/helpers').initial, ...records }))
  const [sharedTab,setSharedTab] = React.useState('letters')
  const [calendarTab,setCalendarTab] = React.useState('events')
  const [loveTab,setLoveTab] = React.useState('cards')
  const [moodTab,setMoodTab] = React.useState('mine')
  const [periodCycles,setPeriodCycles] = React.useState([])
  const tr = (fa,en) => language === 'fa' ? fa : en
  const setData = React.useCallback(write => {
    update(old => typeof write === 'function' ? write(old) : write)
  },[])
  function setShowProfileModal(open) {
    const next = profile === 'Kimia' ? 'Ramin' : 'Kimia'
    if (open && window.confirm(tr('تغییر نمای کاربر به ','Switch profile to ') + next + '؟')) setProfile(next)
  }
  React.useLayoutEffect(() => {
    const html = document.documentElement
    html.lang = language
    html.dir = language === 'fa' ? 'rtl' : 'ltr'
    html.dataset.sectionTheme = ({
      dates:calendarTab === 'events' ? 'calendar' : calendarTab,
      dreams:'dreams', memories:'album', fun:'questions', love:'letters', music:'music',
      money:'finance', shared:sharedTab === 'shopping' ? 'finance' : sharedTab === 'trips' ? 'travel' : 'letters'
    })[section] || 'us'
  },[section,calendarTab,sharedTab,language])
  const props = {
    section,setSection,profile,setProfile,language,changeLanguage,tr,data,setData,setDataRaw:setData,
    sharedTab,setSharedTab,calendarTab,setCalendarTab,loveTab,setLoveTab,moodTab,setMoodTab,
    periodCycles,setPeriodCycles,setShowProfileModal,online:false,driveSession:false,
    driveUrl:'',driveKey:'',lastSynced:null,syncing:false,driveStatus:'',driveError:'',
    setDriveKey:unavailable,setDriveUrl:unavailable,syncWithDrive:unavailable,
    handleVaultImport:unavailable,handleVaultExport:unavailable,handleVaultDelete:unavailable
  }
  const activity = Kimia.get('tabs/activity/model').useModel(props)
  const mood = Kimia.get('lib/state-normalize')
  const moodRecords = React.useMemo(() => mood.normalizeMoods(data.moods).map(item => ({
    ...item,labels:mood.moodLabelsOf(item),options:mood.MOOD_OPTIONS
  })),[data.moods])
  const scores = mood.summarizeMoodRange(moodRecords, mood.moodPeriodRange('day'))
  return {...props,...activity,moodRecords,
    activities:activity.allActivities.filter(a=>a.author!==profile).slice(0,3),
    week:mood.buildMoodTrend(moodRecords,'week'),
    todayScore:scores.every(s=>s.score!==null) ? Math.round(scores.reduce((sum,s)=>sum+s.score,0)/2) : null
  }
}
