import { useEffect, useMemo, useState } from 'react'
import { Heart, Home, Smile, Images, Music2, Sparkles, CalendarDays, Wallet, Settings, Plus, Cloud, CloudOff, Send, BookHeart } from 'lucide-react'
import { openDB } from 'idb'
import type { LocalState } from './types'
import { pullSharedData, pushSharedData, requestDriveAccess } from './google-drive'

const DB_NAME = 'us-couple-local'
const STORE = 'workspace'
const initial: LocalState = { moods: [], dreams: [], memories: [] }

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
  await db.put(value, 'state')
}

const moods = [
  { emoji: '🥰', label: 'عاشق و خوشحال' }, { emoji: '😊', label: 'خوبم' },
  { emoji: '🥺', label: 'دلم توجه می‌خواهد' }, { emoji: '😔', label: 'دلتنگم' },
  { emoji: '😴', label: 'خسته‌ام' }, { emoji: '😤', label: 'کلافه‌ام' },
  { emoji: '🤗', label: 'به آغوش نیاز دارم' }, { emoji: '🌱', label: 'در حال بهتر شدنم' },
]
type Section = 'home' | 'mood' | 'memories' | 'dreams' | 'music' | 'dates' | 'money' | 'settings'

export default function App() {
  const [section, setSection] = useState<Section>('home')
  const [profile, setProfile] = useState('Partner 1')
  const [data, setData] = useState<LocalState>(initial)
  const [moodNote, setMoodNote] = useState('')
  const [dreamTitle, setDreamTitle] = useState('')
  const [memoryTitle, setMemoryTitle] = useState('')
  const [memoryNote, setMemoryNote] = useState('')
  const [ready, setReady] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [driveToken, setDriveToken] = useState<string | null>(null)
  const [driveReady, setDriveReady] = useState(false)
  const [driveStatus, setDriveStatus] = useState('هنوز متصل نشده')
  const [driveError, setDriveError] = useState('')
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    readLocal().then((value) => { setData(value); setReady(true) }).catch(() => setReady(true))
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update) }
  }, [])
  useEffect(() => { if (ready) void writeLocal(data) }, [data, ready])

  useEffect(() => {
    if (!ready || !driveReady || !driveToken || !online) return
    const timer = window.setTimeout(() => {
      void pushSharedData(driveToken, data).then(() => {
        setDriveStatus('همگام‌سازی خودکار انجام شد')
      }).catch((error: unknown) => {
        setDriveReady(false)
        setDriveToken(null)
        setDriveError(error instanceof Error ? error.message : 'همگام‌سازی خودکار ناموفق بود')
        setDriveStatus('نیاز به اتصال دوباره')
      })
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [data, driveReady, driveToken, online, ready])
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
  const addMemory = () => {
    if (!memoryTitle.trim()) return
    setData((current) => ({ ...current, memories: [{ id: crypto.randomUUID(), title: memoryTitle.trim(), note: memoryNote.trim(), createdAt: new Date().toISOString() }, ...current.memories] }))
    setMemoryTitle(''); setMemoryNote('')
  }
  const syncWithDrive = async () => {
    setSyncing(true)
    setDriveError('')
    try {
      const token = driveToken ?? await requestDriveAccess(import.meta.env.VITE_GOOGLE_CLIENT_ID)
      setDriveToken(token)
      setDriveStatus('در حال همگام‌سازی…')
      const remote = await pullSharedData(token)
      const mergeById = <T extends { id: string }>(localItems: T[], remoteItems: T[] = []) => {
        const merged = new Map<string, T>(remoteItems.map((item) => [item.id, item] as [string, T]))
        localItems.forEach((item) => merged.set(item.id, item))
        return [...merged.values()]
      }
      const merged: LocalState = remote ? {
        moods: mergeById(data.moods, remote.moods ?? []),
        dreams: mergeById(data.dreams, remote.dreams ?? []),
        memories: mergeById(data.memories, remote.memories ?? []),
      } : data
      setData(merged)
      await pushSharedData(token, merged)
      setDriveReady(true)
      setDriveStatus('همگام‌سازی انجام شد')
    } catch (error) {
      setDriveReady(false)
      setDriveToken(null)
      setDriveError(error instanceof Error ? error.message : 'خطا در اتصال به Google Drive')
      setDriveStatus('همگام‌سازی ناموفق؛ دوباره متصل شو')
    } finally {
      setSyncing(false)
    }
  }
  const nav = [
    { id: 'home' as const, label: 'خانه', icon: Home }, { id: 'mood' as const, label: 'حال ما', icon: Smile },
    { id: 'memories' as const, label: 'خاطرات', icon: Images }, { id: 'dreams' as const, label: 'رؤیاها', icon: Sparkles },
    { id: 'music' as const, label: 'موسیقی', icon: Music2 }, { id: 'dates' as const, label: 'تقویم', icon: CalendarDays },
    { id: 'money' as const, label: 'حساب ما', icon: Wallet }, { id: 'settings' as const, label: 'تنظیمات', icon: Settings },
  ]
  if (!ready) return <main className="loading">داریم دنیای دونفره‌تان را آماده می‌کنیم… ♡</main>

  return <main className="app-shell">
    <header className="topbar">
      <div className="brand"><span className="brand-mark"><Heart size={19} fill="currentColor" /></span><div><strong>Us <span>| ما دو نفر</span></strong><small>دنیای کوچکِ فقط شما</small></div></div>
      <div className="top-actions"><span className={online ? 'sync-pill' : 'sync-pill offline'}>{online ? <Cloud size={14}/> : <CloudOff size={14}/>} {online ? 'فقط همین دستگاه' : 'حالت آفلاین'}</span><select aria-label="پروفایل آزمایشی؛ ورود امن هنوز فعال نیست" value={profile} onChange={(event) => setProfile(event.target.value)}><option value="Partner 1">نفر اول</option><option value="Partner 2">نفر دوم</option></select></div>
    </header>
    <section className="welcome-card"><div className="welcome-glow">♡</div><p className="eyebrow">A LITTLE WORLD FOR TWO</p><h1>هر جا که باشیم،<br/><em>یک دنیای مشترک داریم.</em></h1><p className="welcome-copy">برای لحظه‌هایی که می‌خواهید نگه‌شان دارید؛ برای رؤیاهایی که با هم می‌سازید.</p><div className="distance-line"><span>نفر اول</span><Heart size={15} fill="currentColor"/><span>نفر دوم</span></div></section>
    <div className="section-heading"><div><span className="eyebrow">OUR LITTLE SPACE</span><h2>{nav.find((item) => item.id === section)?.label}</h2></div><span className="today">{new Intl.DateTimeFormat('fa-IR', { dateStyle: 'full' }).format(new Date())}</span></div>

    {section === 'home' && <div className="dashboard-grid">
      <article className="feature-card mood-card"><div className="card-title"><span className="icon-bubble"><Smile size={18}/></span><span>حال امروز ما</span></div><div className="mood-summary">{latestMood ? <><b>{latestMood.emoji}</b><span>{latestMood.owner === 'Partner 1' ? 'نفر اول' : 'نفر دوم'}: {latestMood.label}</span></> : <><b>💗</b><span>هنوز حال امروزتان ثبت نشده</span></>}</div><button className="soft-button" onClick={() => setSection('mood')}>ثبت حال امروز <Plus size={16}/></button></article>
      <article className="feature-card"><div className="card-title"><span className="icon-bubble blue"><BookHeart size={18}/></span><span>آخرین خاطره</span></div><h3>{data.memories[0]?.title ?? 'یک خاطره تازه بسازید'}</h3><p>{data.memories[0]?.note ?? 'لحظه‌های کوچک، بعدها بزرگ‌ترین یادگاری‌ها می‌شوند.'}</p><button className="text-button" onClick={() => setSection('memories')}>رفتن به آلبوم‌ها ←</button></article>
      <article className="feature-card"><div className="card-title"><span className="icon-bubble lilac"><Sparkles size={18}/></span><span>رؤیاهای مشترک</span></div><div className="big-number">{data.dreams.length}</div><p>رؤیا ثبت‌شده</p><button className="text-button" onClick={() => setSection('dreams')}>دیدن رؤیاها ←</button></article>
      <article className="feature-card quote-card"><span>«</span><p>فاصله فقط جای ما را عوض می‌کند، نه جایی را که در دل هم داریم.</p><small>برای روزهای دوری ♡</small></article>
    </div>}
    {section === 'mood' && <section className="content-card"><h3>امروز دلت چه رنگی است؟</h3><p className="muted">یک حال را انتخاب کن؛ اگر خواستی چند کلمه هم برای نفر دیگر بنویس.</p><div className="mood-grid">{moods.map((mood) => <button className="mood-choice" key={mood.label} onClick={() => addMood(mood.emoji, mood.label)}><span>{mood.emoji}</span>{mood.label}</button>)}</div><textarea value={moodNote} onChange={(event) => setMoodNote(event.target.value)} placeholder="اگر دوست داری چیزی هم بگو…"/><h3 className="subheading">آخرین حال‌های ثبت‌شده</h3><div className="entry-list">{data.moods.slice(0, 8).map((mood) => <div className="entry" key={mood.id}><b>{mood.emoji}</b><div><strong>{mood.owner === 'Partner 1' ? 'نفر اول' : 'نفر دوم'} · {mood.label}</strong><small>{mood.note || 'بدون توضیح'} · {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(mood.createdAt))}</small></div></div>)}</div></section>}
    {section === 'memories' && <section className="content-card"><h3>خاطره‌ای برای نگه‌داشتن</h3><p className="muted">یادداشت‌ها ابتدا روی دستگاه ذخیره می‌شوند. برای دیدن آن‌ها در گوشی دیگر، همگام‌سازی Drive را از تنظیمات اجرا کن.</p><input value={memoryTitle} onChange={(event) => setMemoryTitle(event.target.value)} placeholder="عنوان خاطره، مثلاً اولین تماس تصویری"/><textarea value={memoryNote} onChange={(event) => setMemoryNote(event.target.value)} placeholder="جزئیات، مکان، تاریخ یا حسی که داشتی…"/><button className="primary-button" onClick={addMemory}><Plus size={17}/> ذخیره خاطره</button><div className="entry-list">{data.memories.map((memory) => <div className="entry" key={memory.id}><span className="icon-bubble"><BookHeart size={17}/></span><div><strong>{memory.title}</strong><small>{memory.note} · {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(memory.createdAt))}</small></div></div>)}</div></section>}
    {section === 'dreams' && <section className="content-card"><h3>چه رؤیایی را با هم زندگی کنیم؟</h3><p className="muted">از آرزوهای کوچک تا برنامه‌های بزرگ آینده.</p><div className="inline-form"><input value={dreamTitle} onChange={(event) => setDreamTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addDream() }} placeholder="مثلاً اولین سفر دونفره"/><button className="primary-button compact" onClick={addDream}><Plus size={17}/> افزودن</button></div><div className="entry-list">{data.dreams.map((dream) => <label className="dream-entry" key={dream.id}><input type="checkbox" checked={dream.done} onChange={() => setData((current) => ({ ...current, dreams: current.dreams.map((item) => item.id === dream.id ? { ...item, done: !item.done } : item) }))}/><span>{dream.title}</span>{dream.done && <small>انجام شد ✨</small>}</label>)}</div></section>}
    {section === 'music' && <section className="content-card"><h3>موسیقیِ ما</h3><p className="muted">آهنگ‌هایی را که به هم تقدیم می‌کنید اینجا جمع می‌کنیم.</p><div className="empty-state"><Music2 size={32}/><strong>پلی‌لیست مشترک به‌زودی</strong><span>در نسخه بعدی، لینک Spotify و Apple Music و توضیح هر آهنگ را اضافه می‌کنیم.</span></div></section>}
    {section === 'dates' && <section className="content-card"><h3>تاریخ‌های مهم ما</h3><div className="empty-state"><CalendarDays size={32}/><strong>تقویم دونفره</strong><span>سالگردها، تولدها، اولین‌ها و روزهای دیدار را در مرحله بعد اضافه می‌کنیم.</span></div></section>}
    {section === 'money' && <section className="content-card"><h3>حساب مشترک ما</h3><div className="empty-state"><Wallet size={32}/><strong>برنامه‌های مالی دونفره</strong><span>دفتر هزینه‌ها و هدف‌های پس‌انداز؛ بدون اتصال به حساب بانکی.</span></div></section>}
    {section === 'settings' && <section className="content-card"><h3>تنظیمات و حریم خصوصی</h3><div className="setting-row"><span>وضعیت اتصال</span><strong>{online ? 'آنلاین' : 'آفلاین'}</strong></div><div className="setting-row"><span>ذخیره‌سازی</span><strong>محلی روی این دستگاه</strong></div><div className="setting-row"><span>Google Drive مشترک</span><strong>{driveStatus}</strong></div><p className="muted">هر دو دستگاه باید با همان جیمیل اختصاصی این زوج مجوز بدهند. رمز گوگل هرگز در برنامه ذخیره نمی‌شود.</p>{driveError && <p className="error-text">{driveError}</p>}<button className="primary-button" disabled={syncing || !online} onClick={() => void syncWithDrive()}>{syncing ? 'در حال همگام‌سازی…' : driveToken ? 'همگام‌سازی با Drive' : 'اتصال جیمیل مشترک و همگام‌سازی'} <Cloud size={16}/></button><button className="soft-button" onClick={() => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'us-backup.json'; anchor.click(); URL.revokeObjectURL(url) }}>دریافت نسخه پشتیبان <Send size={16}/></button></section>}
    <nav className="bottom-nav" aria-label="بخش‌های برنامه">{nav.map((item) => { const Icon = item.icon; return <button key={item.id} className={section === item.id ? 'nav-item active' : 'nav-item'} onClick={() => setSection(item.id)}><Icon size={19}/><span>{item.label}</span></button> })}</nav>
    <footer>ساخته‌شده با عشق، برای دنیای دونفره شما <Heart size={12} fill="currentColor"/></footer>
  </main>
}
