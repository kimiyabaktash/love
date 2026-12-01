import { useEffect, useMemo, useRef, useState } from 'react'
import { Heart, Home, Smile, Images, Music2, Sparkles, CalendarDays, Wallet, Settings, Plus, Cloud, CloudOff, Send, BookHeart, Trash2, Pencil, X } from 'lucide-react'
import { openDB } from 'idb'
import type { LocalState } from './types'
import { APP_VERSION } from './version'
import { syncSharedData, requestDriveAccess, type DriveSession } from './google-drive'

const DB_NAME = 'us-couple-local'
const STORE = 'workspace'
const initial: LocalState = { moods: [], dreams: [], memories: [], deletedDreamIds: [] }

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
    if (syncing) { if (showNotice) setSyncNotice(tr('همگام‌سازی در حال انجام است؛ کمی صبر کن.','Sync در حال انجام است؛ کمی صبر کن.')); return }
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
      setDriveStatus(tr('در حال همگام‌سازی اطلاعات…','در حال Sync اطلاعات…'))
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
  if (!ready) return <main className="loading">داریم دنیای دونفره‌تان را آماده می‌کنیم… ♡</main>

  return <main className="app-shell" lang={language} dir={language === 'fa' ? 'rtl' : 'ltr'}>
    <header className="topbar">
      <div className="brand"><span className="brand-mark"><Heart size={19} fill="currentColor" /></span><div><strong>Us <span>| ما دو نفر</span></strong><small>دنیای کوچکِ فقط شما</small></div></div>
      <div className="top-actions"><select aria-label="Language" value={language} onChange={(event) => changeLanguage(event.target.value as 'fa' | 'en')}><option value="fa">فارسی</option><option value="en">English</option></select><button type="button" className={online ? 'sync-pill sync-action' : 'sync-pill offline sync-action'} onClick={() => void syncWithDrive(true)} disabled={syncing}>{syncing ? tr('در حال ذخیره…','Saving…') : <>{online ? <Cloud size={14}/> : <CloudOff size={14}/>} {online ? (driveSession ? tr('همگام‌سازی','Sync') : tr('اتصال / همگام‌سازی','اتصال / Sync')) : tr('حالت آفلاین','Offline')}</>}</button><select aria-label="پروفایل آزمایشی؛ ورود امن هنوز فعال نیست" value={profile} onChange={(event) => { setProfile(event.target.value); localStorage.setItem('us-profile', event.target.value) }}><option value="Kimia">Kimia</option><option value="Ramin">Ramin</option></select></div>
    </header>
    {syncNotice && <div className={syncNotice.startsWith('✓') ? 'sync-notice success' : 'sync-notice'} role="status"><span>{syncNotice}</span><button type="button" aria-label="بستن پیام" onClick={() => setSyncNotice('tr(')}>×</button></div>}
    <section className="welcome-card"><div className="welcome-glow">♡</div><p className="eyebrow">A LITTLE WORLD FOR TWO</p><h1>هر جا که باشیم،<br/><em>{tr(',')}>×</button></div>}
    <section className="welcome-card"><div className="welcome-glow">♡</div><p className="eyebrow">A LITTLE WORLD FOR TWO</p><h1>Wherever we are,<br/><em>{tr(')یک دنیای مشترک داریم.','we share one little world.tr(')}</em></h1><p className="welcome-copy">برای لحظه‌هایی که می‌خواهید نگه‌شان دارید؛ برای رؤیاهایی که با هم می‌سازید.</p><div className="distance-line"><span>Kimia</span><Heart size={15} fill="currentColor"/><span>Ramin</span></div></section>
    <div className="section-heading"><div><span className="eyebrow">{tr(',')}</em></h1><p className="welcome-copy">For moments worth keeping and dreams we build together.</p><div className="distance-line"><span>Kimia</span><Heart size={15} fill="currentColor"/><span>Ramin</span></div></section>
    <div className="section-heading"><div><span className="eyebrow">{tr(')فضای کوچک ما','OUR LITTLE SPACE')}</span><h2>{nav.find((item) => item.id === section)?.label}</h2></div><span className="today">{new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'full' }).format(new Date())}</span></div>

    {section === 'hometr(' && <div className="dashboard-grid">
      <article className="feature-card mood-card"><div className="card-title"><span className="icon-bubble"><Smile size={18}/></span><span>حال امروز ما</span></div><div className="mood-summary">{latestMood ? <><b>{latestMood.emoji}</b><span>{latestMood.owner === ',' && <div className="dashboard-grid">
      <article className="feature-card mood-card"><div className="card-title"><span className="icon-bubble"><Smile size={18}/></span><span>Our mood today</span></div><div className="mood-summary">{latestMood ? <><b>{latestMood.emoji}</b><span>{latestMood.owner === ')Kimia' || latestMood.owner === 'Partner 1' ? tr('کیمیا','Kimia') : tr('رامین','Ramin')}: {latestMood.label}</span></> : <><b>💗</b><span>هنوز حال امروزتان ثبت نشده</span></>}</div><button className="soft-button" onClick={() => setSection('moodtr(')}>ثبت حال امروز <Plus size={16}/></button></article>
      <article className="feature-card"><div className="card-title"><span className="icon-bubble blue"><BookHeart size={18}/></span><span>آخرین خاطره</span></div><h3>{data.memories[0]?.title ?? tr(',')}>Check in today <Plus size={16}/></button></article>
      <article className="feature-card"><div className="card-title"><span className="icon-bubble blue"><BookHeart size={18}/></span><span>آخرین خاطره</span></div><h3>{data.memories[0]?.title ?? tr(')یک خاطره تازه بسازید','Create a new memory')}}</h3><p>{data.memories[0]?.note ?? tr(tr('لحظه‌های کوچک، بعدها بزرگ‌ترین یادگاری‌ها می‌شوند.','Small moments become our greatest keepsakes.'),'Small moments become our greatest keepsakes.')}}</p><button className="text-button" onClick={() => setSection('memoriestr(')}>رفتن به آلبوم‌ها ←</button></article>
      <article className="feature-card"><div className="card-title"><span className="icon-bubble lilac"><Sparkles size={18}/></span><span>رؤیاهای مشترک</span></div><div className="big-number">{data.dreams.length}</div><p>رؤیا ثبت‌شده</p><button className="text-button" onClick={() => setSection(',')}>Open memories →</button></article>
      <article className="feature-card"><div className="card-title"><span className="icon-bubble lilac"><Sparkles size={18}/></span><span>رؤیاهای مشترک</span></div><div className="big-number">{data.dreams.length}</div><p>رؤیا ثبت‌شده</p><button className="text-button" onClick={() => setSection(')dreamstr(')}>دیدن رؤیاها ←</button></article>
      <article className="feature-card quote-card"><span>«</span><p>فاصله فقط جای ما را عوض می‌کند، نه جایی را که در دل هم داریم.</p><small>برای روزهای دوری ♡</small></article>
    </div>}
    {section === ',')}>دیدن رؤیاها ←</button></article>
      <article className="feature-card quote-card"><span>«</span><p>فاصله فقط جای ما را عوض می‌کند، نه جایی را که در دل هم داریم.</p><small>For the days apart ♡</small></article>
    </div>}
    {section === ')moodtr(' && <section className="content-card"><h3>امروز دلت چه رنگی است؟</h3><p className="muted">یک حال را انتخاب کن؛ اگر خواستی چند کلمه هم برای نفر دیگر بنویس.</p><div className="mood-grid">{moods.map((mood) => <button className="mood-choice" key={mood.label} onClick={() => addMood(mood.emoji, mood.label)}><span>{mood.emoji}</span>{language === ',' && <section className="content-card"><h3>امروز دلت چه رنگی است؟</h3><p className="muted">Choose a mood, and leave a few words for the other person if you like.</p><div className="mood-grid">{moods.map((mood) => <button className="mood-choice" key={mood.label} onClick={() => addMood(mood.emoji, mood.label)}><span>{mood.emoji}</span>{language === ')fatr(' ? mood.label : mood.en}</button>)}</div><textarea value={moodNote} onChange={(event) => setMoodNote(event.target.value)} placeholder=اگر دوست داری چیزی هم بگو…/><h3 className="subheading">آخرین حال‌های ثبت‌شده</h3><div className="entry-list">{data.moods.slice(0, 8).map((mood) => <div className="entry" key={mood.id}><b>{mood.emoji}</b><div><strong>{mood.owner === ',' ? mood.label : mood.en}</button>)}</div><textarea value={moodNote} onChange={(event) => setMoodNote(event.target.value)} placeholder=Add a note if you like…/><h3 className="subheading">آخرین حال‌های ثبت‌شده</h3><div className="entry-list">{data.moods.slice(0, 8).map((mood) => <div className="entry" key={mood.id}><b>{mood.emoji}</b><div><strong>{mood.owner === ')Kimia' || mood.owner === 'Partner 1' ? tr('کیمیا','Kimia') : tr('رامین','Ramin')} · {{language === 'fa' ? mood.label : (moods.find((item) => item.label === mood.label)?.en ?? mood.label)}</strong><small>{mood.note || tr('بدون توضیح','No note')} · {new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(mood.createdAt))}</small></div></div>)}</div></section>}
    {section === 'memories' && <section className="content-card"><h3>{editingMemoryId ? 'ویرایش خاطره' : tr('خاطره‌ای برای نگه‌داشتن','A memory to keeptr(')}}</h3><p className="muted">یادداشت‌ها ابتدا روی دستگاه ذخیره می‌شوند. برای دیدن آن‌ها در گوشی دیگر، همگام‌سازی Drive را از تنظیمات اجرا کن.</p><input value={memoryTitle} onChange={(event) => setMemoryTitle(event.target.value)} placeholder={tr(',')}}</h3><p className="muted">یادداشت‌ها ابتدا روی دستگاه ذخیره می‌شوند. برای دیدن آن‌ها در گوشی دیگر، Sync Drive را از تنظیمات اجرا کن.</p><input value={memoryTitle} onChange={(event) => setMemoryTitle(event.target.value)} placeholder={tr(')عنوان خاطره، مثلاً اولین تماس تصویری','Memory title, e.g. our first video calltr(')}/><textarea value={memoryNote} onChange={(event) => setMemoryNote(event.target.value)} placeholder=جزئیات، مکان، تاریخ یا حسی که داشتی…/><div className="memory-form-actions"><button className="primary-button" onClick={addMemory}><Plus size={17}/> {editingMemoryId ? tr(',')}/><textarea value={memoryNote} onChange={(event) => setMemoryNote(event.target.value)} placeholder=Details, place, date or how it felt…/><div className="memory-form-actions"><button className="primary-button" onClick={addMemory}><Plus size={17}/> {editingMemoryId ? tr('){tr('ذخیره ویرایش','Save changes')}','Save changes')} : tr(tr('ذخیره خاطره','Save memory'),'Save memorytr(')}}</button>{editingMemoryId && <button type="button" className="memory-cancel" onClick={cancelMemoryEdit}><X size={16}/> انصراف</button>}</div><div className="entry-list">{data.memories.map((memory) => <div className="entry memory-entry" key={memory.id}><span className="icon-bubble"><BookHeart size={17}/></span><div className="memory-copy"><strong>{memory.title}</strong><small>{memory.note} · {new Intl.DateTimeFormat(language === ',')}}</button>{editingMemoryId && <button type="button" className="memory-cancel" onClick={cancelMemoryEdit}><X size={16}/> Cancel</button>}</div><div className="entry-list">{data.memories.map((memory) => <div className="entry memory-entry" key={memory.id}><span className="icon-bubble"><BookHeart size={17}/></span><div className="memory-copy"><strong>{memory.title}</strong><small>{memory.note} · {new Intl.DateTimeFormat(language === ')fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'medium' }).format(new Date(memory.createdAt))}</small></div><div className="memory-actions"><button type="button" className="memory-edit" title="ویرایش خاطره" aria-label={`ویرایش خاطره ${memory.title}`} onClick={() => editMemory(memory.id)}><Pencil size={16}/></button><button type="button" className="memory-delete" title="حذف خاطره" aria-label={`حذف خاطره ${memory.title}`} onClick={() => { if (window.confirm(`خاطره «${memory.title}» حذف شود؟`)) deleteMemory(memory.id) }}><Trash2 size={16}/></button></div></div>)}</div></section>}
    {section === 'dreamstr(' && <section className="content-card"><h3>چه رؤیایی را با هم زندگی کنیم؟</h3><p className="muted">{tr(',' && <section className="content-card"><h3>What dream shall we make real together?</h3><p className="muted">{tr(')از آرزوهای کوچک تا برنامه‌های بزرگ آینده.','From little wishes to big plans for the future.')}</p><div className="inline-form"><input value={dreamTitle} onChange={(event) => setDreamTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Entertr(') addDream() }} placeholder=مثلاً اولین سفر دونفره/><button className="primary-button compact" onClick={addDream}><Plus size={17}/> افزودن</button></div><div className="entry-list">{data.dreams.map((dream) => <div className={heldDreamId === dream.id ? "dream-entry dream-held" : "dream-entry"} key={dream.id} onPointerDown={() => startDreamHold(dream.id)} onPointerUp={clearDreamHold} onPointerLeave={clearDreamHold} onPointerCancel={clearDreamHold} onContextMenu={(event) => { event.preventDefault(); clearDreamHold(); setHeldDreamId(dream.id) }}><input type="checkbox" aria-label={`علامت‌گذاری «${dream.title}» به‌عنوان انجام‌شده`} checked={dream.done} onChange={() => setData((current) => ({ ...current, dreams: current.dreams.map((item) => item.id === dream.id ? { ...item, done: !item.done } : item) }))}/><span className={dream.done ? "dream-done" : ""}>{dream.title}</span>{dream.done && <small>{tr(',') addDream() }} placeholder=e.g. Our first trip together/><button className="primary-button compact" onClick={addDream}><Plus size={17}/> افزودن</button></div><div className="entry-list">{data.dreams.map((dream) => <div className={heldDreamId === dream.id ? "dream-entry dream-held" : "dream-entry"} key={dream.id} onPointerDown={() => startDreamHold(dream.id)} onPointerUp={clearDreamHold} onPointerLeave={clearDreamHold} onPointerCancel={clearDreamHold} onContextMenu={(event) => { event.preventDefault(); clearDreamHold(); setHeldDreamId(dream.id) }}><input type="checkbox" aria-label={`علامت‌گذاری «${dream.title}» به‌عنوان انجام‌شده`} checked={dream.done} onChange={() => setData((current) => ({ ...current, dreams: current.dreams.map((item) => item.id === dream.id ? { ...item, done: !item.done } : item) }))}/><span className={dream.done ? "dream-done" : ""}>{dream.title}</span>{dream.done && <small>{tr(')انجام شد ✨','Done ✨')}</small>}{heldDreamId === dream.id && <button type="button" className="dream-delete" aria-label={`حذف رؤیای ${dream.title}`} title="حذف رؤیا" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); if (window.confirm(`رؤیای «${dream.title}» حذف شود؟`)) deleteDream(dream.id); else setHeldDreamId(null) }}><Trash2 size={16}/> حذف</button>}</div>)}</div></section>}
    {section === 'musictr(' && <section className="content-card"><h3>موسیقیِ ما</h3><p className="muted">{tr(',' && <section className="content-card"><h3>Our music</h3><p className="muted">{tr(')آهنگ‌هایی را که به هم تقدیم می‌کنید اینجا جمع می‌کنیم.','Collect the songs you dedicate to each other here.tr(')}</p><div className="empty-state"><Music2 size={32}/><strong>پلی‌لیست مشترک به‌زودی</strong><span>در نسخه بعدی، لینک Spotify و Apple Music و توضیح هر آهنگ را اضافه می‌کنیم.</span></div></section>}
    {section === ',')}</p><div className="empty-state"><Music2 size={32}/><strong>Shared playlist coming soon</strong><span>در نسخه بعدی، لینک Spotify و Apple Music و توضیح هر آهنگ را اضافه می‌کنیم.</span></div></section>}
    {section === ')datestr(' && <section className="content-card"><h3>تاریخ‌های مهم ما</h3><div className="empty-state"><CalendarDays size={32}/><strong>{tr(',' && <section className="content-card"><h3>Our important dates</h3><div className="empty-state"><CalendarDays size={32}/><strong>{tr(')تقویم دونفره','Our shared calendar')}</strong><span>سالگردها، تولدها، اولین‌ها و روزهای دیدار را در مرحله بعد اضافه می‌کنیم.</span></div></section>}
    {section === 'moneytr(' && <section className="content-card"><h3>حساب مشترک ما</h3><div className="empty-state"><Wallet size={32}/><strong>برنامه‌های مالی دونفره</strong><span>دفتر هزینه‌ها و هدف‌های پس‌انداز؛ بدون اتصال به حساب بانکی.</span></div></section>}
    {section === ',' && <section className="content-card"><h3>Our shared finances</h3><div className="empty-state"><Wallet size={32}/><strong>برنامه‌های مالی دونفره</strong><span>دفتر هزینه‌ها و هدف‌های پس‌انداز؛ بدون اتصال به حساب بانکی.</span></div></section>}
    {section === ')settingstr(' && <section className="content-card"><h3>تنظیمات و حریم خصوصی</h3><label className="oauth-field"><span>{tr(',' && <section className="content-card"><h3>Settings & privacy</h3><label className="oauth-field"><span>{tr(')شناسه OAuth گوگل (Client ID)','Google OAuth Client ID')}</span><input type="text" dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={driveClientId} onChange={(event) => { const value = event.target.value; setDriveClientId(value); localStorage.setItem('us-google-oauth-client-idtr(', value) }} placeholder="xxxxx.apps.googleusercontent.com"/><small>شناسهٔ OAuth را از Google Cloud Console ← APIs & Services ← Credentials کپی کن. همین شناسه را روی هر دو گوشی وارد کن؛ مقدار آن محرمانه نیست.</small></label><div className="drive-status-panel"><div className="drive-status-title"><Cloud size={18}/><strong>وضعیت کامل اتصال به Google Drive</strong></div><div className="setting-row"><span>اتصال اینترنت</span><strong className={online ? ',', value) }} placeholder="xxxxx.apps.googleusercontent.com"/><small>Copy the OAuth ID from Google Cloud Console → APIs & Services → Credentials. Enter the same ID on both phones; it is not secret.</small></label><div className="drive-status-panel"><div className="drive-status-title"><Cloud size={18}/><strong>وضعیت کامل اتصال به Google Drive</strong></div><div className="setting-row"><span>اتصال اینترنت</span><strong className={online ? ')status-good' : 'status-bad'}>{online ? tr('● برقرار','● Online') : tr('● قطع','● Offline')}</strong></div><div className="setting-row"><span>شناسه OAuth</span><strong className={driveClientId.trim() ? 'status-good' : 'status-bad'}>{driveClientId.trim() ? tr('● ثبت شده','● Added') : tr('● وارد نشده','● Missing')}</strong></div><div className="setting-row"><span>مجوز حساب گوگل</span><strong className={driveSession ? 'status-good' : 'status-wait'}>{driveSession ? tr('● دریافت شده','● Granted') : tr('● هنوز متصل نشده','● Not connected')}</strong></div><div className="setting-row"><span>حساب متصل</span><strong dir="ltr">{driveEmail || '—'}</strong></div><div className="setting-row"><span>وضعیت ذخیره‌سازی ابری</span><strong className={lastSynced ? 'status-good' : 'status-wait'}>{lastSynced ? tr('● ذخیره موفق تأیید شده','● Save confirmed') : tr('● هنوز آزمایش نشده','● Not tested yet')}</strong></div><div className="setting-row"><span>آخرین نتیجه</span><strong>{driveStatus}</strong></div><div className="setting-row"><span>آخرین {tr('همگام‌سازی','Sync')} موفق</span><strong>{lastSynced ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(lastSynced)) : '—tr('}</strong></div></div><p className="muted">هر دو گوشی باید با همین جیمیل اختصاصی متصل شوند. برنامه فقط به فایل‌های خودش در Drive دسترسی می‌گیرد.</p>{driveError && <p className="error-text">{driveError}</p>}<button className="primary-button" disabled={syncing} onClick={() => void syncWithDrive(true)}>{syncing ? ','}</strong></div></div><p className="muted">Both phones should use the same dedicated Gmail. The app only accesses its own files in Drive.</p>{driveError && <p className="error-text">{driveError}</p>}<button className="primary-button" disabled={syncing} onClick={() => void syncWithDrive(true)}>{syncing ? ')در حال {tr('همگام‌سازی','Sync')}…' : driveSession ? tr('همگام‌سازی اکنون','Sync اکنون') : 'اتصال حساب گوگل مشترک'} <Cloud size={16}/></button><button className="soft-button" onClick={() => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'us-backup.json'; anchor.click(); URL.revokeObjectURL(url) }}>دریافت نسخه پشتیبان <Send size={16}/></button></section>}
    <nav className="bottom-nav" aria-label="بخش‌های برنامه">{nav.map((item) => { const Icon = item.icon; return <button key={item.id} className={section === item.id ? 'nav-item active' : 'nav-item'} onClick={() => setSection(item.id)}><Icon size={19}/><span>{item.label}</span></button> })}</nav>
    <footer>نسخه {APP_VERSION} · ساخته‌شده با عشق، برای دنیای دونفره شما <Heart size={12} fill="currentColor"/></footer>
  </main>
}
