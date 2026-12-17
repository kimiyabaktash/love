import { openDB } from 'idb'
import { Component,useState,type ReactNode } from 'react'
import { MOOD_OPTIONS,buildMoodTrend,moodLabelsOf,normalizeState as normalizeStateRaw,safeText } from '../lib/state-normalize'
import type { LocalState } from '../types'
export const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
export const persianDate = (date: Date, options: Intl.DateTimeFormatOptions = {}) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', options).format(date)
export const calendarParts = (date: Date, calendar: string) => {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-' + calendar, { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date)
  return { year: Number(parts.find((part) => part.type === 'year')?.value), month: Number(parts.find((part) => part.type === 'month')?.value), day: Number(parts.find((part) => part.type === 'day')?.value) }
}
export const getPersianMonthStart = (anchor: Date) => {
  const date = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate())
  const month = calendarParts(date, 'persian').month
  const year = calendarParts(date, 'persian').year
  while (calendarParts(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1), 'persian').month === month && calendarParts(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1), 'persian').year === year) date.setDate(date.getDate() - 1)
  return date
}
export const localDateTimeToUtc = (dateKey: string, time: string, timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC') => {
  const [year, month, day] = dateKey.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const target = Date.UTC(year, month - 1, day, hour, minute, 0, 0)
  let guess = target
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).formatToParts(new Date(guess))
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]))
    const represented = Date.UTC(Number(values.year), Number(values.month)-1, Number(values.day), Number(values.hour), Number(values.minute))
    guess += target - represented
  }
  return new Date(guess).toISOString()
}
export const eventLocalDate = (event: { date: string; startAt?: string }) => event.startAt ? localDateKey(new Date(event.startAt)) : event.date
export // Weekly work series live in work-recurrence.ts: one stored record expands
// into every later month unless the user explicitly chooses an end date.
const WEEKDAY_ORDER = [6, 0, 1, 2, 3, 4, 5]
export // Saturday-first, JS getDay() values
const WEEKDAY_FA = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه']
export const WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const formatLocalTime = (instant: string | undefined, fallback: string, timeZone?: string, locale?: string) => instant ? new Intl.DateTimeFormat(locale || undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', ...(timeZone ? { timeZone } : {}) }).format(new Date(instant)) : fallback
export const TEHRAN_TZ='Asia/Tehran', REGINA_TZ='America/Regina'
export const CITY_PRESETS:{tz:string;fa:string;en:string}[]=[{tz:TEHRAN_TZ,fa:'اصفهان / تهران',en:'Isfahan / Tehran'},{tz:REGINA_TZ,fa:'رجاینا',en:'Regina'},{tz:'America/Toronto',fa:'تورنتو',en:'Toronto'},{tz:'America/Vancouver',fa:'ونکوور',en:'Vancouver'},{tz:'America/Montreal',fa:'مونترال',en:'Montreal'},{tz:'America/Edmonton',fa:'ادمونتون / کلگری',en:'Edmonton / Calgary'},{tz:'America/Winnipeg',fa:'وینیپگ',en:'Winnipeg'},{tz:'America/Halifax',fa:'هلیفکس',en:'Halifax'}]
export const CITY_FA:Record<string,string>={'Asia/Tehran':'اصفهان / تهران','America/Regina':'رجاینا','America/Toronto':'تورنتو','America/Vancouver':'ونکوور','America/Montreal':'مونترال','America/Edmonton':'ادمونتون / کلگری','America/Winnipeg':'وینیپگ','America/Halifax':'هلیفکس','America/New_York':'نیویورک','America/Chicago':'شیکاگو','America/Denver':'دنور','America/Los_Angeles':'لس‌آنجلس','Europe/London':'لندن','Europe/Paris':'پاریس','Europe/Berlin':'برلین','Asia/Dubai':'دبی','Asia/Istanbul':'استانبول','Asia/Kabul':'کابل','Asia/Karachi':'کراچی','Asia/Kolkata':'دهلی','Asia/Shanghai':'شانگهای','Asia/Tokyo':'توکیو','Australia/Sydney':'سیدنی'}
export const cityLabel=(tz:string,language:'fa'|'en')=>language==='fa'?(CITY_FA[tz]||tz.split('/').pop()?.replace(/_/g,' ')||tz):(tz.split('/').pop()?.replace(/_/g,' ')||tz)
export const allTimeZones=()=>{try{return (Intl as any).supportedValuesOf('timeZone') as string[]}catch{return CITY_PRESETS.map(c=>c.tz)}}
export const tzDateKey=(instant:string,timeZone:string)=>{const v=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(instant)).map(x=>[x.type,x.value]));return `${v.year}-${v.month}-${v.day}`}
export const cityTimeRange=(startAt:string,endAt:string,timeZone:string,locale:string)=>`${formatLocalTime(startAt,'',timeZone,locale)} – ${formatLocalTime(endAt,'',timeZone,locale)}`
export const dayShiftLabel=(instant:string,timeZone:string,baseDate:string,language:'fa'|'en')=>{const k=tzDateKey(instant,timeZone);if(k===baseDate)return '';const diff=Math.round((Date.parse(k)-Date.parse(baseDate))/86400000);return language==='fa'?(diff<0?' (روز قبل)':' (روز بعد)'):(diff<0?' (previous day)':' (next day)')}
export const dateFromKey = (key: string) => new Date(key + 'T12:00:00')
export const relativeActivityTime = (instant: string, language: 'fa'|'en') => { if(!Number.isFinite(new Date(instant).getTime()))return language==='fa'?'بدون تاریخ':'No date'; const minutes=Math.max(0,Math.floor((Date.now()-new Date(instant).getTime())/60000)); if(minutes<1)return language==='fa'?'همین حالا':'Just now'; if(minutes<60)return language==='fa'?`${minutes} دقیقه پیش`:`${minutes} min ago`; const hours=Math.floor(minutes/60); if(hours<24)return language==='fa'?`${hours} ساعت پیش`:`${hours} hr ago`; const days=Math.floor(hours/24); if(days===1)return language==='fa'?'دیروز':'Yesterday'; if(days<7)return language==='fa'?`${days} روز پیش`:`${days} days ago`; return new Intl.DateTimeFormat(language==='fa'?'fa-IR':'en-CA',{dateStyle:'medium'}).format(new Date(instant)) }

