import { useEffect, useMemo, useRef, useState } from 'react'
import { Heart, Home, Smile, Images, Music2, Sparkles, CalendarDays, Wallet, Settings, HeartPulse, Copy, MessageCircleHeart, Plus, Cloud, CloudOff, Send, BookHeart, Trash2, Pencil, X, ChevronLeft, ChevronRight, FolderPlus, ImagePlus } from 'lucide-react'
import { openDB } from 'idb'
import type { LocalState, PeriodCycle } from './types'
import { APP_VERSION } from './version'
import { syncSharedData, requestDriveAccess, type DriveSession } from './google-drive'

const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
const persianDate = (date: Date, options: Intl.DateTimeFormatOptions = {}) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', options).format(date)
const calendarParts = (date: Date, calendar: string) => {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-' + calendar, { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date)
  return { year: Number(parts.find((part) => part.type === 'year')?.value), month: Number(parts.find((part) => part.type === 'month')?.value), day: Number(parts.find((part) => part.type === 'day')?.value) }
}
const getPersianMonthStart = (anchor: Date) => {
  const date = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate())
  const month = calendarParts(date, 'persian').month
  while (calendarParts(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1), 'persian').month === month) date.setDate(date.getDate() - 1)
  return date
}
const dateFromKey = (key: string) => new Date(key + 'T12:00:00')
const addDateDays = (key: string, days: number) => { const date = dateFromKey(key); date.setDate(date.getDate() + days); return localDateKey(date) }
const dayNumber = (key: string) => { const [year, month, day] = key.split('-').map(Number); return Math.floor(Date.UTC(year, month - 1, day) / 86400000) }
const dayBetween = (key: string, start: string, end: string) => dayNumber(key) >= dayNumber(start) && dayNumber(key) <= dayNumber(end)
const dateLabel = (key: string, locale: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(dateFromKey(key))
const holidayLabels = (date: Date) => {
  const p = calendarParts(date, 'persian'), g = calendarParts(date, 'gregory'), h = calendarParts(date, 'islamic-umalqura')
  const labels: string[] = []
  const solar: Record<string,string> = { '1-1':'نوروز','1-2':'تعطیل نوروز','1-3':'تعطیل نوروز','1-4':'تعطیل نوروز','1-13':'روز طبیعت','3-14':'رحلت امام خمینی','3-15':'قیام ۱۵ خرداد','9-30':'شب یلدا','11-22':'پیروزی انقلاب اسلامی','12-29':'روز ملی شدن صنعت نفت' }
  const world: Record<string,string> = { '1-1':'آغاز سال میلادی','2-14':'روز عشق','3-8':'روز جهانی زنان','3-20':'روز جهانی شادی','4-1':'روز دروغ آوریل','4-22':'روز زمین','5-1':'روز جهانی کارگر','6-5':'روز جهانی محیط زیست','9-21':'روز جهانی صلح','10-31':'هالووین','11-20':'روز جهانی کودک','12-25':'کریسمس','12-31':'شب سال نو میلادی' }
  const s = solar[p.month+'-'+p.day], w = world[g.month+'-'+g.day]
  if (s) labels.push('☀️ ' + s)
  if (w) labels.push('🌍 ' + w)
  const lunar: Record<string,string> = { '1-1':'آغاز سال قمری','1-10':'عاشورا','3-12':'میلاد پیامبر (روایت مشهور)','7-27':'مبعث','9-1':'آغاز ماه رمضان','10-1':'عید فطر','12-10':'عید قربان','12-18':'عید غدیر' }
  const l = lunar[h.month+'-'+h.day]; if (l) labels.push('🌙 ' + l)
  return labels
}
const DB_NAME = 'us-couple-local'
const STORE = 'workspace'
const initial: LocalState = { moods: [], dreams: [], memories: [], music: [], deletedDreamIds: [] }

// navigator.onLine can be inaccurate on some Android browsers and installed PWAs.
// Confirm reachability against the app's own origin instead of trusting that flag alone.
async function checkInternet(): Promise<boolean> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}?connectivity=${Date.now()}`, {
      method: 'HEAD',
      cache: 'no-store',
    })
    return response.ok
  } catch {
    return false
  }
}

async function readLocal(): Promise<LocalState> {
  const db = await openDB(DB_NAME, 1, {
    upgrade(database) { if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE) },
  })
  return (await db.get(STORE, 'state')) ?? initial
}
async function writeLocal(value: LocalState) {
  const db = await openDB(DB_NAME, 1, {
    upgrade(database) { if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE) },
  })
  await db.put(STORE, value, 'state')
}

const moods = [
  { emoji: '🥰', label: 'عاشق و خوشحال', en: 'In love & happy' }, { emoji: '😊', label: 'خوبم', en: "I'm good" },
  { emoji: '🥺', label: 'دلم توجه می‌خواهد', en: 'I need attention' }, { emoji: '😔', label: 'دلتنگم', en: 'I miss you' },
  { emoji: '😴', label: 'خسته‌ام', en: "I'm tired" }, { emoji: '😤', label: 'کلافه‌ام', en: 'Frustrated' },
  { emoji: '🤗', label: 'به آغوش نیاز دارم', en: 'I need a hug' }, { emoji: '🌱', label: 'در حال بهتر شدنم', en: 'Getting better' },
]
type Section = 'home' | 'mood' | 'memories' | 'dreams' | 'music' | 'dates' | 'money' | 'settings'

export default function App() {
  const [section, setSection] = useState<Section>('home')
  const [language, setLanguage] = useState<'fa' | 'en'>(() => (localStorage.getItem('us-language') as 'fa' | 'en') || 'fa')
  const [profile, setProfile] = useState(() => localStorage.getItem('us-profile') || 'Kimia')
  const tr = (fa: string, en: string) => language === 'fa' ? fa : en
  const changeLanguage = (value: 'fa' | 'en') => { setLanguage(value); localStorage.setItem('us-language', value); document.documentElement.lang = value; document.documentElement.dir = value === 'fa' ? 'rtl' : 'ltr' }
  const [data, setData] = useState<LocalState>(initial)
  const [moodNote, setMoodNote] = useState('')
  const [dreamTitle, setDreamTitle] = useState('')
  const [memoryTitle, setMemoryTitle] = useState('')
  const [memoryNote, setMemoryNote] = useState('')
  const [memoryAlbumId, setMemoryAlbumId] = useState('')
  const [albumTitle, setAlbumTitle] = useState('')
  const [activeAlbumId, setActiveAlbumId] = useState('all')
  const [pendingPhotos, setPendingPhotos] = useState<string[]>([])
  const [compressingPhotos, setCompressingPhotos] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [lightbox, setLightbox] = useState<{ memoryId: string; index: number } | null>(null)
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null)
  const [heldDreamId, setHeldDreamId] = useState<string | null>(null)
  const dreamHoldTimer = useRef<number | null>(null)
  const [ready, setReady] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [driveSession, setDriveSession] = useState<DriveSession | null>(null)
  const [driveClientId, setDriveClientId] = useState(() => localStorage.getItem('us-google-oauth-client-id') || import.meta.env.VITE_GOOGLE_CLIENT_ID || '')
  const [driveEmail, setDriveEmail] = useState(() => localStorage.getItem('us-drive-email') || '')
  const [lastSynced, setLastSynced] = useState<string | null>(() => localStorage.getItem('us-drive-last-synced'))
  const [driveStatus, setDriveStatus] = useState(() => localStorage.getItem('us-drive-connected') === 'true' ? 'در انتظار بازیابی خودکار اتصال…' : 'هنوز متصل نشده')
  const [driveError, setDriveError] = useState('')
  const [syncing, setSyncing] = useState(false)
  const [syncNotice, setSyncNotice] = useState('')
  const [calendarAnchor, setCalendarAnchor] = useState(() => new Date())
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => localDateKey(new Date()))
  const [eventTitle, setEventTitle] = useState('')
  const [eventNote, setEventNote] = useState('')
  const [periodStartInput, setPeriodStartInput] = useState('')
  const [periodEndInput, setPeriodEndInput] = useState('')
  const [pmsDaysInput, setPmsDaysInput] = useState('5')
  const [preparedPeriodMessage, setPreparedPeriodMessage] = useState('')
  const [privateCycleData, setPrivateCycleData] = useState<{ cycles: PeriodCycle[]; pmsDays: number }>(() => { try { const saved = localStorage.getItem('us-private-cycle-data'); return saved ? JSON.parse(saved) : { cycles: [], pmsDays: 5 } } catch { return { cycles: [], pmsDays: 5 } } })
  const [periodCycles, setPeriodCycles] = useState<PeriodCycle[]>(() => { try { return JSON.parse(localStorage.getItem('us-private-period-cycles') || '[]') as PeriodCycle[] } catch { return [] } })
  const [periodStartInput, setPeriodStartInput] = useState('')
  const [periodEndInput, setPeriodEndInput] = useState('')
  const [pmsDaysInput, setPmsDaysInput] = useState(5)
  const [periodMessage, setPeriodMessage] = useState('')
  const [musicTitle, setMusicTitle] = useState('')
  const [musicArtist, setMusicArtist] = useState('')
  const [musicMood, setMusicMood] = useState('عاشقانه')
  const [musicMemory, setMusicMemory] = useState('')
  const [musicLink, setMusicLink] = useState('')
  const [musicSearch, setMusicSearch] = useState('')
  const [musicMoodFilter, setMusicMoodFilter] = useState('all')

  useEffect(() => {
    if (!lightbox) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(null)
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') setLightbox((current) => {
        if (!current) return current
        const count = data.memories.find((item) => item.id === current.memoryId)?.photos?.length ?? 0
        if (!count) return null
        const delta = event.key === 'ArrowRight' ? -1 : 1
        return { ...current, index: (current.index + delta + count) % count }
      })
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightbox, data.memories])
  useEffect(() => { document.documentElement.lang = language; document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr' }, [language])

  useEffect(() => {
    readLocal().then((value) => { setData(value); setReady(true) }).catch(() => setReady(true))
    let active = true
    const update = async () => {
      const reachable = await checkInternet()
      if (active) setOnline(reachable)
    }
    void update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    window.addEventListener('focus', update)
    const onVisibility = () => { if (document.visibilityState === 'visible') void update() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      active = false
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
      window.removeEventListener('focus', update)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
  useEffect(() => { if (ready) void writeLocal(data) }, [data, ready])
  useEffect(() => { if (ready) setPmsDaysInput(String(privateCycleData.pmsDays ?? 5)) }, [ready, privateCycleData.pmsDays])
  useEffect(() => { localStorage.setItem('us-private-cycle-data', JSON.stringify(privateCycleData)) }, [privateCycleData])
  useEffect(() => { localStorage.setItem('us-private-period-cycles', JSON.stringify(periodCycles)) }, [periodCycles])

  const latestMood = useMemo(() => data.moods[0], [data.moods])
  const monthStart = useMemo(() => getPersianMonthStart(calendarAnchor), [calendarAnchor])
  const monthCells = useMemo(() => {
    const days: Date[] = []
    const cursor = new Date(monthStart)
    while (calendarParts(cursor, 'persian').month === calendarParts(monthStart, 'persian').month) {
      days.push(new Date(cursor))
      cursor.setDate(cursor.getDate() + 1)
    }
    return { days, offset: (monthStart.getDay() + 1) % 7 }
  }, [monthStart])
  const selectedEvents = (data.events ?? []).filter((event) => event.date === selectedCalendarDate).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  const sortedCycles = [...(privateCycleData.cycles ?? [])].sort((a,b) => a.startDate.localeCompare(b.startDate))
  const dateFromKey = (key: string) => new Date(key + 'T12:00:00')
  const addDays = (date: Date, days: number) => { const next = new Date(date.getFullYear(), date.getMonth(), date.getDate()); next.setDate(next.getDate() + days); return next }
  const keyOf = (date: Date) => localDateKey(date)
  const diffDays = (a: string, b: string) => Math.round((dateFromKey(b).getTime() - dateFromKey(a).getTime()) / 86400000)
  const averageCycleLength = sortedCycles.length > 1 ? Math.round(sortedCycles.slice(1).reduce((sum,cycle,index) => sum + diffDays(sortedCycles[index].startDate,cycle.startDate),0)/(sortedCycles.length-1)) : null
  const averagePeriodLength = sortedCycles.length ? Math.round(sortedCycles.reduce((sum,cycle) => sum + diffDays(cycle.startDate,cycle.endDate)+1,0)/sortedCycles.length) : 5
  const lastCycle = sortedCycles[sortedCycles.length-1]
  const predictedStart = lastCycle && averageCycleLength ? keyOf(addDays(dateFromKey(lastCycle.startDate),averageCycleLength)) : null
  const pmsDays = Math.min(14,Math.max(1,privateCycleData.pmsDays ?? 5))
  const selectedDayCycle = (data.cycles ?? []).find(cycle => selectedCalendarDate >= cycle.startDate && selectedCalendarDate <= cycle.endDate)
  const selectedDayPms = !selectedDayCycle && (data.cycles ?? []).some(cycle => selectedCalendarDate >= keyOf(addDays(dateFromKey(cycle.startDate),-(cycle.pmsDays ?? pmsDays))) && selectedCalendarDate < cycle.startDate)
  const selectedDayPredictedPeriod = !!predictedStart && selectedCalendarDate >= predictedStart && selectedCalendarDate < keyOf(addDays(dateFromKey(predictedStart),averagePeriodLength))
  const selectedDayPredictedPms = !!predictedStart && !selectedDayPredictedPeriod && selectedCalendarDate >= keyOf(addDays(dateFromKey(predictedStart),-pmsDays)) && selectedCalendarDate < predictedStart
  const selectedDateObj = dateFromKey(selectedCalendarDate)
  const hijriParts = calendarParts(selectedDateObj,'islamic-umalqura')
  const selectedOccasions = (() => { const p=calendarParts(selectedDateObj,'persian'), g=calendarParts(selectedDateObj,'gregory'), h=hijriParts; const fa: string[]=[]; const en: string[]=[]; const pm: Record<string,string>={'1-1':'نوروز','13-1':'روز طبیعت','1-2':'روز بزرگداشت سعدی','10-2':'روز ملی خلیج فارس','25-2':'روز بزرگداشت فردوسی','20-7':'روز بزرگداشت حافظ','30-9':'شب یلدا'}; const gm: Record<string,string>={'1-1':'آغاز سال نو میلادی','14-2':'روز ولنتاین','8-3':'روز جهانی زن','21-3':'روز جهانی نوروز','1-5':'روز جهانی کارگر','5-6':'روز جهانی محیط زیست','21-6':'روز جهانی موسیقی','31-10':'هالووین','25-12':'کریسمس'}; const hm: Record<string,string>={'1-1':'آغاز سال قمری','10-1':'عاشورا','12-3':'میلاد پیامبر اسلام','1-7':'آغاز ماه رجب','27-7':'مبعث','15-8':'نیمه شعبان','1-9':'آغاز ماه رمضان','1-10':'عید فطر','10-12':'عید قربان','18-12':'عید غدیر'}; [pm[p.month+'-'+p.day],gm[g.month+'-'+g.day],hm[h.month+'-'+h.day]].forEach(v=>{if(v)fa.push(v)}); const translations: Record<string,string>={'نوروز':'Nowruz','روز طبیعت':'Nature Day','روز بزرگداشت سعدی':'Saadi Day','روز ملی خلیج فارس':'Persian Gulf National Day','روز بزرگداشت فردوسی':'Ferdowsi Day','روز بزرگداشت حافظ':'Hafez Day','شب یلدا':'Yalda Night','آغاز سال نو میلادی':'New Year’s Day','روز ولنتاین':'Valentine’s Day','روز جهانی زن':'International Women’s Day','روز جهانی نوروز':'International Nowruz Day','روز جهانی کارگر':'International Workers’ Day','روز جهانی محیط زیست':'World Environment Day','روز جهانی موسیقی':'World Music Day','هالووین':'Halloween','کریسمس':'Christmas','آغاز سال قمری':'Islamic New Year','عاشورا':'Ashura','میلاد پیامبر اسلام':'Mawlid','آغاز ماه رجب':'Start of Rajab','مبعث':'Isra and Mi’raj','نیمه شعبان':'Mid-Sha’ban','آغاز ماه رمضان':'Start of Ramadan','عید فطر':'Eid al-Fitr','عید قربان':'Eid al-Adha','عید غدیر':'Eid al-Ghadir'}; fa.forEach(v=>en.push(translations[v]??v)); return language==='fa'?fa:en })()
  const sortedPeriodCycles = [...periodCycles].sort((a,b) => a.startDate.localeCompare(b.startDate))
  const cycleIntervals = sortedPeriodCycles.slice(1).map((cycle,index) => dayNumber(cycle.startDate) - dayNumber(sortedPeriodCycles[index].startDate)).filter((n) => n >= 15 && n <= 60)
  const averageCycleLength = cycleIntervals.length ? Math.round(cycleIntervals.reduce((sum,n) => sum+n,0) / cycleIntervals.length) : null
  const bleedLengths = sortedPeriodCycles.map((cycle) => dayNumber(cycle.endDate) - dayNumber(cycle.startDate) + 1).filter((n) => n > 0 && n <= 15)
  const averageBleedLength = bleedLengths.length ? Math.round(bleedLengths.reduce((sum,n) => sum+n,0) / bleedLengths.length) : 5
  const latestCycle = sortedPeriodCycles[sortedPeriodCycles.length - 1]
  const forecastStart = latestCycle ? addDateDays(latestCycle.startDate, averageCycleLength ?? 28) : null
  const forecastEnd = forecastStart ? addDateDays(forecastStart, averageBleedLength - 1) : null
  const selectedDateObject = dateFromKey(selectedCalendarDate)
  const selectedIsPeriod = sortedPeriodCycles.some((cycle) => dayBetween(selectedCalendarDate, cycle.startDate, cycle.endDate))
  const selectedForecastPeriod = !!forecastStart && !!forecastEnd && dayBetween(selectedCalendarDate, forecastStart, forecastEnd)
  const selectedIsPms = sortedPeriodCycles.some((cycle) => dayBetween(selectedCalendarDate, addDateDays(cycle.startDate, -cycle.pmsDays), addDateDays(cycle.startDate, -1)))
  const selectedForecastPms = !!forecastStart && !!latestCycle && dayBetween(selectedCalendarDate, addDateDays(forecastStart, -(latestCycle.pmsDays || 5)), addDateDays(forecastStart, -1))
  const selectedCyclePhase = selectedIsPeriod || selectedIsPms || selectedForecastPeriod || selectedForecastPms
  const selectedHolidays = holidayLabels(selectedDateObject)
  const savePeriodCycle = () => {
    if (!periodStartInput || !periodEndInput || periodEndInput < periodStartInput || pmsDaysInput < 0 || pmsDaysInput > 14) return
    setPeriodCycles((current) => [...current, { id: crypto.randomUUID(), startDate: periodStartInput, endDate: periodEndInput, pmsDays: pmsDaysInput, createdAt: new Date().toISOString() }].sort((a,b) => a.startDate.localeCompare(b.startDate)))
    setPeriodStartInput(''); setPeriodEndInput(''); setPeriodMessage('')
  }
  const deletePeriodCycle = (id: string) => setPeriodCycles((current) => current.filter((cycle) => cycle.id !== id))
  const preparePeriodMessage = () => {
    const message = selectedIsPeriod
      ? tr('رامین جان، امروز توی روزهای پریودم هستم و ممکنه کمی خسته‌تر یا حساس‌تر باشم. اگر مهربون‌تر و صبورتر کنارم باشی خیلی بهم آرامش می‌ده. ❤️', "Ramin, I'm on my period today and may feel a little more tired or sensitive. Your extra gentleness and patience would mean a lot to me. ❤️")
      : selectedIsPms
        ? tr('رامین جان، امروز توی روزهای نزدیک به پریودم هستم و ممکنه کمی حساس یا کم‌انرژی باشم. کمی محبت و همراهی‌ات امروز خیلی خوشحالم می‌کنه. 💗', "Ramin, I'm in the days before my period and may feel a little more sensitive or low on energy. A little extra care and closeness would mean so much today. 💗")
        : selectedForecastPeriod
          ? tr('رامین جان، طبق پیش‌بینی تقویم ممکنه امروز شروع دوره‌ام باشه؛ هنوز قطعی نیست، ولی کمی همراهی و مهربونی‌ات برام دلگرم‌کننده‌ست. 💗', "Ramin, my tracker estimates my period may start around today; it isn't confirmed, but your kindness and support would mean a lot. 💗")
          : selectedForecastPms
            ? tr('رامین جان، طبق پیش‌بینی تقویم ممکنه امروز در بازه پیش از پریود باشم. اگر کمی بیشتر هوام رو داشته باشی خوشحال می‌شم. 🌷', "Ramin, my tracker estimates I may be in the days before my period. A little extra care would mean a lot. 🌷")
            : tr('رامین جان، خواستم حال امروزم رو باهات در میون بذارم؛ دوست دارم با مهربونی کنار هم باشیم. 💜', "Ramin, I wanted to share how I'm feeling today. I'd love us to be gentle and close with each other. 💜")
    setPeriodMessage(message)
  }
  const musicMoods = ['عاشقانه', 'دلتنگی', 'آرامش', 'خاطره‌انگیز', 'امید', 'شادی', 'سفر', 'سایر']
  const visibleMusic = (data.music ?? []).filter((track) => (musicMoodFilter === 'all' || track.mood === musicMoodFilter) && `${track.title} ${track.artist} ${track.memory}`.toLocaleLowerCase().includes(musicSearch.trim().toLocaleLowerCase())).sort((a,b) => b.createdAt.localeCompare(a.createdAt))
  const addMusicTrack = () => {
    if (!musicTitle.trim() || !musicArtist.trim() || !musicMemory.trim()) return
    const rawLink = musicLink.trim()
    let safeLink: string | undefined
    if (rawLink) { try { const parsed = new URL(rawLink); if (parsed.protocol === 'https:' || parsed.protocol === 'http:') safeLink = parsed.href } catch { return } }
    setData((current) => ({ ...current, music: [{ id: crypto.randomUUID(), title: musicTitle.trim(), artist: musicArtist.trim(), mood: musicMood, memory: musicMemory.trim(), link: safeLink, createdAt: new Date().toISOString() }, ...(current.music ?? [])] }))
    setMusicTitle(''); setMusicArtist(''); setMusicMood('عاشقانه'); setMusicMemory(''); setMusicLink('')
  }
  const deleteMusicTrack = (id: string) => setData((current) => ({ ...current, music: (current.music ?? []).filter((track) => track.id !== id), deletedMusicIds: [...new Set([...(current.deletedMusicIds ?? []), id])] }))
  const addCalendarEvent = () => {
    if (!eventTitle.trim()) return
    setData((current) => ({ ...current, events: [...(current.events ?? []), { id: crypto.randomUUID(), title: eventTitle.trim(), note: eventNote.trim(), date: selectedCalendarDate, createdAt: new Date().toISOString() }] }))
    setEventTitle('')
    setEventNote('')
  }
  const deleteCalendarEvent = (id: string) => setData((current) => ({ ...current, events: (current.events ?? []).filter((event) => event.id !== id), deletedEventIds: [...new Set([...(current.deletedEventIds ?? []), id])] }))
  const addPeriodCycle = () => { if (!periodStartInput || !periodEndInput || periodEndInput < periodStartInput) return; const cycle={id:crypto.randomUUID(),startDate:periodStartInput,endDate:periodEndInput,pmsDays:Math.min(14,Math.max(1,Number(pmsDaysInput)||5)),createdAt:new Date().toISOString()}; setPrivateCycleData(current=>({...current,cycles:[...current.cycles.filter(item=>item.startDate!==cycle.startDate),cycle].sort((a,b)=>a.startDate.localeCompare(b.startDate)),pmsDays:Math.min(14,Math.max(1,Number(pmsDaysInput)||5))})); setPeriodStartInput('');setPeriodEndInput('');setPreparedPeriodMessage('') }
  const deletePeriodCycle = (id: string) => setPrivateCycleData(current=>({...current,cycles:current.cycles.filter(cycle=>cycle.id!==id)}))
  const preparePeriodMessage = () => { const isPeriod=!!(selectedDayCycle||selectedDayPredictedPeriod); const message=language==='fa'?(isPeriod?'رامین جان، امروز احتمالاً روزهای پریودمه. شاید کمی بیشتر به استراحت و آرامش نیاز داشته باشم؛ ممنونم که با مهربونی کنارمی. دوستت دارم 💗':'رامین جان، امروز ممکنه در روزهای قبل از پریود باشم و کمی حساس‌تر یا کم‌انرژی‌تر از معمول باشم. اگر آرام‌تر و مهربان‌تر کنارم باشی خیلی بهم کمک می‌کنی. ممنونم که حواست بهم هست 💜'):(isPeriod?'My love, I may be on my period today and could use a little extra rest and gentleness. Thank you for being here with me. Love you 💗':'My love, I may be in the days before my period and feel a little more sensitive or low on energy. A little extra patience and kindness would mean a lot. Thank you for caring 💜'); setPreparedPeriodMessage(message); if(navigator.clipboard?.writeText) void navigator.clipboard.writeText(message).catch(()=>undefined) }
  const moveCalendarMonth = (direction: number) => {
    const next = new Date(monthStart)
    next.setDate(next.getDate() + (direction > 0 ? 40 : -1))
    setCalendarAnchor(next)
    setSelectedCalendarDate(localDateKey(next))
  }
  const addMood = (emoji: string, label: string) => {
    setData((current) => ({ ...current, moods: [{ id: crypto.randomUUID(), owner: profile, emoji, label, note: moodNote, createdAt: new Date().toISOString() }, ...current.moods] }))
    setMoodNote('')
  }
  const addDream = () => {
    if (!dreamTitle.trim()) return
    setData((current) => ({ ...current, dreams: [{ id: crypto.randomUUID(), title: dreamTitle.trim(), done: false, createdAt: new Date().toISOString() }, ...current.dreams] }))
    setDreamTitle('')
  }
  const startDreamHold = (id: string) => {
    if (dreamHoldTimer.current !== null) window.clearTimeout(dreamHoldTimer.current)
    dreamHoldTimer.current = window.setTimeout(() => setHeldDreamId(id), 550)
  }
  const clearDreamHold = () => {
    if (dreamHoldTimer.current !== null) window.clearTimeout(dreamHoldTimer.current)
    dreamHoldTimer.current = null
  }
  const deleteDream = (id: string) => {
    setData((current) => ({ ...current, dreams: current.dreams.filter((dream) => dream.id !== id), deletedDreamIds: [...new Set([...(current.deletedDreamIds ?? []), id])] }))
    setHeldDreamId(null)
  }
  const createMemoryAlbum = () => {
    if (!albumTitle.trim()) return
    const album = { id: crypto.randomUUID(), title: albumTitle.trim(), createdAt: new Date().toISOString() }
    setData((current) => ({ ...current, albums: [...(current.albums ?? []), album] }))
    setMemoryAlbumId(album.id); setActiveAlbumId(album.id); setAlbumTitle('')
  }
  const compressMemoryImage = async (file: File): Promise<string> => {
    if (!file.type.startsWith('image/')) throw new Error('فقط فایل تصویری انتخاب کن.')
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d')
    if (!context) { bitmap.close(); throw new Error('فشرده‌سازی تصویر در این مرورگر ممکن نشد.') }
    context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height); context.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close()
    let blob: Blob = await new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('تبدیل تصویر ناموفق بود.')), 'image/jpeg', 0.76))
    if (blob.size > 450 * 1024) blob = await new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('فشرده‌سازی تصویر ناموفق بود.')), 'image/jpeg', 0.58))
    if (blob.size > 900 * 1024) throw new Error('حجم عکس پس از فشرده‌سازی هنوز زیاد است؛ لطفاً عکس کوچک‌تری انتخاب کن.')
    return await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('خواندن تصویر ناموفق بود.')); reader.readAsDataURL(blob) })
  }
  const handleMemoryPhotos = async (files: FileList | null) => {
    if (!files?.length) return
    const chosen = Array.from(files)
    const existingCount = editingMemoryId ? (data.memories.find((memory) => memory.id === editingMemoryId)?.photos?.length ?? 0) : 0
    if (existingCount + pendingPhotos.length + chosen.length > 10) { setPhotoError('برای هر خاطره حداکثر ۱۰ عکس می‌توانی اضافه کنی.'); return }
    setCompressingPhotos(true); setPhotoError('')
    try { const compressed = await Promise.all(chosen.map(compressMemoryImage)); setPendingPhotos((current) => [...current, ...compressed]) }
    catch (error) { setPhotoError(error instanceof Error ? error.message : 'فشرده‌سازی عکس انجام نشد.') }
    finally { setCompressingPhotos(false) }
  }
  const addMemory = () => {
    if (!memoryTitle.trim()) return
    if (editingMemoryId) {
      setData((current) => ({ ...current, memories: current.memories.map((memory) => memory.id === editingMemoryId ? { ...memory, title: memoryTitle.trim(), note: memoryNote.trim(), albumId: memoryAlbumId || memory.albumId, photos: [...(memory.photos ?? []), ...pendingPhotos] } : memory) }))
      setEditingMemoryId(null)
    } else {
      setData((current) => ({ ...current, memories: [{ id: crypto.randomUUID(), title: memoryTitle.trim(), note: memoryNote.trim(), createdAt: new Date().toISOString(), albumId: memoryAlbumId || undefined, photos: pendingPhotos }, ...current.memories] }))
    }
    setMemoryTitle(''); setMemoryNote(''); setPendingPhotos([]); setMemoryAlbumId(''); setPhotoError('')
  }
  const editMemory = (id: string) => {
    const memory = data.memories.find((item) => item.id === id)
    if (!memory) return
    setMemoryTitle(memory.title); setMemoryNote(memory.note); setMemoryAlbumId(memory.albumId ?? ''); setPendingPhotos([]); setEditingMemoryId(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const cancelMemoryEdit = () => { setEditingMemoryId(null); setMemoryTitle(''); setMemoryNote(''); setMemoryAlbumId(''); setPendingPhotos([]); setPhotoError('') }
  const deleteMemory = (id: string) => {
    setData((current) => ({ ...current, memories: current.memories.filter((memory) => memory.id !== id), deletedMemoryIds: [...new Set([...(current.deletedMemoryIds ?? []), id])] }))
    if (editingMemoryId === id) cancelMemoryEdit()
  }
  const syncWithDrive = async (showNotice = false, silentReconnect = !showNotice) => {
    const reachable = await checkInternet()
    setOnline(reachable)
    if (!reachable) { if (showNotice) setSyncNotice('ارتباط با اینترنت برقرار نشد؛ اتصال شبکه را بررسی کن.'); return }
    if (syncing) { if (showNotice) setSyncNotice('همگام‌سازی در حال انجام است؛ کمی صبر کن.'); return }
    setSyncing(true)
    setDriveError('')
    try {
      let session = driveSession
      if (!session || session.expiresAt < Date.now() + 60000) {
        session = await requestDriveAccess(driveClientId.trim(), silentReconnect)
        setDriveSession(session)
        setDriveEmail(session.email)
        localStorage.setItem('us-drive-connected', 'true')
        localStorage.setItem('us-drive-email', session.email)
      }
      setDriveStatus('در حال همگام‌سازی اطلاعات…')
      const merged = await syncSharedData(session.token, data)
      if (JSON.stringify(merged) !== JSON.stringify(data)) setData(merged)
      const syncedAt = new Date().toISOString()
      setLastSynced(syncedAt)
      localStorage.setItem('us-drive-last-synced', syncedAt)
      setDriveStatus('ذخیره و بازیابی از Google Drive تأیید شد')
      if (showNotice) setSyncNotice('✓ اطلاعات با موفقیت در Google Drive ذخیره شد و اطلاعات موجود نیز بررسی شد.')
    } catch (error) {
      setDriveSession(null)
      const message = error instanceof Error ? error.message : 'اتصال به Google Drive ناموفق بود'
      setDriveError(message)
      setDriveStatus(silentReconnect ? 'بازیابی خودکار ممکن نشد؛ اتصال دستی را یک‌بار انجام بده' : 'ذخیره‌سازی تأیید نشد')
      if (showNotice) setSyncNotice('ذخیره در Google Drive انجام نشد. جزئیات خطا را در تنظیمات ببین.')
    } finally { setSyncing(false) }
  }

  useEffect(() => {
    if (!ready || !driveSession || !online || syncing) return
    const timer = window.setTimeout(() => { void syncWithDrive() }, 1200)
    return () => window.clearTimeout(timer)
  }, [data, driveSession, online, ready])

  useEffect(() => {
    if (!driveSession || !online) return
    const refresh = () => { void syncWithDrive() }
    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)
    return () => { window.removeEventListener('focus', refresh); window.removeEventListener('online', refresh) }
  }, [data, driveSession, online])
  useEffect(() => {
    if (!ready || !online || !driveClientId.trim() || localStorage.getItem('us-drive-connected') !== 'true') return
    void syncWithDrive(false, true)
    // Restore the previous Google consent silently after a page refresh.
    // If Google cannot do this, the user can reconnect manually.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  const nav = [
    { id: 'home' as const, label: tr('خانه','Home'), icon: Home }, { id: 'mood' as const, label: tr('حال ما','Our Mood'), icon: Smile },
    { id: 'memories' as const, label: tr('خاطرات','Memories'), icon: Images }, { id: 'dreams' as const, label: tr('رؤیاها','Dreams'), icon: Sparkles },
    { id: 'music' as const, label: tr('موسیقی','Music'), icon: Music2 }, { id: 'dates' as const, label: tr('تقویم','Calendar'), icon: CalendarDays },
    { id: 'money' as const, label: tr('حساب ما','Our Finances'), icon: Wallet }, { id: 'settings' as const, label: tr('تنظیمات','Settings'), icon: Settings },
  ]
  if (!ready) return <main className="loading">{tr('داریم دنیای دونفره‌تان را آماده می‌کنیم… ♡','Preparing your little world… ♡')}</main>

  return <main className="app-shell" lang={language} dir={language === 'fa' ? 'rtl' : 'ltr'}>
    <header className="topbar">
      <div className="brand"><span className="brand-mark"><Heart size={19} fill="currentColor" /></span><div><strong>Us <span>| ما دو نفر</span></strong><small>دنیای کوچکِ فقط شما</small></div></div>
      <div className="top-actions"><select aria-label="Language" value={language} onChange={(event) => changeLanguage(event.target.value as 'fa' | 'en')}><option value="fa">فارسی</option><option value="en">English</option></select><button type="button" className={online ? 'sync-pill sync-action' : 'sync-pill offline sync-action'} onClick={() => void syncWithDrive(true)} disabled={syncing}>{syncing ? 'در حال ذخیره…' : <>{online ? <Cloud size={14}/> : <CloudOff size={14}/>} {online ? (driveSession ? 'همگام‌سازی' : 'اتصال / همگام‌سازی') : 'حالت آفلاین'}</>}</button><select aria-label="پروفایل آزمایشی؛ ورود امن هنوز فعال نیست" value={profile} onChange={(event) => { setProfile(event.target.value); localStorage.setItem('us-profile', event.target.value) }}><option value="Kimia">{tr('کیمیا','Kimia')}</option><option value="Ramin">{tr('رامین','Ramin')}</option></select></div>
    </header>
    {syncNotice && <div className={syncNotice.startsWith('✓') ? 'sync-notice success' : 'sync-notice'} role="status"><span>{syncNotice}</span><button type="button" aria-label="بستن پیام" onClick={() => setSyncNotice('')}>×</button></div>}
    <section className="welcome-card"><div className="welcome-glow">♡</div><p className="eyebrow">A LITTLE WORLD FOR TWO</p><h1>{tr('هر جا که باشیم،','Wherever we are,')}<br/><em>{tr('یک دنیای مشترک داریم.','we share one little world.')}</em></h1><p className="welcome-copy">{tr('برای لحظه‌هایی که می‌خواهید نگه‌شان دارید؛ برای رؤیاهایی که با هم می‌سازید.','For moments worth keeping and dreams we build together.')}</p><div className="distance-line"><span>{tr('کیمیا','Kimia')}</span><Heart size={15} fill="currentColor"/><span>{tr('رامین','Ramin')}</span></div></section>
    <div className="section-heading"><div><span className="eyebrow">OUR LITTLE SPACE</span><h2>{nav.find((item) => item.id === section)?.label}</h2></div><span className="today">{new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'full' }).format(new Date())}</span></div>

    {section === 'home' && <div className="dashboard-grid">
      <article className="feature-card mood-card"><div className="card-title"><span className="icon-bubble"><Smile size={18}/></span><span>{tr('حال امروز ما','Our mood today')}</span></div><div className="mood-summary">{latestMood ? <><b>{latestMood.emoji}</b><span>{latestMood.owner === 'Partner 1' || latestMood.owner === 'Kimia' ? tr('کیمیا','Kimia') : tr('رامین','Ramin')}: {latestMood.label}</span></> : <><b>💗</b><span>{tr('هنوز حال امروزتان ثبت نشده','You haven’t checked in today yet')}</span></>}</div><button className="soft-button" onClick={() => setSection('mood')}>ثبت حال امروز <Plus size={16}/></button></article>
      <article className="feature-card"><div className="card-title"><span className="icon-bubble blue"><BookHeart size={18}/></span><span>{tr('آخرین خاطره','Latest memory')}</span></div><h3>{data.memories[0]?.title ?? 'یک خاطره تازه بسازید'}</h3><p>{data.memories[0]?.note ?? 'لحظه‌های کوچک، بعدها بزرگ‌ترین یادگاری‌ها می‌شوند.'}</p><button className="text-button" onClick={() => setSection('memories')}>{tr('رفتن به آلبوم‌ها ←','Open memories →')}</button></article>
      <article className="feature-card"><div className="card-title"><span className="icon-bubble lilac"><Sparkles size={18}/></span><span>{tr('رؤیاهای مشترک','Our dreams')}</span></div><div className="big-number">{data.dreams.length}</div><p>{tr('رؤیا ثبت‌شده','dreams saved')}</p><button className="text-button" onClick={() => setSection('dreams')}>{tr('دیدن رؤیاها ←','See dreams →')}</button></article>
      <article className="feature-card quote-card"><span>«</span><p>فاصله فقط جای ما را عوض می‌کند، نه جایی را که در دل هم داریم.</p><small>{tr('برای روزهای دوری ♡','For the days apart ♡')}</small></article>
    </div>}
    {section === 'mood' && <section className="content-card"><h3>{tr('امروز دلت چه رنگی است؟','How is your heart today?')}</h3><p className="muted">{tr('یک حال را انتخاب کن؛ اگر خواستی چند کلمه هم برای نفر دیگر بنویس.','Choose a mood, and leave a few words for the other person if you like.')}</p><div className="mood-grid">{moods.map((mood) => <button className="mood-choice" key={mood.label} onClick={() => addMood(mood.emoji, mood.label)}><span>{mood.emoji}</span>{language === 'fa' ? mood.label : mood.en}</button>)}</div><textarea value={moodNote} onChange={(event) => setMoodNote(event.target.value)} placeholder={tr('اگر دوست داری چیزی هم بگو…','Add a note if you like…')}/><h3 className="subheading">{tr('آخرین حال‌های ثبت‌شده','Recent check-ins')}</h3><div className="entry-list">{data.moods.slice(0, 8).map((mood) => <div className="entry" key={mood.id}><b>{mood.emoji}</b><div><strong>{mood.owner === 'Partner 1' || mood.owner === 'Kimia' ? tr('کیمیا','Kimia') : tr('رامین','Ramin')} · {language === 'fa' ? mood.label : (moods.find((item) => item.label === mood.label)?.en ?? mood.label)}</strong><small>{mood.note || 'بدون توضیح'} · {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(mood.createdAt))}</small></div></div>)}</div></section>}
    {section === 'memories' && <section className="content-card memory-library">
      <div className="memory-library-heading"><div><h3>{tr('آلبوم خاطرات ما','Our memory albums')}</h3><p className="muted">{tr('لحظه‌ها را کنار هم بچینید؛ هر آلبوم یک تکه از داستان شماست.','Collect your moments; each album is a little chapter of your story.')}</p></div><span className="memory-heart">♡</span></div>
      <div className="album-create"><input value={albumTitle} onChange={(event) => setAlbumTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') createMemoryAlbum() }} placeholder={tr('نام یک آلبوم تازه؛ مثلاً سفرها','New album name, e.g. Our trips')}/><button type="button" className="soft-button" onClick={createMemoryAlbum} disabled={!albumTitle.trim()}><FolderPlus size={16}/>{tr('ساخت آلبوم','Create album')}</button></div>
      <div className="album-tabs"><button type="button" className={activeAlbumId === 'all' ? 'album-tab active' : 'album-tab'} onClick={() => setActiveAlbumId('all')}>{tr('همه خاطرات','All memories')} <span>{data.memories.length}</span></button>{(data.albums ?? []).map((album) => <button type="button" key={album.id} className={activeAlbumId === album.id ? 'album-tab active' : 'album-tab'} onClick={() => setActiveAlbumId(album.id)}>{album.title}<span>{data.memories.filter((memory) => memory.albumId === album.id).length}</span></button>)}</div>
      <div className="memory-form"><h4>{editingMemoryId ? tr('ویرایش خاطره','Edit memory') : tr('ثبت یک خاطره تازه','Add a new memory')}</h4>
        <input value={memoryTitle} onChange={(event) => setMemoryTitle(event.target.value)} placeholder={tr('عنوان خاطره، مثلاً اولین تماس تصویری','Memory title, e.g. our first video call')}/>
        <textarea value={memoryNote} onChange={(event) => setMemoryNote(event.target.value)} placeholder={tr('جزئیات، مکان، تاریخ یا حسی که داشتی…','Details, place, date or how it felt…')}/>
        <label className="memory-album-select">{tr('آلبوم','Album')}<select value={memoryAlbumId} onChange={(event) => setMemoryAlbumId(event.target.value)}><option value="">{tr('بدون آلبوم','No album')}</option>{(data.albums ?? []).map((album) => <option key={album.id} value={album.id}>{album.title}</option>)}</select></label>
        <label className="photo-picker"><ImagePlus size={18}/><span>{tr('افزودن عکس‌ها','Add photos')}</span><small>{tr('عکس‌ها قبل از ذخیره خودکار فشرده می‌شوند · حداکثر ۱۰ عکس','Photos are automatically compressed before saving · up to 10')}</small><input type="file" accept="image/*" multiple onChange={(event) => { void handleMemoryPhotos(event.target.files); event.currentTarget.value = '' }}/></label>
        {compressingPhotos && <p className="photo-status">{tr('در حال بهینه‌سازی عکس‌ها…','Optimizing photos…')}</p>}{photoError && <p className="photo-error" role="alert">{photoError}</p>}
        {pendingPhotos.length > 0 && <div className="pending-photo-grid">{pendingPhotos.map((photo, index) => <div key={index}><img src={photo} alt="پیش‌نمایش عکس"/><button type="button" aria-label="حذف عکس انتخاب‌شده" onClick={() => setPendingPhotos((current) => current.filter((_, i) => i !== index))}><X size={14}/></button></div>)}</div>}
        <div className="memory-form-actions"><button className="primary-button" onClick={addMemory} disabled={compressingPhotos || !memoryTitle.trim()}><Plus size={17}/>{editingMemoryId ? tr('ذخیره ویرایش','Save changes') : tr('ذخیره خاطره','Save memory')}</button>{editingMemoryId && <button type="button" className="memory-cancel" onClick={cancelMemoryEdit}><X size={16}/>{tr('انصراف','Cancel')}</button>}</div>
      </div>
      <div className="memory-album-grid">{(activeAlbumId === 'all' ? data.memories : data.memories.filter((memory) => memory.albumId === activeAlbumId)).map((memory) => { const album = (data.albums ?? []).find((item) => item.id === memory.albumId); const photos = memory.photos ?? []; return <article className="memory-album-card" key={memory.id}>
        <div className="memory-photo-cover">{photos[0] ? <button type="button" onClick={() => setLightbox({ memoryId: memory.id, index: 0 })} aria-label={tr('باز کردن عکس','Open photo')}><img src={photos[0]} alt={memory.title}/></button> : <div className="memory-no-photo"><BookHeart size={28}/><span>{tr('یک لحظه برای همیشه','A moment to keep')}</span></div>}{photos.length > 1 && <span className="photo-count"><Images size={13}/>{photos.length}</span>}</div>
        <div className="memory-card-copy"><small>{album?.title ?? tr('خاطرهٔ آزاد','Unsorted memory')}</small><h4>{memory.title}</h4><p>{memory.note}</p><time>{new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'medium' }).format(new Date(memory.createdAt))}</time></div>
        {photos.length > 1 && <div className="memory-thumbnails">{photos.slice(1, 5).map((photo, index) => <button type="button" key={index} onClick={() => setLightbox({ memoryId: memory.id, index: index + 1 })}><img src={photo} alt={tr('عکس خاطره','Memory photo')}/></button>)}{photos.length > 5 && <span>+{photos.length - 5}</span>}</div>}
        <div className="memory-actions"><button type="button" className="memory-edit" title={tr('ویرایش خاطره','Edit memory')} onClick={() => editMemory(memory.id)}><Pencil size={16}/></button><button type="button" className="memory-delete" title={tr('حذف خاطره','Delete memory')} onClick={() => { if (window.confirm(tr('این خاطره حذف شود؟','Delete this memory?'))) deleteMemory(memory.id) }}><Trash2 size={16}/></button></div>
      </article>})}</div>
      {(activeAlbumId === 'all' ? data.memories : data.memories.filter((memory) => memory.albumId === activeAlbumId)).length === 0 && <div className="music-empty"><BookHeart size={28}/><strong>{tr('هنوز خاطره‌ای در این آلبوم نیست','No memories in this album yet')}</strong><span>{tr('اولین لحظه‌تان را ثبت کنید.','Save your first moment here.')}</span></div>}
      {lightbox && (() => { const memory = data.memories.find((item) => item.id === lightbox.memoryId); const photos = memory?.photos ?? []; const photo = photos[lightbox.index]; return memory && photo ? <div className="memory-lightbox" role="dialog" aria-modal="true" aria-label={tr('نمایش عکس خاطره','Memory photo viewer')} onClick={() => setLightbox(null)}><button type="button" className="lightbox-close" aria-label={tr('بستن','Close')} onClick={() => setLightbox(null)}><X size={24}/></button>{photos.length > 1 && <button type="button" className="lightbox-prev" aria-label={tr('عکس قبلی','Previous photo')} onClick={(event) => { event.stopPropagation(); setLightbox({ memoryId: memory.id, index: (lightbox.index - 1 + photos.length) % photos.length }) }}><ChevronRight size={28}/></button>}<div className="lightbox-content" onClick={(event) => event.stopPropagation()}><img src={photo} alt={memory.title}/><div className="lightbox-caption"><span>{lightbox.index + 1} / {photos.length}</span><h3>{memory.title}</h3><time>{new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'full' }).format(new Date(memory.createdAt))}</time><p>{memory.note}</p></div></div>{photos.length > 1 && <button type="button" className="lightbox-next" aria-label={tr('عکس بعدی','Next photo')} onClick={(event) => { event.stopPropagation(); setLightbox({ memoryId: memory.id, index: (lightbox.index + 1) % photos.length }) }}><ChevronLeft size={28}/></button>}</div> : null })()}
    </section>}
    {section === 'dreams' && <section className="content-card"><h3>{tr('چه رؤیایی را با هم زندگی کنیم؟','What dream shall we make real together?')}</h3><p className="muted">{tr('از آرزوهای کوچک تا برنامه‌های بزرگ آینده.','From little wishes to big plans for the future.')}</p><div className="inline-form"><input value={dreamTitle} onChange={(event) => setDreamTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addDream() }} placeholder={tr('مثلاً اولین سفر دونفره','e.g. Our first trip together')}/><button className="primary-button compact" onClick={addDream}><Plus size={17}/> افزودن</button></div><div className="entry-list">{data.dreams.map((dream) => <div className={heldDreamId === dream.id ? "dream-entry dream-held" : "dream-entry"} key={dream.id} onPointerDown={() => startDreamHold(dream.id)} onPointerUp={clearDreamHold} onPointerLeave={clearDreamHold} onPointerCancel={clearDreamHold} onContextMenu={(event) => { event.preventDefault(); clearDreamHold(); setHeldDreamId(dream.id) }}><input type="checkbox" aria-label={`علامت‌گذاری «${dream.title}» به‌عنوان انجام‌شده`} checked={dream.done} onChange={() => setData((current) => ({ ...current, dreams: current.dreams.map((item) => item.id === dream.id ? { ...item, done: !item.done } : item) }))}/><span className={dream.done ? "dream-done" : ""}>{dream.title}</span>{dream.done && <small>{tr('انجام شد ✨','Done ✨')}</small>}{heldDreamId === dream.id && <button type="button" className="dream-delete" aria-label={`حذف رؤیای ${dream.title}`} title="حذف رؤیا" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); if (window.confirm(`رؤیای «${dream.title}» حذف شود؟`)) deleteDream(dream.id); else setHeldDreamId(null) }}><Trash2 size={16}/> حذف</button>}</div>)}</div></section>}
    {section === 'music' && <section className="content-card music-library">
      <div className="music-intro"><span className="music-icon"><Music2 size={22}/></span><div><h3>{tr('موسیقیِ ما','Our music')}</h3><p className="muted">{tr('آهنگ‌هایی که بخشی از داستان دونفرهٔ ما شده‌اند.','Songs that became part of our story.')}</p></div></div>
      <div className="music-privacy">♡ {tr('فقط اطلاعات متنی ذخیره می‌شود؛ هیچ فایل صوتی آپلود نمی‌شود.','Only text details are stored. No audio files are uploaded.')}</div>
      <div className="music-form"><h4>{tr('ثبت یک آهنگ تازه','Add a song')}</h4>
        <label>{tr('نام آهنگ','Song title')}<input value={musicTitle} onChange={(e) => setMusicTitle(e.target.value)} placeholder={tr('نام آهنگ','Song title')}/></label>
        <label>{tr('هنرمند / آهنگساز','Artist / Composer')}<input value={musicArtist} onChange={(e) => setMusicArtist(e.target.value)} placeholder={tr('نام هنرمند یا آهنگساز','Artist or composer')}/></label>
        <label>{tr('حس‌وحال','Mood')}<select value={musicMood} onChange={(e) => setMusicMood(e.target.value)}>{musicMoods.map((mood) => <option key={mood} value={mood}>{language === 'fa' ? mood : ({'عاشقانه':'Romantic','دلتنگی':'Longing','آرامش':'Calm','خاطره‌انگیز':'Nostalgic','امید':'Hopeful','شادی':'Joyful','سفر':'Travel','سایر':'Other'} as Record<string,string>)[mood]}</option>)}</select></label>
        <label>{tr('خاطرهٔ مشترک ما از این آهنگ','Our shared memory of this song')}<textarea value={musicMemory} onChange={(e) => setMusicMemory(e.target.value)} placeholder={tr('این آهنگ ما را یاد کدام لحظه می‌اندازد؟','Which moment does this song remind us of?')}/></label>
        <label>{tr('لینک خارجی (اختیاری)','External link (optional)')}<input type="url" inputMode="url" value={musicLink} onChange={(e) => setMusicLink(e.target.value)} placeholder="https://youtu.be/... یا https://open.spotify.com/..." dir="ltr"/></label>
        <button type="button" className="primary-button" disabled={!musicTitle.trim() || !musicArtist.trim() || !musicMemory.trim() || (!!musicLink.trim() && !/^https?:\/\//i.test(musicLink.trim()))} onClick={addMusicTrack}><Plus size={16}/>{tr('ذخیره در موسیقی ما','Save to our music')}</button>
      </div>
      <div className="music-tools"><label className="music-search"><span>{tr('جستجو','Search')}</span><input value={musicSearch} onChange={(e) => setMusicSearch(e.target.value)} placeholder={tr('نام آهنگ، هنرمند یا خاطره…','Song, artist or memory…')}/></label><label className="music-filter"><span>{tr('فیلتر حس‌وحال','Filter by mood')}</span><select value={musicMoodFilter} onChange={(e) => setMusicMoodFilter(e.target.value)}><option value="all">{tr('همهٔ حس‌وحال‌ها','All moods')}</option>{musicMoods.map((mood) => <option key={mood} value={mood}>{language === 'fa' ? mood : ({'عاشقانه':'Romantic','دلتنگی':'Longing','آرامش':'Calm','خاطره‌انگیز':'Nostalgic','امید':'Hopeful','شادی':'Joyful','سفر':'Travel','سایر':'Other'} as Record<string,string>)[mood]}</option>)}</select></label></div>
      <div className="music-count">{tr('آهنگ‌های ثبت‌شده','Saved songs')}: {(data.music ?? []).length}</div>
      {visibleMusic.length ? <div className="music-grid">{visibleMusic.map((track,index) => <article className={'music-track music-tone-'+(index%4)} key={track.id}><div className="music-track-top"><span><Music2 size={17}/></span><small>{track.mood}</small><button type="button" title={tr('حذف آهنگ','Delete song')} aria-label={tr('حذف آهنگ','Delete song')} onClick={() => { if (window.confirm(tr('این آهنگ از آرشیو حذف شود؟','Delete this song from the collection?'))) deleteMusicTrack(track.id) }}><Trash2 size={15}/></button></div><h4>{track.title}</h4><p className="music-artist">{track.artist}</p><p className="music-memory">“{track.memory}”</p><div className="music-track-bottom"><time>{new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'medium' }).format(new Date(track.createdAt))}</time>{track.link && <a href={track.link} target="_blank" rel="noopener noreferrer">{tr('شنیدن آهنگ','Open song')} ↗</a>}</div></article>)}</div> : <div className="music-empty"><Music2 size={28}/><strong>{(data.music ?? []).length ? tr('آهنگی با این جستجو پیدا نشد.','No songs match this search.') : tr('هنوز آهنگی ثبت نکرده‌ایم.','No songs saved yet.')}</strong><span>{tr('اولین آهنگ خاطره‌انگیزتان را ثبت کنید.','Add the first song that means something to you.')}</span></div>}
    </section>}
    {section === 'dates' && <section className="content-card calendar-card">
      <div className="calendar-head"><div><h3>{tr('تقویم دونفرهٔ ما','Our shared calendar')}</h3><p className="muted">{tr('رویدادهای روزمره و اطلاعات چرخه بدن در دو بخش جدا.','Everyday events and cycle information in separate spaces.')}</p></div><div className="calendar-month-nav"><button type="button" aria-label="ماه قبل" onClick={() => moveCalendarMonth(-1)}>‹</button><strong>{persianDate(monthStart,{month:'long',year:'numeric'})}</strong><button type="button" aria-label="ماه بعد" onClick={() => moveCalendarMonth(1)}>›</button></div></div>
      <div className="calendar-weekdays">{['ش','ی','د','س','چ','پ','ج'].map((day,index)=><span key={index}>{day}</span>)}</div>
      <div className="calendar-grid">{Array.from({length:monthCells.offset},(_,index)=><span className="calendar-blank" key={'blank-'+index}/>)}{monthCells.days.map(day=>{const iso=localDateKey(day),hasEvents=(data.events??[]).some(event=>event.date===iso),selected=iso===selectedCalendarDate;const isPeriod=(data.cycles??[]).some(cycle=>iso>=cycle.startDate&&iso<=cycle.endDate);const isPms=!isPeriod&&(data.cycles??[]).some(cycle=>iso>=keyOf(addDays(dateFromKey(cycle.startDate),-(cycle.pmsDays ?? pmsDays)))&&iso<cycle.startDate);const isForecast=!isPeriod&&!!predictedStart&&iso>=predictedStart&&iso<keyOf(addDays(dateFromKey(predictedStart),averagePeriodLength));const isForecastPms=!isPeriod&&!isPms&&!!predictedStart&&!isForecast&&iso>=keyOf(addDays(dateFromKey(predictedStart),-pmsDays))&&iso<predictedStart;return <button type="button" key={iso} className={['calendar-day',selected?'selected':'',isPeriod?'cycle-period':'',isPms?'cycle-pms':'',isForecast?'cycle-forecast':'',isForecastPms?'cycle-forecast-pms':'',hasEvents?'has-event':''].filter(Boolean).join(' ')} onClick={()=>setSelectedCalendarDate(iso)} aria-label={new Intl.DateTimeFormat('fa-IR',{dateStyle:'full'}).format(day)}><strong>{persianDate(day,{day:'numeric'})}</strong><span>{new Intl.DateTimeFormat('en-US-u-ca-gregory',{day:'numeric'}).format(day)}</span><small>{calendarParts(day,'islamic-umalqura').day}</small>{isPeriod&&<i className="cycle-marker period-marker">●</i>}{isPms&&<i className="cycle-marker pms-marker">✦</i>}{isForecast&&<i className="cycle-marker forecast-marker">○</i>}{isForecastPms&&<i className="cycle-marker forecast-pms-marker">✧</i>}{hasEvents&&<b className="event-marker"/>}</button>})}</div>
      <div className="cycle-legend"><span><i className="legend-period"/> {tr('پریود ثبت‌شده','Logged period')}</span><span><i className="legend-pms"/> PMS</span><span><i className="legend-forecast"/> {tr('پیش‌بینی پریود','Predicted period')}</span><span><i className="legend-forecast-pms"/> {tr('پیش‌بینی PMS','Predicted PMS')}</span><span><i className="legend-event"/> {tr('رویداد','Event')}</span></div>
      <div className="calendar-selected-date"><strong>{persianDate(selectedDateObj,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</strong><div><span>{new Intl.DateTimeFormat('en-CA-u-ca-gregory',{dateStyle:'full'}).format(selectedDateObj)}</span><span>{new Intl.DateTimeFormat('fa-IR-u-ca-islamic-umalqura',{dateStyle:'full'}).format(selectedDateObj)}</span></div><div className="calendar-occasions"><b>{tr('مناسبت‌های این روز','Occasions')}</b>{selectedOccasions.length?selectedOccasions.map((occasion,index)=><span key={index}>✧ {occasion}</span>):<small>{tr('مناسبتی در فهرست داخلی برای این روز ثبت نشده.','No occasion listed for this date.')}</small>}</div></div>
      <section className="cycle-tracker"><div className="cycle-section-heading"><div><span className="cycle-eyebrow">{tr('سلامت و حال من','MY CYCLE')}</span><h3>{tr('چرخه قاعدگی و PMS','Period & PMS tracker')}</h3><p>{tr('این بخش کاملاً جدا از رویدادهای تقویم است.','Kept separate from calendar events.')}</p></div><span className="cycle-flower">✿</span></div>
        <div className="cycle-status-card"><span className="cycle-status-icon">{selectedDayCycle?'🌸':selectedDayPms?'🌷':selectedDayPredictedPeriod||selectedDayPredictedPms?'💗':'🌿'}</span><div><strong>{selectedDayCycle?tr('امروز در بازه پریود ثبت‌شده است','Today is within a logged period'):selectedDayPms?tr('امروز در بازه PMS ثبت‌شده است','Today is within your PMS window'):selectedDayPredictedPeriod?tr('پیش‌بینی روزهای پریود','Predicted period day'):selectedDayPredictedPms?tr('پیش‌بینی بازه PMS','Predicted PMS window'):tr('امروز خارج از بازه ثبت‌شده پریود و PMS است','No logged period or PMS window today')}</strong><small>{selectedDayCycle||selectedDayPms?tr('با خودت مهربان باش و به نیاز بدنت توجه کن.','Be gentle with yourself and listen to your body.'):selectedDayPredictedPeriod||selectedDayPredictedPms?tr('این فقط یک تخمین بر اساس چرخه‌های قبلی است.','This is only an estimate based on previous cycles.'):tr('هر بدنی الگوی خودش را دارد؛ هر زمان خواستی ثبت‌ها را به‌روز کن.','Every body has its own pattern; update your logs whenever you like.')}</small></div></div>
        <div className="cycle-stats"><div><small>{tr('میانگین طول سیکل','Average cycle')}</small><strong>{averageCycleLength?averageCycleLength+' '+tr('روز','days'):tr('پس از ۲ شروع','After 2 starts')}</strong></div><div><small>{tr('میانگین طول پریود','Average period')}</small><strong>{sortedCycles.length?averagePeriodLength+' '+tr('روز','days'):'—'}</strong></div><div><small>{tr('شروع احتمالی بعدی','Next estimated start')}</small><strong>{predictedStart?persianDate(dateFromKey(predictedStart),{day:'numeric',month:'short'}):'—'}</strong></div></div>
        <div className="cycle-entry-form"><h4>{tr('ثبت دستی یک دوره','Log a period')}</h4><div className="cycle-date-fields"><label>{tr('تاریخ شروع','Start date')}<input type="date" value={periodStartInput} onChange={event=>setPeriodStartInput(event.target.value)}/></label><label>{tr('تاریخ پایان','End date')}<input type="date" min={periodStartInput||undefined} value={periodEndInput} onChange={event=>setPeriodEndInput(event.target.value)}/></label></div><label className="pms-days-setting">{tr('مدت بازه PMS پیش از شروع (روز)','PMS window before period (days)')}<input type="number" min="1" max="14" value={pmsDaysInput} onChange={event=>{setPmsDaysInput(event.target.value);const value=Math.min(14,Math.max(1,Number(event.target.value)||5));setPrivateCycleData(current=>({...current,pmsDays:value}))}}/></label><button type="button" className="primary-button" disabled={!periodStartInput||!periodEndInput||periodEndInput<periodStartInput} onClick={addPeriodCycle}><Plus size={16}/>{tr('ذخیره دوره در تاریخچه','Save period to history')}</button><small className="cycle-privacy-note">{tr('پیش‌فرض PMS پنج روز است؛ می‌توانی آن را از ۱ تا ۱۴ روز تغییر بدهی.','PMS defaults to 5 days and can be changed from 1 to 14 days.')}</small></div>
        {predictedStart&&<div className="cycle-prediction-note">{tr('بازه تقریبی بعدی','Next estimated window')}: {persianDate(addDays(dateFromKey(predictedStart),-pmsDays),{day:'numeric',month:'long'})} – {persianDate(addDays(dateFromKey(predictedStart),averagePeriodLength-1),{day:'numeric',month:'long'})}. <small>{tr('پیش‌بینی قطعی نیست و با ثبت دوره‌های بیشتر دقیق‌تر می‌شود.','This is an estimate and may improve with more logs.')}</small></div>}
        <div className="cycle-history"><h4>{tr('تاریخچه دوره‌ها','Period history')} <span>{sortedCycles.length}</span></h4>{sortedCycles.length?sortedCycles.slice().reverse().map(cycle=><article className="cycle-history-item" key={cycle.id}><span className="history-flower">🌸</span><div><strong>{persianDate(dateFromKey(cycle.startDate),{day:'numeric',month:'long',year:'numeric'})}</strong><small>{tr('تا','to')} {persianDate(dateFromKey(cycle.endDate),{day:'numeric',month:'long',year:'numeric'})} · {diffDays(cycle.startDate,cycle.endDate)+1} {tr('روز','days')}</small></div><button type="button" onClick={()=>{if(window.confirm(tr('این دوره از تاریخچه حذف شود؟','Delete this period?')))deletePeriodCycle(cycle.id)}} aria-label={tr('حذف دوره','Delete period')}><Trash2 size={15}/></button></article>):<p className="muted">{tr('هنوز دوره‌ای ثبت نشده؛ تاریخ شروع و پایان را وارد کن.','No periods logged yet. Add start and end dates above.')}</p>}</div>
        {(selectedDayCycle||selectedDayPms||selectedDayPredictedPeriod||selectedDayPredictedPms)&&<div className="period-message-box"><button type="button" className="soft-button" onClick={preparePeriodMessage}><Heart size={16}/>{tr('آماده کردن پیام برای رامین','Prepare a message for Ramin')}</button>{preparedPeriodMessage&&<div className="prepared-message"><p>{preparedPeriodMessage}</p><small>{tr('پیام آماده شد و در صورت پشتیبانی مرورگر کپی شد.','Message prepared and copied if supported.')}</small></div>}</div>}</section>
      <section className="calendar-daily-events"><div className="calendar-event-form"><h4>{tr('رویدادهای روزمره','Everyday events')}</h4><input value={eventTitle} onChange={event=>setEventTitle(event.target.value)} onKeyDown={event=>{if(event.key==='Enter')addCalendarEvent()}} placeholder={tr('عنوان رویداد؛ مثلاً تولد یا سالگرد','Event title, e.g. birthday or anniversary')}/><textarea value={eventNote} onChange={event=>setEventNote(event.target.value)} placeholder={tr('توضیحات (اختیاری)','Notes (optional)')}/><button type="button" className="primary-button" onClick={addCalendarEvent} disabled={!eventTitle.trim()}><Plus size={16}/>{tr('ثبت رویداد','Save event')}</button></div>
      <div className="calendar-events"><h4>{tr('رویدادهای این روز','Events on this day')} <span>{selectedEvents.length}</span></h4>{selectedEvents.length?selectedEvents.map(event=><article className="calendar-event" key={event.id}><span className="event-dot">♡</span><div><strong>{event.title}</strong>{event.note&&<small>{event.note}</small>}</div><button type="button" onClick={()=>{if(window.confirm(tr('این رویداد حذف شود؟','Delete this event?')))deleteCalendarEvent(event.id)}} aria-label={tr('حذف رویداد','Delete event')}><Trash2 size={16}/></button></article>):<p className="muted">{tr('برای این روز هنوز رویدادی ثبت نشده.','No events saved for this day yet.')}</p>}</div>
      <div className="calendar-all-events"><h4>{tr('همهٔ رویدادها','All events')}</h4>{(data.events??[]).length?[...(data.events??[])].sort((a,b)=>a.date.localeCompare(b.date)).map(event=><button type="button" key={event.id} onClick={()=>{setSelectedCalendarDate(event.date);setCalendarAnchor(dateFromKey(event.date))}}><strong>{event.title}</strong><span>{persianDate(dateFromKey(event.date),{dateStyle:'medium'})}</span></button>):<p className="muted">{tr('رویدادی ثبت نشده است.','No events yet.')}</p>}</div></section>
    </section>}
    {section === 'money' && <section className="content-card"><h3>{tr('حساب مشترک ما','Our shared finances')}</h3><div className="empty-state"><Wallet size={32}/><strong>{tr('برنامه‌های مالی دونفره','Our shared financial plans')}</strong><span>دفتر هزینه‌ها و هدف‌های پس‌انداز؛ بدون اتصال به حساب بانکی.</span></div></section>}
    {section === 'settings' && <section className="content-card"><h3>{tr('تنظیمات و حریم خصوصی','Settings & privacy')}</h3><label className="oauth-field"><span>شناسه OAuth گوگل (Client ID)</span><input type="text" dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={driveClientId} onChange={(event) => { const value = event.target.value; setDriveClientId(value); localStorage.setItem('us-google-oauth-client-id', value) }} placeholder="xxxxx.apps.googleusercontent.com"/><small>شناسهٔ OAuth را از Google Cloud Console ← APIs & Services ← Credentials کپی کن. همین شناسه را روی هر دو گوشی وارد کن؛ مقدار آن محرمانه نیست.</small></label><div className="drive-status-panel"><div className="drive-status-title"><Cloud size={18}/><strong>{tr('وضعیت کامل اتصال به Google Drive','Google Drive connection status')}</strong></div><div className="setting-row"><span>{tr('اتصال اینترنت','Internet connection')}</span><strong className={online ? 'status-good' : 'status-bad'}>{online ? '● برقرار' : '● قطع'}</strong></div><div className="setting-row"><span>{tr('شناسه OAuth','OAuth ID')}</span><strong className={driveClientId.trim() ? 'status-good' : 'status-bad'}>{driveClientId.trim() ? '● ثبت شده' : '● وارد نشده'}</strong></div><div className="setting-row"><span>{tr('مجوز حساب گوگل','Google account permission')}</span><strong className={driveSession ? 'status-good' : 'status-wait'}>{driveSession ? '● دریافت شده' : '● هنوز متصل نشده'}</strong></div><div className="setting-row"><span>{tr('حساب متصل','Connected account')}</span><strong dir="ltr">{driveEmail || '—'}</strong></div><div className="setting-row"><span>{tr('وضعیت ذخیره‌سازی ابری','Cloud storage status')}</span><strong className={lastSynced ? 'status-good' : 'status-wait'}>{lastSynced ? '● ذخیره موفق تأیید شده' : '● هنوز آزمایش نشده'}</strong></div><div className="setting-row"><span>{tr('آخرین نتیجه','Last result')}</span><strong>{driveStatus}</strong></div><div className="setting-row"><span>{tr('آخرین همگام‌سازی موفق','Last successful sync')}</span><strong>{lastSynced ? new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(lastSynced)) : '—'}</strong></div></div><p className="muted">هر دو گوشی باید با همین جیمیل اختصاصی متصل شوند. برنامه فقط به فایل‌های خودش در Drive دسترسی می‌گیرد.</p>{driveError && <p className="error-text">{driveError}</p>}<button className="primary-button" disabled={syncing} onClick={() => void syncWithDrive(true)}>{syncing ? 'در حال همگام‌سازی…' : driveSession ? 'همگام‌سازی اکنون' : 'اتصال حساب گوگل مشترک'} <Cloud size={16}/></button><button className="soft-button" onClick={() => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'us-backup.json'; anchor.click(); URL.revokeObjectURL(url) }}>دریافت نسخه پشتیبان <Send size={16}/></button></section>}
    <nav className="bottom-nav" aria-label="بخش‌های برنامه">{nav.map((item) => { const Icon = item.icon; return <button key={item.id} className={section === item.id ? 'nav-item active' : 'nav-item'} onClick={() => setSection(item.id)}><Icon size={19}/><span>{item.label}</span></button> })}</nav>
    {section === 'settings' && <footer>نسخه {APP_VERSION} · ساخته‌شده با عشق، برای دنیای دونفره شما <Heart size={12} fill="currentColor"/> · قدرت گرفته از ایلیا</footer>}
  </main>
}
