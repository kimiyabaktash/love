import { useEffect, useMemo, useRef, useState } from 'react'
import { Heart, Home, Smile, Images, Music2, Sparkles, CalendarDays, Wallet, Settings, Plus, Cloud, CloudOff, Send, BookHeart, Trash2, Pencil, X } from 'lucide-react'
import { openDB } from 'idb'
import type { LocalState } from './types'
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
  const [musicTitle, setMusicTitle] = useState('')
  const [musicArtist, setMusicArtist] = useState('')
  const [musicMood, setMusicMood] = useState('عاشقانه')
  const [musicMemory, setMusicMemory] = useState('')
  const [musicLink, setMusicLink] = useState('')
  const [musicSearch, setMusicSearch] = useState('')
  const [musicMoodFilter, setMusicMoodFilter] = useState('all')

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
  const addMemory = () => {
    if (!memoryTitle.trim()) return
    if (editingMemoryId) {
      setData((current) => ({ ...current, memories: current.memories.map((memory) => memory.id === editingMemoryId ? { ...memory, title: memoryTitle.trim(), note: memoryNote.trim() } : memory) }))
      setEditingMemoryId(null)
    } else {
      setData((current) => ({ ...current, memories: [{ id: crypto.randomUUID(), title: memoryTitle.trim(), note: memoryNote.trim(), createdAt: new Date().toISOString() }, ...current.memories] }))
    }
    setMemoryTitle(''); setMemoryNote('')
  }
  const editMemory = (id: string) => {
    const memory = data.memories.find((item) => item.id === id)
    if (!memory) return
    setMemoryTitle(memory.title); setMemoryNote(memory.note); setEditingMemoryId(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const cancelMemoryEdit = () => { setEditingMemoryId(null); setMemoryTitle(''); setMemoryNote('') }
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
    {section === 'memories' && <section className="content-card"><h3>{editingMemoryId ? 'ویرایش خاطره' : 'خاطره‌ای برای نگه‌داشتن'}</h3><p className="muted">یادداشت‌ها ابتدا روی دستگاه ذخیره می‌شوند. برای دیدن آن‌ها در گوشی دیگر، همگام‌سازی Drive را از تنظیمات اجرا کن.</p><input value={memoryTitle} onChange={(event) => setMemoryTitle(event.target.value)} placeholder={tr('عنوان خاطره، مثلاً اولین تماس تصویری','Memory title, e.g. our first video call')}/><textarea value={memoryNote} onChange={(event) => setMemoryNote(event.target.value)} placeholder={tr('جزئیات، مکان، تاریخ یا حسی که داشتی…','Details, place, date or how it felt…')}/><div className="memory-form-actions"><button className="primary-button" onClick={addMemory}><Plus size={17}/> {editingMemoryId ? 'ذخیره ویرایش' : 'ذخیره خاطره'}</button>{editingMemoryId && <button type="button" className="memory-cancel" onClick={cancelMemoryEdit}><X size={16}/> انصراف</button>}</div><div className="entry-list">{data.memories.map((memory) => <div className="entry memory-entry" key={memory.id}><span className="icon-bubble"><BookHeart size={17}/></span><div className="memory-copy"><strong>{memory.title}</strong><small>{memory.note} · {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(memory.createdAt))}</small></div><div className="memory-actions"><button type="button" className="memory-edit" title="ویرایش خاطره" aria-label={`ویرایش خاطره ${memory.title}`} onClick={() => editMemory(memory.id)}><Pencil size={16}/></button><button type="button" className="memory-delete" title="حذف خاطره" aria-label={`حذف خاطره ${memory.title}`} onClick={() => { if (window.confirm(`خاطره «${memory.title}» حذف شود؟`)) deleteMemory(memory.id) }}><Trash2 size={16}/></button></div></div>)}</div></section>}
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
      <div className="calendar-head"><div><h3>{tr('تقویم دونفرهٔ ما','Our shared calendar')}</h3><p className="muted">{tr('هر تاریخ را در سه تقویم ببینید و رویدادهای مشترک ثبت کنید.','See every date in three calendars and add shared events.')}</p></div><div className="calendar-month-nav"><button type="button" aria-label="ماه قبل" onClick={() => moveCalendarMonth(-1)}>‹</button><strong>{persianDate(monthStart, { month: 'long', year: 'numeric' })}</strong><button type="button" aria-label="ماه بعد" onClick={() => moveCalendarMonth(1)}>›</button></div></div>
      <div className="calendar-weekdays">{['ش','ی','د','س','چ','پ','ج'].map((day, index) => <span key={index}>{day}</span>)}</div>
      <div className="calendar-grid">
        {Array.from({ length: monthCells.offset }, (_, index) => <span className="calendar-blank" key={'blank-'+index}/>)}
        {monthCells.days.map((day) => {
          const iso = localDateKey(day)
          const hasEvents = (data.events ?? []).some((event) => event.date === iso)
          const selected = iso === selectedCalendarDate
          return <button type="button" key={iso} className={selected ? 'calendar-day selected' : 'calendar-day'} onClick={() => setSelectedCalendarDate(iso)} aria-label={new Intl.DateTimeFormat('fa-IR', { dateStyle: 'full' }).format(day)}>
            <strong>{persianDate(day, { day: 'numeric' })}</strong><span>{new Intl.DateTimeFormat('en-US-u-ca-gregory', { day: 'numeric' }).format(day)}</span><small>{new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', { day: 'numeric' }).format(day)}</small>{hasEvents && <i/>}
          </button>
        })}
      </div>
      <div className="calendar-selected-date">
        <strong>{persianDate(new Date(selectedCalendarDate + 'T12:00:00'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong>
        <div><span>{new Intl.DateTimeFormat('en-CA-u-ca-gregory', { dateStyle: 'full' }).format(new Date(selectedCalendarDate + 'T12:00:00'))}</span><span>{new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { dateStyle: 'full' }).format(new Date(selectedCalendarDate + 'T12:00:00'))}</span></div>
      </div>
      <div className="calendar-event-form"><h4>{tr('ثبت رویداد برای این روز','Add an event for this day')}</h4><input value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addCalendarEvent() }} placeholder={tr('عنوان رویداد؛ مثلاً تولد یا سالگرد','Event title, e.g. birthday or anniversary')}/><textarea value={eventNote} onChange={(event) => setEventNote(event.target.value)} placeholder={tr('توضیحات (اختیاری)','Notes (optional)')}/><button type="button" className="primary-button" onClick={addCalendarEvent} disabled={!eventTitle.trim()}><Plus size={16}/>{tr('ثبت رویداد','Save event')}</button></div>
      <div className="calendar-events"><h4>{tr('رویدادهای این روز','Events on this day')} <span>{selectedEvents.length}</span></h4>{selectedEvents.length ? selectedEvents.map((event) => <article className="calendar-event" key={event.id}><span className="event-dot">♡</span><div><strong>{event.title}</strong>{event.note && <small>{event.note}</small>}</div><button type="button" onClick={() => { if (window.confirm(tr('این رویداد حذف شود؟','Delete this event?'))) deleteCalendarEvent(event.id) }} aria-label={tr('حذف رویداد','Delete event')}><Trash2 size={16}/></button></article>) : <p className="muted">{tr('برای این روز هنوز رویدادی ثبت نشده.','No events saved for this day yet.')}</p>}</div>
      <div className="calendar-all-events"><h4>{tr('همهٔ رویدادها','All events')}</h4>{(data.events ?? []).length ? [...(data.events ?? [])].sort((a,b) => a.date.localeCompare(b.date)).map((event) => <button type="button" key={event.id} onClick={() => { setSelectedCalendarDate(event.date); setCalendarAnchor(new Date(event.date + 'T12:00:00')) }}><strong>{event.title}</strong><span>{persianDate(new Date(event.date + 'T12:00:00'), { dateStyle: 'medium' })}</span></button>) : <p className="muted">{tr('رویدادی ثبت نشده است.','No events yet.')}</p>}</div>
    </section>}
    {section === 'money' && <section className="content-card"><h3>{tr('حساب مشترک ما','Our shared finances')}</h3><div className="empty-state"><Wallet size={32}/><strong>{tr('برنامه‌های مالی دونفره','Our shared financial plans')}</strong><span>دفتر هزینه‌ها و هدف‌های پس‌انداز؛ بدون اتصال به حساب بانکی.</span></div></section>}
    {section === 'settings' && <section className="content-card"><h3>{tr('تنظیمات و حریم خصوصی','Settings & privacy')}</h3><label className="oauth-field"><span>شناسه OAuth گوگل (Client ID)</span><input type="text" dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={driveClientId} onChange={(event) => { const value = event.target.value; setDriveClientId(value); localStorage.setItem('us-google-oauth-client-id', value) }} placeholder="xxxxx.apps.googleusercontent.com"/><small>شناسهٔ OAuth را از Google Cloud Console ← APIs & Services ← Credentials کپی کن. همین شناسه را روی هر دو گوشی وارد کن؛ مقدار آن محرمانه نیست.</small></label><div className="drive-status-panel"><div className="drive-status-title"><Cloud size={18}/><strong>{tr('وضعیت کامل اتصال به Google Drive','Google Drive connection status')}</strong></div><div className="setting-row"><span>{tr('اتصال اینترنت','Internet connection')}</span><strong className={online ? 'status-good' : 'status-bad'}>{online ? '● برقرار' : '● قطع'}</strong></div><div className="setting-row"><span>{tr('شناسه OAuth','OAuth ID')}</span><strong className={driveClientId.trim() ? 'status-good' : 'status-bad'}>{driveClientId.trim() ? '● ثبت شده' : '● وارد نشده'}</strong></div><div className="setting-row"><span>{tr('مجوز حساب گوگل','Google account permission')}</span><strong className={driveSession ? 'status-good' : 'status-wait'}>{driveSession ? '● دریافت شده' : '● هنوز متصل نشده'}</strong></div><div className="setting-row"><span>{tr('حساب متصل','Connected account')}</span><strong dir="ltr">{driveEmail || '—'}</strong></div><div className="setting-row"><span>{tr('وضعیت ذخیره‌سازی ابری','Cloud storage status')}</span><strong className={lastSynced ? 'status-good' : 'status-wait'}>{lastSynced ? '● ذخیره موفق تأیید شده' : '● هنوز آزمایش نشده'}</strong></div><div className="setting-row"><span>{tr('آخرین نتیجه','Last result')}</span><strong>{driveStatus}</strong></div><div className="setting-row"><span>{tr('آخرین همگام‌سازی موفق','Last successful sync')}</span><strong>{lastSynced ? new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(lastSynced)) : '—'}</strong></div></div><p className="muted">هر دو گوشی باید با همین جیمیل اختصاصی متصل شوند. برنامه فقط به فایل‌های خودش در Drive دسترسی می‌گیرد.</p>{driveError && <p className="error-text">{driveError}</p>}<button className="primary-button" disabled={syncing} onClick={() => void syncWithDrive(true)}>{syncing ? 'در حال همگام‌سازی…' : driveSession ? 'همگام‌سازی اکنون' : 'اتصال حساب گوگل مشترک'} <Cloud size={16}/></button><button className="soft-button" onClick={() => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'us-backup.json'; anchor.click(); URL.revokeObjectURL(url) }}>دریافت نسخه پشتیبان <Send size={16}/></button></section>}
    <nav className="bottom-nav" aria-label="بخش‌های برنامه">{nav.map((item) => { const Icon = item.icon; return <button key={item.id} className={section === item.id ? 'nav-item active' : 'nav-item'} onClick={() => setSection(item.id)}><Icon size={19}/><span>{item.label}</span></button> })}</nav>
    {section === 'settings' && <footer>نسخه {APP_VERSION} · ساخته‌شده با عشق، برای دنیای دونفره شما <Heart size={12} fill="currentColor"/> · قدرت گرفته از ایلیا</footer>}
  </main>
}