export const normalizeState=(value:unknown)=>normalizeStateRaw(value,initial.wheelItems)
export // iPhone install guide: iOS Safari has no install prompt, so the identity
// screen (the first thing Ramin sees) carries three short steps. Shown only
// on iOS Safari when the app is not already installed; "بعداً" hides it for
// two weeks. It never blocks choosing a profile.
const IOS_INSTALL_DISMISSED_KEY = 'love-ios-install-dismissed-at'
export function isIosSafariNotInstalled() {
  try {
    const ua = navigator.userAgent || ''
    const isIos = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    if (!isIos) return false
    if (/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)) return false
    const standalone = (navigator as unknown as { standalone?: boolean }).standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches
    if (standalone) return false
    const dismissedAt = Number(localStorage.getItem(IOS_INSTALL_DISMISSED_KEY) || 0)
    if (dismissedAt && Date.now() - dismissedAt < 14 * 24 * 60 * 60 * 1000) return false
    return true
  } catch { return false }
}
export function IosInstallGuide({ tr }: { tr: (fa: string, en: string) => string }) {
  const [visible, setVisible] = useState(() => isIosSafariNotInstalled())
  if (!visible) return null
  const dismiss = () => {
    try { localStorage.setItem(IOS_INSTALL_DISMISSED_KEY, String(Date.now())) } catch {}
    setVisible(false)
  }
  return <div className="ios-install-guide" dir="rtl">
    <p className="ios-install-title">{tr('📱 نصب روی آیفون','📱 Install on iPhone')}</p>
    <p className="ios-install-text">{tr('برای اینکه «عشق بی‌نهایت» مثل یک اپ روی گوشی‌ات باشد:','To keep Infinite Love on your phone like an app:')}</p>
    <ol className="ios-install-steps">
      <li>{tr('دکمه‌ی اشتراک‌گذاری','Tap the Share button')} <span dir="ltr" className="ios-install-key">Share ⬆️</span></li>
      <li>{tr('گزینه‌ی','Choose')} <span dir="ltr" className="ios-install-key">Add to Home Screen</span></li>
      <li>{tr('در پایان','Then tap')} <span dir="ltr" className="ios-install-key">Add</span></li>
    </ol>
    <button type="button" className="ios-install-later" onClick={dismiss}>{tr('بعداً','Later')}</button>
  </div>
}
export const errorDetail=(error:unknown)=>{const e=error as {name?:unknown;message?:unknown};const name=safeText(e?.name,'Error');const message=safeText(e?.message).replace(/\s+/g,' ').slice(0,140);return message?name+': '+message:name}
export // Section JSX is built inline in App's render, so a plain boundary around it
// cannot catch errors thrown while that JSX is being evaluated (IIFEs, maps).
// Taking a render function and calling it inside a child component puts the
// evaluation under the boundary, so one section can never blank the whole app.
function SectionContent({render}:{render:()=>ReactNode}){return <>{render()}</>}
export class SectionBoundary extends Component<{language:'fa'|'en';onHome:()=>void;children:()=>ReactNode},{failed:boolean;detail:string}>{
 state={failed:false,detail:''}
 static getDerivedStateFromError(error:unknown){return{failed:true,detail:errorDetail(error)}}
 componentDidCatch(error:unknown){console.error('Section render failed',error)}
 render(){if(!this.state.failed)return <SectionContent render={this.props.children}/>;const fa=this.props.language==='fa';return <section className="content-card section-error" role="alert"><h3>{fa?'این بخش موقتاً باز نشد 💗':'This section could not open 💗'}</h3><p className="muted">{fa?'اطلاعاتتان پاک نشده است. دوباره تلاش کنید یا به خانه برگردید؛ بقیه‌ی بخش‌های اپ سالم‌اند.':'Your data is safe. Try again or go home; the other sections still work.'}</p><div className="section-error-actions"><button type="button" className="primary-button" onClick={()=>this.setState({failed:false,detail:''})}>{fa?'تلاش دوباره':'Try again'}</button><button type="button" className="soft-button" onClick={this.props.onHome}>{fa?'رفتن به خانه':'Go home'}</button></div>{this.state.detail&&<p className="muted" dir="ltr" style={{fontSize:11,wordBreak:'break-word'}}>کد خطا: {this.state.detail}</p>}</section>}
}
export function MoodTrendChart({ records, view, language }: { records: LocalState['moods']; view: 'day'|'week'|'month'|'year'; language: 'fa'|'en' }) {
 const points=buildMoodTrend(records,view);const x=(i:number)=>points.length<2?160:26+i*(268/(points.length-1));const y=(score:number)=>118-score*0.92
 // Soft wave: Catmull-Rom spline through each run of recorded days.
 const waveFor=(key:'kimia'|'ramin')=>{let path='';let run:{x:number;y:number}[]=[];const flush=()=>{if(!run.length)return;if(run.length===1){path+=' M '+run[0].x+' '+run[0].y;run=[];return}path+=' M '+run[0].x+' '+run[0].y;for(let i=0;i<run.length-1;i++){const p0=run[Math.max(0,i-1)],p1=run[i],p2=run[i+1],p3=run[Math.min(run.length-1,i+2)];const c1x=p1.x+(p2.x-p0.x)/6,c1y=p1.y+(p2.y-p0.y)/6,c2x=p2.x-(p3.x-p1.x)/6,c2y=p2.y-(p3.y-p1.y)/6;path+=' C '+c1x.toFixed(1)+' '+c1y.toFixed(1)+', '+c2x.toFixed(1)+' '+c2y.toFixed(1)+', '+p2.x+' '+p2.y}run=[]};points.forEach((point,i)=>{const value=point[key];if(value===null){flush();return}run.push({x:x(i),y:y(value)})});flush();return path}
 if(!points.length)return <div className="mood-trend-empty">{language==='fa'?'برای رسم نمودار هنوز داده‌ای در این بازه ثبت نشده است.':'No check-ins are available to chart in this period yet.'}</div>
 const labelStep=Math.max(1,Math.ceil(points.length/7))
 return <div className="mood-trend-wrap">
  <div className="mood-trend-legend"><span><i className="kimia-line"/> {language==='fa'?'کیمیا':'Kimia'}</span><span><i className="ramin-line"/> {language==='fa'?'رامین':'Ramin'}</span><small>{language==='fa'?'مقیاس حال: ۰ تا ۱۰۰':'Mood scale: 0–100'}</small></div>
  <svg className="mood-trend-svg" style={{direction:"ltr"}} viewBox="0 0 320 150" role="img" aria-label={language==='fa'?'نمودار روند حال کیمیا و رامین':'Kimia and Ramin mood trend chart'}>
   {[100,75,50,25,0].map(v=><g key={v}><line x1="26" x2="294" y1={y(v)} y2={y(v)} stroke="#F3C9D8" strokeDasharray="3 4"/><text x="21" y={y(v)+3} textAnchor="end" fontSize="8" fill="#8A6474">{v}</text></g>)}
   <path d={waveFor('kimia')} fill="none" stroke="#EC4899" strokeWidth="3" strokeLinecap="round"/>
   <path d={waveFor('ramin')} fill="none" stroke="#0284C7" strokeWidth="3" strokeLinecap="round"/>
   {points.map((p,i)=><g key={p.label+'-'+i}>{p.kimia!==null&&<text x={x(i)} y={y(p.kimia)+3.5} textAnchor="middle" fontSize="10" fill="#EC4899" stroke="#fff" strokeWidth="0.6">♥</text>}{p.ramin!==null&&<text x={x(i)} y={y(p.ramin)+3.5} textAnchor="middle" fontSize="10" fill="#0284C7" stroke="#fff" strokeWidth="0.6">♥</text>}{(i%labelStep===0||i===points.length-1)&&<text x={x(i)} y="140" textAnchor="middle" fontSize="8.5" fill="#8A6474">{p.label}</text>}</g>)}
  </svg>
 </div>
}

export const addDateDays = (key: string, days: number) => { const date = dateFromKey(key); date.setDate(date.getDate() + days); return localDateKey(date) }
export const dayNumber = (key: string) => { const [year, month, day] = key.split('-').map(Number); return Math.floor(Date.UTC(year, month - 1, day) / 86400000) }
export const dayBetween = (key: string, start: string, end: string) => dayNumber(key) >= dayNumber(start) && dayNumber(key) <= dayNumber(end)
export const jalaliDateLabel = (key: string) => { const d=dateFromKey(key); return Number.isFinite(d.getTime()) ? persianDate(d,{day:'numeric',month:'long',year:'numeric'}) : key }
export const dateLabel = (key: string, language: string = 'fa') => { const d = dateFromKey(key); if (!Number.isFinite(d.getTime())) return key; const locale = language === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-CA-u-ca-gregory'; return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(d) }
export const dateTimeLabel = (iso: string, language: string = 'fa') => { const d = new Date(iso); if (!Number.isFinite(d.getTime())) return iso; const locale = language === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-CA-u-ca-gregory'; return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d) }
export const formatSyncStamp = (iso: string | null | undefined) => { if (!iso) return '—'; const d = new Date(iso); if (!Number.isFinite(d.getTime())) return '—'; try { return new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d) } catch { return iso.slice(0, 16).replace('T', ' ') } }
export const letterIsLocked = (item: { unlockDate?: string; unlockAt?: string }) => item.unlockAt ? Date.parse(item.unlockAt) > Date.now() : !!item.unlockDate && item.unlockDate > localDateKey(new Date())
export const letterClosedParts = (item: { date: string; writtenAt?: string; createdAt: string }, language: string) => { const iso = item.writtenAt ?? (item.createdAt.slice(0,10) === item.date ? item.createdAt : undefined); const d = iso ? new Date(iso) : dateFromKey(item.date); if (!Number.isFinite(d.getTime())) return { date: '', time: '' }; const parts = (locale: string) => { const map: Record<string,string> = {}; new Intl.DateTimeFormat(locale, { day:'numeric', month:'numeric', year:'numeric' }).formatToParts(d).forEach(part => { map[part.type] = part.value }); return `${map.year}/${map.month}/${map.day}` }; const jalali = parts('fa-IR-u-ca-persian'); const gregorian = parts('en-GB-u-ca-gregory-nu-latn'); const time = iso ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-GB', { hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).format(d) : ''; return { date: language === 'fa' ? jalali + ' · ' + gregorian : gregorian + ' · ' + jalali, time: time ? (language === 'fa' ? 'ساعت ' + time : time) : '' } }
export const letterUnlockLabel = (item: { unlockDate?: string; unlockAt?: string }, language: string) => item.unlockAt ? dateTimeLabel(item.unlockAt, language) : item.unlockDate ? dateLabel(item.unlockDate, language) : ''
export const localTimeKey = (date: Date) => `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`
export const wheelColor = (index: number, count: number) => {
  // Evenly distribute hues across the full color wheel so no two slices reuse a palette entry.
  const hue = Math.round((index * 360 / Math.max(count, 1) + 8) % 360)
  const lightness = index % 2 === 0 ? 70 : 75
  return { fill: 'hsl(' + hue + ', 86%, ' + lightness + '%)', text: '#321743' }
}
export const wheelPoint = (cx: number, cy: number, radius: number, angle: number) => { const radians = angle * Math.PI / 180; return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) } }
export const WheelGraphic = ({ items, spinning, rotation }: { items: { id: string; text: string }[]; spinning: boolean; rotation: number }) => {
  const count = items.length, cx = 120, cy = 120, radius = 112
  return <div className={spinning ? 'lucky-wheel spinning' : 'lucky-wheel'} style={{ transform: 'rotate(' + rotation + 'deg)' }}><svg viewBox="0 0 240 240" role="img" aria-label="Lucky wheel">
    {count ? items.map((item, index) => {
      const step = 360 / count, start = -90 + index * step, end = start + step, mid = start + step / 2
      const p1 = wheelPoint(cx, cy, radius, start), p2 = wheelPoint(cx, cy, radius, end), lp = wheelPoint(cx, cy, Math.min(75, radius * .67), mid)
      const max = count > 9 ? 11 : 17, short = item.text.length > max ? item.text.slice(0, max - 1).trimEnd() + '…' : item.text
      const flip = mid > 90 && mid < 270, labelRotation = mid + (flip ? 180 : 0), color = wheelColor(index, count)
      return <g key={item.id}><path d={'M ' + cx + ' ' + cy + ' L ' + p1.x + ' ' + p1.y + ' A ' + radius + ' ' + radius + ' 0 ' + (step > 180 ? 1 : 0) + ' 1 ' + p2.x + ' ' + p2.y + ' Z'} fill={color.fill} stroke="#FFFFFF" strokeWidth="1.8"/><text x={lp.x} y={lp.y} transform={'rotate(' + labelRotation + ' ' + lp.x + ' ' + lp.y + ')'} textAnchor="middle" dominantBaseline="middle" fill={color.text} fontSize={count > 9 ? 7.5 : count > 6 ? 8.5 : 10} fontWeight="800" paintOrder="stroke" stroke="rgba(25,12,45,.22)" strokeWidth=".7">{short}</text></g>
    }) : <circle cx={cx} cy={cy} r={radius} fill="#eee7f7"/>}
    <circle cx={cx} cy={cy} r="18" fill="#FFFFFF" stroke="#E9DDF4" strokeWidth="2"/><text x={cx} y={cy+1} textAnchor="middle" dominantBaseline="middle" fill="#D34F91" fontSize="19" fontWeight="800">♡</text>
  </svg></div>
}
export const DB_NAME = 'us-couple-local'
export const STORE = 'workspace'
export const initial: LocalState = { moods: [], dreams: [], memories: [], music: [], deletedDreamIds: [], wheelItems: [
  { id: 'surprise-1', category: 'surprise', text: 'برام یه ویس عاشقانه بفرست 💌' },
  { id: 'surprise-2', category: 'surprise', text: 'انتخاب فیلم با من 🎬' },
  { id: 'surprise-3', category: 'surprise', text: 'یه سورپرایز کوچولو برام بگیر 🎁' },
  { id: 'surprise-4', category: 'surprise', text: 'یه آهنگ برای هم بفرستید 🎵' },
  { id: 'decision-1', category: 'decision', text: 'این بار کیمیا انتخاب کند' },
  { id: 'decision-2', category: 'decision', text: 'این بار رامین انتخاب کند' },
  { id: 'decision-3', category: 'decision', text: 'نوبتی انتخاب کنید؛ هر نفر یک پیشنهاد' },
  { id: 'surprise-5', category: 'surprise', text: 'قرار مجازی با خوراکی موردعلاقه‌هامون 🍿' },
  { id: 'surprise-6', category: 'surprise', text: 'هرکدوم یک خاطره خنده‌دار تعریف کنیم 😂' },
  { id: 'surprise-7', category: 'surprise', text: 'یک عکس بامزه همین الان بفرست 📸' },
  { id: 'surprise-8', category: 'surprise', text: 'ده دقیقه فقط از آرزوهامون حرف بزنیم ✨' },
  { id: 'surprise-9', category: 'surprise', text: 'برای هم اسم مستعار تازه بسازیم 💞' },
  { id: 'surprise-10', category: 'surprise', text: 'یک آهنگ انتخاب کنیم و هم‌زمان گوش بدیم 🎧' },
  { id: 'decision-5', category: 'decision', text: 'هر دو یک گزینه سوم پیشنهاد بدهید 🌱' },
  { id: 'decision-6', category: 'decision', text: 'با شیر یا خط شروع کنید؛ بعد باهم تأیید کنید 🪙' },
  { id: 'decision-7', category: 'decision', text: 'اولویت مهم‌تر را انتخاب کنید، نه برنده را 🤝' },
  { id: 'decision-8', category: 'decision', text: 'هر نفر یک امتیاز بدهد؛ امتیازها را مقایسه کنید ⭐' },
  { id: 'decision-9', category: 'decision', text: 'یک استراحت کوتاه و بعد تصمیم دوباره ☕' },
  { id: 'decision-10', category: 'decision', text: 'این بار راه‌حل ترکیبی را امتحان کنید 💡' },
  { id: 'decision-4', category: 'decision', text: 'هر کدام یک دلیل بگویید و باهم تصمیم بگیرید' },
] }

export const UPLOAD_INTERVAL = 7 * 60 * 1000
export const DOWNLOAD_INTERVAL = 5 * 60 * 1000

export function hashState(value: unknown): string {
  const text = JSON.stringify(value)
  let hash = 5381
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0
  return `${text.length}:${hash}`
}

export function SyncArrowsIcon({ size = 22, busy = false, state }: { size?: number; busy?: boolean; state?: 'download'|'upload'|'done'|'pending'|'error' }) {
  const heart = 'M12 21s-6.7-4.3-9.3-8.1C.9 10 2.5 6.5 5.8 6.5c2 0 3.4 1.1 4.2 2.4.8-1.3 2.2-2.4 4.2-2.4 3.3 0 4.9 3.5 3.1 6.4C18.7 16.7 12 21 12 21z'
  const badge = state==='download' ? '↓' : state==='upload' ? '↑' : state==='done' ? '✓' : state==='error' ? '!' : state==='pending' ? '•' : ''
  const badgeColor = state==='done' ? '#22C55E' : state==='error' ? '#F43F5E' : state==='pending' ? '#F59E0B' : '#0EA5E9'
  return <svg className={'love-sync-icon'+(busy?' is-syncing':'')+(state?' sync-state-'+state:'')} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><g className="love-sync-orbit" fill="none" strokeLinecap="round"><path d="M4.1 8.7A8.8 8.8 0 0 1 17.8 4.2" stroke="#F472B6" strokeWidth="1.7"/><path d="M19.9 15.3A8.8 8.8 0 0 1 6.2 19.8" stroke="#38BDF8" strokeWidth="1.7"/><circle cx="18.6" cy="4.7" r="1.25" fill="#F9A8D4" stroke="none"/><circle cx="5.4" cy="19.3" r="1.25" fill="#7DD3FC" stroke="none"/></g><path d={heart} transform="translate(1.1 3.4) scale(.62)" fill="#EC4899"/><path d={heart} transform="translate(8.1 1.5) scale(.58)" fill="#38BDF8" opacity=".94"/>{badge&&<g className="love-sync-badge"><circle cx="19" cy="19" r="4.4" fill={badgeColor} stroke="#fff" strokeWidth="1.4"/><text x="19" y="19.2" textAnchor="middle" dominantBaseline="central" fontSize={state==='pending'?'9':'7.5'} fontWeight="900" fill="#fff">{badge}</text></g>}</svg>
}

export let dbPromise: ReturnType<typeof openDB> | null = null
export const getDb = () => (dbPromise ??= openDB(DB_NAME, 1, {
  upgrade(database) { if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE) },
}))

export async function readLocal(): Promise<LocalState> {
  const storedRaw = await (await getDb()).get(STORE, 'state') as LocalState | undefined
  if (!storedRaw) return initial
  const stored = normalizeState(storedRaw)
  // Starter wheel items are added back only if they were never deleted.
  const removed = stored.syncMeta?.deleted?.wheelItems ?? {}
  const existingIds = new Set((stored.wheelItems ?? []).map(item => item.id))
  const missingStarters = (initial.wheelItems ?? []).filter(item => !existingIds.has(item.id) && !(item.id in removed))
  return missingStarters.length ? { ...stored, wheelItems: [...(stored.wheelItems ?? []), ...missingStarters] } : stored
}

export // Writes are queued so an older state can never land after a newer one.
let writeQueue: Promise<void> = Promise.resolve()
export let pendingWrite: LocalState | null = null
export function writeLocal(value: LocalState): Promise<void> {
  pendingWrite = value
  writeQueue = writeQueue.catch(() => undefined).then(async () => {
    const next = pendingWrite
    pendingWrite = null
    if (next) await (await getDb()).put(STORE, next, 'state')
  })
  return writeQueue
}

export // Safety snapshot taken before every Drive sync. Kept in IndexedDB on this
// phone only (never uploaded); sync is aborted if it cannot be saved, so a
// merge can never be the only copy of the pre-sync state.
async function savePreSyncBackup(value: LocalState): Promise<void> {
  const db = await getDb()
  const previous = await db.get(STORE, 'state-backup-before-sync')
  if (previous) await db.put(STORE, previous, 'state-backup-before-sync-prev')
  await db.put(STORE, { savedAt: new Date().toISOString(), state: value }, 'state-backup-before-sync')
}

export const moodDisplayLabel = (record: LocalState['moods'][number], language: 'fa'|'en') => moodLabelsOf(record).map((label) => language === 'fa' ? label : (MOOD_OPTIONS.find((m) => m.label === label)?.en ?? label)).join(language === 'fa' ? '، ' : ', ')



export const faDigits=(n:number,language:'fa'|'en')=>n.toLocaleString(language==='fa'?'fa-IR':'en-CA',{minimumIntegerDigits:2,useGrouping:false})
export function Time24Select({value,onChange,language,label}:{value:string;onChange:(v:string)=>void;language:'fa'|'en';label:string}){
 const [h='09',m='00']=value.split(':');const hour=String(Math.min(23,Math.max(0,Number(h)||0))).padStart(2,'0');const minute=String(Math.min(59,Math.max(0,Number(m)||0))).padStart(2,'0')
 const minutes=[...new Set([...Array.from({length:12},(_,i)=>String(i*5).padStart(2,'0')),minute])].sort()
 return <span className="time24-select" dir="ltr" role="group" aria-label={label}>
  <select aria-label={label+' '+(language==='fa'?'ساعت':'hour')} value={hour} onChange={e=>onChange(e.target.value+':'+minute)}>{Array.from({length:24},(_,i)=>{const v=String(i).padStart(2,'0');return <option key={v} value={v}>{faDigits(i,language)}</option>})}</select>
  <b aria-hidden="true">:</b>
  <select aria-label={label+' '+(language==='fa'?'دقیقه':'minute')} value={minute} onChange={e=>onChange(hour+':'+e.target.value)}>{minutes.map(v=><option key={v} value={v}>{faDigits(Number(v),language)}</option>)}</select>
 </span>
}

export type Section = 'home' | 'sky' | 'activity' | 'mood' | 'memories' | 'fun' | 'dreams' | 'love' | 'music' | 'dates' | 'money' | 'shared' | 'settings'


export type AlbumSeason='spring'|'summer'|'autumn'|'winter'
export const ALBUM_SEASONS:{id:AlbumSeason;fa:string;en:string;icon:string;decor:string}[]=[
 {id:'spring',fa:'بهار ما',en:'Our Spring',icon:'🌸',decor:'🌸 🌷 🦋 🌼 🐝'},
 {id:'summer',fa:'تابستان ما',en:'Our Summer',icon:'🌊',decor:'🌿 🍉 🦋 ☀️ 🌻'},
 {id:'autumn',fa:'پاییز ما',en:'Our Autumn',icon:'🍂',decor:'🍂 🍁 🫖 🌰 🍎'},
 {id:'winter',fa:'زمستان ما',en:'Our Winter',icon:'❄️',decor:'❄️ ☃️ ✨ 🧣 ☕'}]
export const ALBUM_MODELS=[
 {id:'combined',fa:'تلفیقی باغ و کتاب',icon:'🌸📖'},{id:'polaroid',fa:'۱ · پولاروید',icon:'📸'},
 {id:'timeline',fa:'۲ · خط زمان عشق',icon:'💗'},{id:'golomorgh',fa:'۳ · گل و مرغ',icon:'🌹🐦'},
 {id:'masonry',fa:'۴ · شبکه‌ی عکس',icon:'🖼️'},{id:'cinematic',fa:'۵ · سینمایی شب',icon:'🎬🌙'},
 {id:'garden',fa:'۶ · باغ شیراز',icon:'🌷'},{id:'storybook',fa:'۷ · کتاب داستان',icon:'📖'}]
export const albumSeasonOf=(iso:string):AlbumSeason=>{const d=new Date(iso);if(Number.isNaN(d.getTime()))return 'spring';const m=Number(new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{month:'numeric'}).format(d));return m<=3?'spring':m<=6?'summer':m<=9?'autumn':'winter'}
export const toFaDigits=(value:string|number)=>String(value).replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)])
export const albumNoteText=(note:string)=>{const clean=(note??'').trim();const dateOnly=/^(شنبه|یکشنبه|دوشنبه|سه‌شنبه|چهارشنبه|پنجشنبه|جمعه)?\s*[0-9۰-۹]{1,2}\s+(فروردین|اردیبهشت|خرداد|تیر|مرداد|شهریور|مهر|آبان|آذر|دی|بهمن|اسفند)\s+[0-9۰-۹]{4}$/.test(clean);return dateOnly?'':toFaDigits(clean)}
