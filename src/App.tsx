import { ENVELOPE_EVERYDAY, ENVELOPE_FUTURE, ENVELOPE_KIMIA, ENVELOPE_RAMIN } from './envelope-assets'
import { letterMailboxOf, mailboxCounts, type LetterMailbox } from './letters-filter'
import { ENVELOPE_MODELS, envelopeModelById } from './envelope-models'
import { LETTER_ROSE_TL } from './letter-sheet-ornaments'
import { HAFEZ_FALS, dailyHafezIndex, tehranDateKey } from './hafez-fal'
import { dedupeFalRecords, makeFalRecord } from './fal-records'
import { HAFEZ_ORNAMENTS } from './hafez-ornaments'
import { STICKERS, stickerById, type StickerDef } from './sticker-manifest'
import { deleteVaultSticker, exportStickerPack, getStickerImage, importStickerImages, importStickerPack, loadVault, markStickerUploadPending, markStickerUploaded, migrateVaultSlim, pendingStickerUploads, saveReceivedSticker } from './sticker-vault'
import { availableKimiaArtSets, availableRaminArtSets, availableRaminArtStyles, isPrivateStickerArtId, normalizeKimiaArtPreference, normalizeRaminArtPreference, resolveBothArtId, resolveKimiaArtId, resolveRaminArtId, resolveStickerCardArtId, type KimiaArtPreference, type RaminArtPreference, type StickerArtPerson, type StickerArtStyle, type StickerMood } from './sticker-card-art'
import { BUILDER_MOODS, BUILDER_TEXTS, READY_CARDS, backgroundsFor, cardBackground, customCardDef, makeCustomLoveCard, readyCardsInSection } from './love-cards'
import { ensureStickerImageUploaded, missingStickerImageHashes, stickerImageFetchOrder } from './sticker-photo'
import { STICKER_SECTIONS, applyStickerText, defaultStickerSection, latestStickerText, makeStickerTextReset, makeStickerTextVersion, stickersInSection, type StickerSection } from './sticker-text'
import { Component, Fragment, useEffect, useMemo, useRef, useState, type ReactNode, type SetStateAction, type TouchEvent as ReactTouchEvent, type MouseEvent as ReactMouseEvent } from 'react'
import { Heart, Home, Smile, Images, Music2, Sparkles, Check, CalendarDays, Wallet, Settings, HeartPulse, Copy, MessageCircle, Plus, Cloud, Send, BookHeart, Trash2, Pencil, X, ChevronLeft, ChevronRight, ChevronDown, Gift, ImagePlus, Gamepad2, Sparkles as SparklesIcon, BriefcaseBusiness, Dices, RotateCw, Feather, Bell, SunMoon } from 'lucide-react'
import { openDB } from 'idb'
import type { LocalState, MusicTrack, PeriodCycle, QuizQuestion, WorkEvent } from './types'
import { APP_VERSION } from './version'
import ThemeSettings from './ThemeSettings'
import MusicPlayer from './MusicPlayer'
import OverflowMenu from './OverflowMenu'
import SectionArt from './SectionArt'
import DualDatePicker from './DualDatePicker'
import SkyLove, { SkyHomeCard } from './SkyLove'
import DailyTasksCard from './daily-tasks'
import SharedBudgets from './shared-budgets'
import { LongingEnvelopes } from './together'
import { formatDualDate } from './date-calendar'
import { createBackupZip, readBackupFile } from './backup'
import { StickerScriptUpgradeError, stickerBlobTransport, syncSharedData } from './google-drive'
import { mergeStates, restoreBackup, stampChanges } from './sync-merge'
import { isOnlinePresence, lastSeenText } from './presence'
import { cleanLyrics, editMusicTrack, musicMatchesSearch, musicSentDateKey, sortMusicBySentDate } from './music-lyrics'
import { parseMusicLink } from './music-link'
import { deleteWorkEvent as deleteWorkRecord, editWorkEvent as editWorkRecord, workMovedAwayOn, workOccurrence, workOccurrencesOn, type WorkEditScope } from './work-recurrence'
import { blankCareLog, CARE_HELPS, DEFAULT_CARE_IDEAS, SUPPORT_MESSAGE_PRESETS, careLogFeelings, careLogForToday, careLogHelps, careMessage, careMessageForKimia, carePhaseLabel, type CareLog, type CarePhase } from './care-support'
import { correctActualPeriodStart, cyclePhaseSegments, cycleStats, accidentalStartRepair, ovulationWindowForNextStart, ovulationWindows, periodDuration, periodHistoryRows, selectedCycleMarkerPercent, toggleSuggestion, upsertPeriodCycle, type PeriodEntryError } from './period-care'
import { buildMoodTrend, formatMoodDate, moodLabelsOf, moodPeriodRange, MOOD_OPTIONS, normalizeMoods, normalizePeriodCycles, normalizeState as normalizeStateRaw, safeText, summarizeMoodRange } from './state-normalize'
import { ENERGY_LEVELS, NEED_OPTIONS, energyLabelOfLevel, hasUnifiedFields, mergeUnifiedFields, unifiedFieldsFromCareLog, unifiedFieldsFromRecord, type UnifiedMoodFields } from './mood-unified'
import { ALBUM_COVERS, ALBUM_ENDINGS, albumCoverOf, albumEndingOf, loadAlbumCover, loadAlbumEnding } from './album-covers'

const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
const persianDate = (date: Date, options: Intl.DateTimeFormatOptions = {}) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', options).format(date)
const calendarParts = (date: Date, calendar: string) => {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-' + calendar, { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date)
  return { year: Number(parts.find((part) => part.type === 'year')?.value), month: Number(parts.find((part) => part.type === 'month')?.value), day: Number(parts.find((part) => part.type === 'day')?.value) }
}
const getPersianMonthStart = (anchor: Date) => {
  const date = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate())
  const month = calendarParts(date, 'persian').month
  const year = calendarParts(date, 'persian').year
  while (calendarParts(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1), 'persian').month === month && calendarParts(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1), 'persian').year === year) date.setDate(date.getDate() - 1)
  return date
}
const localDateTimeToUtc = (dateKey: string, time: string, timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC') => {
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
const eventLocalDate = (event: { date: string; startAt?: string }) => event.startAt ? localDateKey(new Date(event.startAt)) : event.date
// Weekly work series live in work-recurrence.ts: one stored record expands
// into every later month unless the user explicitly chooses an end date.
const WEEKDAY_ORDER = [6, 0, 1, 2, 3, 4, 5] // Saturday-first, JS getDay() values
const WEEKDAY_FA = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه']
const WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const formatLocalTime = (instant: string | undefined, fallback: string, timeZone?: string, locale?: string) => instant ? new Intl.DateTimeFormat(locale || undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', ...(timeZone ? { timeZone } : {}) }).format(new Date(instant)) : fallback
const TEHRAN_TZ='Asia/Tehran', REGINA_TZ='America/Regina'
const CITY_PRESETS:{tz:string;fa:string;en:string}[]=[{tz:TEHRAN_TZ,fa:'اصفهان / تهران',en:'Isfahan / Tehran'},{tz:REGINA_TZ,fa:'رجاینا',en:'Regina'},{tz:'America/Toronto',fa:'تورنتو',en:'Toronto'},{tz:'America/Vancouver',fa:'ونکوور',en:'Vancouver'},{tz:'America/Montreal',fa:'مونترال',en:'Montreal'},{tz:'America/Edmonton',fa:'ادمونتون / کلگری',en:'Edmonton / Calgary'},{tz:'America/Winnipeg',fa:'وینیپگ',en:'Winnipeg'},{tz:'America/Halifax',fa:'هلیفکس',en:'Halifax'}]
const CITY_FA:Record<string,string>={'Asia/Tehran':'اصفهان / تهران','America/Regina':'رجاینا','America/Toronto':'تورنتو','America/Vancouver':'ونکوور','America/Montreal':'مونترال','America/Edmonton':'ادمونتون / کلگری','America/Winnipeg':'وینیپگ','America/Halifax':'هلیفکس','America/New_York':'نیویورک','America/Chicago':'شیکاگو','America/Denver':'دنور','America/Los_Angeles':'لس‌آنجلس','Europe/London':'لندن','Europe/Paris':'پاریس','Europe/Berlin':'برلین','Asia/Dubai':'دبی','Asia/Istanbul':'استانبول','Asia/Kabul':'کابل','Asia/Karachi':'کراچی','Asia/Kolkata':'دهلی','Asia/Shanghai':'شانگهای','Asia/Tokyo':'توکیو','Australia/Sydney':'سیدنی'}
const cityLabel=(tz:string,language:'fa'|'en')=>language==='fa'?(CITY_FA[tz]||tz.split('/').pop()?.replace(/_/g,' ')||tz):(tz.split('/').pop()?.replace(/_/g,' ')||tz)
const allTimeZones=()=>{try{return (Intl as any).supportedValuesOf('timeZone') as string[]}catch{return CITY_PRESETS.map(c=>c.tz)}}
const tzDateKey=(instant:string,timeZone:string)=>{const v=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(instant)).map(x=>[x.type,x.value]));return `${v.year}-${v.month}-${v.day}`}
const cityTimeRange=(startAt:string,endAt:string,timeZone:string,locale:string)=>`${formatLocalTime(startAt,'',timeZone,locale)} – ${formatLocalTime(endAt,'',timeZone,locale)}`
const dayShiftLabel=(instant:string,timeZone:string,baseDate:string,language:'fa'|'en')=>{const k=tzDateKey(instant,timeZone);if(k===baseDate)return '';const diff=Math.round((Date.parse(k)-Date.parse(baseDate))/86400000);return language==='fa'?(diff<0?' (روز قبل)':' (روز بعد)'):(diff<0?' (previous day)':' (next day)')}
const dateFromKey = (key: string) => new Date(key + 'T12:00:00')
const relativeActivityTime = (instant: string, language: 'fa'|'en') => { if(!Number.isFinite(new Date(instant).getTime()))return language==='fa'?'بدون تاریخ':'No date'; const minutes=Math.max(0,Math.floor((Date.now()-new Date(instant).getTime())/60000)); if(minutes<1)return language==='fa'?'همین حالا':'Just now'; if(minutes<60)return language==='fa'?`${minutes} دقیقه پیش`:`${minutes} min ago`; const hours=Math.floor(minutes/60); if(hours<24)return language==='fa'?`${hours} ساعت پیش`:`${hours} hr ago`; const days=Math.floor(hours/24); if(days===1)return language==='fa'?'دیروز':'Yesterday'; if(days<7)return language==='fa'?`${days} روز پیش`:`${days} days ago`; return new Intl.DateTimeFormat(language==='fa'?'fa-IR':'en-CA',{dateStyle:'medium'}).format(new Date(instant)) }

const normalizeState=(value:unknown)=>normalizeStateRaw(value,initial.wheelItems)
// iPhone install guide: iOS Safari has no install prompt, so the identity
// screen (the first thing Ramin sees) carries three short steps. Shown only
// on iOS Safari when the app is not already installed; "بعداً" hides it for
// two weeks. It never blocks choosing a profile.
const IOS_INSTALL_DISMISSED_KEY = 'love-ios-install-dismissed-at'
function isIosSafariNotInstalled() {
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
function IosInstallGuide({ tr }: { tr: (fa: string, en: string) => string }) {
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
const errorDetail=(error:unknown)=>{const e=error as {name?:unknown;message?:unknown};const name=safeText(e?.name,'Error');const message=safeText(e?.message).replace(/\s+/g,' ').slice(0,140);return message?name+': '+message:name}
// Section JSX is built inline in App's render, so a plain boundary around it
// cannot catch errors thrown while that JSX is being evaluated (IIFEs, maps).
// Taking a render function and calling it inside a child component puts the
// evaluation under the boundary, so one section can never blank the whole app.
function SectionContent({render}:{render:()=>ReactNode}){return <>{render()}</>}
class SectionBoundary extends Component<{language:'fa'|'en';onHome:()=>void;children:()=>ReactNode},{failed:boolean;detail:string}>{
 state={failed:false,detail:''}
 static getDerivedStateFromError(error:unknown){return{failed:true,detail:errorDetail(error)}}
 componentDidCatch(error:unknown){console.error('Section render failed',error)}
 render(){if(!this.state.failed)return <SectionContent render={this.props.children}/>;const fa=this.props.language==='fa';return <section className="content-card section-error" role="alert"><h3>{fa?'این بخش موقتاً باز نشد 💗':'This section could not open 💗'}</h3><p className="muted">{fa?'اطلاعاتتان پاک نشده است. دوباره تلاش کنید یا به خانه برگردید؛ بقیه‌ی بخش‌های اپ سالم‌اند.':'Your data is safe. Try again or go home; the other sections still work.'}</p><div className="section-error-actions"><button type="button" className="primary-button" onClick={()=>this.setState({failed:false,detail:''})}>{fa?'تلاش دوباره':'Try again'}</button><button type="button" className="soft-button" onClick={this.props.onHome}>{fa?'رفتن به خانه':'Go home'}</button></div>{this.state.detail&&<p className="muted" dir="ltr" style={{fontSize:11,wordBreak:'break-word'}}>کد خطا: {this.state.detail}</p>}</section>}
}
function MoodTrendChart({ records, view, language }: { records: LocalState['moods']; view: 'day'|'week'|'month'|'year'; language: 'fa'|'en' }) {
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

const addDateDays = (key: string, days: number) => { const date = dateFromKey(key); date.setDate(date.getDate() + days); return localDateKey(date) }
const dayNumber = (key: string) => { const [year, month, day] = key.split('-').map(Number); return Math.floor(Date.UTC(year, month - 1, day) / 86400000) }
const dayBetween = (key: string, start: string, end: string) => dayNumber(key) >= dayNumber(start) && dayNumber(key) <= dayNumber(end)
const jalaliDateLabel = (key: string) => { const d=dateFromKey(key); return Number.isFinite(d.getTime()) ? persianDate(d,{day:'numeric',month:'long',year:'numeric'}) : key }
const dateLabel = (key: string, language: string = 'fa') => { const d = dateFromKey(key); if (!Number.isFinite(d.getTime())) return key; const locale = language === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-CA-u-ca-gregory'; return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(d) }
const dateTimeLabel = (iso: string, language: string = 'fa') => { const d = new Date(iso); if (!Number.isFinite(d.getTime())) return iso; const locale = language === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-CA-u-ca-gregory'; return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d) }
const formatSyncStamp = (iso: string | null | undefined) => { if (!iso) return '—'; const d = new Date(iso); if (!Number.isFinite(d.getTime())) return '—'; try { return new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d) } catch { return iso.slice(0, 16).replace('T', ' ') } }
const letterIsLocked = (item: { unlockDate?: string; unlockAt?: string }) => item.unlockAt ? Date.parse(item.unlockAt) > Date.now() : !!item.unlockDate && item.unlockDate > localDateKey(new Date())
const letterClosedParts = (item: { date: string; writtenAt?: string; createdAt: string }, language: string) => { const iso = item.writtenAt ?? (item.createdAt.slice(0,10) === item.date ? item.createdAt : undefined); const d = iso ? new Date(iso) : dateFromKey(item.date); if (!Number.isFinite(d.getTime())) return { date: '', time: '' }; const parts = (locale: string) => { const map: Record<string,string> = {}; new Intl.DateTimeFormat(locale, { day:'numeric', month:'numeric', year:'numeric' }).formatToParts(d).forEach(part => { map[part.type] = part.value }); return `${map.year}/${map.month}/${map.day}` }; const jalali = parts('fa-IR-u-ca-persian'); const gregorian = parts('en-GB-u-ca-gregory-nu-latn'); const time = iso ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-GB', { hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).format(d) : ''; return { date: language === 'fa' ? jalali + ' · ' + gregorian : gregorian + ' · ' + jalali, time: time ? (language === 'fa' ? 'ساعت ' + time : time) : '' } }
const letterUnlockLabel = (item: { unlockDate?: string; unlockAt?: string }, language: string) => item.unlockAt ? dateTimeLabel(item.unlockAt, language) : item.unlockDate ? dateLabel(item.unlockDate, language) : ''
const localTimeKey = (date: Date) => `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`
const wheelColor = (index: number, count: number) => {
  // Evenly distribute hues across the full color wheel so no two slices reuse a palette entry.
  const hue = Math.round((index * 360 / Math.max(count, 1) + 8) % 360)
  const lightness = index % 2 === 0 ? 70 : 75
  return { fill: 'hsl(' + hue + ', 86%, ' + lightness + '%)', text: '#321743' }
}
const wheelPoint = (cx: number, cy: number, radius: number, angle: number) => { const radians = angle * Math.PI / 180; return { x: cx + radius * Math.cos(radians), y: cy + radius * Math.sin(radians) } }
const WheelGraphic = ({ items, spinning, rotation }: { items: { id: string; text: string }[]; spinning: boolean; rotation: number }) => {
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
const DB_NAME = 'us-couple-local'
const STORE = 'workspace'
const initial: LocalState = { moods: [], dreams: [], memories: [], music: [], deletedDreamIds: [], wheelItems: [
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

const UPLOAD_INTERVAL = 7 * 60 * 1000
const DOWNLOAD_INTERVAL = 5 * 60 * 1000

// Presence stamps ride along with sync but never count as unsaved
// changes on their own (1.0.353.0), so the sync pill stays quiet.
function hashSyncState(value: LocalState): string {
  const { presence: _presence, ...rest } = value
  return hashState(rest)
}
function hashState(value: unknown): string {
  const text = JSON.stringify(value)
  let hash = 5381
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0
  return `${text.length}:${hash}`
}

function SyncArrowsIcon({ size = 22, busy = false, state }: { size?: number; busy?: boolean; state?: 'download'|'upload'|'done'|'pending'|'error' }) {
  // 1.0.352.0 model 2 (heart + rotating arrows); 1.0.353.0 — Kimiya:
  // «کل رنگ آیکون عوض بشه این نقطه رو بردار» — no badge dot; the WHOLE
  // icon (heart + both arrows, shades of one hue) takes the state color:
  // pending amber, done green, upload/download blue, error/offline red.
  const colors = state==='pending' ? { heart:'#F59E0B', a:'#D97706', b:'#FBBF24' }
    : state==='done' ? { heart:'#22C55E', a:'#16A34A', b:'#4ADE80' }
    : state==='error' ? { heart:'#F43F5E', a:'#E11D48', b:'#FB7185' }
    : { heart:'#0EA5E9', a:'#0284C7', b:'#38BDF8' }
  return <svg className={'love-sync-icon'+(busy?' is-syncing':'')+(state?' sync-state-'+state:'')} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><g className="love-sync-orbit" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12a8 8 0 0 1-13.7 5.6" stroke={colors.b} strokeWidth="1.9"/><path d="M4 12a8 8 0 0 1 13.7-5.6" stroke={colors.a} strokeWidth="1.9"/><path d="M18.2 3.4v3.4h-3.4" stroke={colors.a} strokeWidth="1.9"/><path d="M5.8 20.6v-3.4h3.4" stroke={colors.b} strokeWidth="1.9"/></g><path d="M12 16.8c-2.9-2.3-4.9-4.2-4.9-6.3 0-1.5 1.1-2.7 2.5-2.7 1 0 1.9.5 2.4 1.3.5-.8 1.4-1.3 2.4-1.3 1.4 0 2.5 1.2 2.5 2.7 0 2.1-2 4-4.9 6.3z" fill={colors.heart}/></svg>
}

let dbPromise: ReturnType<typeof openDB> | null = null
const getDb = () => (dbPromise ??= openDB(DB_NAME, 1, {
  upgrade(database) { if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE) },
}))

async function readLocal(): Promise<LocalState> {
  const storedRaw = await (await getDb()).get(STORE, 'state') as LocalState | undefined
  if (!storedRaw) return initial
  const stored = normalizeState(storedRaw)
  // Starter wheel items are added back only if they were never deleted.
  const removed = stored.syncMeta?.deleted?.wheelItems ?? {}
  const existingIds = new Set((stored.wheelItems ?? []).map(item => item.id))
  const missingStarters = (initial.wheelItems ?? []).filter(item => !existingIds.has(item.id) && !(item.id in removed))
  return missingStarters.length ? { ...stored, wheelItems: [...(stored.wheelItems ?? []), ...missingStarters] } : stored
}

// Writes are queued so an older state can never land after a newer one.
let writeQueue: Promise<void> = Promise.resolve()
let pendingWrite: LocalState | null = null
function writeLocal(value: LocalState): Promise<void> {
  pendingWrite = value
  writeQueue = writeQueue.catch(() => undefined).then(async () => {
    const next = pendingWrite
    pendingWrite = null
    if (next) await (await getDb()).put(STORE, next, 'state')
  })
  return writeQueue
}

// Safety snapshot taken before every Drive sync. Kept in IndexedDB on this
// phone only (never uploaded); sync is aborted if it cannot be saved, so a
// merge can never be the only copy of the pre-sync state.
async function savePreSyncBackup(value: LocalState): Promise<void> {
  const db = await getDb()
  const previous = await db.get(STORE, 'state-backup-before-sync')
  if (previous) await db.put(STORE, previous, 'state-backup-before-sync-prev')
  await db.put(STORE, { savedAt: new Date().toISOString(), state: value }, 'state-backup-before-sync')
}

const moodDisplayLabel = (record: LocalState['moods'][number], language: 'fa'|'en') => moodLabelsOf(record).map((label) => language === 'fa' ? label : (MOOD_OPTIONS.find((m) => m.label === label)?.en ?? label)).join(language === 'fa' ? '، ' : ', ')



const faDigits=(n:number,language:'fa'|'en')=>n.toLocaleString(language==='fa'?'fa-IR':'en-CA',{minimumIntegerDigits:2,useGrouping:false})
function Time24Select({value,onChange,language,label}:{value:string;onChange:(v:string)=>void;language:'fa'|'en';label:string}){
 const [h='09',m='00']=value.split(':');const hour=String(Math.min(23,Math.max(0,Number(h)||0))).padStart(2,'0');const minute=String(Math.min(59,Math.max(0,Number(m)||0))).padStart(2,'0')
 const minutes=[...new Set([...Array.from({length:12},(_,i)=>String(i*5).padStart(2,'0')),minute])].sort()
 return <span className="time24-select" dir="ltr" role="group" aria-label={label}>
  <select aria-label={label+' '+(language==='fa'?'ساعت':'hour')} value={hour} onChange={e=>onChange(e.target.value+':'+minute)}>{Array.from({length:24},(_,i)=>{const v=String(i).padStart(2,'0');return <option key={v} value={v}>{faDigits(i,language)}</option>})}</select>
  <b aria-hidden="true">:</b>
  <select aria-label={label+' '+(language==='fa'?'دقیقه':'minute')} value={minute} onChange={e=>onChange(hour+':'+e.target.value)}>{minutes.map(v=><option key={v} value={v}>{faDigits(Number(v),language)}</option>)}</select>
 </span>
}

type Section = 'home' | 'sky' | 'activity' | 'mood' | 'memories' | 'fun' | 'dreams' | 'love' | 'music' | 'dates' | 'money' | 'shared' | 'settings'


type AlbumSeason='spring'|'summer'|'autumn'|'winter'
const ALBUM_SEASONS:{id:AlbumSeason;fa:string;en:string;icon:string;decor:string}[]=[
 {id:'spring',fa:'بهار ما',en:'Our Spring',icon:'🌸',decor:'🌸 🌷 🦋 🌼 🐝'},
 {id:'summer',fa:'تابستان ما',en:'Our Summer',icon:'🌊',decor:'🌿 🍉 🦋 ☀️ 🌻'},
 {id:'autumn',fa:'پاییز ما',en:'Our Autumn',icon:'🍂',decor:'🍂 🍁 🫖 🌰 🍎'},
 {id:'winter',fa:'زمستان ما',en:'Our Winter',icon:'❄️',decor:'❄️ ☃️ ✨ 🧣 ☕'}]
const ALBUM_MODELS=[
 {id:'combined',fa:'تلفیقی باغ و کتاب',icon:'🌸📖'},{id:'polaroid',fa:'۱ · پولاروید',icon:'📸'},
 {id:'timeline',fa:'۲ · خط زمان عشق',icon:'💗'},{id:'golomorgh',fa:'۳ · گل و مرغ',icon:'🌹🐦'},
 {id:'masonry',fa:'۴ · شبکه‌ی عکس',icon:'🖼️'},{id:'cinematic',fa:'۵ · سینمایی شب',icon:'🎬🌙'},
 {id:'garden',fa:'۶ · باغ شیراز',icon:'🌷'},{id:'storybook',fa:'۷ · کتاب داستان',icon:'📖'}]
const albumSeasonOf=(iso:string):AlbumSeason=>{const d=new Date(iso);if(Number.isNaN(d.getTime()))return 'spring';const m=Number(new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{month:'numeric'}).format(d));return m<=3?'spring':m<=6?'summer':m<=9?'autumn':'winter'}
const toFaDigits=(value:string|number)=>String(value).replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)])
const albumNoteText=(note:string)=>{const clean=(note??'').trim();const dateOnly=/^(شنبه|یکشنبه|دوشنبه|سه‌شنبه|چهارشنبه|پنجشنبه|جمعه)?\s*[0-9۰-۹]{1,2}\s+(فروردین|اردیبهشت|خرداد|تیر|مرداد|شهریور|مهر|آبان|آذر|دی|بهمن|اسفند)\s+[0-9۰-۹]{4}$/.test(clean);return dateOnly?'':toFaDigits(clean)}

// 1.0.357.0 — ovulation marker: small green SVG heart (Kimiya's ask),
// same in every calendar/legend; no 💚 emoji beside the label.
function OvulationHeart({ size = 11 }: { size?: number }) {
  return <svg className="ovulation-heart" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#22c55e"/></svg>
}
export default function App() {
  const [section, setSection] = useState<Section>('home')
  const [navOpen, setNavOpen] = useState<boolean>(() => localStorage.getItem('us-nav-drawer') !== 'collapsed')
  const [heartTooltip, setHeartTooltip] = useState<'visible' | 'fading' | 'hidden'>('visible')
  useEffect(() => { const fade = window.setTimeout(() => setHeartTooltip('fading'), 3000); const hide = window.setTimeout(() => setHeartTooltip('hidden'), 3400); return () => { window.clearTimeout(fade); window.clearTimeout(hide) } }, [])
  const setNavDrawer = (open: boolean) => { setHeartTooltip('hidden'); setNavOpen(open); localStorage.setItem('us-nav-drawer', open ? 'expanded' : 'collapsed') }
  useEffect(() => { if (!navOpen) return; const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setNavDrawer(false) }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [navOpen])
  const [language, setLanguage] = useState<'fa' | 'en'>(() => (localStorage.getItem('us-language') as 'fa' | 'en') || 'fa')
  const [profile, setProfile] = useState<'Kimia'|'Ramin'>(() => localStorage.getItem('us-profile') === 'Ramin' ? 'Ramin' : 'Kimia')
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState<'profile'|'drive'|null>(() => !['Kimia','Ramin'].includes(localStorage.getItem('us-profile') || '') ? 'profile' : (localStorage.getItem('us-onboarded') === 'true' || localStorage.getItem('us-drive-connected') === 'true') ? null : 'drive')
  const [onboardingError, setOnboardingError] = useState('')
  const chooseProfile = (value: 'Kimia'|'Ramin') => { setProfile(value); localStorage.setItem('us-profile', value); setShowProfileModal(false); setOnboardingStep((step) => step === 'profile' ? (localStorage.getItem('us-onboarded') === 'true' || localStorage.getItem('us-drive-connected') === 'true' ? null : 'drive') : step) }
  const finishOnboarding = (skippedReason = '') => { localStorage.setItem('us-onboarded', 'true'); setOnboardingStep(null); if (skippedReason) setSyncNotice(skippedReason) }
  const tr = (fa: string, en: string) => language === 'fa' ? fa : en
  const changeLanguage = (value: 'fa' | 'en') => { setLanguage(value); localStorage.setItem('us-language', value); document.documentElement.lang = value; document.documentElement.dir = value === 'fa' ? 'rtl' : 'ltr' }
  const [data, setDataRaw] = useState<LocalState>(initial)
  const moodRecords = useMemo(() => normalizeMoods(data.moods), [data.moods])
  useEffect(() => { if (section === 'memories') { ALBUM_COVERS.forEach((c) => loadAlbumCover(c.id)); ALBUM_ENDINGS.forEach((e) => loadAlbumEnding(e.id)) } }, [section])
  // Every edit made on this phone goes through here so edits and deletions are
  // time-stamped for the merge; sync results use setDataRaw.
  const setData = (action: SetStateAction<LocalState>) => setDataRaw((prev) => stampChanges(prev, typeof action === 'function' ? action(prev) : action))
  const [storageError, setStorageError] = useState('')
  const [activityReadIds, setActivityReadIds] = useState<string[]>(() => { try { const v=JSON.parse(localStorage.getItem(`us-activity-read-${profile.toLowerCase()}`) || '[]');return Array.isArray(v)?v.filter((x:unknown)=>typeof x==='string'):[] } catch { return [] } })
  const [activityDismissedIds, setActivityDismissedIds] = useState<string[]>(() => { try { const v=JSON.parse(localStorage.getItem(`us-activity-dismissed-${profile.toLowerCase()}`) || '[]');return Array.isArray(v)?v.filter((x:unknown)=>typeof x==='string'):[] } catch { return [] } })
  const [activityTarget, setActivityTarget] = useState<string | null>(null)
  const [activityLastVisit, setActivityLastVisit] = useState<string>(() => localStorage.getItem(`us-activity-last-visit-${profile.toLowerCase()}`) || '')
  const [activityStorageProfile, setActivityStorageProfile] = useState(profile)
  useEffect(() => { try { const r=JSON.parse(localStorage.getItem(`us-activity-read-${profile.toLowerCase()}`) || '[]'); const d=JSON.parse(localStorage.getItem(`us-activity-dismissed-${profile.toLowerCase()}`) || '[]'); setActivityReadIds(Array.isArray(r)?r.filter((x:unknown)=>typeof x==='string'):[]); setActivityDismissedIds(Array.isArray(d)?d.filter((x:unknown)=>typeof x==='string'):[]) } catch { setActivityReadIds([]); setActivityDismissedIds([]) } setActivityLastVisit(localStorage.getItem(`us-activity-last-visit-${profile.toLowerCase()}`) || ''); setActivityStorageProfile(profile) }, [profile])
  useEffect(() => { if (activityStorageProfile === profile) localStorage.setItem(`us-activity-read-${profile.toLowerCase()}`, JSON.stringify(activityReadIds)) }, [profile, activityStorageProfile, activityReadIds])
  useEffect(() => { if (activityStorageProfile === profile) localStorage.setItem(`us-activity-dismissed-${profile.toLowerCase()}`, JSON.stringify(activityDismissedIds)) }, [profile, activityStorageProfile, activityDismissedIds])
  useEffect(() => { if (!activityTarget) return; const target = document.getElementById(activityTarget); if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); target.classList.add('activity-target-highlight'); window.setTimeout(() => target.classList.remove('activity-target-highlight'), 1800) } setActivityTarget(null) }, [section, activityTarget])
  const [moodLabels, setMoodLabels] = useState<Record<string,string[]>>({Kimia:[],Ramin:[]})
  const [moodNotes, setMoodNotes] = useState<Record<string,string>>({Kimia:'',Ramin:''})
  // 1.0.356.0 unified «حال دل ما»: sticker grid behind a button, 5-step
  // energy, need/energizer chips; hydrated from today's record + legacy
  // care log, reset every new day.
  const [stickerPanelOpen, setStickerPanelOpen] = useState(false)
  const [moodEnergy, setMoodEnergy] = useState(0)
  const [moodNeeds, setMoodNeeds] = useState<string[]>([])
  const [moodHelps, setMoodHelps] = useState<string[]>([])
  const [moodWish, setMoodWish] = useState('')
  const [moodCareFeelings, setMoodCareFeelings] = useState<string[]>([])
  const [moodFormDirty, setMoodFormDirty] = useState(false)
  const [moodHistoryOpen, setMoodHistoryOpen] = useState(false)
  const [moodSavedNotice, setMoodSavedNotice] = useState('')
  const [quoteIndex, setQuoteIndex] = useState(() => dailyHafezIndex(new Date()))
  useEffect(() => {
    // Daily poem is derived only from the Tehran calendar date, never device-local storage.
    setQuoteIndex(dailyHafezIndex(new Date()))
  }, [])
  const [loveTab, setLoveTab] = useState<'cards'|'gift'|'vault'>('cards')
  const [builderOpen, setBuilderOpen] = useState(false)
  const [builderOwner, setBuilderOwner] = useState<StickerSection>(() => defaultStickerSection(profile))
  const [builderMood, setBuilderMood] = useState<StickerMood>('hello')
  const [builderText, setBuilderText] = useState('')
  const [builderBackground, setBuilderBackground] = useState('both-love')
  const [selectedStickerId, setSelectedStickerId] = useState<string|null>(null)
  const [stickerCaption, setStickerCaption] = useState('')
  const [giftStickerId, setGiftStickerId] = useState('both-video-date')
  const [giftRevealed, setGiftRevealed] = useState(false)
  const [giftEditMode, setGiftEditMode] = useState(false)
  const [giftForm, setGiftForm] = useState<{id:string|null;emoji:string;label:string;caption:string}|null>(null)
  const [stickerFavorites, setStickerFavorites] = useState<string[]>(() => { try { const v=JSON.parse(localStorage.getItem(`us-sticker-favorites-${profile.toLowerCase()}`) || '[]');return Array.isArray(v)?v.filter((x:unknown)=>typeof x==='string'):[] } catch { return [] } })
  useEffect(() => { try { const v=JSON.parse(localStorage.getItem(`us-sticker-favorites-${profile.toLowerCase()}`) || '[]'); setStickerFavorites(Array.isArray(v)?v.filter((x:unknown)=>typeof x==='string'):[]) } catch { setStickerFavorites([]) } }, [profile])
  useEffect(() => { localStorage.setItem(`us-sticker-favorites-${profile.toLowerCase()}`, JSON.stringify(stickerFavorites)) }, [profile, stickerFavorites])
  const [vaultUrls, setVaultUrls] = useState<Record<string,string>>({})
  const [kimiaArtPreference, setKimiaArtPreference] = useState<KimiaArtPreference>(() => { try { return normalizeKimiaArtPreference(JSON.parse(localStorage.getItem('us-kimia-sticker-art-preference') || 'null')) } catch { return normalizeKimiaArtPreference(null) } })
  useEffect(() => { try { localStorage.setItem('us-kimia-sticker-art-preference', JSON.stringify(kimiaArtPreference)) } catch { /* private mode */ } }, [kimiaArtPreference])
  const [raminArtPreference, setRaminArtPreference] = useState<RaminArtPreference>(() => { try { return normalizeRaminArtPreference(JSON.parse(localStorage.getItem('us-ramin-sticker-art-preference') || 'null')) } catch { return normalizeRaminArtPreference(null) } })
  useEffect(() => { try { localStorage.setItem('us-ramin-sticker-art-preference', JSON.stringify(raminArtPreference)) } catch { /* private mode */ } }, [raminArtPreference])
  const [stickerSection, setStickerSection] = useState<StickerSection>(() => defaultStickerSection(profile))
  useEffect(() => { setStickerSection(defaultStickerSection(profile)); setBuilderOwner(defaultStickerSection(profile)) }, [profile])
  const [stickerTextEdit, setStickerTextEdit] = useState<{ cardId: string; value: string } | null>(null)
  // Photo-like sticker sends: pending image uploads + downloads in flight.
  const [pendingStickerHashes, setPendingStickerHashes] = useState<string[]>([])
  const [vaultHashUrls, setVaultHashUrls] = useState<Record<string,string>>({})
  const stickerTransferLock = useRef(false)
  const stickerDownloadAttempts = useRef<Set<string>>(new Set())
  const stickerBackfillAttempts = useRef<Set<string>>(new Set())
  const runStickerPhotoRef = useRef<() => void>(() => {})
  const [customStickers, setCustomStickers] = useState<StickerDef[]>([])
  const [vaultNotice, setVaultNotice] = useState('')
  const [vaultBusy, setVaultBusy] = useState(false)
  const [stickerRecent, setStickerRecent] = useState<string[]>(() => { try { const v=JSON.parse(localStorage.getItem(`us-sticker-recent-${profile.toLowerCase()}`) || '[]');return Array.isArray(v)?v.filter((x:unknown)=>typeof x==='string'):[] } catch { return [] } })
  useEffect(() => { try { setStickerRecent(JSON.parse(localStorage.getItem(`us-sticker-recent-${profile.toLowerCase()}`) || '[]')) } catch { setStickerRecent([]) } }, [profile])
  const allStickers = useMemo(() => [...READY_CARDS, ...(data.customLoveCards ?? []).map(customCardDef), ...STICKERS, ...customStickers.filter(c => !STICKERS.some(st => st.id === c.id) && !isPrivateStickerArtId(c.id))].map(st => applyStickerText(st, data.stickerTexts)), [customStickers, data.stickerTexts, data.customLoveCards])
  const stickerDef = (id: string) => { const found = allStickers.find(st => st.id === id) ?? stickerById(id); return found ? applyStickerText(found, data.stickerTexts) : undefined }
  const giftOptionOverrides = data.giftOptions ?? []
  const giftOptionsList = useMemo(() => {
    const overrides = new Map(giftOptionOverrides.map(o => [o.id, o]))
    const defaults = STICKERS.filter(st => st.category === 'date').map(st => { const o = overrides.get(st.id); return o ? { ...st, emoji: o.emoji || st.emoji, labelFa: o.labelFa || st.labelFa, labelEn: o.labelEn || st.labelEn, captionFa: o.captionFa || st.captionFa, captionEn: o.captionEn || st.captionEn, hidden: !!o.hidden, custom: false } : { ...st, hidden: false, custom: false } })
    const customs = giftOptionOverrides.filter(o => o.custom && !STICKERS.some(st => st.id === o.id)).map(o => ({ id: o.id, owner: 'both' as const, category: 'date' as const, emoji: o.emoji || '🎁💗', labelFa: o.labelFa || 'هدیه‌ی ما', labelEn: o.labelEn || o.labelFa || 'Our gift', captionFa: o.captionFa || o.labelFa || 'یک هدیه‌ی عاشقانه برای تو 🎁💗', captionEn: o.captionEn || o.captionFa || o.labelFa || 'A loving gift for you 🎁💗', hidden: !!o.hidden, custom: true }))
    return [...defaults, ...customs].filter(o => !o.hidden).map(o => applyStickerText(o, data.stickerTexts))
  }, [data.giftOptions, data.stickerTexts])
  const saveGiftOption = () => { if (!giftForm || !giftForm.label.trim()) return; const label = giftForm.label.trim().slice(0, 60); const emoji = giftForm.emoji.trim().slice(0, 12) || '🎁💗'; const caption = giftForm.caption.trim().slice(0, 180) || label; const id = giftForm.id ?? ('gift-custom-' + crypto.randomUUID()); setData(old => { const list = old.giftOptions ?? []; const existing = list.find(o => o.id === id); const record = { ...(existing ?? { id, createdAt: new Date().toISOString() }), emoji, labelFa: label, labelEn: label, captionFa: caption, captionEn: caption, hidden: false, custom: existing ? !!existing.custom : !STICKERS.some(st => st.id === id) }; return { ...old, giftOptions: existing ? list.map(o => o.id === id ? record : o) : [...list, record] } }); setGiftStickerId(id); setGiftRevealed(false); setGiftForm(null) }
  const deleteGiftOption = (id: string, custom: boolean) => { if (!window.confirm(tr('این گزینه‌ی سورپرایز حذف شود؟','Delete this surprise option?'))) return; setData(old => { const list = old.giftOptions ?? []; if (custom) return { ...old, giftOptions: list.filter(o => o.id !== id) }; const existing = list.find(o => o.id === id); const record = { ...(existing ?? { id, createdAt: new Date().toISOString() }), hidden: true, custom: false }; return { ...old, giftOptions: existing ? list.map(o => o.id === id ? record : o) : [...list, record] } }); if (giftStickerId === id) { const next = giftOptionsList.find(o => o.id !== id); if (next) setGiftStickerId(next.id); setGiftRevealed(false) } }
  const restoreGiftDefaults = () => { setData(old => ({ ...old, giftOptions: (old.giftOptions ?? []).filter(o => o.custom) })); setGiftForm(null) }
  const refreshVault = async () => { const vault = await loadVault(); setVaultUrls(old => { const keep = new Set([...Object.values(vault.urls), ...Object.values(vault.hashUrls)]); [...Object.values(old), ...Object.values(vaultHashUrlsRef.current)].forEach(u => { if (!keep.has(u)) URL.revokeObjectURL(u) }); return vault.urls }); vaultHashUrlsRef.current = vault.hashUrls; setVaultHashUrls(vault.hashUrls); setCustomStickers(vault.custom); setPendingStickerHashes(vault.pendingHashes) }
  const vaultHashUrlsRef = useRef<Record<string,string>>({})
  useEffect(() => { void refreshVault().catch(() => setVaultNotice(tr('خواندن صندوقچه‌ی خصوصی استیکرها روی این گوشی ممکن نشد.','Could not read the private sticker vault on this phone.')))
    // One-time background slimming of the existing library (512px WebP,
    // originals/old versions dropped); never blocks startup.
    const timer = window.setTimeout(() => { void migrateVaultSlim().then(result => { if (result.migrated) return refreshVault() }).catch(() => undefined) }, 1800)
    return () => window.clearTimeout(timer) }, [])
  const vaultCount = Object.keys(vaultUrls).length
  const kimiaArtSets = useMemo(() => availableKimiaArtSets(Object.keys(vaultUrls)), [vaultUrls])
  const activeKimiaArtPreference = useMemo(() => normalizeKimiaArtPreference(kimiaArtPreference, kimiaArtSets), [kimiaArtPreference, kimiaArtSets])
  const hasKimiaArt = kimiaArtSets.length > 0
  const raminArtSets = useMemo(() => availableRaminArtSets(Object.keys(vaultUrls)), [vaultUrls])
  const raminArtStyles = useMemo(() => availableRaminArtStyles(Object.keys(vaultUrls)), [vaultUrls])
  const activeRaminArtPreference = useMemo(() => normalizeRaminArtPreference(raminArtPreference, raminArtSets), [raminArtPreference, raminArtSets])
  const hasRaminArt = raminArtSets.length > 0
  const sectionSender = (section: StickerSection): StickerArtPerson => section === 'both' ? profile : section
  const stickerArtIdFor = (st: StickerDef, sender: StickerArtPerson = profile) => resolveStickerCardArtId(st, sender, Object.keys(vaultUrls), activeKimiaArtPreference, activeRaminArtPreference)
  const stickerArtUrlFor = (st: StickerDef, sender: StickerArtPerson = profile) => { const artId = stickerArtIdFor(st, sender); return artId ? vaultUrls[artId] : undefined }
  const renderKimiaArtPicker = () => hasKimiaArt ? <div className="sticker-art-picker" aria-label={tr('انتخاب ست و سبک استیکرهای کیمیا','Choose Kimia sticker set and style')}>
    <div className="sticker-art-picker-head"><strong>{tr('استیکرهای کیمیا روی کارت‌ها','Kimia stickers on the cards')}</strong><span>{tr('خصوصی روی این گوشی','Private on this phone')}</span></div>
    <div className="sticker-art-picker-row"><small>{tr('ست عکس','Photo set')}</small>{kimiaArtSets.map(set => <button type="button" key={set} className={'sticker-art-choice'+(activeKimiaArtPreference.set===set?' active':'')} aria-pressed={activeKimiaArtPreference.set===set} onClick={()=>setKimiaArtPreference(old=>({ ...old, set }))}>{tr('ست ','Set ')}{language==='fa'?set.toLocaleString('fa-IR'):set}</button>)}</div>
    <div className="sticker-art-picker-row"><small>{tr('سبک','Style')}</small>{([['faithful',tr('کارتونی شبیه‌تر','Faithful cartoon')],['chibi',tr('چیبی کوچولو','Chibi')]] as [StickerArtStyle,string][]).map(([style,label]) => <button type="button" key={style} className={'sticker-art-choice'+(activeKimiaArtPreference.style===style?' active':'')} aria-pressed={activeKimiaArtPreference.style===style} onClick={()=>setKimiaArtPreference(old=>({ ...old, style }))}>{label}</button>)}</div>
  </div> : null
  const renderRaminArtPicker = () => (raminArtSets.length > 1 || raminArtStyles.length > 1) ? <div className="sticker-art-picker sticker-art-picker-ramin" aria-label={tr('انتخاب ست و سبک استیکرهای رامین','Choose Ramin sticker set and style')}>
    <div className="sticker-art-picker-head"><strong>{tr('استیکرهای رامین روی کارت‌ها','Ramin stickers on the cards')}</strong><span>{tr('خصوصی روی این گوشی','Private on this phone')}</span></div>
    {raminArtSets.length > 1 && <div className="sticker-art-picker-row"><small>{tr('ست عکس','Photo set')}</small>{raminArtSets.map(set => <button type="button" key={set} className={'sticker-art-choice'+(activeRaminArtPreference.set===set?' active':'')} aria-pressed={activeRaminArtPreference.set===set} onClick={()=>setRaminArtPreference(old=>({ ...old, set }))}>{tr('ست ','Set ')}{language==='fa'?set.toLocaleString('fa-IR'):set}</button>)}</div>}
    {raminArtStyles.length > 1 && <div className="sticker-art-picker-row"><small>{tr('سبک','Style')}</small>{raminArtStyles.map(style => <button type="button" key={style} className={'sticker-art-choice'+(activeRaminArtPreference.style===style?' active':'')} aria-pressed={activeRaminArtPreference.style===style} onClick={()=>setRaminArtPreference(old=>({ ...old, style }))}>{style==='faithful'?tr('کارتونی شبیه‌تر','Faithful cartoon'):tr('چیبی کوچولو','Chibi')}</button>)}</div>}
  </div> : null
  const openStickerTextEditor = (st: StickerDef) => setStickerTextEdit({ cardId: st.id, value: language==='fa'?st.captionFa:st.captionEn })
  const saveStickerText = () => { if (!stickerTextEdit || !stickerTextEdit.value.trim()) return; const version = makeStickerTextVersion(stickerTextEdit.cardId, stickerTextEdit.value, language, profile); setData(old => ({ ...old, stickerTexts: [...(old.stickerTexts ?? []), version] })); setStickerTextEdit(null); setSyncNotice(tr('✏️ متن زیر استیکر ذخیره شد.','✏️ Card text saved.')) }
  const resetStickerText = (cardId: string) => { const version = makeStickerTextReset(cardId, profile); setData(old => ({ ...old, stickerTexts: [...(old.stickerTexts ?? []), version] })); setStickerTextEdit(null); setSyncNotice(tr('↩️ متن اصلی کارت برگشت.','↩️ Original card text restored.')) }
  const renderStickerTextEditor = () => { if (!stickerTextEdit) return null; const st = stickerDef(stickerTextEdit.cardId); const custom = !!latestStickerText(data.stickerTexts, stickerTextEdit.cardId) && !latestStickerText(data.stickerTexts, stickerTextEdit.cardId)?.reset; return <div className="sticker-text-editor" role="dialog" aria-label={tr('ویرایش متن زیر استیکر','Edit text under the sticker')}>
    <strong>✏️ {tr('متن زیر استیکر','Text under the sticker')}{st ? ' · '+(language==='fa'?st.labelFa:st.labelEn) : ''}</strong>
    <textarea value={stickerTextEdit.value} maxLength={180} rows={2} autoFocus onChange={e=>setStickerTextEdit({ ...stickerTextEdit, value: e.target.value })} aria-label={tr('متن زیر استیکر','Text under the sticker')} placeholder={tr('متن تازه‌ی زیر استیکر را بنویس…','Write the new text under the sticker…')}/>
    {!stickerTextEdit.value.trim() && <small className="sticker-text-editor-hint">{tr('متن نمی‌تواند خالی باشد؛ یا متن بنویس یا «بازگرداندن متن اصلی» را بزن.','Text cannot be empty; write something or restore the original text.')}</small>}
    <div className="sticker-text-editor-actions">
      <button type="button" className="sticker-text-save" disabled={!stickerTextEdit.value.trim()} onClick={saveStickerText}>{tr('ذخیره‌ی متن','Save text')}</button>
      <button type="button" onClick={()=>setStickerTextEdit(null)}>{tr('لغو','Cancel')}</button>
      {custom && <button type="button" onClick={()=>resetStickerText(stickerTextEdit.cardId)}>{tr('بازگرداندن متن اصلی','Restore original text')}</button>}
    </div>
  </div> }
  const handleVaultImport = async (files: FileList | null, kind: 'pack'|'images') => { if (!files?.length) return; setVaultBusy(true); setVaultNotice(''); try { const count = kind === 'pack' ? await importStickerPack(files[0]) : await importStickerImages([...files], 'romantic', profile); await refreshVault(); setVaultNotice(tr(`🔒 ${count} استیکر خصوصی روی همین گوشی ذخیره شد؛ وقتی بفرستی، عکسش مثل عکس همراهش می‌رود.`,`🔒 ${count} private stickers saved on this phone; when you send one, its image travels with it like a photo.`)) } catch { setVaultNotice(tr('وارد کردن استیکرها ممکن نشد؛ فایل پک یا عکس‌ها را بررسی کن.','Import failed; please check the pack or image files.')) } finally { setVaultBusy(false) } }
  const handleVaultExport = async () => { setVaultBusy(true); try { const blob = await exportStickerPack(allStickers); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'infinite-love-private-stickers.zip'; anchor.click(); window.setTimeout(() => URL.revokeObjectURL(url), 2000); setVaultNotice(tr('فایل پشتیبان خصوصی ساخته شد؛ این پشتیبان کتابخانه‌ی همین گوشی است.','Private backup pack created; it backs up this phone’s library.')) } catch { setVaultNotice(tr('هنوز استیکر خصوصی روی این گوشی نیست که پک شود.','No private stickers on this phone to pack yet.')) } finally { setVaultBusy(false) } }
  const handleVaultDelete = async (id: string) => { if (!window.confirm(tr('این استیکر از کتابخانه‌ی همین گوشی حذف شود؟ کارت‌های فرستاده‌شده سر جایشان می‌مانند و با واردکردن دوباره‌ی پک برمی‌گردد.','Delete this sticker from this phone’s library? Sent cards stay as they are, and re-importing the pack restores it.'))) return; await deleteVaultSticker(id); await refreshVault(); setSelectedStickerId(null) }
  // Photo-like sending: the slimmed image travels with the send.
  // The shared record carries only its hash; the blob uploads once to
  // the private Drive space (queued offline, retried automatically).
  const sendSticker = (stickerId: string, caption: string, gift = false, snapshot?: { artId?: string; owner?: StickerSection; background?: string }) => { void (async () => {
    const st = stickerDef(stickerId)
    const owner = snapshot?.owner ?? st?.owner
    const artId = snapshot?.artId ?? (st ? stickerArtIdFor(st, owner === 'both' || !owner ? profile : owner) ?? undefined : undefined)
    const image = (artId ? await getStickerImage(artId).catch(() => null) : null) ?? await getStickerImage(stickerId).catch(() => null)
    const send = { id: crypto.randomUUID(), stickerId, caption, author: profile, gift, ...(artId ? { artId } : {}), ...(owner ? { owner } : {}), ...(snapshot?.background ? { background: snapshot.background } : {}), ...(image ? { imageHash: image.hash, imageMime: image.mime, imageSize: image.size } : {}), ...(st ? { stickerDef: { id: st.id, owner: st.owner, category: st.category, emoji: st.emoji, labelFa: st.labelFa, labelEn: st.labelEn, captionFa: st.captionFa, captionEn: st.captionEn } } : {}), createdAt: new Date().toISOString() }
    setData(old => ({ ...old, stickerSends: [send, ...(old.stickerSends ?? [])] }))
    setStickerRecent(old => { const next = [stickerId, ...old.filter(id => id !== stickerId)].slice(0, 12); localStorage.setItem(`us-sticker-recent-${profile.toLowerCase()}`, JSON.stringify(next)); return next })
    if (image && !image.uploaded) { await markStickerUploadPending(image.hash).catch(() => undefined); setPendingStickerHashes(old => old.includes(image.hash) ? old : [...old, image.hash]) }
    setSyncNotice(image && (!navigator.onLine || !driveUrl.trim() || !driveKey.trim())
      ? tr('💗 کارت ذخیره شد؛ در حال فرستادن عکس… با وصل‌شدن اینترنت خودش می‌رود.','💗 Card saved; sending its photo… it will go by itself once online.')
      : tr('💗 کارت عشق برای '+(profile==='Kimia'?'رامین':'کیمیا')+' فرستاده شد','💗 Love card sent to '+(profile==='Kimia'?'Ramin':'Kimia')))
    runStickerPhotoRef.current()
  })() }
  const sendArtUrl = (send: { imageHash?: string; artId?: string; stickerId: string; author: 'Kimia'|'Ramin' }) => {
    if (send.imageHash && vaultHashUrls[send.imageHash]) return vaultHashUrls[send.imageHash]
    if (send.artId && vaultUrls[send.artId]) return vaultUrls[send.artId]
    const st = stickerDef(send.stickerId)
    return (st ? stickerArtUrlFor(st, send.author) : undefined) ?? vaultUrls[send.stickerId]
  }
  const builderArtId = (owner: StickerSection, mood: StickerMood): string | null => {
    const ids = Object.keys(vaultUrls)
    if (owner === 'both') return resolveBothArtId(mood, ids) ?? (profile === 'Kimia' ? resolveKimiaArtId(mood, ids, activeKimiaArtPreference) : resolveRaminArtId(mood, ids, activeRaminArtPreference))
    return owner === 'Kimia' ? resolveKimiaArtId(mood, ids, activeKimiaArtPreference) : resolveRaminArtId(mood, ids, activeRaminArtPreference)
  }
  const builderCaption = builderText.trim()
  const saveBuilderCard = (send: boolean) => {
    if (!builderCaption) return
    const artId = builderArtId(builderOwner, builderMood) ?? undefined
    const card = makeCustomLoveCard({ owner: builderOwner, mood: builderMood, artId, caption: builderCaption, background: builderBackground, author: profile })
    setData(old => ({ ...old, customLoveCards: [card, ...(old.customLoveCards ?? [])] }))
    setStickerFavorites(old => old.includes(card.id) ? old : [...old, card.id])
    if (send) { sendSticker(card.id, builderCaption, false, { artId, owner: builderOwner, background: builderBackground }); setSection('home') }
    else setSyncNotice(tr('⭐ کارت ساخته‌ات در علاقه‌مندی‌ها ذخیره شد و خصوصی همگام می‌شود.','⭐ Your handmade card is saved in favorites and syncs privately.'))
  }
  const resetBuilder = () => { setBuilderMood('hello'); setBuilderText(''); setBuilderBackground(builderOwner === 'Kimia' ? 'kimia-pink' : builderOwner === 'Ramin' ? 'ramin-sky' : 'both-love') }
  const saveBuilderText = () => { const value = builderCaption; if (!value) return; if ((data.savedCardTexts ?? []).some(t => t.text === value)) return; setData(old => ({ ...old, savedCardTexts: [{ id: crypto.randomUUID(), text: value, author: profile, createdAt: new Date().toISOString() }, ...(old.savedCardTexts ?? [])] })); setSyncNotice(tr('💾 متن تو ذخیره شد؛ دفعه‌ی بعد با یک لمس انتخابش کن.','💾 Your text is saved; pick it with one tap next time.')) }
  const [relationshipView, setRelationshipView] = useState<'day'|'week'|'month'|'year'>('day')
  const [selectedMoodIds, setSelectedMoodIds] = useState<string[]>([])
  const [showAllMoodHistory, setShowAllMoodHistory] = useState(false)
  const [quizRole, setQuizRole] = useState<'Kimia'|'Ramin'>('Kimia')
  const [quizOption, setQuizOption] = useState<Record<string,number>>({})
  const [quizCompared, setQuizCompared] = useState(false)
  const [dreamTitle, setDreamTitle] = useState('')
  const [editingDreamId, setEditingDreamId] = useState<string | null>(null)
  const [editingDreamTitle, setEditingDreamTitle] = useState('')
  const [memoryTitle, setMemoryTitle] = useState('')
  const [memoryNote, setMemoryNote] = useState('')
  const [memoryAlbumId, setMemoryAlbumId] = useState('')
  const [albumTitle, setAlbumTitle] = useState('')
  const [newAlbumCover, setNewAlbumCover] = useState<string>('shiraz-garden')
  const [coverGalleryOpen, setCoverGalleryOpen] = useState(false)
  const [albumsDrawerOpen, setAlbumsDrawerOpen] = useState(false)
  const [albumStyleOpen, setAlbumStyleOpen] = useState(false)
  const [albumEnding, setAlbumEnding] = useState<string>(() => albumEndingOf(localStorage.getItem('us-album-ending')))
  const chooseAlbumEnding = (id: string) => { setAlbumEnding(id); localStorage.setItem('us-album-ending', id); loadAlbumEnding(id) }
  const [activeAlbumId, setActiveAlbumId] = useState('all')
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null)
  const [editAlbumTitle, setEditAlbumTitle] = useState('')
  const [editAlbumCover, setEditAlbumCover] = useState<string>('shiraz-garden')
  const [deletingAlbumId, setDeletingAlbumId] = useState<string | null>(null)
  const [pendingPhotos, setPendingPhotos] = useState<string[]>([])
  const [compressingPhotos, setCompressingPhotos] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [lightbox, setLightbox] = useState<{ memoryId: string; index: number } | null>(null)
  const [editingMemoryId, setEditingMemoryId] = useState<string | null>(null)
  const [memoryFormOpen, setMemoryFormOpen] = useState(false)
  const [albumView, setAlbumView] = useState<'seasons'|'food'>('seasons')
  const [albumPage, setAlbumPage] = useState(0)
  const [memorySearch, setMemorySearch] = useState('')
  const [albumFlip, setAlbumFlip] = useState<'next'|'prev'>('next')
  const albumTouch = useRef<number | null>(null)
  const calendarTouchStart = useRef<{ x: number; y: number } | null>(null)
  const calendarSwipeSuppressUntil = useRef(0)
  const [activeSeason, setActiveSeason] = useState<AlbumSeason>(()=>albumSeasonOf(new Date().toISOString()))
  const [memoryRating, setMemoryRating] = useState(5)
  const [memoryDate, setMemoryDate] = useState(()=>new Date().toISOString().slice(0,10))
  const [heldDreamId, setHeldDreamId] = useState<string | null>(null)
  const dreamHoldTimer = useRef<number | null>(null)
  const lightboxTouchStart = useRef<number | null>(null)
  const [ready, setReady] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [driveUrl, setDriveUrl] = useState(() => localStorage.getItem('us-drive-script-url') || '')
  const [driveKey, setDriveKey] = useState(() => localStorage.getItem('us-drive-script-key') || '')
  const [syncedHash, setSyncedHash] = useState(() => localStorage.getItem('us-drive-synced-hash') || '')
  const [driveConnected, setDriveConnected] = useState(() => localStorage.getItem('us-drive-connected') === 'true')
  const driveSession = Boolean(driveUrl.trim() && driveKey.trim()) // credentials present => auto-sync may run; driveConnected only means a sync already succeeded once
  const [lastSynced, setLastSynced] = useState<string | null>(() => localStorage.getItem('us-drive-last-synced'))
  const [driveStatus, setDriveStatus] = useState(() => localStorage.getItem('us-drive-connected') === 'true' ? 'متصل است؛ در حال بررسی اطلاعات تازه…' : (localStorage.getItem('us-drive-script-url') && localStorage.getItem('us-drive-script-key')) ? 'آدرس و کلید ثبت شده؛ در حال اتصال خودکار…' : 'هنوز متصل نشده؛ اطلاعات روی همین گوشی ذخیره است')
  const [driveError, setDriveError] = useState('')
  const [syncing, setSyncing] = useState(false)
  const [syncNotice, setSyncNotice] = useState('')
  const [calendarAnchor, setCalendarAnchor] = useState(() => new Date())
  const [calendarTab, setCalendarTab] = useState<'events' | 'period' | 'work'>('events')
  // 1.0.360.0 — model 2 layout: «برنامه‌های این روز» and «کارهای روزانه»
  // are two segments under «ثبت برنامه‌ی تازه»; programs is the default.
  const [workDayView, setWorkDayView] = useState<'programs' | 'tasks'>('programs')
  const [dailyTaskCounts, setDailyTaskCounts] = useState({ done: 0, total: 0 })
  const [calendarMode, setCalendarMode] = useState<'persian' | 'gregorian'>(() => {
    const saved = localStorage.getItem(`us-calendar-mode-${profile.toLowerCase()}`)
    return saved === 'persian' || saved === 'gregorian' ? saved : profile === 'Kimia' ? 'persian' : 'gregorian'
  })
  const changeCalendarMode = (mode: 'persian' | 'gregorian') => {
    setCalendarMode(mode)
    localStorage.setItem(`us-calendar-mode-${profile.toLowerCase()}`, mode)
  }
  const workOwner = profile
  const [workStart, setWorkStart] = useState('09:00')
  const [workEnd, setWorkEnd] = useState('10:00')
  const [workNote, setWorkNote] = useState('')
  const [workRepeat, setWorkRepeat] = useState(false)
  const [workWeekdays, setWorkWeekdays] = useState<number[]>([])
  const [workUntil, setWorkUntil] = useState('')
  const [workEndMode, setWorkEndMode] = useState<'none' | 'date'>('none')
  const [workEditing, setWorkEditing] = useState<{ id: string; occurrenceDate: string; formDate: string; scope: WorkEditScope } | null>(null)
  const [workFormOpen, setWorkFormOpen] = useState(false)
  const [workMenuAction, setWorkMenuAction] = useState<'edit' | 'delete' | null>(null)
  const [workEntryZone, setWorkEntryZoneState] = useState<string>(() => localStorage.getItem(`us-entry-zone-${profile.toLowerCase()}`)||(profile==='Kimia'?TEHRAN_TZ:REGINA_TZ))
  const setWorkEntryZone=(tz:string)=>{setWorkEntryZoneState(tz);localStorage.setItem(`us-entry-zone-${profile.toLowerCase()}`,tz)}
  useEffect(()=>{setWorkEntryZoneState(localStorage.getItem(`us-entry-zone-${profile.toLowerCase()}`)||(profile==='Kimia'?TEHRAN_TZ:REGINA_TZ))},[profile])
  const [zoneSearch,setZoneSearch]=useState('')
  const [cityMenuOpen,setCityMenuOpen]=useState(false)
  const [nowTick,setNowTick]=useState(()=>Date.now())
  useEffect(()=>{const t=setInterval(()=>setNowTick(Date.now()),60000);return ()=>clearInterval(t)},[])
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() => localDateKey(new Date()))
  const [eventTitle, setEventTitle] = useState('')
  const [eventEditingId, setEventEditingId] = useState<string | null>(null)
  const [eventNote, setEventNote] = useState('')
  // 1.0.357.0 — «ثبت رویداد» form is a collapsible button, closed by
  // default (Kimiya's newest instruction overrides the always-open form);
  // Edit in an event's ⋮ menu opens it automatically.
  const [eventFormOpen, setEventFormOpen] = useState(false)
  const [periodCycles, setPeriodCycles] = useState<PeriodCycle[]>(() => { try { return normalizePeriodCycles(JSON.parse(localStorage.getItem('us-private-period-cycles') || '[]')) } catch { return [] } })
  const [periodStartInput, setPeriodStartInput] = useState('')
  const [periodEndInput, setPeriodEndInput] = useState('')
  const [pmsDaysInput, setPmsDaysInput] = useState('5')
  const [preparedPeriodMessage, setPreparedPeriodMessage] = useState('')
  const [actualStartInput, setActualStartInput] = useState('')
  const [periodEntryTab, setPeriodEntryTab] = useState<'actual' | 'past'>('actual')
  const [periodEntryFeedback, setPeriodEntryFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [historyVisibleCount, setHistoryVisibleCount] = useState(5)
  const [editingCycleId, setEditingCycleId] = useState<string | null>(null)
  const [editCycleStart, setEditCycleStart] = useState('')
  const [editCycleEnd, setEditCycleEnd] = useState('')
  const [editCyclePmsDays, setEditCyclePmsDays] = useState('5')
  const [historyFeedback, setHistoryFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [careLogLocal, setCareLogLocal] = useState<CareLog>(() => { try { const v = JSON.parse(localStorage.getItem('us-care-log-private') || 'null'); if (v && typeof v === 'object') return careLogForToday({ date: String(v.date||''), feelings: Array.isArray(v.feelings)?v.feelings:[], customFeeling: String(v.customFeeling||''), energy: String(v.energy||''), helps: Array.isArray(v.helps)?v.helps:[], customHelp: String(v.customHelp||''), wish: String(v.wish||''), needs: Array.isArray(v.needs)?v.needs:[], updatedAt: String(v.updatedAt||'') }, localDateKey(new Date())) } catch {} return blankCareLog(localDateKey(new Date())) })
  const [careNotice, setCareNotice] = useState('')
  const [careIdeaEdit, setCareIdeaEdit] = useState<{ id: string; text: string } | null>(null)
  const [supportDraft, setSupportDraft] = useState('')
  const [supportNotice, setSupportNotice] = useState('')
  const [showOvulation, setShowOvulation] = useState(() => { try { return localStorage.getItem('us-show-ovulation') !== '0' } catch { return true } })
  const [periodUndo, setPeriodUndo] = useState<PeriodCycle[] | null>(null)
  const [careBannerDismissed, setCareBannerDismissed] = useState(() => localStorage.getItem('us-care-banner-dismissed') || '')
  const [musicTitle, setMusicTitle] = useState('')
  const [musicArtist, setMusicArtist] = useState('')
  const [musicMood, setMusicMood] = useState('عاشقانه')
  const [musicMemory, setMusicMemory] = useState('')
  const [musicLink, setMusicLink] = useState('')
  const [musicLyrics, setMusicLyrics] = useState('')
  const [musicDate, setMusicDate] = useState(() => localDateKey(new Date()))
  const [musicEditingId, setMusicEditingId] = useState<string | null>(null)
  const [musicFormOpen, setMusicFormOpen] = useState(false)
  const [openLyricsId, setOpenLyricsId] = useState<string | null>(null)
  const [musicSearch, setMusicSearch] = useState('')
  const [musicMoodFilter, setMusicMoodFilter] = useState('all')
  const [funTab, setFunTab] = useState<'wheel'|'quiz'|'dispute'>('quiz')
  const [quizPackId, setQuizPackId] = useState('beginning')
  const [quizCustomText, setQuizCustomText] = useState('')
  const [quizCustomOptions, setQuizCustomOptions] = useState(['', '', '', ''])
  const [quizShowCreator, setQuizShowCreator] = useState(false)
  const [quizEditing, setQuizEditing] = useState<QuizQuestion|null>(null)
  const [wheelCategory, setWheelCategory] = useState<'surprise'|'decision'>('surprise')
  const [wheelSpinning, setWheelSpinning] = useState(false)
  const [wheelRotation, setWheelRotation] = useState(0)
  const [wheelResult, setWheelResult] = useState('')
  const [wheelNewItem, setWheelNewItem] = useState('')
  const [disputeTopic, setDisputeTopic] = useState('')
  const [disputeKimia, setDisputeKimia] = useState('')
  const [disputeRamin, setDisputeRamin] = useState('')
  const [sharedTab, setSharedTab] = useState<'shopping'|'trips'|'media'|'letters'|'home'>('letters')
  const [shopTitle,setShopTitle]=useState(''); const [shopCategory,setShopCategory]=useState('خانه و روزمره'); const [shopPriority,setShopPriority]=useState<'necessary'|'nice'>('necessary'); const [shopPrice,setShopPrice]=useState(''); const [shopCurrency,setShopCurrency]=useState<'تومان'|'CAD'|'USD'>('تومان'); const [shopNote,setShopNote]=useState(''); const [shopFilter,setShopFilter]=useState('همه')
  const [tripTitle,setTripTitle]=useState(''); const [tripDestination,setTripDestination]=useState(''); const [tripDates,setTripDates]=useState(''); const [tripStartDate,setTripStartDate]=useState(''); const [tripEndDate,setTripEndDate]=useState(''); const [tripChecklist,setTripChecklist]=useState(''); const [tripExperiences,setTripExperiences]=useState(''); const [tripBudget,setTripBudget]=useState(''); const [tripCurrency,setTripCurrency]=useState<'تومان'|'CAD'|'USD'>('CAD')
  const [tasteTab,setTasteTab]=useState<'music'|'فیلم'|'سریال'|'کتاب'>('music')
  const [mediaTitle,setMediaTitle]=useState(''); const [mediaNote,setMediaNote]=useState(''); const [mediaFilter,setMediaFilter]=useState('همه')
  // 1.0.354.0 Model 3: four mailboxes, all closed by default; tapping one
  // opens only its panel below the grid, tapping again closes it.
  const [openMailbox,setOpenMailbox]=useState<LetterMailbox|null>(null)
  // 1.0.356.0 «فال امروز ما» is a button like «نوشتن نامه‌ی جدید»;
  // collapsed by default, tapping opens the fal card below it.
  const [falOpen,setFalOpen]=useState(false)
  const [letterComposeMode,setLetterComposeMode]=useState<'future'|'past'>('past')
  const [letterComposeOpen,setLetterComposeOpen]=useState(false)
  const [openLetterId,setOpenLetterId]=useState<string|null>(null)
  const [letterEnvelopeModel,setLetterEnvelopeModel]=useState<string>('auto')
  const [letterSheetModel,setLetterSheetModel]=useState<'rose'|'golomorgh'|'pastel'|'night'|'shiraz'|'snow'|'autumn'|'music'|'sky'|'gold'>('rose')
  const [letterVoiceNoteUrl,setLetterVoiceNoteUrl]=useState('')
  const [letterTitle,setLetterTitle]=useState(''); const [letterBody,setLetterBody]=useState(''); const [letterDate,setLetterDate]=useState(localDateKey(new Date())); const [letterTime,setLetterTime]=useState(localTimeKey(new Date())); const [letterSignature,setLetterSignature]=useState('با مهرِ بی‌نهایت'); const [letterSignatureCustom,setLetterSignatureCustom]=useState(''); const [letterPhoto,setLetterPhoto]=useState('')
  const [letterPhotoBusy,setLetterPhotoBusy]=useState(false); const [letterError,setLetterError]=useState(''); const [letterViewer,setLetterViewer]=useState<string|null>(null)
  const [backupNotice,setBackupNotice]=useState('')
  const [accountTitle,setAccountTitle]=useState('')
  const [accountAmount,setAccountAmount]=useState('')
  const [accountCurrency,setAccountCurrency]=useState<'تومان'|'CAD'|'USD'>('CAD')
  const [accountDate,setAccountDate]=useState(localDateKey(new Date()))
  const [accountNote,setAccountNote]=useState('')
  // 1.0.357.0 — «ثبت هزینه جدید» form is a collapsible button too,
  // closed by default; adding an expense clears and closes it.
  const [accountFormOpen,setAccountFormOpen]=useState(false)

  const transferExpense = (entry: {title:string; amount:number; currency:'تومان'|'CAD'|'USD'; date?:string; note?:string; sourceType:'shopping'|'trip'|'trip-task'|'manual'; sourceId:string; sourceLabel:string}) => {
      if (!Number.isFinite(entry.amount) || entry.amount <= 0) return
      setData(old => {
        const expenses = old.accountExpenses ?? []
        if (expenses.some(x => x.sourceType === entry.sourceType && x.sourceId === entry.sourceId)) return old
        // A trip can be recorded either as one overall budget OR as individual task costs, never both.
        if (entry.sourceType === 'trip' && expenses.some(x => x.sourceType === 'trip-task' && x.sourceId.startsWith(entry.sourceId + ':'))) return old
        if (entry.sourceType === 'trip-task' && expenses.some(x => x.sourceType === 'trip' && x.sourceId === entry.sourceId.split(':')[0])) return old
        return {...old, accountExpenses:[{...entry,id:crypto.randomUUID(),date:entry.date||localDateKey(new Date()),createdAt:new Date().toISOString()},...expenses]}
      })
    }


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
  const activeTheme = 'theme-shared'
  const sectionTheme = section === 'memories' ? 'album'
    : section === 'dreams' ? 'dreams'
    : section === 'fun' ? (funTab === 'quiz' ? 'questions' : funTab === 'dispute' ? 'conflict' : 'games')
    : section === 'love' ? 'letters'
    : section === 'music' ? 'music'
    : section === 'money' ? 'finance'
    : section === 'dates' ? (calendarTab === 'period' ? 'period' : calendarTab === 'work' ? 'work' : 'calendar')
    : section === 'shared' ? (sharedTab === 'shopping' || sharedTab === 'home' ? 'finance' : sharedTab === 'trips' ? 'travel' : sharedTab === 'media' ? 'music' : openMailbox === 'future' ? 'time-capsule' : 'letters')
    : 'us'
  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('theme-kimia', 'theme-ramin', 'theme-shared', 'profile-kimia', 'profile-ramin')
    root.classList.add(activeTheme)
    root.dataset.sectionTheme = sectionTheme
    // The calendar is a shared surface: do not attach either personal profile class
    // while it is mounted, so profile-scoped theme rules cannot leak into its UI.
    // All section-level styling is profile-neutral; personal data uses explicit owner classes.
    const themeColor = sectionTheme === 'us' ? '#FFF4FA' : sectionTheme === 'period' ? '#FFF0F4' : sectionTheme === 'work' ? '#FFF4E5' : sectionTheme === 'album' ? '#FFF2EE' : sectionTheme === 'letters' ? '#FFF0F5' : sectionTheme === 'time-capsule' ? '#F9EDFF' : sectionTheme === 'dreams' ? '#F1EFFF' : sectionTheme === 'finance' ? '#ECFBF6' : sectionTheme === 'music' ? '#ECFAFA' : sectionTheme === 'games' ? '#FFF7D6' : sectionTheme === 'questions' ? '#F5EEFF' : sectionTheme === 'conflict' ? '#ECFBF6' : sectionTheme === 'travel' ? '#EAF9FC' : '#F5F0FF'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor)
  }, [activeTheme, profile, section, sectionTheme])
  useEffect(() => { document.documentElement.lang = language; document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr' }, [language])

  useEffect(() => {
    // If the local database cannot be read, never mark the app ready: writing
    // the empty starter state would overwrite the saved data.
    let attempts = 0
    const load = () => readLocal().then((value) => { setDataRaw(value); setReady(true); setStorageError('') }).catch(() => {
      attempts++
      setStorageError('خواندن اطلاعات ذخیره‌شده روی گوشی ممکن نشد؛ دوباره تلاش می‌کنم. تا آن موقع چیزی وارد نکن و اپ را ببند و دوباره باز کن.')
      if (attempts < 5) window.setTimeout(load, 1500)
    })
    void load()
    localStorage.removeItem('us-drive-known-ids')
    void navigator.storage?.persist?.().catch(() => undefined)
    // navigator.onLine is only a hint for the badge; the Apps Script
    // request itself decides whether sync can reach Google.
    const update = () => setOnline(navigator.onLine)
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    window.addEventListener('focus', update)
    const onVisibility = () => { if (document.visibilityState === 'visible') void update() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
      window.removeEventListener('focus', update)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
  useEffect(() => {
  if (!ready) return
    writeLocal(data).then(() => setStorageError('')).catch((error) => setStorageError(error instanceof DOMException && error.name === 'QuotaExceededError' ? 'فضای ذخیره‌سازی گوشی پر است؛ آخرین تغییر روی گوشی ذخیره نشد. همین حالا آپلود کن یا از تنظیمات پشتیبان ZIP بگیر.' : 'ذخیره اطلاعات روی گوشی انجام نشد؛ همین حالا آپلود کن یا پشتیبان ZIP بگیر.'))
  }, [data, ready])
  useEffect(() => { localStorage.setItem('us-private-period-cycles', JSON.stringify(periodCycles)) }, [periodCycles])

  useEffect(() => {
    const saved = localStorage.getItem(`us-calendar-mode-${profile.toLowerCase()}`)
    setCalendarMode(saved === 'persian' || saved === 'gregorian' ? saved : profile === 'Kimia' ? 'persian' : 'gregorian')
  }, [profile])
  const monthStart = useMemo(() => calendarMode === 'persian' ? getPersianMonthStart(calendarAnchor) : new Date(calendarAnchor.getFullYear(), calendarAnchor.getMonth(), 1), [calendarAnchor, calendarMode])
  const monthCells = useMemo(() => {
    const days: Date[] = []
    const cursor = new Date(monthStart)
    const calendar = calendarMode === 'persian' ? 'persian' : 'gregory'
    const first = calendarParts(monthStart, calendar)
    while (true) {
      const current = calendarParts(cursor, calendar)
      if (current.month !== first.month || current.year !== first.year) break
      days.push(new Date(cursor))
      cursor.setDate(cursor.getDate() + 1)
    }
    return { days, offset: calendarMode === 'persian' ? (monthStart.getDay() + 1) % 7 : (monthStart.getDay() + 6) % 7 }
  }, [monthStart, calendarMode])
  const selectedEvents = (data.events ?? []).filter((event) => eventLocalDate(event) === selectedCalendarDate).sort((a, b) => String(a.startAt ?? a.createdAt ?? '').localeCompare(String(b.startAt ?? b.createdAt ?? '')))
  const selectedWorkEvents = workOccurrencesOn(data.workEvents, selectedCalendarDate)
  const selectedMovedWorkEvents = workMovedAwayOn(data.workEvents, selectedCalendarDate)
  const selectedDateObj = dateFromKey(selectedCalendarDate)
  const hijriParts = calendarParts(selectedDateObj, 'islamic-umalqura')
  const selectedOccasions = (() => {
    const p = calendarParts(selectedDateObj, 'persian'), g = calendarParts(selectedDateObj, 'gregory'), h = hijriParts
    const solar: Record<string,string> = { '1-1':'نوروز','1-2':'تعطیلات نوروز','1-3':'تعطیلات نوروز','1-4':'تعطیلات نوروز','1-13':'روز طبیعت','2-1':'روز بزرگداشت سعدی','2-25':'روز بزرگداشت فردوسی','2-10':'روز ملی خلیج فارس','7-20':'روز بزرگداشت حافظ','9-30':'شب یلدا','11-22':'پیروزی انقلاب اسلامی','12-29':'روز ملی شدن صنعت نفت' }
    const global: Record<string,string> = { '1-1':'آغاز سال نو میلادی','2-14':'روز ولنتاین','3-8':'روز جهانی زنان','3-20':'روز جهانی شادی','4-22':'روز زمین','5-1':'روز جهانی کارگر','6-5':'روز جهانی محیط زیست','6-21':'روز جهانی موسیقی','9-21':'روز جهانی صلح','10-31':'هالووین','11-20':'روز جهانی کودک','12-25':'کریسمس','12-31':'شب سال نو میلادی' }
    const lunar: Record<string,string> = { '1-1':'آغاز سال قمری','1-10':'عاشورا','3-12':'میلاد پیامبر (روایت مشهور)','7-1':'آغاز ماه رجب','7-27':'مبعث','8-15':'نیمه شعبان','9-1':'آغاز ماه رمضان','10-1':'عید فطر','12-10':'عید قربان','12-18':'عید غدیر' }
    const labels = [solar[p.month+'-'+p.day], global[g.month+'-'+g.day], lunar[h.month+'-'+h.day]].filter(Boolean) as string[]
    const en: Record<string,string> = {'نوروز':'Nowruz','تعطیلات نوروز':'Nowruz holidays','روز طبیعت':'Nature Day','روز بزرگداشت سعدی':'Saadi Day','روز بزرگداشت فردوسی':'Ferdowsi Day','روز ملی خلیج فارس':'Persian Gulf National Day','روز بزرگداشت حافظ':'Hafez Day','شب یلدا':'Yalda Night','پیروزی انقلاب اسلامی':'Islamic Revolution Day','روز ملی شدن صنعت نفت':'Oil Nationalization Day','آغاز سال نو میلادی':'New Year’s Day','روز ولنتاین':'Valentine’s Day','روز جهانی زنان':'International Women’s Day','روز جهانی شادی':'International Day of Happiness','روز زمین':'Earth Day','روز جهانی کارگر':'International Workers’ Day','روز جهانی محیط زیست':'World Environment Day','روز جهانی موسیقی':'World Music Day','روز جهانی صلح':'International Day of Peace','هالووین':'Halloween','روز جهانی کودک':'World Children’s Day','کریسمس':'Christmas','شب سال نو میلادی':'New Year’s Eve','آغاز سال قمری':'Islamic New Year','عاشورا':'Ashura','میلاد پیامبر (روایت مشهور)':'Mawlid','آغاز ماه رجب':'Start of Rajab','مبعث':'Isra and Mi’raj','نیمه شعبان':'Mid-Sha’ban','آغاز ماه رمضان':'Start of Ramadan','عید فطر':'Eid al-Fitr','عید قربان':'Eid al-Adha','عید غدیر':'Eid al-Ghadir'}
    return language === 'fa' ? labels : labels.map(label => en[label] ?? label)
  })()
  const sortedPeriodCycles = [...periodCycles].sort((a,b) => String(a.startDate??'').localeCompare(String(b.startDate??'')))
  const sharedHistoryCycles = (data.careShare?.shareHistory && Array.isArray(data.careShare.history) ? data.careShare.history : []).map((h,i)=>({id:'shared-'+i,startDate:h.startDate,endDate:h.endDate,pmsDays:h.pmsDays,createdAt:''})).sort((a,b)=>a.startDate.localeCompare(b.startDate))
  const displayPeriodCycles = profile==='Kimia' ? sortedPeriodCycles : sharedHistoryCycles
  const periodStats = cycleStats(displayPeriodCycles)
  const averageCycleLength = periodStats.averageCycleLength
  const averageBleedLength = periodStats.averageBleedLength ?? 5
  const latestCycle = periodStats.latest ?? undefined
  const forecastStart = periodStats.forecastStart
  const forecastEnd = periodStats.forecastEnd
  const periodErrorText = (error: PeriodEntryError) => error === 'missing-date' ? tr('تاریخ شروع و پایان را کامل انتخاب کن 🌸','Choose both the start and end dates 🌸')
    : error === 'invalid-date' ? tr('این تاریخ معتبر نیست؛ یک بار دیگر انتخابش کن.','That date is not valid; please choose it again.')
    : error === 'end-before-start' ? tr('تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.','The end date cannot be before the start date.')
    : error === 'too-long' ? tr('مدت این دوره بیشتر از ۱۵ روز شده؛ تاریخ‌ها را بررسی کن تا اشتباهی ثبت نشود.','This period is longer than 15 days; please check the dates.')
    : error === 'future-date' ? tr('برای ثبت دوره‌ی گذشته، تاریخ آینده انتخاب نکن؛ شروع امروز را از تب «شروع واقعی این دوره» ثبت کن 🌸','For a past period, do not choose a future date; use the actual-start tab for today 🌸')
    : error === 'duplicate-start' ? tr('دوره‌ای با همین تاریخ شروع قبلاً ثبت شده است؛ چیزی تغییر نکرد.','A period with this start date is already saved; nothing changed.')
    : tr('این بازه با یک دوره‌ی ثبت‌شده هم‌پوشانی دارد؛ چیزی تغییر نکرد تا تاریخچه‌ات خراب نشود.','This range overlaps a saved period; nothing changed so your history stays safe.')
  const selectedIsPeriod = displayPeriodCycles.some((cycle) => dayBetween(selectedCalendarDate, cycle.startDate, cycle.endDate))
  const selectedIsPms = displayPeriodCycles.some((cycle) => dayBetween(selectedCalendarDate, addDateDays(cycle.startDate, -cycle.pmsDays), addDateDays(cycle.startDate, -1)))
  const forecastAfterLatest = !!forecastStart && (!latestCycle || forecastStart > latestCycle.endDate)
  const selectedForecastPeriod = forecastAfterLatest && !!forecastEnd && dayBetween(selectedCalendarDate, forecastStart!, forecastEnd)
  const selectedForecastPms = forecastAfterLatest && !!latestCycle && dayBetween(selectedCalendarDate, addDateDays(forecastStart!, -latestCycle.pmsDays), addDateDays(forecastStart!, -1))
  // Kimia controls her own display. Ramin sees ovulation only with her
  // separate «نمایش تخمک‌گذاری به رامین» consent (default off); then only
  // the published estimated windows reach his phone, not her history.
  const ovulationVisible = profile === 'Kimia' ? showOvulation : !!data.careShare?.shareOvulation
  const ovulationWindowList = profile === 'Kimia'
    ? ovulationWindows(displayPeriodCycles, forecastStart)
    : (data.careShare?.shareOvulation ? (data.careShare.ovulationWindows ?? []).map((w) => ({ day: w.start, start: w.start, end: w.end })) : [])
  const nextOvulation = profile === 'Kimia'
    ? ovulationWindowForNextStart(forecastStart)
    : (ovulationWindowList.filter((w) => w.end >= localDateKey(new Date())).sort((a, b) => a.start.localeCompare(b.start))[0] ?? null)
  const selectedIsOvulation = ovulationVisible && ovulationWindowList.some((window) => dayBetween(selectedCalendarDate, window.start, window.end))
  const todayIsOvulation = ovulationVisible && ovulationWindowList.some((window) => dayBetween(localDateKey(new Date()), window.start, window.end))
  const selectedCyclePhase = selectedIsPeriod || selectedIsPms || selectedForecastPeriod || selectedForecastPms || selectedIsOvulation
  const periodPhaseSegments = cyclePhaseSegments(periodStats, latestCycle?.pmsDays ?? 5, ovulationVisible)
  const calmSegmentDays = periodPhaseSegments.filter((segment) => segment.key === 'calm').reduce((sum, segment) => sum + segment.days, 0)
  const periodMarkerPercent = selectedCycleMarkerPercent(selectedCalendarDate, periodStats)
  const savePeriodCycle = () => {
    const result = upsertPeriodCycle(periodCycles, { id: crypto.randomUUID(), startDate: periodStartInput, endDate: periodEndInput, pmsDays: Number(pmsDaysInput) || 0, createdAt: new Date().toISOString() }, { today: localDateKey(new Date()) })
    if (!result.ok) { setPeriodEntryFeedback({ kind: 'error', text: periodErrorText(result.error) }); return }
    setPeriodCycles(result.cycles); setPeriodStartInput(''); setPeriodEndInput(''); setPmsDaysInput('5'); setPreparedPeriodMessage('')
    setPeriodEntryFeedback({ kind: 'success', text: tr('دوره‌ی گذشته با مهربانی به تاریخچه اضافه شد 💗','The past period was added to your history 💗') })
  }
  const deletePeriodCycle = (id: string) => { setPeriodCycles((current) => current.filter((cycle) => cycle.id !== id)); if (editingCycleId === id) setEditingCycleId(null); setHistoryFeedback({ kind: 'success', text: tr('آن دوره از تاریخچه حذف شد.','That period was removed from history.') }) }
  const startEditPeriodCycle = (cycle: PeriodCycle) => { setEditingCycleId(cycle.id); setEditCycleStart(cycle.startDate); setEditCycleEnd(cycle.endDate); setEditCyclePmsDays(String(cycle.pmsDays)); setHistoryFeedback(null); window.setTimeout(() => document.getElementById('cycle-edit-'+cycle.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80) }
  const saveEditedPeriodCycle = () => {
    const existing = periodCycles.find((cycle) => cycle.id === editingCycleId)
    if (!existing) return
    const result = upsertPeriodCycle(periodCycles, { ...existing, startDate: editCycleStart, endDate: editCycleEnd, pmsDays: Number(editCyclePmsDays) || 0 }, { today: localDateKey(new Date()), allowFuture: editCycleStart <= localDateKey(new Date()) })
    if (!result.ok) { setHistoryFeedback({ kind: 'error', text: periodErrorText(result.error) }); return }
    setPeriodCycles(result.cycles); setEditingCycleId(null); setHistoryFeedback({ kind: 'success', text: tr('تاریخ‌های این دوره اصلاح شد 💗','This period’s dates were updated 💗') })
  }
  const preparePeriodMessage = () => { const message = selectedIsPeriod ? tr('رامین جان، در این روزها در بازه پریودم هستم و ممکنه کمی خسته‌تر یا حساس‌تر باشم. اگر با مهربونی و صبوری کنارم باشی خیلی بهم آرامش می‌ده. ❤️', "Ramin, I'm on my period around this date and may feel a little more tired or sensitive. Your gentleness and patience would mean a lot. ❤️") : selectedIsPms ? tr('رامین جان، در این روزها در بازه PMS هستم و ممکنه کمی حساس‌تر یا کم‌انرژی‌تر باشم. کمی محبت و همراهی‌ات خیلی بهم آرامش می‌ده. 💗', "Ramin, I'm in my PMS days around this date and may feel more sensitive or low on energy. A little extra care would mean a lot. 💗") : selectedForecastPeriod ? tr('رامین جان، طبق پیش‌بینی تقویم ممکنه در این تاریخ شروع پریودم باشه؛ هنوز قطعی نیست، ولی مهربونی و همراهی‌ات برام دلگرم‌کننده‌ست. 💗', "Ramin, my tracker estimates my period may start around this date; it isn't confirmed, but your kindness would mean a lot. 💗") : tr('رامین جان، طبق پیش‌بینی ممکنه در این تاریخ در بازه PMS باشم. اگر کمی بیشتر هوام رو داشته باشی خوشحال می‌شم. 🌷', "Ramin, my tracker estimates I may be in the days before my period. A little extra care would mean a lot. 🌷"); setPreparedPeriodMessage(message); if (navigator.clipboard?.writeText) void navigator.clipboard.writeText(message).catch(() => undefined) }
  const isKimia = profile === 'Kimia'
  const prepareSupportiveMessage = () => {
    const message = selectedIsPeriod
      ? tr('کیمیا جان، می‌دونم ممکنه این روزها خسته‌تر باشی. لازم نیست چیزی رو به‌تنهایی مدیریت کنی؛ من کنارتم. ❤️', "Kimia, I know these days may feel tiring. You don't have to manage everything alone; I'm here with you. ❤️")
      : selectedIsPms
      ? tr('کیمیا جان، اگر این روزها PMS رو تجربه می‌کنی، با خیال راحت به خودت استراحت بده. من با صبوری و مهربونی کنارت هستم. 💗', "Kimia, if you're experiencing PMS these days, give yourself permission to rest. I'll be here with patience and care. 💗")
      : tr('کیمیا جان، امروز چطور می‌تونم روزت رو کمی راحت‌تر و قشنگ‌تر کنم؟ اگر چیزی لازم داری بهم بگو؛ با دل و جون کنارتم. 🌷', "Kimia, how can I make your day a little easier and brighter? Tell me what you need; I'm here for you. 🌷")
    setPreparedPeriodMessage(message)
  }

  // --- PMS / period romantic support («کنارتم») ---
  const careToday = localDateKey(new Date())
  const carePhaseInfo: { phase: CarePhase; predicted: boolean } = (() => {
    if (sortedPeriodCycles.some((c) => dayBetween(careToday, c.startDate, c.endDate))) return { phase: 'period', predicted: false }
    if (forecastStart && forecastEnd && dayBetween(careToday, forecastStart, forecastEnd)) return { phase: 'period', predicted: true }
    if (sortedPeriodCycles.some((c) => dayBetween(careToday, addDateDays(c.startDate, -c.pmsDays), addDateDays(c.startDate, -1)))) return { phase: 'pms', predicted: false }
    if (forecastStart && latestCycle && dayBetween(careToday, addDateDays(forecastStart, -latestCycle.pmsDays), addDateDays(forecastStart, -1))) return { phase: 'pms', predicted: true }
    if (forecastStart && latestCycle && dayBetween(careToday, addDateDays(forecastStart, -latestCycle.pmsDays - 3), addDateDays(forecastStart, -latestCycle.pmsDays - 1))) return { phase: 'approaching-pms', predicted: true }
    return { phase: 'none', predicted: false }
  })()
  const careShare = data.careShare
  const careDaySeed = dayNumber(careToday)
  const publishCare = (patch: Partial<NonNullable<LocalState['careShare']>>) => setData((old) => {
    const base = old.careShare ?? { shareCycle: false, shareMood: false, shareHistory: false, phase: 'none' as CarePhase, updatedAt: new Date().toISOString() }
    const next = { ...base, ...patch, updatedAt: new Date().toISOString() }
    if (!next.shareCycle) { next.phase = 'none'; next.predicted = false }
    delete (next as Record<string, unknown>).predictedStart; delete (next as Record<string, unknown>).phaseDate
    if (!next.shareMood) next.log = undefined
    if (!next.shareHistory) next.history = undefined
    if (!next.shareOvulation) next.ovulationWindows = undefined
    return { ...old, careShare: next }
  })
  // Kimia's phone publishes only the phase snapshot, and only with her toggle on.
  useEffect(() => {
    if (!isKimia || !careShare?.shareCycle) return
    if (careShare.phase === carePhaseInfo.phase && !!careShare.predicted === carePhaseInfo.predicted) return
    publishCare({ phase: carePhaseInfo.phase, predicted: carePhaseInfo.predicted })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isKimia, careShare?.shareCycle, carePhaseInfo.phase, carePhaseInfo.predicted, careToday, forecastStart])
  // Only with Kimia's separate history permission: publish past cycles; off removes them (publishCare).
  useEffect(() => {
    if (!isKimia || !careShare?.shareHistory) return
    const history = sortedPeriodCycles.map((c) => ({ startDate: c.startDate, endDate: c.endDate, pmsDays: c.pmsDays }))
    if (JSON.stringify(careShare.history ?? []) === JSON.stringify(history)) return
    publishCare({ history })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isKimia, careShare?.shareHistory, periodCycles])
  // Only with Kimia's separate ovulation permission: publish the estimated
  // windows (kept fresh as her records change); off removes them above.
  useEffect(() => {
    if (!isKimia || !careShare?.shareOvulation) return
    const windows = ovulationWindows(sortedPeriodCycles, forecastStart).map((w) => ({ start: w.start, end: w.end }))
    if (JSON.stringify(careShare.ovulationWindows ?? []) === JSON.stringify(windows)) return
    publishCare({ ovulationWindows: windows })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isKimia, careShare?.shareOvulation, periodCycles, forecastStart])
  // 1.0.357.0 — unified «حال دل ما» (model 1): one record per person per
  // day. Saving updates today's own record in place (earlier days and any
  // older same-day check-ins stay in history); the legacy care log merges
  // into the same fields. Kimia's energy/need/energizers stay private
  // unless her existing shareMood consent is on — then they are part of
  // the shared record and the care log published for the period section.
  const moodFormRef = useRef<{ profile: string; day: string; key: string }>({ profile: '', day: '', key: '' })
  const latestMoodOf = (owner: 'Kimia'|'Ramin') => moodRecords.filter(m=>m.owner===owner).slice().sort((a,b)=>String(b.updatedAt||b.createdAt).localeCompare(String(a.updatedAt||a.createdAt)))[0]
  const todayMoodOf = (owner: 'Kimia'|'Ramin') => moodRecords.filter(m=>m.owner===owner&&localDateKey(new Date(m.createdAt))===careToday).slice().sort((a,b)=>String(b.updatedAt||b.createdAt).localeCompare(String(a.updatedAt||a.createdAt)))[0]
  const legacyCareFields = (owner: 'Kimia'|'Ramin'): UnifiedMoodFields => {
    if (owner !== 'Kimia') return { needs: [], helps: [], careFeelings: [], wish: '' }
    if (isKimia) return careLogLocal.date === careToday ? unifiedFieldsFromCareLog(careLogLocal) : { needs: [], helps: [], careFeelings: [], wish: '' }
    return careShare?.shareMood && careShare.log && careShare.log.date === careToday ? unifiedFieldsFromCareLog(careShare.log) : { needs: [], helps: [], careFeelings: [], wish: '' }
  }
  // What a top card shows: latest record, with today's legacy care fields
  // merged in (only where consent allows the viewer to see them).
  const moodCardData = (owner: 'Kimia'|'Ramin') => {
    const today = todayMoodOf(owner)
    const record = today ?? latestMoodOf(owner)
    const legacy = legacyCareFields(owner)
    const fields = mergeUnifiedFields(today ? unifiedFieldsFromRecord(today) : { needs: [], helps: [], careFeelings: [], wish: '' }, legacy)
    const labels = today ? moodLabelsOf(today) : (hasUnifiedFields(legacy) ? [] : record ? moodLabelsOf(record) : [])
    const careFeelings = fields.careFeelings.filter(f=>!labels.includes(f))
    return { record, today, labels, fields: { ...fields, careFeelings }, isToday: !!today || hasUnifiedFields(legacy) }
  }
  useEffect(() => {
    const ref = moodFormRef.current
    if (ref.profile !== profile || ref.day !== careToday) { ref.profile = profile; ref.day = careToday; ref.key = ''; setMoodFormDirty(false); setStickerPanelOpen(false); setMoodSavedNotice('') }
    const today = todayMoodOf(profile)
    const key = profile+':'+careToday+':'+(today?.id||'')+':'+(today?.updatedAt||today?.createdAt||'')+':'+(isKimia?careLogLocal.updatedAt:'')
    if (ref.key === key || moodFormDirty) return
    ref.key = key
    const fields = mergeUnifiedFields(unifiedFieldsFromRecord(today), legacyCareFields(profile))
    const recordLabels = today ? moodLabelsOf(today) : []
    const stickerLabels = recordLabels.filter(label=>MOOD_OPTIONS.some(option=>option.label===label))
    const textLabels = recordLabels.filter(label=>!MOOD_OPTIONS.some(option=>option.label===label)&&label!=='ثبت حال'&&label!=='ثبت حال امروز')
    setMoodLabels(old=>({ ...old, [profile]: stickerLabels }))
    setMoodNotes(old=>({ ...old, [profile]: today?.note || '' }))
    setMoodEnergy(fields.energyLevel || 0)
    setMoodNeeds(fields.needs)
    setMoodHelps(fields.helps)
    setMoodWish(fields.wish)
    setMoodCareFeelings([...new Set([...fields.careFeelings, ...textLabels])].filter(f=>!stickerLabels.includes(f)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, careToday, moodRecords, careLogLocal, careShare?.shareMood, moodFormDirty])
  const saveUnifiedMood = () => {
    const owner = profile
    const labels = moodLabels[owner] || []
    const fields: UnifiedMoodFields = { energyLevel: moodEnergy || undefined, needs: moodNeeds, helps: moodHelps, careFeelings: moodCareFeelings, wish: moodWish.trim().slice(0,300) }
    if (!labels.length && !hasUnifiedFields(fields)) return
    const now = new Date().toISOString()
    const recordLabels = labels.length ? labels : (fields.careFeelings.length ? fields.careFeelings : ['ثبت حال امروز'])
    const selected = MOOD_OPTIONS.filter(m=>recordLabels.includes(m.label))
    // Privacy: without Kimia's shareMood consent her unified fields never
    // enter the shared record; they live only in her private care log.
    const shareFields = !(isKimia && !careShare?.shareMood)
    const sharedFields = shareFields
      ? { energyLevel: fields.energyLevel, energy: energyLabelOfLevel(fields.energyLevel) || undefined, needs: fields.needs.length ? fields.needs : undefined, helps: fields.helps.length ? fields.helps : undefined, careFeelings: fields.careFeelings.length ? fields.careFeelings : undefined, wish: fields.wish || undefined }
      : { energyLevel: undefined, energy: undefined, needs: undefined, helps: undefined, careFeelings: undefined, wish: undefined }
    const existing = data.moods.filter(m=>m.owner===owner&&localDateKey(new Date(m.createdAt))===careToday).slice().sort((a,b)=>String(b.updatedAt||b.createdAt).localeCompare(String(a.updatedAt||a.createdAt)))[0]
    const entry = { ...(existing ?? { id: crypto.randomUUID(), owner, creator: owner, userId: owner, createdAt: now }), owner, creator: owner, userId: owner, emoji: selected.map(m=>m.emoji).join('') || '💗', label: recordLabels.join('، '), labels: recordLabels, note: (moodNotes[owner] || '').slice(0,300), ...sharedFields, updatedAt: now }
    setData(current=>({ ...current, moods: existing ? current.moods.map(m=>m.id===existing.id ? entry : m) : [entry, ...current.moods] }))
    if (isKimia) {
      const log: CareLog = { date: careToday, feelings: fields.careFeelings, customFeeling: '', energy: energyLabelOfLevel(fields.energyLevel), helps: fields.helps, customHelp: '', wish: fields.wish, needs: fields.needs, updatedAt: now }
      setCareLogLocal(log); try { localStorage.setItem('us-care-log-private', JSON.stringify(log)) } catch { /* private mode */ }
      if (careShare?.shareMood) publishCare({ log })
    }
    moodFormRef.current.key = ''
    setMoodFormDirty(false)
    setStickerPanelOpen(false)
    setSelectedMoodIds([])
    setMoodSavedNotice(owner)
    setCareNotice(isKimia && !careShare?.shareMood ? tr('حال امروزت ثبت شد 💗 انرژی و نیاز امروزت فقط روی گوشی خودت می‌ماند و برای رامین نمایش داده نمی‌شود 🌸','Saved 💗 Your energy and needs stay only on your phone and are not shown to Ramin 🌸') : tr('حال امروزت ثبت شد و برای '+(owner==='Kimia'?'رامین':'کیمیا')+' هم دیده می‌شود 💗','Saved and visible to '+(owner==='Kimia'?'Ramin':'Kimia')+' too 💗'))
  }
  const clearUnifiedMood = () => {
    setMoodLabels(old=>({ ...old, [profile]: [] }))
    setMoodNotes(old=>({ ...old, [profile]: '' }))
    setMoodEnergy(0); setMoodNeeds([]); setMoodHelps([]); setMoodWish(''); setMoodCareFeelings([])
    setStickerPanelOpen(false); setMoodSavedNotice('')
    // Dirty until the next save/day/profile so hydration does not refill
    // the just-cleared form from today's saved record.
    setMoodFormDirty(true)
    if (isKimia) {
      const blank = blankCareLog(careToday)
      setCareLogLocal(blank)
      try { localStorage.setItem('us-care-log-private', JSON.stringify(blank)) } catch { /* private mode */ }
      if (careShare?.shareMood) publishCare({ log: blank })
    }
    setCareNotice(tr('انتخاب‌های امروز پاک شد؛ فرم از اول خالی است 🌸','Today’s selections are cleared; the form starts blank 🌸'))
  }
  const copyLovingMoodMessage = () => {
    const labels = moodLabels[profile] || []
    const details = [labels.length||moodCareFeelings.length ? tr('حس امروزم: ','Today I feel: ')+[...labels,...moodCareFeelings].join('، ') : '', moodEnergy ? tr('انرژی‌ام: ','My energy: ')+energyLabelOfLevel(moodEnergy, language) : '', moodHelps.length ? tr('به من انرژی می‌دهد: ','What energizes me: ')+moodHelps.join('، ') : '', moodNeeds.length ? tr('امروز لازم دارم: ','Today I need: ')+moodNeeds.join('، ') : '', moodWish.trim() ? tr('دوست دارم: ','I would love: ')+moodWish.trim() : '', (moodNotes[profile]||'').trim() ? tr('یادداشت: ','Note: ')+(moodNotes[profile]||'').trim() : ''].filter(Boolean).join('\n')
    const msg = (isKimia ? careMessage(carePhaseInfo.phase, language, careDaySeed) : tr('کیمیا جان، کنارتم 💗 حال امروزم را برایت نوشتم:','Kimia, I’m here for you 💗 Here is how I feel today:')) + (details ? '\n' + details : '')
    setPreparedPeriodMessage(msg)
    void navigator.clipboard?.writeText(msg).catch(()=>undefined)
    setCareNotice(tr('پیام عاشقانه کپی شد 💗','Loving message copied 💗'))
  }
  // Existing shareMood consent governs the unified fields too: turning it
  // on publishes today's fields into the shared record; turning it off
  // scrubs them back out (stickers/note were always shared).
  const toggleShareMood = () => {
    const next = !careShare?.shareMood
    const today = data.moods.filter(m=>m.owner==='Kimia'&&localDateKey(new Date(m.createdAt))===careToday).slice().sort((a,b)=>String(b.updatedAt||b.createdAt).localeCompare(String(a.updatedAt||a.createdAt)))[0]
    if (today) {
      const fields = mergeUnifiedFields(unifiedFieldsFromRecord(today), unifiedFieldsFromCareLog(careLogLocal))
      const patch = next
        ? { energyLevel: fields.energyLevel, energy: energyLabelOfLevel(fields.energyLevel) || undefined, needs: fields.needs.length ? fields.needs : undefined, helps: fields.helps.length ? fields.helps : undefined, careFeelings: fields.careFeelings.length ? fields.careFeelings : undefined, wish: fields.wish || undefined }
        : { energyLevel: undefined, energy: undefined, needs: undefined, helps: undefined, careFeelings: undefined, wish: undefined }
      setData(old=>({ ...old, moods: old.moods.map(m=>m.id===today.id ? { ...m, ...patch, updatedAt: new Date().toISOString() } : m) }))
    }
    publishCare({ shareMood: next, log: next && careLogLocal.updatedAt && careLogLocal.date===careToday ? careLogLocal : undefined })
  }
  const correctActualStart = (start: string) => {
    // Confirm first: one accidental tap must not move the history.
    if (!window.confirm(tr('شروع پریود در این تاریخ ثبت شود؟ اگر اشتباهی زده‌ای، «لغو» را بزن 🌸','Save the period start on this date? If this was an accidental tap, choose Cancel 🌸'))) return
    const previousCycles = periodCycles
    const result = correctActualPeriodStart(periodCycles, start, { today: careToday, fallbackBleedDays: averageBleedLength, newId: crypto.randomUUID(), createdAt: new Date().toISOString() })
    if (!result.ok) { setPeriodEntryFeedback({ kind: 'error', text: periodErrorText(result.error) }); return }
    setPeriodCycles(result.cycles); setActualStartInput('')
    if (result.changed) setPeriodUndo(previousCycles)
    const text = result.changed ? tr('شروع واقعی ثبت شد؛ پیش‌بینی‌ها با همین تاریخ تازه حساب می‌شوند 💗','Actual start saved; predictions now use this date 💗') : tr('همین تاریخ قبلاً به‌عنوان شروع دوره ثبت شده بود 🌸','This date was already saved as the period start 🌸')
    setPeriodEntryFeedback({ kind: 'success', text }); setCareNotice(text)
  }
  const undoActualStart = () => {
    if (!periodUndo) return
    setPeriodCycles(periodUndo); setPeriodUndo(null)
    const text = tr('برگشت؛ تاریخچه دقیقاً مثل قبل از این ثبت شد 🌸','Undone; your history is exactly as it was before 🌸')
    setPeriodEntryFeedback({ kind: 'success', text }); setCareNotice(text)
  }
  const repairTodayStart = isKimia ? accidentalStartRepair(periodCycles, careToday) : null
  const removeAccidentalStart = () => {
    if (!repairTodayStart || repairTodayStart.kind !== 'remove') return
    if (!window.confirm(tr('شروع اشتباهی امروز حذف شود؟ دوره‌ی واقعی قبلی‌ات سر جایش می‌ماند 🌸','Remove today’s accidental start? Your real previous period stays untouched 🌸'))) return
    setPeriodUndo(periodCycles)
    setPeriodCycles((current) => current.filter((cycle) => cycle.id !== repairTodayStart.cycle.id))
    const text = tr('شروع اشتباهی امروز حذف شد و تقویم به حالت قبل برگشت 💗','Today’s accidental start was removed and the calendar is back to normal 💗')
    setPeriodEntryFeedback({ kind: 'success', text }); setCareNotice(text)
  }
  const toggleOvulationDisplay = () => setShowOvulation((current) => { const next = !current; try { localStorage.setItem('us-show-ovulation', next ? '1' : '0') } catch { /* private mode */ } return next })
  const careBannerKey = careShare?.shareCycle && careShare.phase !== 'none' ? careShare.phase + ':' + (careShare.updatedAt || '') : ''
  // Ramin: browser notification on phase change while the app/SW can run.
  useEffect(() => {
    if (isKimia || !careBannerKey) return
    if (localStorage.getItem('us-care-notified') === careBannerKey) return
    localStorage.setItem('us-care-notified', careBannerKey)
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    const title = tr('کنارتم 💗','I’m here for you 💗')
    const body = careMessage(careShare!.phase, language, careDaySeed)
    if ('serviceWorker' in navigator) void navigator.serviceWorker.ready.then((reg) => reg.showNotification(title, { body, tag: 'infinite-love-care' })).catch(() => { try { new Notification(title, { body }) } catch {} })
    else try { new Notification(title, { body }) } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isKimia, careBannerKey])
  const periodDateText = (key: string) => language === 'fa' ? jalaliDateLabel(key) : dateLabel(key, 'en')
  const periodNumberText = (value: number) => value.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-CA')
// 1.0.356.0 «ایده‌های مهربانانه» editable via ⋮ menus (Kimiya's rule:
  // edit/delete live inside three-dot menus everywhere). Shared records;
  // defaults seeded once in normalize, deletions tombstone via syncMeta.
  const renderCareIdeas = () => {
    const ideas = data.careIdeas ?? []
    const saveCareIdea = () => {
      const text = careIdeaEdit?.text.trim().slice(0, 200)
      if (!careIdeaEdit || !text) return
      const now = new Date().toISOString()
      setData(old => ({ ...old, careIdeas: careIdeaEdit.id === 'new'
        ? [...(old.careIdeas ?? []), { id: crypto.randomUUID(), text, createdAt: now, updatedAt: now }]
        : (old.careIdeas ?? []).map(x => x.id === careIdeaEdit.id ? { ...x, text, updatedAt: now } : x) }))
      setCareIdeaEdit(null)
    }
    return <details className="care-accordion care-ideas">
      <summary><b>{tr('ایده‌های مهربانانه، اگر دلت خواست 🌷','Gentle ideas, if you would like 🌷')}</b><span className="care-accordion-chevron" aria-hidden="true">⌄</span></summary>
      <div className="care-ideas-body">
        <div className="care-ideas-head">
          <small>{ideas.length.toLocaleString(language==='fa'?'fa-IR':'en-CA')} {tr('ایده','ideas')}</small>
          <OverflowMenu id="care-ideas-menu" label={tr('گزینه‌های ایده‌های مهربانانه','Gentle ideas options')} wrapClassName="care-idea-menu-wrap" buttonClassName="care-idea-menu-button" iconSize={17}>{(close)=><>
            <button type="button" role="menuitem" onClick={()=>{close();setCareIdeaEdit({id:'new',text:''})}}><Plus size={15}/>{tr('افزودن ایده','Add an idea')}</button>
            <button type="button" role="menuitem" onClick={()=>{close();setData(old=>{const have=new Set((old.careIdeas??[]).map(x=>x.id));const missing=DEFAULT_CARE_IDEAS.filter(x=>!have.has(x.id)).map(x=>({...x,updatedAt:new Date().toISOString()}));return missing.length?{...old,careIdeas:[...(old.careIdeas??[]),...missing]}:old})}}><RotateCw size={15}/>{tr('بازگرداندن ایده‌های پیش‌فرض','Restore default ideas')}</button>
          </>}</OverflowMenu>
        </div>
        {careIdeaEdit&&<div className="care-idea-form">
          <input value={careIdeaEdit.text} autoFocus maxLength={200} aria-label={tr('متن ایده','Idea text')} placeholder={tr('ایده‌ی مهربانانه‌ات را بنویس…','Write your gentle idea…')} onChange={e=>setCareIdeaEdit({id:careIdeaEdit.id,text:e.target.value})} onKeyDown={e=>{if(e.key==='Enter')saveCareIdea()}}/>
          <button type="button" className="primary-button" disabled={!careIdeaEdit.text.trim()} onClick={saveCareIdea}>{tr('ذخیره','Save')}</button>
          <button type="button" className="soft-button" onClick={()=>setCareIdeaEdit(null)}>{tr('لغو','Cancel')}</button>
        </div>}
        {ideas.length ? <ul className="care-invitations">{ideas.map(idea=><li key={idea.id}><span>{idea.text}</span>
          <OverflowMenu id={'care-idea-'+idea.id} label={tr('گزینه‌های این ایده','Options for this idea')} wrapClassName="care-idea-menu-wrap" buttonClassName="care-idea-menu-button" iconSize={16}>{(close)=><>
            <button type="button" role="menuitem" onClick={()=>{close();setCareIdeaEdit({id:idea.id,text:idea.text})}}><Pencil size={15}/>{tr('ویرایش','Edit')}</button>
            <button type="button" role="menuitem" className="danger" onClick={()=>{close();if(window.confirm(tr('این ایده حذف شود؟','Delete this idea?')))setData(old=>({...old,careIdeas:(old.careIdeas??[]).filter(x=>x.id!==idea.id)}))}}><Trash2 size={15}/>{tr('حذف','Delete')}</button>
          </>}</OverflowMenu>
        </li>)}</ul> : <p className="care-ideas-empty">{tr('هنوز ایده‌ای نیست؛ از منوی سه‌نقطه یکی اضافه کن 🌷','No ideas yet; add one from the three-dot menu 🌷')}</p>}
      </div>
    </details>
  }
// 1.0.357.0 — پیام حمایتی رامین برای روزهای PMS کیمیا: only while she
  // is in PMS and only under her cycle-sharing consent (no consent, no
  // PMS-specific UI for Ramin). Kimia reads them in «حال دل ما»; synced
  // shared records, delete via ⋮, no closed-app notification.
  const renderSupportMessages = () => {
    const messages = [...(data.supportMessages ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const canSend = !isKimia && !!careShare?.shareCycle && careShare.phase === 'pms'
    if (!canSend && !(isKimia && messages.length)) return null
    const send = (text: string) => {
      const clean = text.trim().slice(0, 300)
      if (!clean) return
      setData(old => ({ ...old, supportMessages: [{ id: crypto.randomUUID(), text: clean, author: 'Ramin' as const, createdAt: new Date().toISOString() }, ...(old.supportMessages ?? [])] }))
      setSupportDraft('')
      setSupportNotice(tr('پیام حمایتی‌ات برای کیمیا فرستاده شد 💗','Your supportive message was sent to Kimia 💗'))
    }
    return <section className="support-messages-card" aria-label={tr('پیام حمایتی برای کیمیا','Supportive message for Kimia')}>
      <h4>{isKimia ? tr('پیام‌های حمایتی رامین برای تو 💗','Ramin’s supportive messages for you 💗') : tr('پیام حمایتی برای کیمیا 💗','A supportive message for Kimia 💗')}</h4>
      {canSend && <>
        <div className="support-presets">{SUPPORT_MESSAGE_PRESETS.map(preset => <button type="button" key={preset.fa} onClick={() => send(language === 'fa' ? preset.fa : preset.en)}>{language === 'fa' ? preset.fa : preset.en}</button>)}</div>
        <div className="support-write">
          <input value={supportDraft} maxLength={300} aria-label={tr('پیام حمایتی خودت','Your own supportive message')} placeholder={tr('یا با زبان خودت برای کیمیا بنویس…','Or write to Kimia in your own words…')} onChange={e => setSupportDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(supportDraft) }} />
          <button type="button" className="primary-button" disabled={!supportDraft.trim()} onClick={() => send(supportDraft)}>{tr('فرستادن','Send')}</button>
        </div>
        {supportNotice && <p className="support-notice" role="status">{supportNotice}</p>}
      </>}
      {messages.length > 0 && <ul className="support-message-list">{messages.slice(0, 10).map(message => <li key={message.id}>
        <span className="support-message-text">{message.text}</span>
        <small>{formatMoodDate(message.createdAt, language)}</small>
        <OverflowMenu id={'support-' + message.id} label={tr('گزینه‌های این پیام حمایتی','Supportive message options')} wrapClassName="support-menu" buttonClassName="support-menu-button" iconSize={15}>{(close) => <button type="button" role="menuitem" className="danger" onClick={() => { close(); if (window.confirm(tr('این پیام حمایتی حذف شود؟','Delete this supportive message?'))) setData(old => ({ ...old, supportMessages: (old.supportMessages ?? []).filter(x => x.id !== message.id) })) }}><Trash2 size={15} />{tr('حذف','Delete')}</button>}</OverflowMenu>
      </li>)}</ul>}
    </section>
  }
  const renderPeriodHistory = (editable: boolean) => {
    const rows = periodHistoryRows(displayPeriodCycles, careToday)
    const visibleRows = rows.slice(0, historyVisibleCount)
    return <details className="cycle-history cycle-history-accordion period-history-panel" open={editable && !!editingCycleId ? true : undefined}>
      <summary><b>{tr('تاریخچه دوره‌ها 🌸','Period history 🌸')}</b><span className="cycle-history-count">{periodNumberText(rows.length)} {tr('دوره','cycles')}</span><span className="cycle-history-chevron" aria-hidden="true">⌄</span></summary>
      <div className="cycle-history-body">
        {rows.length ? <>
          {editable && historyFeedback && <p className={'period-feedback '+historyFeedback.kind} role="status">{historyFeedback.text}</p>}
          <div className="cycle-history-rows">
            {visibleRows.map((row) => <article className={'cycle-history-card'+(row.isCurrent?' is-current':'')} key={row.cycle.id}>
              <div className="cycle-history-main">
                <div className="cycle-history-title"><strong>{periodDateText(row.cycle.startDate)} – {periodDateText(row.cycle.endDate)}</strong>{row.isCurrent ? <span className="cycle-history-badge current">{tr('دوره‌ی جاری','Current period')}</span> : row.isLatest ? <span className="cycle-history-badge">{tr('آخرین دوره','Latest period')}</span> : null}</div>
                <div className="cycle-history-meta">
                  <span>{tr('مدت پریود','Period length')}: <b>{periodNumberText(row.duration)} {tr('روز','days')}</b></span>
                  <span>PMS: <b>{periodNumberText(row.cycle.pmsDays)} {tr('روز','days')}</b></span>
                  {row.cycleLengthToNext ? <span>{tr('طول چرخه','Cycle length')}: <b>{periodNumberText(row.cycleLengthToNext)} {tr('روز','days')}</b></span> : null}
                </div>
                {editable && editingCycleId === row.cycle.id && <div className="cycle-history-edit" id={'cycle-edit-'+row.cycle.id}>
                  <div className="cycle-date-fields">
                    <DualDatePicker label={tr('تاریخ شروع','Start date')} value={editCycleStart} onChange={setEditCycleStart} profile={profile} language={language} max={editCycleEnd||undefined} accent="period"/>
                    <DualDatePicker label={tr('تاریخ پایان','End date')} value={editCycleEnd} onChange={setEditCycleEnd} profile={profile} language={language} min={editCycleStart||undefined} accent="period"/>
                    <label>{tr('مدت PMS (روز)','PMS days')}<input type="number" min="0" max="14" value={editCyclePmsDays} onChange={(event)=>setEditCyclePmsDays(event.target.value)}/></label>
                  </div>
                  {historyFeedback&&<p className={'period-feedback '+historyFeedback.kind} role="status">{historyFeedback.text}</p>}<div className="care-actions"><button type="button" className="primary-button" onClick={saveEditedPeriodCycle}>{tr('ذخیره‌ی اصلاح','Save changes')}</button><button type="button" className="soft-button" onClick={()=>setEditingCycleId(null)}>{tr('انصراف','Cancel')}</button></div>
                </div>}
              </div>
              {editable && <OverflowMenu id={'cycle-'+row.cycle.id} label={tr('گزینه‌های این دوره','Options for this period')} wrapClassName="cycle-history-menu-wrap" buttonClassName="cycle-history-menu-button" iconSize={19}>{(close)=><>
                  <button type="button" role="menuitem" onClick={()=>{close();startEditPeriodCycle(row.cycle)}}><Pencil size={15}/>{tr('ویرایش دوره','Edit period')}</button>
                  <button type="button" role="menuitem" className="danger" onClick={()=>{close();if(window.confirm(tr('این دوره از تاریخچه حذف شود؟ این کار فقط همین دوره را حذف می‌کند.','Remove this period from history? Only this period will be removed.')))deletePeriodCycle(row.cycle.id)}}><Trash2 size={15}/>{tr('حذف دوره','Delete period')}</button>
                </>}</OverflowMenu>}
            </article>)}
          </div>
          {rows.length > 5 && <div className="cycle-history-more">
            {historyVisibleCount < rows.length ? <button type="button" className="soft-button" onClick={()=>setHistoryVisibleCount((count)=>Math.min(rows.length,count+5))}>{tr('نمایش دوره‌های قدیمی‌تر','Show older periods')} ({periodNumberText(rows.length-historyVisibleCount)})</button> : <button type="button" className="soft-button" onClick={()=>setHistoryVisibleCount(5)}>{tr('نمایش کمتر','Show less')}</button>}
          </div>}
        </> : <p className="muted">{tr('هنوز دوره‌ای ثبت نشده است.','No periods recorded yet.')}</p>}
      </div>
    </details>
  }
  const musicMoods = ['عاشقانه', 'دلتنگی', 'آرامش', 'خاطره‌انگیز', 'امید', 'شادی', 'سفر', 'سایر']
  const visibleMusic = sortMusicBySentDate((data.music ?? []).filter((track) => (musicMoodFilter === 'all' || track.mood === musicMoodFilter) && musicMatchesSearch(track, musicSearch)))
  const resetMusicForm = () => { setMusicTitle(''); setMusicArtist(''); setMusicMood('عاشقانه'); setMusicMemory(''); setMusicLink(''); setMusicLyrics(''); setMusicDate(localDateKey(new Date())); setMusicEditingId(null); setMusicFormOpen(false) }
  const startEditMusic = (track: MusicTrack, focusLyrics = false) => {
    setMusicFormOpen(true)
    setMusicEditingId(track.id)
    setMusicTitle(track.title); setMusicArtist(track.artist); setMusicMood(track.mood || 'عاشقانه')
    setMusicMemory(track.memory); setMusicLink(track.link ?? ''); setMusicLyrics(track.lyrics ?? ''); setMusicDate(musicSentDateKey(track) || localDateKey(new Date()))
        window.setTimeout(() => {
      document.getElementById('music-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      if (focusLyrics) document.getElementById('music-lyrics-field')?.focus()
    }, 60)
  }
  const addMusicTrack = () => {
    if (!musicTitle.trim() || !musicArtist.trim() || !musicMemory.trim()) return
    const rawLink = musicLink.trim()
    let safeLink: string | undefined
    if (rawLink) { try { const parsed = new URL(rawLink); if (parsed.protocol === 'https:' || parsed.protocol === 'http:') safeLink = parsed.href } catch { return } }
    const fields = { title: musicTitle, artist: musicArtist, mood: musicMood, memory: musicMemory, link: safeLink, lyrics: musicLyrics, sentDate: musicDate }
    if (musicEditingId) {
      setData((current) => ({ ...current, music: (current.music ?? []).map((track) => track.id === musicEditingId ? editMusicTrack(track, fields) : track) }))
    } else {
      setData((current) => ({ ...current, music: [{ id: crypto.randomUUID(), title: musicTitle.trim(), artist: musicArtist.trim(), mood: musicMood, memory: musicMemory.trim(), link: safeLink, lyrics: cleanLyrics(musicLyrics), sentDate: musicDate, author: profile, createdAt: new Date().toISOString() }, ...(current.music ?? [])] }))
    }
    setMusicSearch(''); setMusicMoodFilter('all')
    resetMusicForm()
  }
  const deleteMusicTrack = (id: string) => { setData((current) => ({ ...current, music: (current.music ?? []).filter((track) => track.id !== id), deletedMusicIds: [...new Set([...(current.deletedMusicIds ?? []), id])] })); if (musicEditingId === id) resetMusicForm() }
  // 1.0.357.0 — collapsible form, closed by default; edit loads the event
  // prefilled, opens the form, and saving updates that event in place.
  // Saving or cancelling closes the form again.
  const resetEventForm = () => { setEventTitle(''); setEventNote(''); setEventEditingId(null); setEventFormOpen(false) }
  const startEditCalendarEvent = (event: { id: string; title: string; note?: string; date: string; startAt?: string }) => {
    const day = eventLocalDate(event)
    setEventEditingId(event.id); setEventTitle(event.title); setEventNote(event.note ?? '')
    setSelectedCalendarDate(day); setCalendarAnchor(dateFromKey(day))
    setEventFormOpen(true)
    window.setTimeout(() => document.getElementById('calendar-event-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
  }
  const addCalendarEvent = () => {
    if (!eventTitle.trim()) return
    const startAt = localDateTimeToUtc(selectedCalendarDate, '12:00')
    if (eventEditingId) {
      const editingId = eventEditingId
      setData((current) => ({ ...current, events: (current.events ?? []).map((event) => event.id === editingId ? { ...event, title: eventTitle.trim(), note: eventNote.trim(), date: selectedCalendarDate, startAt } : event) }))
    } else {
      setData((current) => ({ ...current, events: [...(current.events ?? []), { id: crypto.randomUUID(), title: eventTitle.trim(), note: eventNote.trim(), date: selectedCalendarDate, startAt, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, createdAt: new Date().toISOString() }] }))
    }
    resetEventForm()
  }
  const deleteCalendarEvent = (id: string) => setData((current) => ({ ...current, events: (current.events ?? []).filter((event) => event.id !== id), deletedEventIds: [...new Set([...(current.deletedEventIds ?? []), id])] }))
  const resetWorkForm = () => { setWorkNote(''); setWorkRepeat(false); setWorkWeekdays([]); setWorkUntil(''); setWorkEndMode('none'); setWorkEditing(null); setWorkMenuAction(null); setWorkFormOpen(false) }
  const addWorkEvent = () => {
    if (!workNote.trim() || workEnd <= workStart) return
    const timeZone = workEntryZone
    const note = workNote.trim()
    const until = workEndMode === 'date' ? workUntil || undefined : undefined
    if (workEndMode === 'date' && !until) return
    if (workEditing) {
      const { id, occurrenceDate, formDate, scope } = workEditing
      if (scope === 'all' && !workWeekdays.length && (data.workEvents ?? []).some((event) => event.id === id && event.recurrence)) return
      setData((current) => ({
        ...current,
        workEvents: editWorkRecord(current.workEvents, id, occurrenceDate, scope, {
          startTime: workStart,
          endTime: workEnd,
          note,
          weekdays: workWeekdays,
          until,
          date: selectedCalendarDate,
          dateFrom: formDate,
          timeZone,
        }).map((event) => event.id === id && scope === 'all'
          ? { ...event, timeZone, startAt: localDateTimeToUtc(event.date, workStart, timeZone), endAt: localDateTimeToUtc(event.date, workEnd, timeZone) }
          : event),
      }))
      resetWorkForm()
      setWorkDayView('programs')
      return
    }
    if (workRepeat && !workWeekdays.length) return
    const item: WorkEvent = { id: crypto.randomUUID(), date: selectedCalendarDate, owner: workOwner, startTime: workStart, endTime: workEnd, startAt: localDateTimeToUtc(selectedCalendarDate, workStart, timeZone), endAt: localDateTimeToUtc(selectedCalendarDate, workEnd, timeZone), timeZone, note, createdAt: new Date().toISOString(), ...(workRepeat ? { recurrence: { weekdays: [...workWeekdays].sort(), until, exceptions: {} } } : {}) }
    setData((current) => ({ ...current, workEvents: [...(current.workEvents ?? []), item] }))
    resetWorkForm()
    setWorkDayView('programs')
  }
  const deleteWorkEvent = (item: WorkEvent, scope: WorkEditScope) => {
    const occurrenceDate = item.occurrenceDate ?? item.date
    const message = !item.recurrence
      ? tr('این جلسه‌ی کاری حذف شود؟','Delete this work meeting?')
      : scope === 'one'
        ? tr('فقط همین جلسه حذف شود؟ بقیه‌ی تکرارهای هفتگی می‌مانند.','Delete only this meeting? The other weekly repeats will remain.')
        : tr('همه‌ی تکرارهای این برنامه‌ی هفتگی حذف شوند؟ این کار همه‌ی هفته‌ها را پاک می‌کند.','Delete all repeats of this weekly schedule? This removes every week.')
    if (!window.confirm(message)) return
    setData((current) => ({ ...current, workEvents: deleteWorkRecord(current.workEvents, item.id, occurrenceDate, scope) }))
    setWorkMenuAction(null)
    if (workEditing?.id === item.id) resetWorkForm()
  }
  const startEditWork = (item: WorkEvent, scope: WorkEditScope) => {
    const series = (data.workEvents ?? []).find((event) => event.id === item.id)
    if (!series) return
    const occurrenceDate = item.occurrenceDate ?? item.date
    setWorkEditing({ id: item.id, occurrenceDate, formDate: item.date, scope })
    setWorkFormOpen(true)
    setWorkNote(scope === 'one' ? item.note : series.note)
    setWorkStart(scope === 'one' ? item.startTime : series.startTime)
    setWorkEnd(scope === 'one' ? item.endTime : series.endTime)
    setWorkRepeat(Boolean(series.recurrence))
    setWorkWeekdays(series.recurrence?.weekdays ?? [])
    setWorkUntil(series.recurrence?.until ?? '')
    setWorkEndMode(series.recurrence?.until ? 'date' : 'none')
    if (item.timeZone || series.timeZone) setWorkEntryZone(item.timeZone || series.timeZone!)
    setSelectedCalendarDate(item.date)
    setWorkMenuAction(null)
    // The form sits above the day list; without scrolling to it, tapping
    // Edit looked like nothing happened (Kimia's report). Bring the
    // prefilled form into view and focus the note field.
    window.setTimeout(() => {
      document.getElementById('work-event-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      document.getElementById('work-note-input')?.focus({ preventScroll: true })
    }, 80)
  }
  const moveCalendarMonth = (direction: number) => {
    // Land in the neighbouring displayed month (Persian or Gregorian) and
    // keep the same day number selected, capped at that month's length, so
    // the date box at the top always matches the grid below it.
    const calendar = calendarMode === 'persian' ? 'persian' : 'gregory'
    const probe = new Date(monthStart)
    probe.setDate(probe.getDate() + (direction > 0 ? 40 : -1))
    const targetStart = calendarMode === 'persian' ? getPersianMonthStart(probe) : new Date(probe.getFullYear(), probe.getMonth(), 1)
    const first = calendarParts(targetStart, calendar)
    let monthLength = 0
    const cursor = new Date(targetStart)
    while (calendarParts(cursor, calendar).month === first.month && calendarParts(cursor, calendar).year === first.year) { monthLength += 1; cursor.setDate(cursor.getDate() + 1) }
    const desiredDay = Math.min(calendarParts(selectedDateObj, calendar).day, monthLength)
    const next = new Date(targetStart)
    next.setDate(next.getDate() + desiredDay - 1)
    setCalendarAnchor(next)
    setSelectedCalendarDate(localDateKey(next))
  }
  // Swipe on the calendar itself changes the month: in RTL a leftward
  // swipe goes to the next month and a rightward swipe to the previous
  // one, matching the arrow buttons. Vertical scrolling stays free
  // (touch-action: pan-y) and the click after a swipe is suppressed so
  // no day gets selected by accident.
  const calendarSwipeStart = (event: ReactTouchEvent) => { const touch = event.touches[0]; if (touch) calendarTouchStart.current = { x: touch.clientX, y: touch.clientY } }
  const calendarSwipeEnd = (event: ReactTouchEvent) => {
    const start = calendarTouchStart.current
    calendarTouchStart.current = null
    const touch = event.changedTouches[0]
    if (!start || !touch) return
    const dx = touch.clientX - start.x, dy = touch.clientY - start.y
    if (Math.abs(dx) >= 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      calendarSwipeSuppressUntil.current = Date.now() + 450
      moveCalendarMonth(dx < 0 ? 1 : -1)
    }
  }
  const calendarSwipeCancel = () => { calendarTouchStart.current = null }
  const calendarSwipeClickGuard = (event: ReactMouseEvent) => { if (Date.now() < calendarSwipeSuppressUntil.current) { event.preventDefault(); event.stopPropagation() } }
  const calendarSwipeHandlers = { onTouchStart: calendarSwipeStart, onTouchEnd: calendarSwipeEnd, onTouchCancel: calendarSwipeCancel, onClickCapture: calendarSwipeClickGuard }
  const todayCalendarKey = localDateKey(new Date(nowTick))
  const jumpToToday = () => { const now = new Date(); setCalendarAnchor(now); setSelectedCalendarDate(localDateKey(now)); setNowTick(now.getTime()) }
  // Explicit history cleanup; setData stamps a sync tombstone so the
  // deleted record cannot be restored by a later merge from the other phone.
  const deleteMood = (id: string) => {
    const target = data.moods.find((item) => item.id === id)
    if (!target) return
    const author = target.owner === 'Ramin' ? 'رامین' : target.owner === 'Kimia' ? 'کیمیا' : 'کاربر دیگر'
    if (!window.confirm(tr('ثبت حالِ '+author+' از تاریخچه مشترک حذف شود؟ این حذف به گوشی دیگر هم همگام می‌شود.','Delete this '+author+' mood entry from shared history? The deletion will sync to the other phone.'))) return
    setData((current) => ({ ...current, moods: current.moods.filter((item) => item.id !== id) }))
    setSelectedMoodIds((current) => current.filter((item) => item !== id))
  }
  const deleteSelectedMoods = () => { const ownIds = selectedMoodIds.filter((id) => data.moods.some((item) => item.id === id && item.owner === profile)); if (!ownIds.length) return; const ids = new Set(ownIds); setData((current) => ({ ...current, moods: current.moods.filter((item) => item.owner !== profile || !ids.has(item.id)) })); setSelectedMoodIds((current) => current.filter((id) => !ids.has(id))) }
  const deleteOwnMoodHistory = () => { const count = data.moods.filter((item) => item.owner === profile).length; if (!count || !window.confirm(tr('تمام تاریخچه حال شخصی شما ('+count+' مورد) برای همیشه حذف شود؟ این کار قابل بازگشت نیست.','Permanently delete all '+count+' of your personal mood entries? This cannot be undone.'))) return; setData((current) => ({ ...current, moods: current.moods.filter((item) => item.owner !== profile) })); setSelectedMoodIds((current) => current.filter((id) => !data.moods.some((item) => item.id === id && item.owner === profile))) }
  const addDream = () => {
    if (!dreamTitle.trim()) return
    setData((current) => ({ ...current, dreams: [{ id: crypto.randomUUID(), title: dreamTitle.trim(), done: false, author: profile, createdAt: new Date().toISOString() }, ...current.dreams] }))
    setDreamTitle('')
  }
  const saveDreamEdit = (id: string) => {
    if (!editingDreamTitle.trim()) return
    setData((current) => ({ ...current, dreams: current.dreams.map((dream) => dream.id === id ? { ...dream, title: editingDreamTitle.trim() } : dream) }))
    setEditingDreamId(null); setEditingDreamTitle('')
  }
  const toggleDreamDone = (id: string) => {
    setData((current) => ({ ...current, dreams: current.dreams.map((dream) => dream.id === id ? { ...dream, done: !dream.done, doneAt: dream.done ? undefined : new Date().toISOString() } : dream) }))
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
    const album = { id: crypto.randomUUID(), title: albumTitle.trim(), createdAt: new Date().toISOString(), cover: albumCoverOf(newAlbumCover) }
    setData((current) => ({ ...current, albums: [...(current.albums ?? []), album] }))
    setMemoryAlbumId(album.id); setActiveAlbumId(album.id); setAlbumTitle('')
  }
  const albumCountOf = (album: { id: string; kind?: string }) => album.kind==='food' ? data.memories.filter(m=>m.kind==='food'||m.albumId===album.id).length : album.kind==='seasonal' ? data.memories.filter(m=>m.kind!=='food').length : data.memories.filter(m=>m.albumId===album.id).length
  const selectAlbum = (album: { id: string; kind?: string } | null) => { setActiveAlbumId(album?album.id:'all'); setAlbumView(album?.kind==='food'?'food':'seasons'); setAlbumPage(0) }
  const startEditAlbum = (album: { id: string; title: string; cover?: string }) => { setEditingAlbumId(album.id); setEditAlbumTitle(album.title); setEditAlbumCover(albumCoverOf(album.cover)); setDeletingAlbumId(null) }
  const saveEditAlbum = () => { if (!editingAlbumId || !editAlbumTitle.trim()) return; setData(current=>({ ...current, albums:(current.albums??[]).map(a=>a.id===editingAlbumId?{...a,title:editAlbumTitle.trim(),cover:albumCoverOf(editAlbumCover)}:a) })); setEditingAlbumId(null) }
  const deleteAlbum = (albumId: string) => { setData(current=>({ ...current, albums:(current.albums??[]).filter(a=>a.id!==albumId), deletedAlbumIds:[...new Set([...(current.deletedAlbumIds??[]),albumId])], memories:current.memories.map(m=>m.albumId===albumId||((current.albums??[]).find(a=>a.id===albumId)?.kind==='food'&&m.kind==='food')?{...m,albumId:undefined,kind:'memory' as const}:m) })); if(activeAlbumId===albumId)selectAlbum(null); if(memoryAlbumId===albumId)setMemoryAlbumId(''); setDeletingAlbumId(null); setEditingAlbumId(null) }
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
      setData((current) => ({ ...current, memories: current.memories.map((memory) => memory.id === editingMemoryId ? { ...memory, title: memoryTitle.trim(), note: memoryNote.trim(), albumId: memoryAlbumId || memory.albumId, photos: [...(memory.photos ?? []), ...pendingPhotos], kind: (data.albums??[]).find(a=>a.id===(memoryAlbumId||memory.albumId))?.kind==='food'?'food':'memory', rating: (data.albums??[]).find(a=>a.id===(memoryAlbumId||memory.albumId))?.kind==='food'?memoryRating:memory.rating, createdAt: memoryDate?new Date(memoryDate+'T12:00:00').toISOString():memory.createdAt } : memory) }))
      setEditingMemoryId(null)
    } else {
      setData((current) => ({ ...current, memories: [{ id: crypto.randomUUID(), title: memoryTitle.trim(), note: memoryNote.trim(), author: profile, createdAt: memoryDate?new Date(memoryDate+'T12:00:00').toISOString():new Date().toISOString(), albumId: memoryAlbumId || (activeAlbumId!=='all'?activeAlbumId:undefined), photos: pendingPhotos, kind: (data.albums??[]).find(a=>a.id===(memoryAlbumId||activeAlbumId))?.kind==='food'?'food':'memory', rating: (data.albums??[]).find(a=>a.id===(memoryAlbumId||activeAlbumId))?.kind==='food'?memoryRating:undefined }, ...current.memories] }))
    }
    setMemoryTitle(''); setMemoryNote(''); setPendingPhotos([]); setMemoryAlbumId(''); setPhotoError(''); setMemoryFormOpen(false)
  }
  const editMemory = (id: string) => {
    const memory = data.memories.find((item) => item.id === id)
    if (!memory) return
    setMemoryTitle(memory.title); setMemoryNote(memory.note); setMemoryAlbumId(memory.albumId ?? ''); setAlbumView(memory.kind==='food'?'food':'seasons'); if(memory.kind!=='food')setActiveSeason(albumSeasonOf(memory.createdAt)); setMemoryRating(memory.rating??5); setMemoryDate(new Date(memory.createdAt).toISOString().slice(0,10)); setPendingPhotos([]); setEditingMemoryId(id); setMemoryFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const cancelMemoryEdit = () => { setEditingMemoryId(null); setMemoryFormOpen(false); setMemoryTitle(''); setMemoryNote(''); setMemoryAlbumId(''); setPendingPhotos([]); setPhotoError('') }
  const deleteMemory = (id: string) => {
    setData((current) => ({ ...current, memories: current.memories.filter((memory) => memory.id !== id), deletedMemoryIds: [...new Set([...(current.deletedMemoryIds ?? []), id])] }))
    if (editingMemoryId === id) cancelMemoryEdit()
  }
  const syncLock = useRef(false)
  const syncFailures = useRef(0)
  const nextAutoSyncAt = useRef(0)
  const lastAutoAttemptAt = useRef(0)
  const latestData = useRef(data)
  latestData.current = data
  const dataHash = useMemo(() => hashSyncState(data), [data])
  const needsSync = !driveConnected || Boolean(driveError) || dataHash !== syncedHash
  type SyncLog = { at: string; kind: 'upload' | 'download'; ok: boolean; message: string }
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>(() => { try { const v=JSON.parse(localStorage.getItem('us-sync-logs') || '[]');return Array.isArray(v)?v.filter((x:any)=>x&&typeof x==='object'&&typeof x.at==='string'&&typeof x.message==='string'):[] } catch { return [] } })
  const [showSyncLog, setShowSyncLog] = useState(false)
  const [autoUpload, setAutoUpload] = useState(() => localStorage.getItem('us-auto-upload') !== 'false')
  const [syncKind, setSyncKind] = useState<'upload' | 'download' | null>(null)
  const [nextUploadAt, setNextUploadAt] = useState(() => Date.now() + UPLOAD_INTERVAL)
  const [clock, setClock] = useState(Date.now())
  // Collapse repeated identical failures so a flaky network does not spam
  // the log; the newest occurrence replaces the older identical one.
  const addSyncLog = (entry: Omit<SyncLog, 'at'>) => setSyncLogs((current) => { const rest = entry.ok ? current : current.filter((log) => log.ok || log.kind !== entry.kind || log.message !== entry.message); const next = [{ ...entry, at: new Date().toISOString() }, ...rest].slice(0, 50); localStorage.setItem('us-sync-logs', JSON.stringify(next)); return next })

  // upload = pull + merge + push; download = pull + merge only (no upload).
  const syncWithDrive = async (showNotice = false, kind: 'upload' | 'download' = 'upload'): Promise<boolean> => {
    const label = kind === 'upload' ? 'آپلود' : 'به‌روزرسانی'
    if (syncLock.current) { if (showNotice) setSyncNotice('همگام‌سازی در حال انجام است؛ کمی صبر کن.'); return false }
    if (!ready) { if (showNotice) setSyncNotice('اطلاعات گوشی هنوز بارگذاری نشده؛ چند لحظه بعد دوباره امتحان کن.'); return false }
    if (!driveUrl.trim() || !driveKey.trim()) {
      const message = 'آدرس اسکریپت و کلید مخفی وارد نشده است؛ از تنظیمات وارد کن.'
      setDriveError(message); addSyncLog({ kind, ok: false, message }); if (showNotice) setSyncNotice(`${label} انجام نشد: ${message}`); return false
    }
    if (!showNotice) {
      const now = Date.now()
      // Focus/online/interval can fire together; one auto attempt per
      // minute at most, and exponential backoff after failures.
      if (now < nextAutoSyncAt.current || now - lastAutoAttemptAt.current < 60_000) return false
      lastAutoAttemptAt.current = now
    }
    syncLock.current = true
    setSyncing(true); setSyncKind(kind)
    setDriveError('')
    try {
      setDriveStatus(kind === 'upload' ? 'در حال آپلود اطلاعات…' : 'در حال دریافت اطلاعات جدید…')
      // No connectivity preflight: probing our own origin proved nothing
      // about Apps Script and blocked sync when only the probe failed.
      // The script request itself is the reachability test.
      // Sync the latest local state, then re-apply anything typed while the
      // request was in flight so nothing entered during sync is lost.
      const snapshot = latestData.current
      try { await savePreSyncBackup(snapshot) } catch { throw new Error('نسخه‌ی پشتیبان روی گوشی ذخیره نشد؛ برای امنیت اطلاعات، همگام‌سازی متوقف شد و چیزی پاک یا بازنویسی نشد.') }
      const merged = await syncSharedData({ url: driveUrl, key: driveKey }, snapshot, kind === 'upload')
      localStorage.setItem('us-drive-connected', 'true')
      setDriveConnected(true); setOnline(true); syncFailures.current = 0; nextAutoSyncAt.current = 0
      if (kind === 'upload') {
        const newHash = hashSyncState(merged)
        setSyncedHash(newHash)
        localStorage.setItem('us-drive-synced-hash', newHash)
        setNextUploadAt(Date.now() + UPLOAD_INTERVAL)
      }
      const changedLocally = hashSyncState(merged) !== hashSyncState(snapshot)
      // Anything typed while the request was in flight is merged on top (its newer edit times win).
      setDataRaw((current) => normalizeState(current === snapshot ? merged : mergeStates(current, merged)))
      const syncedAt = new Date().toISOString()
      setLastSynced(syncedAt)
      localStorage.setItem('us-drive-last-synced', syncedAt)
      runStickerPhotoRef.current()
      const message = kind === 'upload' ? (changedLocally ? 'اطلاعات آپلود شد و تغییرات گوشی دیگر هم دریافت شد.' : 'اطلاعات با موفقیت در Google Drive آپلود شد.') : (changedLocally ? 'اطلاعات جدید از Google Drive دریافت شد.' : 'اطلاعات به‌روز است؛ تغییر جدیدی نبود.')
      setDriveStatus(message)
      addSyncLog({ kind, ok: true, message })
      if (showNotice) setSyncNotice('✓ ' + message)
      return true
    } catch (error) {
      const message = error instanceof Error ? error.message : 'اتصال به Google Drive ناموفق بود'
      if (/نرسید|پاسخی از اسکریپت|موقتاً پاسخ نداد/.test(message)) setOnline(false)
      syncFailures.current += 1
      nextAutoSyncAt.current = Date.now() + Math.min(15 * 60_000, 60_000 * 2 ** Math.min(syncFailures.current - 1, 4))
      setDriveError(message)
      setDriveStatus(`${label} انجام نشد`)
      addSyncLog({ kind, ok: false, message })
      if (showNotice) setSyncNotice(`${label} انجام نشد: ${message}`)
      return false
    } finally { syncLock.current = false; setSyncing(false); setSyncKind(null) }
  }
  const syncRef = useRef(syncWithDrive)
  syncRef.current = syncWithDrive

  // Photo-like sticker transfer over the same Apps Script + secret
  // key: upload queued send images once (by hash), download images of
  // sends shown here, and backfill old sends that predate imageHash.
  // The library itself never syncs.
  const runStickerPhoto = async () => {
    if (stickerTransferLock.current) return
    if (!driveUrl.trim() || !driveKey.trim() || !navigator.onLine) return
    stickerTransferLock.current = true
    let backfilledAny = false
    try {
      const transport = stickerBlobTransport({ url: driveUrl, key: driveKey })
      const sends = latestData.current.stickerSends ?? []
      // 1) Backfill my old sends (no imageHash) from my local library.
      for (const send of sends) {
        if (send.imageHash || send.author !== profile || stickerBackfillAttempts.current.has(send.id)) continue
        stickerBackfillAttempts.current.add(send.id)
        const st = stickerDef(send.stickerId)
        const artId = send.artId ?? (st ? stickerArtIdFor(st, send.author) ?? undefined : undefined)
        const image = (artId ? await getStickerImage(artId).catch(() => null) : null) ?? await getStickerImage(send.stickerId).catch(() => null)
        if (!image) continue
        if (!image.uploaded) await markStickerUploadPending(image.hash).catch(() => undefined)
        backfilledAny = true
        setData(old => ({ ...old, stickerSends: (old.stickerSends ?? []).map(item => item.id === send.id && !item.imageHash ? { ...item, ...(artId ? { artId } : {}), imageHash: image.hash, imageMime: image.mime, imageSize: image.size, ...(st && !item.stickerDef ? { stickerDef: { id: st.id, owner: st.owner, category: st.category, emoji: st.emoji, labelFa: st.labelFa, labelEn: st.labelEn, captionFa: st.captionFa, captionEn: st.captionEn } } : {}) } : item) }))
      }
      // 2) Upload queued images once each.
      let uploadedAny = false
      for (const pending of await pendingStickerUploads().catch(() => [])) {
        try {
          await ensureStickerImageUploaded({ hash: pending.hash, mime: pending.mime, blob: pending.blob, knownUploaded: pending.uploaded, transport })
          await markStickerUploaded(pending.hash)
          uploadedAny = true
        } catch (error) {
          if (error instanceof StickerScriptUpgradeError) setVaultNotice(error.message)
          break
        }
      }
      // 3) Download images for sends on display: latest per person and
      // recent history first; the whole history when the studio is open.
      const cached = new Set(Object.keys(vaultHashUrlsRef.current))
      const freshSends = latestData.current.stickerSends ?? sends
      const priority = stickerImageFetchOrder(freshSends, cached)
      const rest = sectionRef.current === 'love' ? missingStickerImageHashes(freshSends, cached) : []
      const wanted = [...new Set([...priority, ...rest])].filter(hash => !stickerDownloadAttempts.current.has(hash))
      let downloadedAny = false
      for (const hash of wanted) {
        const send = freshSends.find(item => item.imageHash === hash)
        if (!send) continue
        stickerDownloadAttempts.current.add(hash)
        try {
          const blob = await transport.getBlob(hash, send.imageMime || 'image/webp')
          await saveReceivedSticker({
            id: send.artId ?? send.stickerId, hash,
            mime: blob.type || send.imageMime || 'image/webp', blob,
            custom: !send.artId && send.stickerDef ? { ...send.stickerDef, category: (['greeting','romantic','fun','support','date','music'].includes(send.stickerDef.category) ? send.stickerDef.category : 'romantic') as StickerDef['category'] } : undefined,
          })
          downloadedAny = true
        } catch (error) {
          if (error instanceof StickerScriptUpgradeError) { setVaultNotice(error.message); break }
        }
      }
      if (uploadedAny || downloadedAny) await refreshVault().catch(() => undefined)
      else setPendingStickerHashes((await pendingStickerUploads().catch(() => [])).map(item => item.hash))
    } finally { stickerTransferLock.current = false; if (backfilledAny) window.setTimeout(() => runStickerPhotoRef.current(), 600) }
  }
  runStickerPhotoRef.current = () => { void runStickerPhoto() }
  const sectionRef = useRef(section)
  sectionRef.current = section
  useEffect(() => {
    if (!ready || !driveSession) return
    runStickerPhotoRef.current()
    const timer = window.setInterval(() => { stickerDownloadAttempts.current.clear(); runStickerPhotoRef.current() }, DOWNLOAD_INTERVAL)
    const again = () => { if (document.visibilityState === 'visible') { stickerDownloadAttempts.current.clear(); runStickerPhotoRef.current() } }
    window.addEventListener('focus', again)
    window.addEventListener('online', again)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', again); window.removeEventListener('online', again) }
  }, [ready, driveSession])
  // New sends arriving from the other phone fetch their photo promptly.
  const stickerSendImageKey = (data.stickerSends ?? []).map(send => send.imageHash ?? '').join(',')
  useEffect(() => { if (ready && driveSession) runStickerPhotoRef.current() }, [stickerSendImageKey, section])

  // Countdown clock for the header + automatic upload every 7 minutes.
  useEffect(() => { const timer = window.setInterval(() => setClock(Date.now()), 1000); return () => window.clearInterval(timer) }, [])
  useEffect(() => {
    if (!ready || !driveSession || !autoUpload || clock < nextUploadAt) return
    setNextUploadAt(Date.now() + UPLOAD_INTERVAL)
    // Upload only when this phone has something new; downloads run separately.
    if (online && needsSync) void syncRef.current(false, 'upload')
  }, [clock, ready, driveSession, autoUpload, nextUploadAt, online, needsSync])
  // Download changes from the other phone every 5 minutes and when the app returns to the foreground.
  useEffect(() => {
    if (!ready || !driveSession) return
    const download = () => { if (document.visibilityState === 'visible') void syncRef.current(false, 'download') }
    const timer = window.setInterval(download, DOWNLOAD_INTERVAL)
    window.addEventListener('focus', download)
    window.addEventListener('online', download)
    download()
    return () => { window.clearInterval(timer); window.removeEventListener('focus', download); window.removeEventListener('online', download) }
  }, [ready, driveSession])


  // Last-seen presence: stamp this profile on open, every 3 minutes
  // while visible, and on return to foreground. A quiet upload (at most
  // every 4 minutes) carries it to the other phone; presence alone never
  // flags unsaved changes (hashSyncState excludes it) and never loops.
  const lastPresenceUploadAt = useRef(0)
  useEffect(() => {
    if (!ready) return
    const stamp = () => {
      if (document.visibilityState !== 'visible') return
      const at = new Date().toISOString()
      setDataRaw((current) => current.presence?.[profile] === at ? current
        : { ...current, presence: { ...current.presence, [profile]: at } })
      const nowMs = Date.now()
      if (driveSession && online && autoUpload && nowMs - lastPresenceUploadAt.current >= 4 * 60_000) {
        lastPresenceUploadAt.current = nowMs
        window.setTimeout(() => { void syncRef.current(false, 'upload') }, 800)
      }
    }
    stamp()
    const timer = window.setInterval(stamp, 3 * 60_000)
    const onVisible = () => { if (document.visibilityState === 'visible') stamp() }
    document.addEventListener('visibilitychange', onVisible)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible) }
  }, [ready, profile, driveSession, online, autoUpload])

  const quizPacks = [
    { id:'beginning', fa:'شروع رابطه ما', en:'Our beginning', icon:'💌', questions:[
      ['اولین چیزی که از دیدن هم به یادت مانده چیست؟','What do you remember first about seeing each other?',['لبخند و نگاه','حرف‌های اول','حال‌وهوای جمع','جزئیات ظاهری'],['Smile and eyes','First words','The atmosphere','A little detail']],
      ['برای اولین قرار دونفره کدام را انتخاب می‌کرد؟','What would they choose for a first date?',['کافه دنج','قدم‌زدن طولانی','شام آرام','یک برنامه غیرمنتظره'],['A cozy café','A long walk','A quiet dinner','A surprise plan']],
      ['کدام پیام بیشتر دلش را گرم می‌کند؟','Which message warms their heart most?',['دلم برات تنگ شده','بهت افتخار می‌کنم','مراقب خودت باش','یه خبر خوب دارم'],['I miss you','I’m proud of you','Take care','I have good news']],
      ['کدام لحظه را دوست دارد دوباره تجربه کند؟','Which moment would they relive?',['اولین گفت‌وگو','اولین هدیه','اولین سفر','یک خنده طولانی'],['First conversation','First gift','First trip','A long laugh']],
      ['در شروع رابطه بیشتر چه چیزی جذبش کرد؟','What drew them in most at first?',['مهربانی','شوخ‌طبعی','فهمیده‌شدن','صداقت'],['Kindness','Humor','Feeling understood','Honesty']],
      ['اگر داستان آشنایی‌مان فیلم بود، چه سبکی می‌شد؟','If our story were a film, what genre?',['کمدی رمانتیک','درام لطیف','ماجراجویی','فیلم هنری'],['Rom-com','Gentle drama','Adventure','Indie film']],
      ['کدام یادگاری را نگه می‌دارد؟','Which keepsake would they keep?',['اولین عکس','یک یادداشت','بلیط یا رسید','هدیه کوچک'],['First photo','A note','A ticket or receipt','A small gift']],
      ['وقتی خجالت می‌کشد چه واکنشی دارد؟','What do they do when shy?',['لبخند می‌زند','شوخی می‌کند','کم‌حرف می‌شود','موضوع را عوض می‌کند'],['Smiles','Makes a joke','Gets quiet','Changes the subject']],
      ['کدام تعریف بیشتر خوشحالش می‌کند؟','Which compliment makes them happiest?',['زیبایی و جذابیت','هوش و توانایی','قلب مهربان','تلاش و پشتکار'],['Looks and charm','Intelligence','Kind heart','Effort and persistence']],
      ['اسم رمز رابطه‌مان چه حال‌وهوایی دارد؟','What vibe fits our private couple nickname?',['بامزه','شاعرانه','رازآلود','خیلی ساده و خودمانی'],['Funny','Poetic','Mysterious','Simple and familiar']]
    ]},
    { id:'vibes', fa:'سلیقه و حال‌وهوای ما', en:'Our tastes & vibes', icon:'🌷', questions:[
      ['برای یک عصر آزاد کدام را انتخاب می‌کند؟','How would they spend a free evening?',['فیلم و خوراکی','موسیقی و گپ','بیرون‌گردی','استراحت در خانه'],['Movie and snacks','Music and chatting','Going out','Resting at home']],
      ['کدام هدیه بیشتر ذوق‌زده‌اش می‌کند؟','Which gift would delight them most?',['چیزی کاربردی','یادگاری شخصی','تجربه دونفره','چیزی دست‌ساز'],['Something useful','A personal keepsake','A shared experience','Something handmade']],
      ['در سفر بیشتر دنبال چیست؟','What do they seek on a trip?',['غذاهای تازه','منظره و طبیعت','کشف شهر','آرامش و استراحت'],['New food','Scenery and nature','Exploring a city','Peace and rest']],
      ['وقتی خسته است چه چیزی حالش را بهتر می‌کند؟','What helps when they are tired?',['کمی سکوت','آغوش و محبت','یک خوراکی خوشمزه','حرف زدن'],['Some quiet','A hug and affection','A tasty treat','Talking']],
      ['کدام فضای خانه را بیشتر دوست دارد؟','Which home atmosphere do they prefer?',['روشن و مینیمال','گرم و پر از رنگ','مرتب و کاربردی','دنج با نور ملایم'],['Bright and minimal','Warm and colorful','Tidy and practical','Cozy with soft light']],
      ['برای انتخاب موسیقی چه چیزی مهم‌تر است؟','What matters most in music?',['ملودی','کلام و شعر','ریتم','حسی که منتقل می‌کند'],['Melody','Lyrics','Rhythm','The feeling it gives']],
      ['اگر یک مهارت تازه یاد بگیرد چه می‌کند؟','What would they do with a new skill?',['همان روز امتحانش می‌کند','اول تحقیق می‌کند','با هم تمرین می‌کند','آرام‌آرام پیش می‌رود'],['Try it right away','Research first','Practice together','Take it slowly']],
      ['کدام خوراکی برای خوشحال‌کردنش بهتر است؟','Which treat cheers them up?',['شیرینی','غذای محبوبش','نوشیدنی گرم','میوه و خوراکی سبک'],['Something sweet','Favorite meal','A warm drink','Fruit or a light snack']],
      ['در عکس دونفره چه ژستی را ترجیح می‌دهد؟','What pose do they like in couple photos?',['خنده طبیعی','بغل صمیمی','ژست هنری','عکس بی‌خبر'],['Natural laughter','A close hug','An artsy pose','A candid shot']],
      ['روز ایده‌آل دونفره برایش چطور تمام می‌شود؟','How should a perfect day together end?',['گفت‌وگوی طولانی','تماشای فیلم','قدم‌زدن شبانه','آرامش کنار هم'],['A long talk','Watching a film','A night walk','Quiet time together']]
    ]},
    { id:'distance', fa:'روزهای دوری', en:'Days apart', icon:'🌙', questions:[
      ['در روز شلوغ چه پیامی بیشتر خوشحالش می‌کند؟','What message brightens a busy day?',['فقط یک قلب','یک ویس کوتاه','یک عکس از روزت','چند خط محبت‌آمیز'],['Just a heart','A short voice note','A photo from your day','A few loving lines']],
      ['تماس دونفره را چطور دوست دارد؟','What kind of call do they enjoy?',['کوتاه و پرانرژی','طولانی و خودمانی','هم‌زمان کارهای خودمان','تماس تصویری'],['Short and upbeat','Long and relaxed','Doing our own things together','Video call']],
      ['وقتی دلتنگ است چه چیزی کمکش می‌کند؟','What helps when they miss you?',['دیدن عکس‌ها','شنیدن صدایت','برنامه‌ریزی دیدار بعدی','یادآوری خاطره‌ها'],['Looking at photos','Hearing your voice','Planning the next visit','Remembering moments']],
      ['کدام سورپرایز از راه دور را دوست دارد؟','Which long-distance surprise would they love?',['غذای سفارش‌داده‌شده','نامه یا کارت','هدیه کوچک','قرار آنلاین فیلم'],['Delivered food','A letter or card','A small gift','An online movie date']],
      ['اگر اختلاف ساعت اذیت کند چه می‌کند؟','What would they do about a time difference?',['برنامه ثابت می‌چیند','پیام‌های زمان‌بندی‌شده','تماس کوتاه هر وقت شد','آخر هفته جبران می‌کند'],['Set a routine','Scheduled messages','Short calls when possible','Make up on weekends']],
      ['کدام چیز حس نزدیکی می‌دهد؟','What creates a sense of closeness?',['عکس‌های روزمره','برنامه مشترک','حرف از آینده','کار کوچک هم‌زمان'],['Everyday photos','A shared plan','Talking about the future','A small activity together']],
      ['بعد از یک روز سخت چه انتظاری دارد؟','What do they need after a hard day?',['شنیده‌شدن','راه‌حل و کمک','حواس‌پرتی شیرین','استراحت و زمان'],['To be heard','Solutions and help','A sweet distraction','Rest and time']],
      ['برای دیدار بعدی اول چه چیزی را آماده می‌کند؟','What do they prepare first for the next visit?',['لیست جاها','هدیه و یادگاری','برنامه غذاها','فقط شمارش معکوس'],['A list of places','A gift or keepsake','A food list','Just the countdown']],
      ['کدام نشانه کوچک عشق از دور اثرگذارتر است؟','Which small sign of love matters most from afar?',['پیگیری حال','یادآوری جزئیات','وقت گذاشتن','حمایت از هدف‌ها'],['Checking in','Remembering details','Making time','Supporting goals']],
      ['وقتی بالاخره همدیگر را می‌بینید چه می‌کند؟','What do they do when you finally meet?',['محکم بغل می‌کند','اول لبخند و نگاه','حرف‌های نگفته را می‌گوید','برای بیرون رفتن آماده است'],['A big hug','A smile and a look','Says everything unsaid','Ready to go out']]
    ]}
  ]
  const quizOverrides = data.quizCustomQuestions ?? []
  const packQuestions = (packId:string): QuizQuestion[] => {
    const pack = quizPacks.find((x)=>x.id===packId)
    const defaults: QuizQuestion[] = pack ? pack.questions.map((q,index)=>({id:pack.id+'-'+index,packId:pack.id,fa:q[0] as string,en:q[1] as string,optionsFa:q[2] as string[],optionsEn:q[3] as string[]})) : []
    const byId = new Map(quizOverrides.filter((q)=>q.packId===packId).map((q)=>[q.id,q]))
    const merged = defaults.map((q)=>byId.get(q.id) ?? q).filter((q)=>!q.hidden)
    const extras = quizOverrides.filter((q)=>q.packId===packId && !defaults.some((d)=>d.id===q.id) && !q.hidden)
    return [...merged,...extras]
  }
  const activeQuizQuestions: QuizQuestion[] = packQuestions(quizPackId)
  const quizProgress = (packId:string) => { const qs=packQuestions(packId); const done=qs.filter((q)=>{const a=data.quizResponses?.[packId]?.[q.id];return a?.Kimia!==undefined&&a?.Ramin!==undefined}).length; return {done,total:qs.length} }
  const saveQuizQuestion = () => {
    const options = quizCustomOptions.map((option) => option.trim()).filter(Boolean)
    if (!quizCustomText.trim() || options.length < 2) return
    if (quizEditing) {
      const item: QuizQuestion = { ...quizEditing, fa:quizCustomText.trim(), en:language==='fa'?quizEditing.en:quizCustomText.trim(), optionsFa:language==='fa'?options:quizEditing.optionsFa, optionsEn:language==='fa'?quizEditing.optionsEn:options, hidden:false }
      setData((old)=>({...old,quizCustomQuestions:[...(old.quizCustomQuestions??[]).filter((q)=>q.id!==item.id),item]}))
    } else {
      const item: QuizQuestion = { id:crypto.randomUUID(), packId:quizPackId, fa:quizCustomText.trim(), en:quizCustomText.trim(), optionsFa:options, optionsEn:options }
      setData((old) => ({ ...old, quizCustomQuestions:[...(old.quizCustomQuestions ?? []),item] }))
    }
    setQuizCustomText(''); setQuizCustomOptions(['','','','']); setQuizShowCreator(false); setQuizEditing(null)
  }
  const startEditQuiz = (q:QuizQuestion) => { setQuizEditing(q); setQuizCustomText(language==='fa'?q.fa:q.en); setQuizCustomOptions([...(language==='fa'?q.optionsFa:q.optionsEn),'','',''].slice(0,4)); setQuizShowCreator(true) }
  const deleteQuiz = (q:QuizQuestion) => { if(!window.confirm(tr('این سؤال حذف شود؟ پاسخ‌هایش نگه داشته می‌شود.','Delete this question? Answers are kept.')))return
    const isDefault = quizPacks.some((pack)=>pack.id===q.packId && pack.questions.some((_,i)=>pack.id+'-'+i===q.id))
    setData((old)=>({...old,quizCustomQuestions:isDefault?[...(old.quizCustomQuestions??[]).filter((x)=>x.id!==q.id),{...q,hidden:true}]:(old.quizCustomQuestions??[]).filter((x)=>x.id!==q.id)})) }
  const restoreQuizDefaults = () => { if(!window.confirm(tr('سؤال‌های پیش‌فرض این دسته برگردند؟ سؤال‌های خودتان می‌مانند.','Restore default questions? Your own questions stay.')))return
    setData((old)=>({...old,quizCustomQuestions:(old.quizCustomQuestions??[]).filter((q)=>!(q.packId===quizPackId && quizPacks.some((pack)=>pack.id===q.packId && pack.questions.some((_,i)=>pack.id+'-'+i===q.id))))})) }

  // 1.0.349.0 — tab order exactly as Kimiya specified (two rows of six):
  // خانه، آسمان، تقویم، حال دل، نامه، هدیه / خاطرات، کتابخانه، رویا، بازی، حساب، تنظیمات.
  const nav = [
    { id: 'home' as const, label: tr('خانه‌ی عشق','Love Home'), icon: Home }, { id: 'sky' as const, label: tr('آسمان عشق','Sky of Love'), icon: SunMoon }, { id: 'dates' as const, label: tr('تقویم ما','Our Calendar'), icon: CalendarDays },
    { id: 'mood' as const, label: tr('حال دل ما','Our Hearts'), icon: Smile }, { id: 'shared' as const, label: tr('نامه و دلنوشته','Letters & Notes'), icon: BookHeart }, { id: 'love' as const, label: tr('هدیه‌های عاشقانه','Love Gifts'), icon: Gift },
    { id: 'memories' as const, label: tr('خاطرات ما','Our Memories'), icon: Images }, { id: 'music' as const, label: tr('کتابخانه‌ی عشق','Love Library'), icon: Music2 }, { id: 'dreams' as const, label: tr('رؤیاهای ما','Our Dreams'), icon: Sparkles },
    { id: 'fun' as const, label: tr('بازی و سرگرمی','Games & Fun'), icon: Dices }, { id: 'money' as const, label: tr('حساب مشترک ما','Our Shared Account'), icon: Wallet }, { id: 'settings' as const, label: tr('تنظیمات','Settings'), icon: Settings },
  ]
  const allActivities = useMemo(() => {
    type Act = { id:string; recordId:string; section:Section; kind:string; title:string; author:string; createdAt:string; destination:string; targetId:string; albumId?:string; unlockDate?:string; unlockAt?:string }
    const items: Act[] = [
      ...(data.dreams ?? []).filter(item => item.author).map(item => ({ id:'dream:'+item.id, recordId:item.id, section:'dreams' as Section, kind:'dream', title:item.title, author:item.author!, createdAt:item.createdAt, destination:tr('رؤیاهای ما','Our dreams'), targetId:'activity-dream-'+item.id })),
      ...(data.memories ?? []).filter(item => item.author).map(item => ({ id:'memory:'+item.id, recordId:item.id, section:'memories' as Section, kind:'memory', title:item.title, author:item.author!, createdAt:item.createdAt, destination:tr('خاطرات ما','Our memories'), targetId:'activity-memory-'+item.id, albumId:item.albumId })),
      ...(data.letters ?? []).map(item => ({ id:'letter:'+item.id, recordId:item.id, section:'shared' as Section, kind:'letter', title:letterIsLocked(item)?tr('نامه‌ای تازه','A new letter'):item.title, author:item.author, createdAt:item.createdAt, destination:tr('نامه و دلنوشته','Letters & Notes'), targetId:'activity-letter-'+item.id, unlockDate:item.unlockDate, unlockAt:item.unlockAt })),
      ...(data.stickerSends ?? []).map(item => ({ id:'sticker:'+item.id, recordId:item.id, section:'love' as Section, kind:item.gift?'gift':'sticker', title:(stickerById(item.stickerId)?.emoji ?? '💗')+' '+item.caption, author:item.author, createdAt:item.createdAt, destination:tr('هدیه‌های عاشقانه','Love gifts'), targetId:'love-sticker-studio' })),
      ...(data.events ?? []).map(item => ({ id:'event:'+item.id, recordId:item.id, section:'dates' as Section, kind:'event', title:item.title, author:'shared', createdAt:item.createdAt, destination:tr('تقویم ما','Our calendar'), targetId:'' })),
      ...(data.music ?? []).map(item => ({ id:'music:'+item.id, recordId:item.id, section:'music' as Section, kind:'music', title:item.title+(item.artist?' · '+item.artist:''), author:'shared', createdAt:item.createdAt, destination:tr('کتابخانه‌ی عشق','Love library'), targetId:'' })),
      ...(data.sharedMedia ?? []).map(item => ({ id:'media:'+item.id, recordId:item.id, section:'music' as Section, kind:'media', title:item.title, author:'shared', createdAt:item.createdAt, destination:tr('کتابخانه‌ی عشق','Love library'), targetId:'' })),
      ...(data.disputes ?? []).map(item => ({ id:'dispute:'+item.id, recordId:item.id, section:'fun' as Section, kind:'dispute', title:item.topic, author:'shared', createdAt:item.createdAt, destination:tr('آشتی و گفت‌وگو','Peace & Talk'), targetId:'' })),
      ...(data.accountExpenses ?? []).map(item => ({ id:'expense:'+item.id, recordId:item.id, section:'money' as Section, kind:'expense', title:item.title, author:'shared', createdAt:item.createdAt, destination:tr('حساب مشترک ما','Our shared account'), targetId:'' })),
      ...(data.shoppingItems ?? []).map(item => ({ id:'shopping:'+item.id, recordId:item.id, section:'money' as Section, kind:'shopping', title:item.title, author:'shared', createdAt:item.createdAt, destination:tr('سبد ما','Our shopping list'), targetId:'' })),
      ...(data.trips ?? []).map(item => ({ id:'trip:'+item.id, recordId:item.id, section:'money' as Section, kind:'trip', title:item.title, author:'shared', createdAt:item.createdAt, destination:tr('سفرهای ما','Our trips'), targetId:'' })),
    ]
    return items.filter(item => item.createdAt && !activityDismissedIds.includes(item.id)).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime())
  }, [data.dreams,data.memories,data.letters,data.stickerSends,data.events,data.music,data.sharedMedia,data.disputes,data.accountExpenses,data.shoppingItems,data.trips,language,activityDismissedIds])
  const otherProfile = profile === 'Kimia' ? 'Ramin' : 'Kimia'
  const isUnreadActivity = (item: typeof allActivities[number]) => item.author === otherProfile && !activityReadIds.includes(item.id) && (!activityLastVisit || new Date(item.createdAt).getTime() > new Date(activityLastVisit).getTime())
  const recentActivities = allActivities.filter(item => item.author === otherProfile).slice(0,3)
  const unreadActivityCount = allActivities.filter(isUnreadActivity).length
  useEffect(() => {
    if (section !== 'activity') return
    const now = new Date().toISOString()
    localStorage.setItem(`us-activity-last-visit-${profile.toLowerCase()}`, now)
    setActivityReadIds(old => [...new Set([...old, ...allActivities.filter(item => item.author === otherProfile).map(item => item.id)])])
    const t = window.setTimeout(() => setActivityLastVisit(now), 600)
    return () => window.clearTimeout(t)
  }, [section, profile])
  const activityKindLabel = (kind:string) => kind==='dream'?tr('رؤیا','Dream'):kind==='memory'?tr('خاطره','Memory'):kind==='letter'?tr('نامه','Letter'):kind==='sticker'?tr('کارت عشق','Love card'):kind==='gift'?tr('هدیه','Gift'):kind==='event'?tr('رویداد تقویم','Calendar event'):kind==='music'?tr('آهنگ','Song'):kind==='media'?tr('کتابخانه','Library'):kind==='dispute'?tr('آشتی و گفت‌وگو','Peace & Talk'):kind==='expense'?tr('هزینه‌ی مشترک','Shared expense'):kind==='shopping'?tr('سبد خرید','Shopping'):kind==='trip'?tr('سفر','Trip'):tr('فعالیت','Activity')
  const activityKindIcon = (kind:string) => kind==='dream'?'✨':kind==='memory'?'📷':kind==='letter'?'💌':kind==='gift'?'🎁':kind==='sticker'?'💗':kind==='event'?'📅':kind==='music'?'🎵':kind==='media'?'🎬':kind==='dispute'?'🕊️':kind==='expense'?'🧾':kind==='shopping'?'🛍️':kind==='trip'?'🧳':'🔔'
  const openActivity = (item: typeof allActivities[number]) => {
    setActivityReadIds(old => old.includes(item.id) ? old : [...old,item.id])
    if (item.kind === 'memory') setActiveAlbumId(item.albumId || 'all')
    if (item.kind === 'letter') { setSharedTab('letters'); setOpenMailbox(letterIsLocked(item) ? 'future' : item.author === 'Ramin' ? 'ramin' : 'kimia') }
    if (item.kind === 'event') setCalendarTab('events')
    if (item.kind === 'dispute') setFunTab('dispute')
    if (item.kind === 'shopping') { setSharedTab('shopping'); setSection('shared'); return }
    if (item.kind === 'trip') { setSharedTab('trips'); setSection('shared'); return }
    if (item.targetId) setActivityTarget(item.targetId)
    setSection(item.section)
  }
  const letterCountItems=[...(data.letters??[]),...(data.timeCapsules??[]).map(item=>({author:'Kimia' as const,unlockDate:item.unlockDate,unlockAt:undefined}))]
  const letterMailboxCounts=mailboxCounts(letterCountItems,letterIsLocked,(data.longingEnvelopes??[]).length)
  const sealedLongingForMe=(data.longingEnvelopes??[]).filter(e=>e.author!==profile&&!e.openedAt).length
  // 1.0.354.0 «فال امروز ما»: today's Tehran-day fal, recorded outside
  // letters, one record per day; history newest first.
  const falTodayKey=tehranDateKey(new Date())
  const falRecords=dedupeFalRecords(data.falRecords??[])
  const falTodayRecord=falRecords.find(r=>r.date===falTodayKey)
  const falHistory=falRecords.filter(r=>r.date!==falTodayKey)
  const recordTodayFal=()=>{ if(falTodayRecord) return; const record=makeFalRecord(falTodayKey,quoteIndex,profile,new Date().toISOString()); setData(old=>({...old,falRecords:dedupeFalRecords([record,...(old.falRecords??[])])})) }
  const albumSeasonDefaults:Record<AlbumSeason,string>={spring:'combined',summer:'garden',autumn:'combined',winter:'cinematic'}
  const activeAlbumModel=data.albumSeasonModels?.[activeSeason]??albumSeasonDefaults[activeSeason]
  const memoryQuery=memorySearch.trim().toLowerCase().replace(/[ي]/g,'ی').replace(/[ك]/g,'ک').replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
  const activeAlbum=(data.albums??[]).find(a=>a.id===activeAlbumId)
  const visibleMemories=data.memories.filter(m=>{if(!memoryQuery){if(activeAlbumId==='all')return true;if(activeAlbum?.kind==='food')return m.kind==='food'||m.albumId===activeAlbum.id;if(activeAlbum?.kind==='seasonal')return m.kind!=='food'&&albumSeasonOf(m.createdAt)===activeSeason;return m.albumId===activeAlbumId}const album=(data.albums??[]).find(a=>a.id===m.albumId);const d=new Date(m.createdAt);const hay=[m.title,m.note,album?.title??'',m.kind==='food'?'سفره‌ی عاشقانه غذا food':'',m.author==='Kimia'?'کیمیا Kimia':m.author==='Ramin'?'رامین Ramin':'',ALBUM_SEASONS.find(x=>x.id===albumSeasonOf(m.createdAt))?.fa??'',new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'long',year:'numeric'}).format(d),new Intl.DateTimeFormat('en-CA',{day:'numeric',month:'long',year:'numeric'}).format(d),m.createdAt.slice(0,10),(m.photos?.length?'عکس photo':'')].join(' ').toLowerCase().replace(/[ي]/g,'ی').replace(/[ك]/g,'ک').replace(/[۰-۹]/g,x=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(x)));return memoryQuery.split(/\s+/).every(w=>hay.includes(w))})
  const albumBookTotal=visibleMemories.length+2
  const albumBookPage=Math.min(Math.max(albumPage,0),albumBookTotal-1)
  const albumBookAlbum=activeAlbumId!=='all'?(data.albums??[]).find(a=>a.id===activeAlbumId):undefined
  const albumBookCover='cover-'+albumCoverOf(albumBookAlbum?.cover)
  const albumBookTitle=albumBookAlbum?albumBookAlbum.title:tr('خاطرات ما','Our Memories')
  if (!ready) return <main className="loading splash-screen"><div className="splash-content"><img className="splash-logo" src="./infinite-love-exact.webp" alt="Infinite Love"/><h1>Infinite Love</h1><p className="splash-persian">عشق بی‌نهایت</p><small className="splash-subtitle">Our Infinite Love World</small></div></main>

  return <main className={'app-shell '+(section==='home'?'home-view':'')} lang={language} dir={language === 'fa' ? 'rtl' : 'ltr'}>
    <header className="topbar">
      <div className="brand"><img className="brand-logo" src="./infinite-love-exact.webp" alt=""/><div className="brand-copy"><strong dir="auto">Infinite Love <span className="brand-separator">|</span> عشق بی‌نهایت</strong><small>نسخه {APP_VERSION} · Our Infinite Love World</small></div></div>
      <div className="top-actions"><button type="button" className="home-bell" aria-label={tr('تازه‌های ما','Our latest')} onClick={()=>setSection('activity')}><Bell size={19}/>{unreadActivityCount>0&&<span className="home-bell-badge">{language==='fa'?toFaDigits(unreadActivityCount):unreadActivityCount}</span>}</button><button type="button" className={'sync-pill sync-action '+(!online?'sync-offline':syncing?'sync-busy':driveError?'sync-offline':needsSync?'sync-pending':'sync-ok')} onClick={() => setShowSyncLog(true)} title={!online?tr('آفلاین؛ اطلاعات دریافت نشده است','Offline; updates not received'):syncing?(syncKind==='download'?tr('در حال دریافت اطلاعات…','Receiving updates…'):tr('در حال آپلود اطلاعات…','Uploading updates…')):driveError?tr('همگام‌سازی انجام نشد؛ برای دیدن علت بزن','Sync failed; tap for details'):needsSync?tr('تغییرات هنوز همگام نشده‌اند','Changes not synced yet'):tr('همه‌چیز دریافت و همگام شده است','Everything is received and synced')} aria-label={!online?tr('آفلاین؛ اطلاعات دریافت نشده است','Offline; updates not received'):syncing?(syncKind==='download'?tr('در حال دریافت اطلاعات','Receiving updates'):tr('در حال آپلود اطلاعات','Uploading updates')):driveError?tr('همگام‌سازی انجام نشد','Sync failed'):needsSync?tr('تغییرات هنوز همگام نشده‌اند','Changes not synced yet'):tr('همه‌چیز دریافت و همگام شده است','Everything is received and synced')}><SyncArrowsIcon busy={syncing} state={!online||driveError?'error':syncing?(syncKind==='download'?'download':'upload'):needsSync?'pending':'done'}/><span className="sync-label">{!online ? tr('آفلاین','Offline') : syncing ? (syncKind==='download'?tr('دریافت…','Updating…'):tr('آپلود…','Uploading…')) : driveError ? tr('خطا','Error') : needsSync ? tr('ذخیره‌نشده','Unsaved') : tr('به‌روز','Up to date')}</span></button><button type="button" className="sync-pill upload-now" disabled={syncing} onClick={() => void syncWithDrive(true, 'upload')} title={tr('آپلود دستی همین الان','Upload now')}><Send size={14}/><span>{autoUpload && driveSession ? (()=>{const left=Math.max(0,Math.ceil((nextUploadAt-clock)/1000));return `${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`})() : tr('آپلود','Upload')}</span></button><span className={'profile-indicator '+(profile==='Kimia'?'profile-kimia':'profile-ramin')}><span className="profile-heart" aria-hidden="true">{profile==='Kimia'?'🩷':'🩵'}</span> {profile==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</span></div>
    </header>
    {storageError && <div className="sync-notice" role="alert"><span>{storageError}</span></div>}
    {syncNotice && <div className={syncNotice.startsWith('✓') ? 'sync-notice success' : 'sync-notice'} role="status"><span>{syncNotice}</span><button type="button" aria-label="بستن پیام" onClick={() => setSyncNotice('')}>×</button></div>}
    {!isKimia && careBannerKey && careBannerDismissed !== careBannerKey && <div className="care-banner" role="status"><strong>{tr('کنارتم 💗','I’m here for you 💗')} · {carePhaseLabel(careShare!.phase, language)}{careShare!.predicted ? tr(' (پیش‌بینی)',' (estimated)') : ''}</strong><p>{careMessage(careShare!.phase, language, careDaySeed)}</p><div className="care-actions"><button type="button" className="primary-button" onClick={()=>{setSection('dates');setCalendarTab('period')}}>{tr('دیدن کارت کنارتم','Open care card')}</button><button type="button" className="soft-button" onClick={()=>{localStorage.setItem('us-care-banner-dismissed',careBannerKey);setCareBannerDismissed(careBannerKey)}}>{tr('بستن','Dismiss')}</button></div></div>}
    <SectionBoundary key={section} language={language} onHome={()=>setSection('home')}>{()=> <>
    {section === 'home' && <>
      <section className="welcome-card home-welcome-banner home-hafiz-banner home-fortune-card">
        <img className="hafez-ornament hafez-ornament-top-start" src={HAFEZ_ORNAMENTS.topStart} alt="" aria-hidden="true" draggable={false}/>
        <img className="hafez-ornament hafez-ornament-top-end" src={HAFEZ_ORNAMENTS.topEnd} alt="" aria-hidden="true" draggable={false}/>
        <img className="hafez-ornament hafez-ornament-bottom-start" src={HAFEZ_ORNAMENTS.bottomStart} alt="" aria-hidden="true" draggable={false}/>
        <img className="hafez-ornament hafez-ornament-bottom-end" src={HAFEZ_ORNAMENTS.bottomEnd} alt="" aria-hidden="true" draggable={false}/>
        <Heart className="home-fortune-watermark" size={64} fill="currentColor" aria-hidden="true"/>
        <div className="home-fortune-topline">
          <div className="home-fortune-heading">{tr('فال امروز ما','Our daily fortune')}</div>
          <div className="home-fortune-signature"><span className="fortune-name-kimia">{tr('کیمیا','Kimia')} 🩷</span><span className="fortune-name-sep" aria-hidden="true">·</span><span className="fortune-name-ramin">🩵 {tr('رامین','Ramin')}</span></div>
        </div>
        <div className="home-fortune-content" key={quoteIndex}>
          <div className="home-fortune-poem" dir={language==='fa'?'rtl':'ltr'}>{(language==='fa'?HAFEZ_FALS[quoteIndex].fa:HAFEZ_FALS[quoteIndex].en).split('\n').map((line,i)=><span key={i} className="hafez-hemistich">{line}</span>)}</div>
          <div className="home-fortune-divider"/>
          <div className="home-fortune-reflection-label">{tr('تفسیر فال','Fortune interpretation')}</div>
          <p className="home-fortune-reflection" dir={language==='fa'?'rtl':'ltr'}>{language==='fa'?HAFEZ_FALS[quoteIndex].reflectionFa:HAFEZ_FALS[quoteIndex].reflectionEn}</p>
        </div>
        <div className="home-fortune-actions">
          <button type="button" className="home-fortune-save" onClick={recordTodayFal}>{falTodayRecord?<><Check size={15}/>{tr('در فال امروز ما ثبت شد','Recorded in Our Daily Fal')}</>:<><BookHeart size={15}/>{tr('ثبت در فال امروز ما','Record in Our Daily Fal')}</>}</button>
        </div>
      </section>
      <div className="section-heading home-page-heading"><div><h2>{nav.find((item) => item.id === section)?.label}</h2></div><span className="today">{new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'full', timeZone:'Asia/Tehran' }).format(new Date())}</span></div>
      <SectionArt kind="home"/><SkyHomeCard language={language} onOpen={()=>setSection('sky')}/>

      <section className="home-sticker-card" aria-label={tr('استیکر عاشقانه‌ی ما','Our love stickers')}>
        <div className="home-sticker-heading"><span aria-hidden="true">💗</span><div><h3>{tr('استیکر عاشقانه‌ی ما','Our love stickers')}</h3><p>{tr('آخرین استیکر کیمیا و رامین، کنار هم','Kimia’s and Ramin’s latest stickers, side by side')}</p></div></div>
        <div className="home-sticker-duo">
          {(['Kimia','Ramin'] as const).map(author=>{ const send=[...(data.stickerSends??[])].filter(item=>item.author===author).sort((a,b)=>String(b.createdAt??'').localeCompare(String(a.createdAt??'')))[0]; const isKimia=author==='Kimia';
            if(!send) return <div key={author} className={'home-sticker-person home-sticker-empty-person '+(isKimia?'author-kimia':'author-ramin')}>
              <span aria-hidden="true">{isKimia?'🩷':'🩵'}</span>
              <p>{isKimia?tr('کیمیا هنوز استیکری نفرستاده؛ اولین استیکر صورتی‌ات رو با جمله‌ی خودت بفرست 🌸','Kimia has not sent a sticker yet; send your first pink sticker with your own words 🌸'):tr('رامین هنوز استیکری نفرستاده؛ اولین استیکر آبی‌ات رو با جمله‌ی خودت بفرست 🩵','Ramin has not sent a sticker yet; send your first blue sticker with your own words 🩵')}</p>
              <small className="home-sticker-meta"><b className={isKimia?'home-sticker-who-kimia':'home-sticker-who-ramin'}>{isKimia?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</b></small>
            </div>;
            const st=stickerDef(send.stickerId); const artUrl=sendArtUrl(send);
            return <figure key={author} className={'home-sticker-person home-sticker-figure author-'+(isKimia?'kimia':'ramin')} style={send.background ? { background: cardBackground(send.background).css } : undefined}>
              {artUrl ? <img className="home-sticker-img" src={artUrl} alt={st?(language==='fa'?st.labelFa:st.labelEn):tr('استیکر عاشقانه','Love sticker')}/> : <span className="home-sticker-emoji" aria-hidden="true">{st?.emoji??'💗'}</span>}
              <figcaption className="home-sticker-caption">{send.caption}</figcaption>
              {!artUrl&&<small className="home-sticker-missing">{send.imageHash ? tr('در حال رسیدن عکس استیکر…','The sticker photo is on its way…') : tr('عکس این استیکر روی این گوشی نیست.','This sticker’s photo is not on this phone.')}</small>}
              <small className="home-sticker-meta"><b className={isKimia?'home-sticker-who-kimia':'home-sticker-who-ramin'}>{isKimia?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</b> · {relativeActivityTime(send.createdAt,language)}</small>
            </figure> })}
        </div>
        <button type="button" className="home-sticker-send" onClick={()=>{setLoveTab('cards');setSection('love')}}>{tr('💗 فرستادن استیکر تازه','💗 Send a new sticker')}</button>
      </section>
        <section className="home-activity-card" aria-label={tr('تازه‌های ما','Our latest')}>
        <div className="home-activity-heading"><div><span className="home-activity-icon"><Bell size={16}/></span><div><h3>{tr('تازه‌های ما','Our latest')}</h3><p>{tr('تازه‌ترین خبرها از طرف مقابل','The latest from your partner')}</p></div></div>{unreadActivityCount>0&&<span className="home-activity-count">{language==='fa'?toFaDigits(unreadActivityCount):unreadActivityCount} {tr('فعالیت جدید','new activities')}</span>}</div>
        {recentActivities.length ? <div className="home-activity-list">{recentActivities.map(item=>{const unread=isUnreadActivity(item);return <article key={item.id} className={'home-activity-item '+(item.author==='Kimia'?'author-kimia':'author-ramin')+' '+(unread?'is-unread':'is-read')}><button type="button" className="home-activity-open" onClick={()=>openActivity(item)}><span className="home-activity-kind">{activityKindIcon(item.kind)}</span><span className="home-activity-copy"><strong>{item.title}</strong><small><b className={item.author==='Kimia'?'who-kimia':'who-ramin'}>{item.author==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</b> · {activityKindLabel(item.kind)}</small></span><time>{relativeActivityTime(item.createdAt,language)}</time>{unread&&<i className="activity-unread-dot" aria-label={tr('خوانده‌نشده','Unread')}/>}</button></article>})}</div> : <div className="home-activity-empty"><Heart size={17}/><span>{tr('فعلاً خبر تازه‌ای نیست؛ همین که طرف مقابل چیزی ثبت کند، اینجا می‌بینی 🌸','No new updates yet; your partner’s next shared moment will appear here 🌸')}</span></div>}
        <button type="button" className="home-activity-view-all" onClick={()=>setSection('activity')}>{tr('مشاهده‌ی همه‌ی تازه‌های ما','View all our latest')} <ChevronLeft size={15}/></button>
      </section>
      <section className="home-relationship-summary home-mood-compact" aria-label={tr('حال دل ما','Our Hearts')} role="button" tabIndex={0} onClick={()=>setSection('mood')} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSection('mood')}}}>
        {(()=>{const latest=(owner:'Kimia'|'Ramin')=>moodRecords.filter(m=>m.owner===owner).sort((a,b)=>String(b.createdAt??'').localeCompare(String(a.createdAt??'')))[0];const people=(['Kimia','Ramin'] as const).map(owner=>({owner,record:latest(owner)}));const todayPeople=summarizeMoodRange(moodRecords,moodPeriodRange('day'));const todayScore=todayPeople.every(person=>person.score!==null)?Math.round(todayPeople.reduce((sum,person)=>sum+(person.score??0),0)/2):null;const week=buildMoodTrend(moodRecords,'week');const wavePath=(key:'kimia'|'ramin')=>{const pts=week.map((point,i)=>point[key]===null?null:[week.length===1?50:i*(100/(week.length-1)),28-(point[key] as number)*0.24] as const).filter(Boolean) as (readonly [number,number])[];return pts.map((pt,i)=>(i===0?'M':'L')+pt[0].toFixed(1)+' '+pt[1].toFixed(1)).join(' ')};const feelingChips=(record:typeof people[number]['record'])=>record?moodLabelsOf(record).map(label=>{const option=MOOD_OPTIONS.find(item=>item.label===label);return <span key={label} className="home-mood-feeling"><span aria-hidden="true">{option?.emoji??'💗'}</span>{language==='fa'?label:(option?.en??label)}</span>}):<span className="home-mood-feeling home-mood-empty">{tr('هنوز ثبت نشده','Not shared yet')}</span>;return <>
          <div className="home-mood-compact-top"><span className="home-relationship-icon"><HeartPulse size={18}/></span><h3>{tr('حال دل ما','Our Hearts')}</h3><strong className="home-mood-today-score">{todayScore===null?'—':(language==='fa'?toFaDigits(todayScore):todayScore)}<small>{tr('امتیاز مشترک امروز','Shared score today')}</small></strong></div>
          <div className="home-mood-compact-people">
            {people.map(({owner,record})=><div key={owner} className={'home-mood-compact-person '+(owner==='Kimia'?'kimia':'ramin')}>
              <b>{owner==='Kimia'?'🩷 '+tr('کیمیا','Kimia'):'🩵 '+tr('رامین','Ramin')}</b>
              <div className="home-mood-feelings">{feelingChips(record)}</div>
              <small>{record?relativeActivityTime(record.createdAt,language):tr('در انتظار ثبت','Waiting for check-in')}</small>
            </div>)}
          </div>
          <div className="home-mood-week-wave" aria-label={tr('موج حال این هفته','This week’s mood wave')}>
            <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><path className="home-mood-wave-kimia" d={wavePath('kimia')}/><path className="home-mood-wave-ramin" d={wavePath('ramin')}/></svg>
            <span>{tr('موج این هفته','This week')}</span>
          </div>
          <button type="button" className="home-mood-checkin" onClick={e=>{e.stopPropagation();setSection('mood');window.setTimeout(()=>document.getElementById('care-log-home')?.scrollIntoView({behavior:'smooth',block:'start'}),80)}}>{tr('حالم رو ثبت کنم','Check in my mood')}</button>
        </>})()}
      </section>
      <section className="home-album-preview letters-shared-album" aria-label={tr('پیش‌نمایش آلبوم لحظه‌های ما','Shared album preview')}>
        <div className="letters-album-heading"><div><span className="eyebrow">{tr('لحظه‌های دوست‌داشتنی ما','OUR LITTLE MOMENTS')}</span><h5>{tr('خاطرات ما','Our Memories')}</h5></div><Images size={19}/></div>
        {(data.memories??[]).filter(memory=>memory.photos?.length).slice(0,4).length?<div className="letters-polaroid-strip">{(data.memories??[]).filter(memory=>memory.photos?.length).slice(0,4).map((memory,index)=><article className={'letters-polaroid polaroid-tone-'+(index%4)} key={memory.id}><img src={memory.photos![0]} alt={memory.title}/><span>{memory.title}</span></article>)}</div>:<p className="letters-album-empty">{tr('اولین عکس‌های دونفره‌تان را در آلبوم ثبت کنید تا اینجا نمایش داده شوند.','Add your first shared photos to see them featured here.')}</p>}
        <button type="button" className="home-album-view-all" onClick={()=>setSection('memories')}>{tr('مشاهده همه','View all')} <ChevronLeft size={15}/></button>
      </section>
      <DailyTasksCard data={data} profile={profile} language={language} update={setData} variant="home" onOpen={()=>{setSection('dates');setCalendarTab('work');setWorkDayView('tasks')}}/>
      
    </>}
    {section === 'love' && <section className="love-sticker-studio love-cards-studio" id="love-sticker-studio" dir={language==='fa'?'rtl':'ltr'}>
        <div className="sticker-studio-heading sticker-studio-heading-compact"><h4>{tr('هدیه‌های عاشقانه','Love Gifts')}</h4></div><SectionArt kind="gifts"/>
        <div className="love-subtabs" role="tablist" aria-label={tr('بخش‌های کارت‌های عشق','Love card sections')}>
          <button type="button" role="tab" aria-selected={loveTab==='cards'} className={'love-subtab'+(loveTab==='cards'?' active':'')} onClick={()=>setLoveTab('cards')}>💗 {tr('کارت‌ها','Cards')}</button>
          <button type="button" role="tab" aria-selected={loveTab==='vault'} className={'love-subtab'+(loveTab==='vault'?' active':'')} onClick={()=>setLoveTab('vault')}>🔒 {tr('استیکرها','Stickers')}</button>
          <button type="button" role="tab" aria-selected={loveTab==='gift'} className={'love-subtab'+(loveTab==='gift'?' active':'')} onClick={()=>setLoveTab('gift')}>{tr('کارت سورپرایز 🎁','Surprise card 🎁')}</button>
        </div>
        {loveTab==='gift' && <div className="surprise-card-section">{(() => { const gift = giftOptionsList.find(o => o.id === giftStickerId) ?? giftOptionsList[0]; return <>
        <div className="sticker-gift-head"><span>{tr('کارت سورپرایز 🎁','Surprise card 🎁')}</span><button type="button" className={'gift-edit-toggle'+(giftEditMode?' active':'')} aria-pressed={giftEditMode} onClick={()=>{setGiftEditMode(v=>!v);setGiftForm(null)}}>✏️ {giftEditMode?tr('تمام شد','Done'):tr('ویرایش گزینه‌ها','Edit options')}</button></div>
        {giftOptionsList.length===0?<div className="gift-empty"><p>{tr('همه‌ی گزینه‌ها حذف شده‌اند.','All options are deleted.')}</p><button type="button" className="gift-restore" onClick={restoreGiftDefaults}>↩️ {tr('برگرداندن گزینه‌های پیش‌فرض','Restore default options')}</button></div>:<>
        <div className="sticker-gift-chooser" role="group" aria-label={tr('انتخاب کارت سورپرایز','Choose the surprise card')}>
          {giftOptionsList.map(st=><span key={st.id} className={'sticker-gift-chip'+(gift&&gift.id===st.id?' active':'')}><button type="button" className="sticker-gift-option" aria-pressed={!!gift&&gift.id===st.id} onClick={()=>{setGiftStickerId(st.id);setGiftRevealed(false)}}>{st.emoji} {language==='fa'?st.labelFa:st.labelEn}</button>{giftEditMode&&<OverflowMenu id={'gift-'+st.id} label={tr('گزینه‌های این سورپرایز','Surprise options')} wrapClassName="gift-chip-menu" buttonClassName="gift-chip-action" iconSize={15}>{(close)=><><button type="button" role="menuitem" onClick={()=>{close();setGiftForm({id:st.id,emoji:st.emoji,label:language==='fa'?st.labelFa:st.labelEn,caption:language==='fa'?st.captionFa:st.captionEn})}}><Pencil size={15}/>{tr('ویرایش','Edit')}</button><button type="button" role="menuitem" className="danger" onClick={()=>{close();deleteGiftOption(st.id,st.custom)}}><Trash2 size={15}/>{tr('حذف','Delete')}</button></>}</OverflowMenu>}</span>)}
        </div>
        {giftEditMode&&<div className="gift-edit-bar"><button type="button" className="gift-add" onClick={()=>setGiftForm({id:null,emoji:'🎁💗',label:'',caption:''})}>＋ {tr('افزودن سورپرایز','Add a surprise')}</button><button type="button" className="gift-restore" onClick={restoreGiftDefaults}>↩️ {tr('برگرداندن پیش‌فرض‌ها','Restore defaults')}</button></div>}
        {giftForm&&<div className="gift-form">
          <label>{tr('ایموجی','Emoji')}<input value={giftForm.emoji} maxLength={12} onChange={e=>setGiftForm({...giftForm,emoji:e.target.value})} aria-label={tr('ایموجی سورپرایز','Surprise emoji')}/></label>
          <label>{tr('نام سورپرایز','Surprise name')}<input value={giftForm.label} maxLength={60} onChange={e=>setGiftForm({...giftForm,label:e.target.value})} placeholder={tr('مثلاً چای و شعرخوانی دونفره','e.g. Tea and poetry together')} aria-label={tr('نام سورپرایز','Surprise name')}/></label>
          <label className="gift-form-caption">{tr('متن روی کارت (اختیاری)','Card text (optional)')}<textarea value={giftForm.caption} maxLength={180} rows={2} onChange={e=>setGiftForm({...giftForm,caption:e.target.value})} placeholder={tr('وقتی کارت باز شود چه بنویسد؟','What should the opened card say?')} aria-label={tr('متن روی کارت','Card text')}/></label>
          <div className="gift-form-actions"><button type="button" className="gift-save" disabled={!giftForm.label.trim()} onClick={saveGiftOption}>{tr('ذخیره','Save')}</button><button type="button" className="gift-cancel" onClick={()=>setGiftForm(null)}>{tr('لغو','Cancel')}</button></div>
        </div>}
        {gift&&<><button type="button" className={'scratch-gift-card'+(giftRevealed?' is-revealed':'')} aria-expanded={giftRevealed} onClick={()=>setGiftRevealed(v=>!v)}>
          <span className="gift-ribbon" aria-hidden="true">♡∞</span>
          <small>{tr('کارت سورپرایز دونفره','A SURPRISE FOR TWO')}</small>
          {giftRevealed && stickerArtUrlFor(gift, profile) && <img className="scratch-gift-img" src={stickerArtUrlFor(gift, profile)} alt={language==='fa'?gift.labelFa:gift.labelEn}/>}<strong>{giftRevealed ? (language==='fa'?gift.captionFa:gift.captionEn) : tr('یک سورپرایز پنهان برای تو 🎁','A hidden surprise for you 🎁')}</strong>
          <em>{tr(profile==='Kimia'?'برای رامین':'برای کیمیا',profile==='Kimia'?'For Ramin':'For Kimia')}{giftRevealed?' · '+tr('با عشق، از طرف '+(profile==='Kimia'?'کیمیا':'رامین'),'with love from '+(profile==='Kimia'?'Kimia':'Ramin')):''}</em>
          <span className="scratch-hint">{giftRevealed?tr('برای پنهان کردن دوباره لمس کن','Tap to hide again'):tr('برای آشکار شدن پیام لمس کن','Tap to reveal')}</span>
        </button>
        {giftRevealed&&<button type="button" className="sticker-send-gift" onClick={()=>sendSticker(gift.id, language==='fa'?gift.captionFa:gift.captionEn, true)}>{tr('🎁 فرستادن این سورپرایز برای '+(profile==='Kimia'?'رامین':'کیمیا'),'🎁 Send this surprise to '+(profile==='Kimia'?'Ramin':'Kimia'))}</button>}</>}
        </>}
        </> })()}</div>}
        {loveTab==='vault' && <div className="sticker-vault">
          <div className="sticker-vault-head"><strong>🔒 {tr('صندوقچه‌ی خصوصی استیکرها','Private sticker vault')}</strong><span>{vaultCount ? tr(`${vaultCount.toLocaleString('fa-IR')} استیکر روی این گوشی` ,`${vaultCount} stickers on this phone`) : tr('هنوز استیکری روی این گوشی نیست','No stickers on this phone yet')}</span></div>
          <p>{tr('کتابخانه‌ی استیکرها فقط روی همین گوشی است. هر استیکری را که بفرستی، عکس سبک‌شده‌اش مثل عکس همراهش برای همسرت می‌رود و به کتابخانه‌ی او هم اضافه می‌شود؛ هیچ تصویری وارد سایت یا فضای عمومی نمی‌شود.','The sticker library lives only on this phone. When you send a sticker, its slimmed image travels with it like a photo and joins your partner’s library too; no image ever enters the public site.')}</p>
          {pendingStickerHashes.length>0&&<p className="sticker-vault-steps" role="status">{tr('در حال فرستادن عکس استیکر… با وصل‌شدن اینترنت خودش می‌رود.','Sending sticker photo… it will go by itself once online.')} <button type="button" className="sticker-vault-btn soft" onClick={()=>runStickerPhotoRef.current()}>{tr('تلاش دوباره','Retry')}</button></p>}
          <div className="sticker-vault-actions">
            <label className="sticker-vault-btn">{vaultBusy ? tr('در حال انجام…','Working…') : tr('📦 انتخاب فایل پک','📦 Choose pack file')}<input type="file" accept=".zip,application/zip" disabled={vaultBusy} onChange={e=>{void handleVaultImport(e.target.files,'pack');e.currentTarget.value=''}}/></label>
            <label className="sticker-vault-btn soft">{tr('🖼️ انتخاب عکس‌ها','🖼️ Choose images')}<input type="file" accept="image/*" multiple disabled={vaultBusy} onChange={e=>{void handleVaultImport(e.target.files,'images');e.currentTarget.value=''}}/></label>
            <button type="button" className="sticker-vault-btn soft" disabled={vaultBusy||!vaultCount} onClick={()=>void handleVaultExport()}>{tr('ساختن پشتیبان خصوصی پک','Export private backup pack')}</button>
          </div>
          {vaultNotice&&<p className="sticker-vault-notice" role="status">{vaultNotice}</p>}
          {renderKimiaArtPicker()}{renderRaminArtPicker()}
        </div>}
        {loveTab==='cards' && <>
        <div className="sticker-section-tabs" role="tablist" aria-label={tr('بخش فرستنده‌ی کارت‌ها','Card sender sections')}>
          {STICKER_SECTIONS.map(sec=><button type="button" role="tab" key={sec.id} aria-selected={stickerSection===sec.id} className={'sticker-section-tab section-'+sec.id.toLowerCase()+(stickerSection===sec.id?' active':'')} onClick={()=>{setStickerSection(sec.id);setSelectedStickerId(null)}}>{sec.emoji} {language==='fa'?sec.fa:sec.en}</button>)}
        </div>
        {stickerSection==='both' && <p className="sticker-shared-note">{tr('💗 استیکر دونفره بعداً ساخته می‌شود.','💗 The couple sticker will be made later.')}</p>}
        {(stickerSection==='Kimia' || (stickerSection==='both' && profile==='Kimia')) ? (hasKimiaArt ? renderKimiaArtPicker() : <div className="sticker-art-import-hint"><span>{tr('استیکرهای کیمیا روی این گوشی نیستند؛ از تب استیکرها واردشان کن.','Kimia’s stickers are not on this phone; import them from the Stickers tab.')}</span><button type="button" onClick={()=>setLoveTab('vault')}>{tr('تب استیکرها','Stickers tab')}</button></div>) : null}
        {(stickerSection==='Ramin' || (stickerSection==='both' && profile==='Ramin')) ? (hasRaminArt ? renderRaminArtPicker() : <div className="sticker-art-import-hint sticker-art-import-hint-ramin"><span>{tr('استیکرهای رامین روی این گوشی نیستند؛ از تب استیکرها واردشان کن.','Ramin’s stickers are not on this phone; import them from the Stickers tab.')}</span></div>) : null}
        {renderStickerTextEditor()}
                {(() => { const favChips = stickerFavorites.map(id=>stickerDef(id)).filter((st): st is StickerDef => !!st).slice(0,8); const recentChips = stickerRecent.map(id=>stickerDef(id)).filter((st): st is StickerDef => !!st).slice(0,6); return (favChips.length||recentChips.length) ? <div className="ready-card-rows">
          {favChips.length>0&&<div className="ready-card-row"><small>⭐ {tr('علاقه‌مندی‌های ما','Our favorites')}</small><div>{favChips.map(st=><button type="button" key={st.id} aria-label={language==='fa'?st.captionFa:st.captionEn} onClick={()=>{setStickerSection(st.owner);setSelectedStickerId(st.id);setStickerCaption(language==='fa'?st.captionFa:st.captionEn)}}>{st.emoji} {language==='fa'?st.captionFa:st.captionEn}</button>)}</div></div>}
          {recentChips.length>0&&<div className="ready-card-row"><small>🕘 {tr('تازه استفاده‌شده','Recently used')}</small><div>{recentChips.map(st=><button type="button" key={st.id} aria-label={language==='fa'?st.captionFa:st.captionEn} onClick={()=>{setStickerSection(st.owner);setSelectedStickerId(st.id);setStickerCaption(language==='fa'?st.captionFa:st.captionEn)}}>{st.emoji} {language==='fa'?st.captionFa:st.captionEn}</button>)}</div></div>}
        </div> : null })()}
        {(() => { const readyIds = new Set(readyCardsInSection(stickerSection).map(c=>c.id)); const customIds = new Set((data.customLoveCards ?? []).filter(c=>c.owner===stickerSection).map(c=>c.id)); const visible = stickersInSection(allStickers, stickerSection).filter(st=>readyIds.has(st.id)||customIds.has(st.id)); return visible.length ? <div className="sticker-grid">
          {visible.map(st=>{ const fav = stickerFavorites.includes(st.id); const artUrl = stickerArtUrlFor(st, sectionSender(stickerSection)); return <div key={st.id} className={'sticker-tile owner-'+st.owner.toLowerCase()+(artUrl?' has-sticker':'')+(selectedStickerId===st.id?' selected':'')}>
            <button type="button" className="sticker-tile-main" aria-pressed={selectedStickerId===st.id} aria-label={(language==='fa'?st.labelFa:st.labelEn)+' — '+tr('انتخاب برای فرستادن','select to send')} onClick={()=>{setSelectedStickerId(st.id);setStickerCaption(language==='fa'?st.captionFa:st.captionEn)}}>
              {artUrl ? <img className="sticker-tile-img" src={artUrl} alt={language==='fa'?st.labelFa:st.labelEn}/> : <span className="sticker-tile-emoji" aria-hidden="true">{st.emoji}</span>}
              <small className="sticker-tile-caption">{language==='fa'?st.captionFa:st.captionEn}</small>
            </button>
            <OverflowMenu id={'sticker-'+st.id} label={tr('گزینه‌های استیکر ','Sticker options ')+(language==='fa'?st.labelFa:st.labelEn)} wrapClassName="sticker-edit-text" buttonClassName="sticker-edit-menu-button" iconSize={16}>{(close)=><button type="button" role="menuitem" onClick={()=>{close();openStickerTextEditor(st)}}><Pencil size={15}/>{tr('ویرایش متن زیر استیکر','Edit text under sticker')}</button>}</OverflowMenu>
            <button type="button" className={'sticker-fav'+(fav?' active':'')} aria-pressed={fav} aria-label={tr(fav?'حذف از علاقه‌مندی‌ها':'افزودن به علاقه‌مندی‌ها',fav?'Remove from favorites':'Add to favorites')} onClick={()=>setStickerFavorites(old=>fav?old.filter(id=>id!==st.id):[...old,st.id])}>{fav?'⭐':'☆'}</button>
          </div> })}
        </div> : <p className="sticker-empty">{tr('هنوز کارتی نیست؛ با «ساخت کارت تازه» بساز ✨','No cards yet; make one with “Make a new card” ✨')}</p> })()}
        {selectedStickerId && (() => { const st = stickerDef(selectedStickerId); if (!st) return null; const artId = stickerArtIdFor(st, st.owner==='both' ? profile : st.owner); const artUrl = artId ? vaultUrls[artId] : undefined; return <div className="sticker-composer">
          <div className="sticker-composer-head">
            <OverflowMenu id="sticker-composer-menu" label={tr('گزینه‌های این استیکر','This sticker’s options')} wrapClassName="sticker-composer-menu" buttonClassName="sticker-composer-menu-button" iconSize={17}>{(close)=><><button type="button" role="menuitem" onClick={()=>{close();openStickerTextEditor(st)}}><Pencil size={15}/>{tr('ویرایش متن زیر استیکر','Edit text under sticker')}</button>{artId&&<button type="button" role="menuitem" className="danger" onClick={()=>{close();void handleVaultDelete(artId)}}><Trash2 size={15}/>{tr('حذف این استیکر از این گوشی','Delete this sticker from this phone')}</button>}</>}</OverflowMenu><button type="button" className="sticker-composer-close" aria-label={tr('بستن','Close')} onClick={()=>setSelectedStickerId(null)}>×</button></div>
          <figure className="sticker-composer-preview">
            {artUrl ? <img className="sticker-composer-preview-img" src={artUrl} alt=""/> : <span className="sticker-composer-preview-emoji" aria-hidden="true">{st.emoji}</span>}
            <figcaption className="sticker-composer-preview-caption">{stickerCaption.trim()||(language==='fa'?st.captionFa:st.captionEn)}</figcaption>
          </figure>
          <label className="sticker-caption-label">{tr('جمله‌ی تو زیر استیکر','Your words under the sticker')}
            <input value={stickerCaption} onChange={e=>setStickerCaption(e.target.value)} maxLength={140} placeholder={tr('جمله‌ات رو زیر استیکر بنویس…','Write your words under the sticker…')}/></label>
                    <div className="sticker-composer-actions">
            <button type="button" className="sticker-action-send" disabled={!stickerCaption.trim()} onClick={()=>{sendSticker(st.id, stickerCaption.trim(), false, { artId: artId ?? undefined, owner: st.owner });setSelectedStickerId(null);setStickerCaption('');setSection('home')}}>{tr('💗 فرستادن در اپ','💗 Send in app')}</button>
            <button type="button" className="sticker-action-soft" onClick={()=>{void navigator.clipboard?.writeText(stickerCaption);setSyncNotice(tr('متن کارت کپی شد ✓','Card text copied ✓'))}}>{tr('کپی متن','Copy text')}</button>
            <button type="button" className="sticker-action-soft" onClick={async ()=>{ const url=artUrl; if (url && navigator.share) { try { const blob=await (await fetch(url)).blob(); const file=new File([blob], (artId ?? st.id)+'.'+(blob.type==='image/webp'?'webp':'png'), {type:blob.type}); if (navigator.canShare?.({files:[file]})) { await navigator.share({files:[file], text:stickerCaption}); return } } catch { /* fall through */ } } if (navigator.share) { void navigator.share({ text: stickerCaption }).catch(()=>{}) } else { void navigator.clipboard?.writeText(stickerCaption); setSyncNotice(tr('متن کارت کپی شد ✓','Card text copied ✓')) } }}>{tr('اشتراک‌گذاری','Share')}</button>
                      </div>
        </div> })()}
        {(data.stickerSends??[]).length>0&&<div className="sticker-recent"><h5>{tr('آخرین کارت‌های عشق','Latest love cards')}</h5>
          {(data.stickerSends??[]).slice(0,3).map(send=>{ const st=stickerDef(send.stickerId); const artUrl = sendArtUrl(send); return <p key={send.id} className={'sticker-recent-row author-'+send.author.toLowerCase()}>{artUrl ? <img className="sticker-recent-img" src={artUrl} alt=""/> : <span aria-hidden="true">{st?.emoji??'💗'}</span>}<span>{send.caption}{!artUrl&&<small className="sticker-missing-note">{send.imageHash ? tr('در حال رسیدن عکس استیکر…','Sticker photo on its way…') : tr('عکس این استیکر روی این گوشی نیست','Sticker photo not on this phone')}</small>}</span><small>{send.author==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')} · {relativeActivityTime(send.createdAt,language)}</small></p> })}
        </div>}
        <button type="button" className="builder-open-button" aria-expanded={builderOpen} aria-controls="card-builder" onClick={()=>{const next=!builderOpen;setBuilderOpen(next);if(next)window.setTimeout(()=>document.getElementById('card-builder')?.scrollIntoView({behavior:'smooth',block:'start'}),60)}}>{builderOpen?tr('بستن ساخت کارت','Close card maker'):tr('ساخت کارت تازه ✨','Make a new card ✨')}</button>
        </>}

        {loveTab==='cards' && builderOpen && <div className="card-builder" id="card-builder">
          <div className="builder-step"><strong>۱ · {tr('کارت از طرف کیست؟','Who is the card from?')}</strong>
            <div className="sticker-section-tabs" role="tablist" aria-label={tr('فرستنده‌ی کارت','Card sender')}>
              {STICKER_SECTIONS.map(sec=><button type="button" role="tab" key={sec.id} aria-selected={builderOwner===sec.id} className={'sticker-section-tab section-'+sec.id.toLowerCase()+(builderOwner===sec.id?' active':'')} onClick={()=>{setBuilderOwner(sec.id);setBuilderBackground(sec.id==='Kimia'?'kimia-pink':sec.id==='Ramin'?'ramin-sky':'both-love')}}>{sec.emoji} {sec.id==='both'?tr('مشترک','Shared'):language==='fa'?sec.fa.replace('کارت‌های ',''):sec.en.replace('’s cards','')}</button>)}
            </div>
            {builderOwner==='both' && <p className="sticker-shared-note">{tr('💗 استیکر دونفره بعداً ساخته می‌شود.','💗 The couple sticker will be made later.')}</p>}
          </div>
          <div className="builder-step"><strong>۲ · {tr('استیکر را انتخاب کن','Choose the sticker')}</strong>
            {(builderOwner==='Kimia'||(builderOwner==='both'&&profile==='Kimia')) ? renderKimiaArtPicker() : renderRaminArtPicker()}
            <div className="builder-moods" role="group" aria-label={tr('حالت استیکر','Sticker mood')}>
              {BUILDER_MOODS.map(m=>{ const artId=builderArtId(builderOwner,m.id); const url=artId?vaultUrls[artId]:undefined; return <button type="button" key={m.id} aria-pressed={builderMood===m.id} className={'builder-mood'+(builderMood===m.id?' active':'')} onClick={()=>setBuilderMood(m.id)}>{url?<img src={url} alt=""/>:<span aria-hidden="true">{m.emoji}</span>}<small>{language==='fa'?m.fa:m.en}</small></button> })}
            </div>
            {!builderArtId(builderOwner,builderMood) && <p className="builder-missing">{tr('این استیکر روی این گوشی نیست؛ فعلاً ایموجی دیده می‌شود.','This sticker is not on this phone; an emoji shows for now.')}</p>}
          </div>
          <div className="builder-step"><strong>۳ · {tr('متن زیر استیکر','Text under the sticker')}</strong>
            <div className="builder-texts">
              {BUILDER_TEXTS.map(t=><button type="button" key={t.fa} className={builderText===(language==='fa'?t.fa:t.en)?'active':''} onClick={()=>setBuilderText(language==='fa'?t.fa:t.en)}>{language==='fa'?t.fa:t.en}</button>)}
              {(data.savedCardTexts ?? []).slice(0,8).map(t=><button type="button" key={t.id} className={'saved'+(builderText===t.text?' active':'')} onClick={()=>setBuilderText(t.text)}>💾 {t.text}</button>)}
            </div>
            <textarea className="builder-text-input" value={builderText} maxLength={180} rows={2} onChange={e=>setBuilderText(e.target.value)} placeholder={tr('یا متن دلخواهت را اینجا بنویس…','Or write your own text here…')} aria-label={tr('متن دلخواه زیر استیکر','Your text under the sticker')}/>
            <button type="button" className="builder-save-text" disabled={!builderCaption} onClick={saveBuilderText}>💾 {tr('ذخیره‌ی این متن برای بعد','Save this text for later')}</button>
          </div>
          <div className="builder-step"><strong>۴ · {tr('رنگ کارت','Card color')}</strong>
            <div className="builder-backgrounds" role="group" aria-label={tr('رنگ پس‌زمینه‌ی کارت','Card background color')}>
              {backgroundsFor(builderOwner).map(bg=><button type="button" key={bg.id} aria-pressed={builderBackground===bg.id} className={builderBackground===bg.id?'active':''} style={{background:bg.css}} onClick={()=>setBuilderBackground(bg.id)}><span>{language==='fa'?bg.fa:bg.en}</span></button>)}
            </div>
          </div>
          <div className="builder-step"><strong>۵ · {tr('پیش‌نمایش و ارسال','Preview & send')}</strong>
            <figure className="builder-preview" style={{background:cardBackground(builderBackground).css}}>
              {(() => { const artId=builderArtId(builderOwner,builderMood); const url=artId?vaultUrls[artId]:undefined; return url?<img src={url} alt=""/>:<span className="builder-preview-emoji" aria-hidden="true">{BUILDER_MOODS.find(m=>m.id===builderMood)?.emoji}</span> })()}
              <figcaption>{builderCaption||tr('متنت اینجا، زیر استیکر، دیده می‌شود…','Your text will appear here, under the sticker…')}</figcaption>
            </figure>
            <div className="builder-actions">
              <button type="button" className="builder-send" disabled={!builderCaption} onClick={()=>saveBuilderCard(true)}>💗 {tr('ارسال برای '+(profile==='Kimia'?'رامین':'کیمیا'),'Send to '+(profile==='Kimia'?'Ramin':'Kimia'))}</button>
              <button type="button" disabled={!builderCaption} onClick={()=>saveBuilderCard(false)}>⭐ {tr('ذخیره در علاقه‌مندی‌ها','Save to favorites')}</button>
              <button type="button" onClick={resetBuilder}>✨ {tr('ساخت کارت تازه','Make a new card')}</button>
            </div>
          </div>
        </div>}
      </section>}
    {section === 'mood' && <section className="content-card mood-dashboard mood-unified">
      <SectionArt kind="mood"/><div className="mood-dashboard-heading"><div><h3>{tr('حال دل ما','Our Hearts')}</h3><p className="muted">{tr('حال هر دو نفرمان، کنار هم و در یک بخش 💗🩵','Both of our moods, side by side in one place 💗🩵')}</p></div><span>♡</span></div>
      {isKimia && carePhaseInfo.phase!=='none' && <p className="mood-care-line" role="status">💗 {careMessageForKimia(carePhaseInfo.phase, language, careDaySeed)}</p>}
      {!isKimia && careShare?.shareCycle && careShare.phase!=='none' && <p className="mood-care-line" role="status">💗 {tr('کیمیا این روزها بیشتر از همیشه به مهربانی تو نیاز دارد؛ به یک پیام، یک لبخند و حسِ «کنارتم».','These days Kimia needs your kindness more than ever; a message, a smile, and the feeling of “I’m here for you.”')}</p>}
      {renderSupportMessages()}
      <div className="mood-top-cards">
        {(['Kimia','Ramin'] as const).map(owner=>{const card=moodCardData(owner);const color=owner==='Kimia'?'kimia':'ramin';const partnerName=owner==='Kimia'?tr('رامین','Ramin'):tr('کیمیا','Kimia');return <article key={owner} className={'personal-mood-card mood-top-card '+color+(owner===profile?' is-mine':'')}>
          <div className="personal-mood-head"><span className="person-dot"/><strong>{owner==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}{owner===profile?' · '+tr('من','me'):''}</strong><small>{card.record?formatMoodDate(card.record.updatedAt||card.record.createdAt,language):tr('هنوز ثبت نشده','No check-in yet')}</small></div>
          {card.record||card.fields.careFeelings.length?<>
            <div className="mood-current"><span className="mood-sticker mood-sticker-current">{card.record?.emoji||'💗'}</span><div><b>{card.labels.length?card.labels.map(label=>language==='fa'?label:(MOOD_OPTIONS.find(m=>m.label===label)?.en??label)).join(language==='fa'?'، ':', '):card.fields.careFeelings.join('، ')}</b>{card.labels.length>0&&card.fields.careFeelings.length>0&&<small>{card.fields.careFeelings.join('، ')}</small>}<small>{card.record?.note||tr('بدون یادداشت','No note')}</small></div></div>
            <div className="mood-top-meta">
              {card.fields.energyLevel&&<span>{tr('انرژی: ','Energy: ')}<b>{energyLabelOfLevel(card.fields.energyLevel,language)}</b></span>}
              {(card.fields.needs.length>0||card.fields.wish)&&<span>{tr('امروز از ','Today, from ')}{partnerName}{tr(' لازم دارد: ',' needs: ')}<b>{[...card.fields.needs,card.fields.wish].filter(Boolean).join('، ')}</b></span>}
              {card.fields.helps.length>0&&<span>{tr('انرژی می‌گیرد از: ','Energized by: ')}<b>{card.fields.helps.join('، ')}</b></span>}
              <span className={card.isToday?'partner-checked-today':''}>{card.isToday?'● '+tr('امروز ثبت شده','Checked in today'):tr('آخرین وضعیت ثبت‌شده','Latest shared status')}</span>
            </div>
          </>:<p className="muted mood-top-empty">{owner===profile?tr('هنوز حالی ثبت نکرده‌ای؛ پایین همین‌جا ثبتش کن 🌸','No check-in yet; add yours right below 🌸'):tr('هنوز حالی ثبت نشده است.','No mood shared yet.')}</p>}
        </article>})}
      </div>
      <section id="care-log-home" className={'care-card care-log-card mood-unified-form mood-form-'+profile.toLowerCase()} aria-label={tr('ثبت حال امروز','Save today’s feelings')}>
        <h4>{tr('ثبت حال امروز 💗','Today’s feelings 💗')}</h4>
        <b>{tr('الان چه حسی داری؟','How do you feel right now?')}</b>
        <button type="button" className="mood-sticker-open" aria-expanded={stickerPanelOpen} aria-controls="mood-sticker-panel" onClick={()=>setStickerPanelOpen(open=>!open)}>
          <span className="mood-sticker-open-icons" aria-hidden="true">{(moodLabels[profile]||[]).length?(moodLabels[profile]||[]).map(label=>MOOD_OPTIONS.find(m=>m.label===label)?.emoji||'💗').join(' '):'😊 😍 🥺'}</span>
          <span>{tr('انتخاب حس با استیکر','Choose feelings with stickers')}{(moodLabels[profile]||[]).length>0&&<small> · {(moodLabels[profile]||[]).length} {tr('حس انتخاب شده','selected')}</small>}</span>
          <span aria-hidden="true">{stickerPanelOpen?'⌃':'⌄'}</span>
        </button>
        {(moodLabels[profile]||[]).length>0&&<div className="care-selected-chips mood-selected-chips" aria-label={tr('حس‌های انتخاب‌شده','Selected feelings')}>{(moodLabels[profile]||[]).map(label=>{const option=MOOD_OPTIONS.find(m=>m.label===label);return <button type="button" key={label} className="care-selected-chip" aria-label={tr('حذف ','Remove ')+label} onClick={()=>{setMoodFormDirty(true);setMoodLabels(old=>({...old,[profile]:(old[profile]||[]).filter(item=>item!==label)}))}}>{option?.emoji} {language==='fa'?label:(option?.en??label)}<X size={13}/></button>})}</div>}
        {moodCareFeelings.length>0&&<div className="care-selected-chips mood-selected-chips" aria-label={tr('حس‌های متنی قبلی','Earlier written feelings')}>{moodCareFeelings.map(f=><button type="button" key={f} className="care-selected-chip mood-legacy-chip" aria-label={tr('حذف ','Remove ')+f} onClick={()=>{setMoodFormDirty(true);setMoodCareFeelings(old=>old.filter(item=>item!==f))}}>{f}<X size={13}/></button>)}</div>}
        {stickerPanelOpen&&<div className="mood-sticker-panel" id="mood-sticker-panel">
          <p className="mood-multi-hint">{tr('یک یا چند حس را با هم انتخاب کن؛ با زدن دوباره حذف می‌شود.','Choose one or more feelings together; tap again to remove.')} {(moodLabels[profile]||[]).length>0&&<b>{(moodLabels[profile]||[]).length} {tr('حس انتخاب شده','selected')}</b>}</p>
          <div className="mood-emoji-picker mood-category-grid">{MOOD_OPTIONS.map(m=>{const selected=(moodLabels[profile]||[]).includes(m.label);return <button type="button" className={selected?'selected':''} key={m.label} aria-pressed={selected} onClick={()=>{setMoodFormDirty(true);setMoodLabels(old=>({...old,[profile]:selected?(old[profile]||[]).filter(label=>label!==m.label):[...(old[profile]||[]),m.label]}))}} title={language==='fa'?m.label:m.en}><span className="mood-sticker">{m.emoji}</span><small>{language==='fa'?m.label:m.en}</small>{selected&&<span className="mood-selected-check" aria-hidden="true">✓</span>}</button>})}</div>
          <button type="button" className="soft-button mood-sticker-done" onClick={()=>setStickerPanelOpen(false)}>{tr('تمام شد، برگرد به فرم ✓','Done, back to the form ✓')}</button>
        </div>}
        <b>{tr('انرژی امروزت چطور است؟','Your energy today?')}</b>
        <div className="mood-energy-row" role="radiogroup" aria-label={tr('انرژی امروز','Today’s energy')}>
          {ENERGY_LEVELS.map(item=><button type="button" key={item.level} role="radio" aria-checked={moodEnergy===item.level} className={'mood-energy-step'+(moodEnergy>=item.level&&moodEnergy>0?' filled':'')+(moodEnergy===item.level?' selected':'')} onClick={()=>{setMoodFormDirty(true);setMoodEnergy(moodEnergy===item.level?0:item.level)}}><span className="mood-energy-bar" aria-hidden="true"/><small>{language==='fa'?item.fa:item.en}</small></button>)}
        </div>
        <b>{tr('امروز از ','Today, what do you need from ')}{profile==='Kimia'?tr('رامین','Ramin'):tr('کیمیا','Kimia')}{tr(' چی لازم داری؟','?')}</b>
        <div className="care-chips mood-need-chips">{NEED_OPTIONS.map(option=>{const value=option.fa;return <button type="button" key={value} aria-pressed={moodNeeds.includes(value)} className={'care-chip'+(moodNeeds.includes(value)?' selected':'')} onClick={()=>{setMoodFormDirty(true);setMoodNeeds(old=>toggleSuggestion(old,value))}}>{language==='fa'?option.fa:option.en}</button>})}</div>
        <label className="mood-wish-label"><input type="text" aria-label={tr('نیاز امروز به زبان خودت','Today’s need in your own words')} value={moodWish} maxLength={300} onChange={e=>{setMoodFormDirty(true);setMoodWish(e.target.value.slice(0,300))}} placeholder={tr('یا به زبان خودت بنویس… (اختیاری)','Or write it your way… (optional)')}/></label>
        <b>{tr('چه چیزی به تو انرژی می‌دهد؟','What energizes you?')}</b>
        <div className="care-chips mood-help-chips">{[...new Set([...CARE_HELPS,...moodHelps])].map(f=><button type="button" key={f} aria-pressed={moodHelps.includes(f)} className={'care-chip'+(moodHelps.includes(f)?' selected':'')} onClick={()=>{setMoodFormDirty(true);setMoodHelps(old=>toggleSuggestion(old,f))}}>{f}</button>)}</div>
        <label className="mood-note-label">{tr('یادداشت کوتاه','Short note')}<textarea value={moodNotes[profile]||''} maxLength={300} onChange={e=>{setMoodFormDirty(true);setMoodNotes(old=>({...old,[profile]:e.target.value.slice(0,300)}))}} placeholder={tr('امروز چه خبر است؟','How are you feeling today?')}/></label>
        <div className="care-actions care-log-actions mood-unified-actions">
          <button type="button" className="soft-button care-clear-log" onClick={clearUnifiedMood}>{tr('پاک کردن انتخاب‌های امروز','Clear today’s selections')}</button>
          <button type="button" className={'primary-button mood-today-cta mood-cta-'+profile.toLowerCase()} disabled={!(moodLabels[profile]||[]).length&&!moodEnergy&&!moodNeeds.length&&!moodHelps.length&&!moodCareFeelings.length&&!moodWish.trim()} onClick={saveUnifiedMood}><Plus size={16}/>{tr('ثبت حال من 💗','Save my mood 💗')}</button>
        </div>
        {moodSavedNotice===profile&&<p className="mood-saved-feedback" role="status">{tr('حال شما ثبت شد و در کارت بالای همین بخش دیده می‌شود.','Your mood is saved and shown in the card above.')}</p>}
        {careNotice&&<p className="mood-saved-feedback" role="status">{careNotice}</p>}
        {(moodSavedNotice===profile||!!todayMoodOf(profile))&&<div className="care-actions mood-copy-row"><button type="button" className="soft-button" onClick={copyLovingMoodMessage}>{tr('کپی پیام عاشقانه 💌','Copy loving message 💌')}</button></div>}
      </section>
      <details className="mood-history-details" open={moodHistoryOpen} onToggle={e=>setMoodHistoryOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary><b>{tr('حال‌های قبلی ما','Our earlier moods')}</b><span>{moodRecords.length} {tr('ثبت','entries')}</span><span aria-hidden="true">⌄</span></summary>
        <div className="mood-history mood-history-compact mood-unified-history">
          <div className="mood-history-toolbar"><div><h4>{tr('تاریخچه حال ما','Our mood history')}</h4><small>{tr('ثبت‌های هر دو نفر، تازه‌ترین اول','Both partners’ check-ins, newest first')}</small></div><div className="mood-history-actions"><OverflowMenu id="mood-history-menu" label={tr('گزینه‌های تاریخچه حال','Mood history options')} wrapClassName="mood-history-menu-wrap" buttonClassName="mood-history-menu-button" iconSize={17}>{(close)=><><button type="button" role="menuitem" className="danger" disabled={!selectedMoodIds.some(id=>moodRecords.some(m=>m.id===id&&m.owner===profile))} onClick={()=>{close();deleteSelectedMoods()}}><Trash2 size={15}/>{tr('حذف انتخاب‌شده‌ها','Delete selected')} ({selectedMoodIds.filter(id=>moodRecords.some(m=>m.id===id&&m.owner===profile)).length})</button><button type="button" role="menuitem" className="danger" disabled={!moodRecords.some(m=>m.owner===profile)} onClick={()=>{close();deleteOwnMoodHistory()}}><Trash2 size={15}/>{tr('حذف همه‌ی من','Delete all mine')}</button></>}</OverflowMenu></div></div>
          {moodRecords.length===0?<p className="muted">{tr('هنوز حالی ثبت نشده است.','No mood entries yet.')}</p>:<>{moodRecords.slice().sort((a,b)=>String(b.updatedAt||b.createdAt).localeCompare(String(a.updatedAt||a.createdAt))).slice(0,showAllMoodHistory?moodRecords.length:6).map(m=>{const fields=unifiedFieldsFromRecord(m);return <div id={'activity-mood-'+m.id} className={'mood-history-row '+(m.owner==='Kimia'?'kimia':'ramin')} key={m.id}>
            {m.owner===profile?<input className="mood-history-select" type="checkbox" aria-label={tr('انتخاب برای حذف','Select for deletion')} checked={selectedMoodIds.includes(m.id)} onChange={e=>setSelectedMoodIds(current=>e.target.checked?[...current,m.id]:current.filter(id=>id!==m.id))}/>:<span className="mood-history-spacer"/>}
            <span className="mood-sticker mood-sticker-history">{m.emoji}</span><div><b>{m.owner==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')} · {moodDisplayLabel(m,language)}</b>
            {fields.careFeelings.filter(f=>!moodLabelsOf(m).includes(f)).length>0&&<small>{fields.careFeelings.filter(f=>!moodLabelsOf(m).includes(f)).join('، ')}</small>}
            <small>{[m.note||'—',fields.energyLevel?tr('انرژی: ','Energy: ')+energyLabelOfLevel(fields.energyLevel,language):'',fields.needs.length||fields.wish?tr('لازم داشت: ','Needed: ')+[...fields.needs,fields.wish].filter(Boolean).join('، '):'',fields.helps.length?tr('انرژی گرفت از: ','Energized by: ')+fields.helps.join('، '):''].filter(Boolean).join(' · ')} · {formatMoodDate(m.updatedAt||m.createdAt,language)}</small></div>
            <OverflowMenu id={'mood-'+m.id} label={tr('گزینه‌های این ثبت حال','Options for this mood entry')} wrapClassName="mood-history-menu-wrap" buttonClassName="mood-history-menu-button" iconSize={16}>{(close)=><button type="button" role="menuitem" className="danger" onClick={()=>{close();deleteMood(m.id)}}><Trash2 size={15}/>{tr('حذف از تاریخچه مشترک','Delete from shared history')}</button>}</OverflowMenu>
          </div>})}
          {moodRecords.length>6&&<button type="button" className="mood-history-toggle" onClick={()=>setShowAllMoodHistory(v=>!v)}>{showAllMoodHistory?tr('نمایش کمتر','Show less'):tr('مشاهده همه','View all')} <span>{showAllMoodHistory?'⌃':'⌄'}</span></button>}</>}
        </div>
      </details>
      <details className="mood-history-details mood-relationship-details">
        <summary><b>{tr('روند حال رابطه ما','Our relationship trend')}</b><span aria-hidden="true">⌄</span></summary>
        <section className="relationship-card relationship-engine">
        <div className="relationship-heading"><div><h3>{tr('حال رابطه ما','Our relationship mood')}</h3><p>{tr('از روند حال هر دوی شما؛ بدون ثبت دستی و جداگانه','Based on both of your mood check-ins')}</p></div><Heart size={23}/></div>
        <div className="relationship-range relationship-period-tabs" role="tablist" aria-label={tr('بازه محاسبه','Calculation period')}>
          {([{id:'day',fa:'روزانه',en:'Day'},{id:'week',fa:'هفتگی',en:'Week'},{id:'month',fa:'ماهانه',en:'Month'},{id:'year',fa:'سالانه',en:'Year'}] as const).map(item=><button type="button" role="tab" aria-selected={relationshipView===item.id} className={relationshipView===item.id?'active':''} key={item.id} onClick={()=>setRelationshipView(item.id)}>{tr(item.fa,item.en)}</button>)}
        </div>
        {(()=>{const range=moodPeriodRange(relationshipView);const prior=moodPeriodRange(relationshipView,-1);const current=summarizeMoodRange(moodRecords,range);const previous=summarizeMoodRange(moodRecords,prior);const labels:Record<string,string>={day:tr('امروز','Today'),week:tr('این هفته','This week'),month:tr('این ماه','This month'),year:tr('امسال','This year')};const people=current.map((p,i)=>({...p,delta:p.score===null||previous[i].score===null?null:p.score-previous[i].score}));const both=people.every(p=>p.score!==null);const joint=both?Math.round(people.reduce((sum,p)=>sum+(p.score??0),0)/2):null;const word=(score:number|null)=>score===null?tr('بدون داده','No data'):score>=80?tr('بسیار خوب','Very good'):score>=60?tr('خوب','Good'):score>=40?tr('متوسط','Mixed'):score>=20?tr('نیازمند مراقبت','Needs care'):tr('دوره دشوار','Difficult');const trend=(delta:number|null)=>delta===null?tr('داده کافی برای مقایسه نیست','Not enough data to compare'):delta>5?tr('رو به بهتر شدن','Improving'):delta< -5?tr('کمی دشوارتر از قبل','More difficult than before'):tr('تقریباً ثابت','Mostly steady');return <div className="relationship-period-summary">
          <div className="relationship-period-top"><span>{labels[relationshipView]}</span><small>{tr('امتیاز مشترک میانگین حال هر دوی شماست و امتیاز هر ثبت میانگین حس‌های انتخاب‌شده‌ی همان ثبت است؛ در هر روز فقط آخرین ثبت هر نفر حساب می‌شود و روزهای بدون ثبت صفر نمی‌شوند. دلتنگِ آغوشتم حس عاشقانه است و امتیاز را پایین نمی‌کشد.','The shared score averages both of you and each check-in averages its selected feelings; only each person’s latest check-in per day counts and unrecorded days are not zero. Missing a hug is a loving feeling and does not pull the score down.')}</small></div>
          <div className="relationship-joint-score">{joint===null?<><strong>—</strong><span>{tr('امتیاز مشترک هنوز قابل محاسبه نیست','A shared score is not available yet')}</span></>:<><strong>{joint}<small>/۱۰۰</small></strong><span>{tr('امتیاز مشترک','Shared score')} · {word(joint)}</span></>}</div>
          <div className="relationship-person-summaries">{people.map(p=><article className={'relationship-person-summary '+(p.owner==='Kimia'?'kimia':'ramin')} key={p.owner}><div className="relationship-person-name"><b>{p.owner==='Kimia'?'💗 کیمیا':'💙 رامین'}</b><strong>{p.score===null?'—':p.score+'/100'}</strong></div><div className="relationship-score-track"><i style={{width:(p.score??0)+'%'}}/></div><div className="relationship-person-meta"><span>{word(p.score)}</span><span>{p.days} {tr('روز دارای ثبت','days checked in')}</span></div><small className="relationship-trend">{trend(p.delta)}{p.delta===null?'':' · '+(p.delta>0?'+':'')+p.delta}</small></article>)}</div>
          <div className="relationship-trend-panel"><div className="relationship-trend-title"><b>{tr('روند تغییرات حال','Mood trend')}</b><small>{relationshipView==='day'?tr('در طول امروز','Across today'):relationshipView==='week'?tr('روزهای هفته','Days of the week'):relationshipView==='month'?tr('روزهای ماه','Days of the month'):tr('ماه‌های سال','Months of the year')}</small></div><MoodTrendChart records={moodRecords} view={relationshipView} language={language}/></div>
          {!both&&<p className="relationship-data-note">{people.every(p=>p.score===null)?tr('در این بازه هنوز هیچ ثبت حالی وجود ندارد؛ با ثبت حال توسط هر دو نفر، امتیاز مشترک نمایش داده می‌شود.','There are no check-ins in this period. A shared score appears once both partners have checked in.'):tr('اطلاعات این بازه کامل نیست؛ امتیاز مشترک تا زمان ثبت حال هر دو نفر نمایش داده نمی‌شود.','This period has incomplete data. The shared score stays hidden until both partners have checked in.')}</p>}
        </div>})()}
      </section>
      </details>
    </section>}

    {section === 'fun' && <section className="content-card couple-fun">
<SectionArt kind="fun"/><div className="fun-hero fun-hero-compact"><span className="fun-hero-icon"><Dices size={25}/></span><div><span className="eyebrow">PLAY · TALK · FALL IN LOVE AGAIN</span><h3>{tr('بازی و سرگرمی','Games & Fun')}</h3><p>{tr('هر روز یک بهانه تازه برای خندیدن، شناختن و نزدیک‌تر شدن.','A new reason every day to laugh, learn and feel closer.')}</p></div></div>
<div className="fun-main-tabs" role="tablist" aria-label={tr('بخش‌های سرگرمی','Fun sections')}>
<button type="button" role="tab" aria-selected={funTab==='quiz'} className={'quiz-tab'+(funTab==='quiz'?' active':'')} onClick={()=>setFunTab('quiz')}><Gamepad2 size={17}/>{tr('بهتر بشناسیم','Know each other')}</button>
<button type="button" role="tab" aria-selected={funTab==='wheel'} className={'wheel-tab'+(funTab==='wheel'?' active':'')} onClick={()=>setFunTab('wheel')}><Dices size={17}/>{tr('گردونه شانس','Lucky wheel')}</button>
<button type="button" role="tab" aria-selected={funTab==='dispute'} className={'dispute-tab'+(funTab==='dispute'?' active':'')} onClick={()=>setFunTab('dispute')}><Heart size={17}/>{tr('آشتی و گفت‌وگو','Peace & Talk')}</button></div>
{funTab==='wheel' && <section className="wheel-section wheel-tab-panel">
<div className="wheel-category-tabs"><button className={wheelCategory==='surprise'?'active':''} onClick={()=>{setWheelCategory('surprise');setWheelResult('')}}>{tr('بامزه و سوپرایز','Fun & surprise')}</button><button className={wheelCategory==='decision'?'active':''} onClick={()=>{setWheelCategory('decision');setWheelResult('')}}>{tr('تصمیم‌گیری','Decision')}</button></div>
<div className="wheel-stage"><div className="wheel-pointer">▼</div><WheelGraphic items={(data.wheelItems??[]).filter(x=>x.category===wheelCategory)} spinning={wheelSpinning} rotation={wheelRotation}/></div>
{<div className="wheel-legend">{(data.wheelItems??[]).filter(x=>x.category===wheelCategory).map((item,i)=><span key={item.id}><i style={{background:wheelColor(i,(data.wheelItems??[]).filter(x=>x.category===wheelCategory).length).fill}}/>{item.text}</span>)}</div>}<button className="primary-button wheel-spin-button" disabled={wheelSpinning||(data.wheelItems??[]).filter(x=>x.category===wheelCategory).length===0} onClick={()=>{const items=(data.wheelItems??[]).filter(x=>x.category===wheelCategory);if(!items.length)return;setWheelSpinning(true);setWheelResult('');const index=Math.floor(Math.random()*items.length);setWheelRotation(v=>v+1440+Math.floor(Math.random()*360)+index*360/items.length);window.setTimeout(()=>{setWheelResult(items[index].text);setWheelSpinning(false)},2200)}}><RotateCw size={17}/>{wheelSpinning?tr('در حال چرخش…','Spinning…'):tr('بچرخون ببینیم چی می‌شه!','Spin it!')}</button>
{wheelResult&&<div className="wheel-result"><span>🎉</span><strong>{wheelResult}</strong><small>{tr('حکم گردونه صادر شد؛ با لبخند اجراش کنید!','The wheel has spoken—make it a happy one!')}</small></div>}
<details className="wheel-item-details"><summary><span>{tr('مدیریت آیتم‌های گردونه','Manage wheel items')}</span><small>{(data.wheelItems??[]).filter(x=>x.category===wheelCategory).length} {tr('آیتم','items')} · {tr('افزودن، ویرایش و حذف','Add, edit & remove')}</small></summary>
<div className="wheel-item-editor"><div className="wheel-add-row"><input value={wheelNewItem} onChange={e=>setWheelNewItem(e.target.value)} placeholder={tr('یک ایده بامزه اضافه کنید…','Add a fun idea…')}/><button className="soft-button" disabled={!wheelNewItem.trim()} onClick={()=>{setData(old=>({...old,wheelItems:[...(old.wheelItems??[]),{id:crypto.randomUUID(),category:wheelCategory,text:wheelNewItem.trim()}]}));setWheelNewItem('')}}><Plus size={15}/>{tr('افزودن','Add')}</button></div><div className="wheel-items-list">{(data.wheelItems??[]).filter(x=>x.category===wheelCategory).map(item=><div key={item.id}><span>{item.text}</span><OverflowMenu id={'wheel-'+item.id} label={tr('گزینه‌های این آیتم گردونه','Wheel item options')} wrapClassName="wheel-item-menu" buttonClassName="wheel-item-menu-button" iconSize={15}>{(close)=><><button type="button" role="menuitem" onClick={()=>{close();const value=window.prompt(tr('متن جدید آیتم','Edit item'),item.text);if(value?.trim())setData(old=>({...old,wheelItems:(old.wheelItems??[]).map(x=>x.id===item.id?{...x,text:value.trim()}:x)}))}}><Pencil size={15}/>{tr('ویرایش','Edit')}</button><button type="button" role="menuitem" className="danger" onClick={()=>{close();if(window.confirm(tr('این آیتم حذف شود؟','Delete this item?')))setData(old=>({...old,wheelItems:(old.wheelItems??[]).filter(x=>x.id!==item.id)}))}}><Trash2 size={15}/>{tr('حذف','Delete')}</button></>}</OverflowMenu></div>)}</div></div></details></section>}
{funTab==='dispute' && <section className="dispute-section dispute-tab-panel"><SectionArt kind="peace"/><div className="fun-section-title"><div><h4>{tr('آشتی و گفت‌وگو','Peace & Talk')}</h4><p>{tr('هر دو دیدگاه را ثبت کنید؛ بعد باهم راهی پیدا کنید.','Save both views, then find a way forward together.')}</p></div><Heart size={22}/></div>
<div className="dispute-form"><label>{tr('موضوع اختلاف یا تصمیم','Topic')}<input value={disputeTopic} onChange={e=>setDisputeTopic(e.target.value)} placeholder={tr('مثلاً برای دیدار بعدی کجا برویم؟','e.g. Where should we go next time?')}/></label>
<div className="dispute-opinions dispute-editors"><label className="kimia-opinion"><span>💗 {tr('نظر کیمیا','Kimia’s view')}</span><textarea value={disputeKimia} onChange={e=>setDisputeKimia(e.target.value)} placeholder={tr('من ترجیح می‌دهم…','I would prefer…')}/></label><label className="ramin-opinion"><span>💙 {tr('نظر رامین','Ramin’s view')}</span><textarea value={disputeRamin} onChange={e=>setDisputeRamin(e.target.value)} placeholder={tr('من ترجیح می‌دهم…','I would prefer…')}/></label></div>
<button className="primary-button" disabled={!disputeTopic.trim()} onClick={()=>{setData(old=>({...old,disputes:[{id:crypto.randomUUID(),topic:disputeTopic.trim(),kimia:disputeKimia,ramin:disputeRamin,status:'talking',createdAt:new Date().toISOString()},...(old.disputes??[])]}));setDisputeTopic('');setDisputeKimia('');setDisputeRamin('')}}><Plus size={16}/>{tr('ثبت موضوع','Save topic')}</button></div>
<div className="dispute-list">{[...(data.disputes??[])].sort((a,b)=>Number(a.status==='solved')-Number(b.status==='solved')).map(item=><article className={'dispute-card'+(item.status==='solved'?' solved':'')} key={item.id}><div className="dispute-card-head"><strong>{item.topic}</strong>{item.status==='solved'&&<span className="dispute-solved-badge">💗 {tr('حل شد، آفرین به ما','Resolved — well done us')}</span>}<select value={item.status} onChange={e=>setData(old=>({...old,disputes:(old.disputes??[]).map(x=>x.id===item.id?{...x,status:e.target.value as 'solved'|'talking'|'turns'}:x)}))}><option value="talking">{tr('در حال گفتگو','In discussion')}</option><option value="turns">{tr('نوبت‌به‌نوبت','Taking turns')}</option><option value="solved">{tr('حل‌شده','Resolved')}</option></select></div><div className="dispute-opinions"><p className="kimia-opinion"><b>{tr('کیمیا:','Kimia:')}</b> {item.kimia||'—'}</p><p className="ramin-opinion"><b>{tr('رامین:','Ramin:')}</b> {item.ramin||'—'}</p></div><div className="dispute-card-actions"><button className="soft-button" onClick={()=>{setWheelCategory('decision');setWheelResult('');setFunTab('wheel');const items=(data.wheelItems??[]).filter(x=>x.category==='decision');if(!items.length)return;const chosen=items[Math.floor(Math.random()*items.length)];setWheelSpinning(true);setWheelRotation(v=>v+1440+Math.floor(Math.random()*360));window.setTimeout(()=>{setWheelResult(chosen.text);setWheelSpinning(false)},2200)}}><Dices size={16}/>{tr('چرخاندن گردونه برای تصمیم‌گیری','Spin the decision wheel')}</button><OverflowMenu id={'dispute-'+item.id} label={tr('گزینه‌های این موضوع','Topic options')} wrapClassName="dispute-menu" buttonClassName="dispute-menu-button" iconSize={16}>{(close)=><button type="button" role="menuitem" className="danger" onClick={()=>{close();if(window.confirm(tr('این موضوع حذف شود؟','Delete this topic?')))setData(old=>({...old,disputes:(old.disputes??[]).filter(x=>x.id!==item.id)}))}}><Trash2 size={15}/>{tr('حذف موضوع','Delete topic')}</button>}</OverflowMenu></div></article>)}</div></section>}
      {funTab==='quiz' && <section className="couples-quiz"><SectionArt kind="know"/><div className="quiz-hero"><div className="quiz-hero-icon"><Gamepad2 size={25}/></div><span className="eyebrow">TODAY'S LOVE CHALLENGE</span><h3>{tr('همدیگر را بهتر بشناسیم','Let’s Know Each Other Better')}</h3><p>{tr('جواب‌هایتان را جداگانه ثبت کنید و بعد نتیجه را با هم ببینید.','Answer separately, then reveal how well you know each other.')}</p><div className="quiz-postmark">♡ K + R · LOVE MAIL ♡</div></div>
        <div className="quiz-pack-grid">{quizPacks.map((pack)=><button type="button" key={pack.id} className={'quiz-pack '+(quizPackId===pack.id?'active':'')} onClick={()=>{setQuizPackId(pack.id);setQuizCompared(false);setQuizOption({})}}><span>{pack.icon}</span><strong>{language==='fa'?pack.fa:pack.en}</strong><small>{quizProgress(pack.id).done}/{quizProgress(pack.id).total} {tr('پاسخ کامل','complete')}</small></button>)}<button type="button" className={'quiz-pack '+(quizPackId==='custom'?'active':'')} onClick={()=>{setQuizPackId('custom');setQuizCompared(false);setQuizOption({})}}><span>✎</span><strong>{tr('سوال‌های خودمان','Our questions')}</strong><small>{quizProgress('custom').done}/{quizProgress('custom').total} {tr('پاسخ کامل','complete')}</small></button></div>
        <div className="quiz-custom-toggle"><button type="button" className="soft-button" onClick={()=>{setQuizEditing(null);setQuizCustomText('');setQuizCustomOptions(['','','','']);setQuizShowCreator(v=>!v)}}><Plus size={16}/>{tr('افزودن سؤال به این دسته','Add a question here')}</button>{quizPackId!=='custom'&&<button type="button" className="soft-button" onClick={restoreQuizDefaults}><RotateCw size={15}/>{tr('برگرداندن پیش‌فرض‌ها','Restore defaults')}</button>}</div>
        {quizShowCreator&&<div className="quiz-custom-form"><label>{tr('متن سوال','Question')}<input value={quizCustomText} onChange={e=>setQuizCustomText(e.target.value)}/></label><div className="quiz-custom-options">{quizCustomOptions.map((option,index)=><input key={index} value={option} onChange={e=>setQuizCustomOptions(old=>old.map((v,i)=>i===index?e.target.value:v))} placeholder={tr('گزینه','Option')+' '+(index+1)}/>)}</div><button type="button" className="primary-button" disabled={!quizCustomText.trim()||quizCustomOptions.filter(x=>x.trim()).length<2} onClick={saveQuizQuestion}>{quizEditing?tr('ذخیره ویرایش سؤال','Save edited question'):tr('ذخیره سوال','Save question')}</button></div>}
        {activeQuizQuestions.length===0?<div className="quiz-empty"><SparklesIcon size={28}/><strong>{tr('هنوز سوال شخصی نساخته‌اید','No custom questions yet')}</strong></div>:<><div className="quiz-role-picker"><button className={quizRole==='Kimia'?'kimia-active':''} onClick={()=>{setQuizRole('Kimia');setQuizOption({})}}>💗 {tr('کیمیا','Kimia')}</button><button className={quizRole==='Ramin'?'ramin-active':''} onClick={()=>{setQuizRole('Ramin');setQuizOption({})}}>💙 {tr('رامین','Ramin')}</button></div>
          <div className="quiz-question-list">{activeQuizQuestions.map((q,index)=>{const answers=data.quizResponses?.[quizPackId]?.[q.id]??{};const options=language==='fa'?q.optionsFa:q.optionsEn;const selected=answers[quizRole];return <article className="quiz-independent-question" key={q.id}><div className="quiz-question-title"><small>{tr('پرسش','Question')} {index+1}</small><strong>{language==='fa'?q.fa:q.en}</strong><span className="quiz-question-actions"><OverflowMenu id={'quiz-'+q.id} label={tr('گزینه‌های این سؤال','Question options')} wrapClassName="quiz-question-menu" buttonClassName="quiz-question-menu-button" iconSize={15}>{(close)=><><button type="button" role="menuitem" onClick={()=>{close();startEditQuiz(q)}}><Pencil size={15}/>{tr('ویرایش سؤال','Edit question')}</button><button type="button" role="menuitem" className="danger" onClick={()=>{close();deleteQuiz(q)}}><Trash2 size={15}/>{tr('حذف سؤال','Delete question')}</button></>}</OverflowMenu></span></div><div className="quiz-options">{options.map((option,i)=><button key={i} className={(selected===i?'selected ':'')+(quizOption[q.id]===i?'pending':'')} onClick={()=>setQuizOption(old=>({...old,[q.id]:i}))}><span>{String.fromCharCode(65+i)}</span>{option}</button>)}</div><button className="quiz-save-answer" disabled={quizOption[q.id]===undefined} onClick={()=>{const value=quizOption[q.id];setData(old=>({...old,quizResponses:{...(old.quizResponses??{}),[quizPackId]:{...(old.quizResponses?.[quizPackId]??{}),[q.id]:{...(old.quizResponses?.[quizPackId]?.[q.id]??{}),[quizRole]:value}}}}));setQuizOption(old=>({...old,[q.id]:undefined as unknown as number}));setQuizCompared(false)}}>{tr('ثبت پاسخ','Save answer')} · {quizRole==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</button><div className="quiz-answer-status"><span className="kimia-status">{tr('کیمیا','Kimia')}: {answers.Kimia===undefined?tr('در انتظار','Pending'):tr('ثبت شد','Saved')}</span><span className="ramin-status">{tr('رامین','Ramin')}: {answers.Ramin===undefined?tr('در انتظار','Pending'):tr('ثبت شد','Saved')}</span></div></article>})}</div>
          <button className="primary-button quiz-compare-button" onClick={()=>setQuizCompared(true)}>{tr('مقایسه جواب‌ها','Compare answers')} ✨</button>
          {(quizCompared||(activeQuizQuestions.length>0&&quizProgress(quizPackId).done===activeQuizQuestions.length))&&(()=>{let matched=0,compared=0;activeQuizQuestions.forEach(q=>{const ans=data.quizResponses?.[quizPackId]?.[q.id];if(ans?.Kimia!==undefined&&ans?.Ramin!==undefined){compared++;if(ans.Kimia===ans.Ramin)matched++}});const percent=compared?Math.round(matched/compared*100):0;return <div className="quiz-compare-results"><strong>{matched} / {compared} {tr('پاسخ یکسان','matching answers')}</strong><div className="quiz-match-bar"><i style={{width:percent+'%'}}/></div><b>{percent}% {tr('تطابق','match')}</b><div className="quiz-side-by-side">{activeQuizQuestions.map(q=>{const ans=data.quizResponses?.[quizPackId]?.[q.id];if(ans?.Kimia===undefined||ans?.Ramin===undefined)return null;return <div key={q.id}><strong>{language==='fa'?q.fa:q.en}</strong><span className="kimia-answer">{(language==='fa'?q.optionsFa:q.optionsEn)[ans.Kimia]}</span><span className="ramin-answer">{(language==='fa'?q.optionsFa:q.optionsEn)[ans.Ramin]}</span>{ans.Kimia===ans.Ramin?<small>♡ {tr('هم‌نظر','Matched')}</small>:<small>{tr('متفاوت؛ فرصت گفت‌وگو','Different — talk about it')}</small>}</div>})}</div></div>})()}
        </>}
      </section>}
</section>}
{section === 'memories' && <section className={'content-card memory-library album2 season-'+activeSeason+' model-'+activeAlbumModel+' photoframe-'+(data.albumPhotoFrame??'auto')+(albumView==='food'?' album-food-view':'')}>
      <header className="album2-head album-season-arch"><div className="album-arch-copy"><h3>{activeAlbum?activeAlbum.title:tr('خاطرات ما','Our Memories')}{activeAlbum?.kind==='seasonal'?' · '+(language==='fa'?ALBUM_SEASONS.find(x=>x.id===activeSeason)?.fa:ALBUM_SEASONS.find(x=>x.id===activeSeason)?.en):''}</h3></div><div className={'album-header-banner '+(activeAlbum?.kind==='food'?'food-photo':'season-photo-'+activeSeason)} role="img" aria-label={albumView==='food'?tr('سفره‌ی ایرانی دونفره کنار حوض و ارسی','Persian table for two by the pool and stained-glass arch'):tr('حیاط ایرانی فصل خاطره‌ها','Seasonal Persian courtyard of memories')}/></header>
      <div className="album-search"><span aria-hidden="true">🔎</span><input value={memorySearch} onChange={e=>{setMemorySearch(e.target.value);setAlbumPage(0)}} placeholder={tr('جستجوی خاطره یا عکس؛ عنوان، متن، تاریخ یا آلبوم…','Search memories or photos…')} aria-label={tr('جستجوی خاطره و عکس','Search memories and photos')}/>{memorySearch&&<><b>{toFaDigits(visibleMemories.length)} {tr('نتیجه','results')}</b><button type="button" onClick={()=>{setMemorySearch('');setAlbumPage(0)}} aria-label={tr('پاک کردن جستجو','Clear search')}>×</button></>}</div>
      <div className="album2-compact-row"><button type="button" className={'album2-albums-toggle'+(albumsDrawerOpen?' open':'')} aria-expanded={albumsDrawerOpen} onClick={()=>setAlbumsDrawerOpen(v=>!v)}><span>🖼️ {tr('آلبوم‌ها','Albums')}</span><small>{activeAlbum?activeAlbum.title:tr('همه','All')}</small><span aria-hidden="true">{albumsDrawerOpen?'▴':'▾'}</span></button><button type="button" className="memory-form-toggle" aria-expanded={memoryFormOpen} onClick={() => setMemoryFormOpen(v=>!v)}><span>{editingMemoryId ? tr('ویرایش','Edit') : activeAlbum?.kind==='food'?tr('＋ غذای تازه','＋ New food'):tr('＋ خاطره‌ی تازه','＋ New memory')}</span><span aria-hidden="true">{memoryFormOpen ? '▴' : '▾'}</span></button></div>
      {albumsDrawerOpen&&<div className="album2-albums-panel"><div className="album2-shelves album-unified-list"><span className="album-chip-wrap"><button type="button" className={activeAlbumId==='all'?'active':''} onClick={()=>selectAlbum(null)}>{tr('همه','All')} <b>{toFaDigits(data.memories.length)}</b></button></span>{[...(data.albums??[])].sort((a,b)=>(a.kind==='seasonal'?0:a.kind==='food'?1:2)-(b.kind==='seasonal'?0:b.kind==='food'?1:2)).map(album=><span className="album-chip-wrap" key={album.id}><button type="button" className={activeAlbumId===album.id?'active':''} onClick={()=>selectAlbum(album)}><span className="album-chip-title">{album.title}</span> <b>{toFaDigits(albumCountOf(album))}</b></button><OverflowMenu id={'album-menu-'+album.id} label={tr('گزینه‌های آلبوم ','Album options ')+album.title} wrapClassName="album-chip-menu" buttonClassName="album-chip-menu-button" iconSize={16}>{(close)=><><button type="button" role="menuitem" onClick={()=>{close();startEditAlbum(album)}}>✏️ {tr('ویرایش آلبوم','Edit album')}</button><button type="button" role="menuitem" className="danger" onClick={()=>{close();setDeletingAlbumId(album.id);setEditingAlbumId(null)}}>🗑️ {tr('حذف آلبوم','Delete album')}</button></>}</OverflowMenu></span>)}<details className="album2-create"><summary>＋ {tr('آلبوم تازه','New album')}</summary><div><input value={albumTitle} onChange={e=>setAlbumTitle(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')createMemoryAlbum()}} placeholder={tr('نام آلبوم؛ مثلاً سفرها','Album name')}/><div className="album-cover-picker" role="radiogroup" aria-label={tr('جلد آلبوم','Album cover')}>{ALBUM_COVERS.map(c=><button type="button" key={c.id} role="radio" aria-checked={newAlbumCover===c.id} className={'album-cover-choice cover-'+c.id+(newAlbumCover===c.id?' selected':'')} onClick={()=>setNewAlbumCover(c.id)} title={language==='fa'?c.fa:c.en}><span>{language==='fa'?c.fa:c.en}</span></button>)}</div><button type="button" onClick={createMemoryAlbum} disabled={!albumTitle.trim()}>{tr('ساخت','Create')}</button></div></details></div>{activeAlbum?.kind==='seasonal'&&<div className="album2-seasons">{ALBUM_SEASONS.map(season=><button type="button" key={season.id} className={'album2-season s-'+season.id+(activeSeason===season.id?' active':'')} onClick={()=>{setActiveSeason(season.id);setAlbumPage(0)}}><span>{language==='fa'?season.fa.replace(' ما',''):season.en.replace('Our ','')}</span><b>{toFaDigits(data.memories.filter(m=>m.kind!=='food'&&albumSeasonOf(m.createdAt)===season.id).length)}</b></button>)}</div>}{editingAlbumId&&<div className="album-edit-panel"><h4>✏️ {tr('ویرایش آلبوم','Edit album')}</h4><input value={editAlbumTitle} onChange={e=>setEditAlbumTitle(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')saveEditAlbum()}} placeholder={tr('نام آلبوم','Album name')} aria-label={tr('نام آلبوم','Album name')}/><div className="album-cover-picker" role="radiogroup" aria-label={tr('جلد آلبوم','Album cover')}>{ALBUM_COVERS.map(c=><button type="button" key={c.id} role="radio" aria-checked={editAlbumCover===c.id} className={'album-cover-choice cover-'+c.id+(editAlbumCover===c.id?' selected':'')} onClick={()=>setEditAlbumCover(c.id)} title={language==='fa'?c.fa:c.en}><span>{language==='fa'?c.fa:c.en}</span></button>)}</div><div className="album-edit-actions"><button type="button" onClick={saveEditAlbum} disabled={!editAlbumTitle.trim()}>{tr('ذخیره','Save')}</button><button type="button" onClick={()=>setEditingAlbumId(null)}>{tr('لغو','Cancel')}</button></div></div>}{deletingAlbumId&&(()=>{const album=(data.albums??[]).find(a=>a.id===deletingAlbumId);if(!album)return null;return <div className="album-delete-panel" role="alertdialog" aria-label={tr('حذف آلبوم','Delete album')}><h4>🗑️ {tr('آلبوم «','Delete album “')+album.title+tr('» حذف شود؟','”?')}</h4><p>{tr('خاطره‌های داخلش پاک نمی‌شوند؛ همه به «همه» برمی‌گردند و آنجا می‌مانند.','Its memories are not deleted; they all return to “All” and stay there.')}</p><div className="album-edit-actions"><button type="button" className="danger" onClick={()=>deleteAlbum(album.id)}>{tr('حذف آلبوم، خاطره‌ها بمانند','Delete album, keep memories')}</button><button type="button" onClick={()=>setDeletingAlbumId(null)}>{tr('لغو','Cancel')}</button></div></div>})()}<button type="button" className={'album-style-toggle'+(albumStyleOpen?' open':'')} aria-expanded={albumStyleOpen} onClick={()=>setAlbumStyleOpen(v=>!v)}><span>🎨 {tr('مدل آلبوم، قاب عکس، جلد و پایان آلبوم','Album model, frame, cover & ending')}</span><span aria-hidden="true">{albumStyleOpen?'▴':'▾'}</span></button>{albumStyleOpen&&<div className="album-style-panel">{albumView==='seasons'&&<><div className="album2-models" role="listbox" aria-label={tr('مدل آلبوم','Album model')}>{ALBUM_MODELS.map(model=><button type="button" key={model.id} className={'album2-model m-'+model.id+(activeAlbumModel===model.id?' selected':'')} onClick={()=>setData(old=>({...old,albumSeasonModels:{...(old.albumSeasonModels??{}),[activeSeason]:model.id}}))}><i aria-hidden="true"><u/><u/><u/></i><span>{model.fa.replace(/^[۰-۹0-9] · /,'')}</span></button>)}</div><div className="album2-framepick" role="listbox" aria-label={tr('قاب عکس‌ها','Photo frame')}><span>{tr('قاب عکس‌ها','Photo frame')}</span>{[['auto',tr('خودکار فصلی','Seasonal auto')],['golomorgh',tr('گل و مرغ','Gol-o-morgh')],['polaroid',tr('پولاروید','Polaroid')],['cinematic',tr('سینمایی','Cinematic')],['simple',tr('ساده','Simple')]].map(([id,label])=><button type="button" key={id} className={(data.albumPhotoFrame??'auto')===id?'selected':''} onClick={()=>setData(old=>({...old,albumPhotoFrame:id}))}>{label}</button>)}<small className="album-frame-auto-note">{tr('خودکار فصلی: قاب هر عکس بر اساس فصل خاطره انتخاب می‌شود.','Seasonal auto: each photo frame is chosen from the memory season.')}</small></div></>}<div className="album-ending-pick" role="radiogroup" aria-label={tr('پایان آلبوم','Album ending')}><span>{tr('پایان آلبوم','Album ending')}</span><div className="album-ending-options">{ALBUM_ENDINGS.map(e=><button type="button" key={e.id} role="radio" aria-checked={albumEnding===e.id} className={'album-ending-choice'+(albumEnding===e.id?' selected':'')} onClick={()=>chooseAlbumEnding(e.id)}><i aria-hidden="true" className={'album-ending-preview '+(e.id==='back-cover'?albumBookCover:'ending-'+e.id)}/><span>{language==='fa'?e.fa:e.en}</span></button>)}</div></div>{(()=>{const album=activeAlbumId!=='all'?(data.albums??[]).find(a=>a.id===activeAlbumId):undefined;return <button type="button" className="album-cover-entry" aria-expanded={coverGalleryOpen} onClick={()=>{setCoverGalleryOpen(true);window.requestAnimationFrame(()=>document.getElementById('album-cover-gallery')?.scrollIntoView({behavior:'smooth',block:'center'}))}}>🖼️ {album?tr('جلد این آلبوم','This album’s cover')+': '+(language==='fa'?ALBUM_COVERS.find(c=>c.id===albumCoverOf(album.cover))?.fa:ALBUM_COVERS.find(c=>c.id===albumCoverOf(album.cover))?.en):tr('جلد آلبوم','Album cover')}<small>{album?tr('برای تغییر، گالری جلدها را باز کن','Open the cover gallery to change it'):tr('از میان ۲۰ جلد برای آلبوم تازه انتخاب کن','Choose from 20 covers for a new album')}</small></button>})()}{coverGalleryOpen&&(()=>{const album=activeAlbumId!=='all'?(data.albums??[]).find(a=>a.id===activeAlbumId):undefined;const selected=album?albumCoverOf(album.cover):albumCoverOf(newAlbumCover);return <section className="album-cover-gallery" id="album-cover-gallery" aria-label={tr('گالری جلد آلبوم','Album cover gallery')}><div className="album-cover-gallery-head"><h4>🖼️ {tr('جلد آلبوم','Album cover')}</h4><button type="button" onClick={()=>setCoverGalleryOpen(false)}>{tr('بستن','Close')}</button></div><p>{album?tr('جلد «'+album.title+'» را انتخاب کن؛ همان لحظه روی کارت و سربرگ آلبوم دیده می‌شود.','Choose the cover for “'+album.title+'”; it appears on the album card and header right away.'):tr('یک جلد برای آلبوم تازه انتخاب کن، بعد از «آلبوم تازه» نامش را بنویس و بساز.','Choose a cover for the new album, then name and create it from “New album”.')}</p><div className="album-cover-picker" role="radiogroup" aria-label={tr('جلد آلبوم','Album cover')}>{ALBUM_COVERS.map(c=><button type="button" key={c.id} role="radio" aria-checked={selected===c.id} className={'album-cover-choice cover-'+c.id+(selected===c.id?' selected':'')} onClick={()=>{if(album)setData(old=>({...old,albums:(old.albums??[]).map(a=>a.id===album.id?{...a,cover:c.id}:a)}));else setNewAlbumCover(c.id)}} title={language==='fa'?c.fa:c.en}><span>{language==='fa'?c.fa:c.en}</span></button>)}</div></section>})()}</div>}</div>}
      {memoryFormOpen && <div className="memory-form"><h4>{editingMemoryId ? tr('ویرایش خاطره','Edit memory') : tr('ثبت یک خاطره تازه','Add a new memory')}</h4>
        <input value={memoryTitle} onChange={(event) => setMemoryTitle(event.target.value)} placeholder={albumView==='food'?tr('نام غذا، مثلاً آبگوشت دونفره','Food name'):tr('عنوان خاطره، مثلاً اولین تماس تصویری','Memory title')}/>
        <textarea value={memoryNote} onChange={(event) => setMemoryNote(event.target.value)} placeholder={albumView==='food'?tr('دستور، خاطره‌ی طعم یا با چه کسی خوردیم…','Recipe or taste memory…'):tr('جزئیات، مکان یا حسی که داشتی…','Details or how it felt…')}/>
        <DualDatePicker className="memory-date-select" label={tr('تاریخ خاطره','Memory date')} value={memoryDate} onChange={setMemoryDate} profile={profile} language={language} accent="pink"/>{albumView==='food'&&<div className="food-rating-input" aria-label={tr('امتیاز قلبی','Heart rating')}><span>{tr('چقدر دوستش داشتیم؟','How much did we love it?')}</span>{[1,2,3,4,5].map(n=><button type="button" key={n} className={n<=memoryRating?'on':''} onClick={()=>setMemoryRating(n)} aria-label={n+' قلب'}>♥</button>)}</div>}<label className="memory-album-select">{tr('آلبوم','Album')}<select value={memoryAlbumId} onChange={(event) => setMemoryAlbumId(event.target.value)}><option value="">{tr('بدون آلبوم','No album')}</option>{(data.albums ?? []).map((album) => <option key={album.id} value={album.id}>{album.title}</option>)}</select></label>
        <label className="photo-picker"><ImagePlus size={18}/><span>{tr('افزودن عکس‌ها','Add photos')}</span><small>{tr('عکس‌ها قبل از ذخیره خودکار فشرده می‌شوند · حداکثر ۱۰ عکس','Photos are automatically compressed before saving · up to 10')}</small><input type="file" accept="image/*" multiple onChange={(event) => { void handleMemoryPhotos(event.target.files); event.currentTarget.value = '' }}/></label>
        {compressingPhotos && <p className="photo-status">{tr('در حال بهینه‌سازی عکس‌ها…','Optimizing photos…')}</p>}{photoError && <p className="photo-error" role="alert">{photoError}</p>}
        {pendingPhotos.length > 0 && <div className="pending-photo-grid">{pendingPhotos.map((photo, index) => <div key={index}><img src={photo} alt="پیش‌نمایش عکس"/><button type="button" aria-label="حذف عکس انتخاب‌شده" onClick={() => setPendingPhotos((current) => current.filter((_, i) => i !== index))}><X size={14}/></button></div>)}</div>}
        <div className="memory-form-actions"><button className="primary-button" onClick={addMemory} disabled={compressingPhotos || !memoryTitle.trim()}><Plus size={17}/>{editingMemoryId ? tr('ذخیره ویرایش','Save changes') : albumView==='food'?tr('ذخیره غذا','Save food'):tr('ذخیره خاطره','Save memory')}</button>{editingMemoryId && <button type="button" className="memory-cancel" onClick={cancelMemoryEdit}><X size={16}/>{tr('انصراف','Cancel')}</button>}</div>
      </div>}
      
      {(visibleMemories.length>0||!memorySearch)&&<div className={'album2-grid album-book layout-'+(albumView==='food'?'polaroid':activeAlbumModel)} onTouchStart={e=>{albumTouch.current=e.touches[0]?.clientX??null}} onTouchEnd={e=>{const st=albumTouch.current;const en=e.changedTouches[0]?.clientX;albumTouch.current=null;if(st===null||en===undefined||Math.abs(en-st)<45)return;const cur=albumBookPage;if(en<st&&cur<albumBookTotal-1){setAlbumFlip('next');setAlbumPage(cur+1)}else if(en>st&&cur>0){setAlbumFlip('prev');setAlbumPage(cur-1)}}}>{albumBookPage===0&&<article className={'album2-card album-page album-book-cover flip-'+albumFlip} aria-label={tr('جلد آلبوم','Album cover')}><div className={'album-book-cover-art '+albumBookCover} role="img" aria-label={albumBookTitle}/><div className="album-book-cover-copy"><h4>{albumBookTitle}</h4></div></article>}{[...visibleMemories].sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).slice(Math.max(0,albumBookPage-1),Math.max(0,albumBookPage-1)+(albumBookPage>0&&albumBookPage<albumBookTotal-1?1:0)).map((memory,memoryIndex,memoryList)=>{const album=(data.albums??[]).find(i=>i.id===memory.albumId);const photos=memory.photos??[];const monthKey=new Date(memory.createdAt).getFullYear()+'-'+new Date(memory.createdAt).getMonth();const prevMonthKey=memoryIndex>0?new Date(memoryList[memoryIndex-1].createdAt).getFullYear()+'-'+new Date(memoryList[memoryIndex-1].createdAt).getMonth():'';return <Fragment key={memory.id+'-'+albumPage}>{monthKey!==prevMonthKey&&<div className="album2-month">{new Intl.DateTimeFormat(language==='fa'?'fa-IR':'en-CA',{month:'long',year:'numeric'}).format(new Date(memory.createdAt))}</div>}<article id={'activity-memory-'+memory.id} className={'album2-card album-page flip-'+albumFlip}>
        <div className="album2-photo">{photos[0]?<button type="button" onClick={()=>setLightbox({memoryId:memory.id,index:0})} aria-label={tr('باز کردن عکس','Open photo')}><img src={photos[0]} alt={memory.title}/></button>:<div className="album2-nophoto"><BookHeart size={22}/></div>}{photos.length>1&&<span className="album2-count">{toFaDigits(photos.length)} {tr('عکس','photos')}</span>}</div>
        <div className="album2-copy"><div className="album2-tags">{album&&<small>{album.title}</small>}{memory.author&&<small className={memory.author==='Kimia'?'who-kimia':'who-ramin'}>{memory.author==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</small>}</div><h4>{memory.title}</h4>{memory.kind==='food'&&<div className="food-rating">{'♥'.repeat(memory.rating??0)}{'♡'.repeat(5-(memory.rating??0))}</div>}{albumNoteText(memory.note)&&<p>{language==='fa'?albumNoteText(memory.note):memory.note}</p>}
        <div className="album2-foot"><time>{new Intl.DateTimeFormat(language==='fa'?'fa-IR-u-ca-persian':'en-CA',{day:'numeric',month:'long',year:'numeric'}).format(new Date(memory.createdAt))}</time><span className="album2-actions"><OverflowMenu id={'memory-'+memory.id} label={tr('گزینه‌های این خاطره','Memory options')} wrapClassName="memory-menu" buttonClassName="memory-menu-button" iconSize={16}>{(close)=><><button type="button" role="menuitem" onClick={()=>{close();editMemory(memory.id)}}><Pencil size={15}/>{tr('ویرایش','Edit')}</button><button type="button" role="menuitem" className="danger" onClick={()=>{close();if(window.confirm(tr('این خاطره حذف شود؟','Delete this memory?')))deleteMemory(memory.id)}}><Trash2 size={15}/>{tr('حذف','Delete')}</button></>}</OverflowMenu></span></div></div>
        {photos.length>1&&<div className="album2-thumbs">{photos.slice(1,5).map((photo,index)=><button type="button" key={index} onClick={()=>setLightbox({memoryId:memory.id,index:index+1})}><img src={photo} alt=""/></button>)}</div>}
      </article></Fragment>})}{albumBookPage===albumBookTotal-1&&<article className={'album2-card album-page album-book-end flip-'+albumFlip} aria-label={tr('پایان آلبوم','End of album')}><div className={'album-book-end-art '+(albumEnding==='back-cover'?albumBookCover:'ending-'+albumEnding)} aria-hidden="true"/><div className="album-book-end-copy">{albumEnding!=='golomorgh'&&<><span aria-hidden="true">💗</span><h4>{tr('پایان آلبوم','End of album')}</h4></>}<button type="button" onClick={()=>{setAlbumFlip('prev');setAlbumPage(0)}}>{tr('برگشت به جلد','Back to the cover')}</button></div></article>}</div>}
      {(visibleMemories.length>0||!memorySearch)&&<nav className="album-book-nav" aria-label={tr('ورق زدن آلبوم','Album pages')}><button type="button" disabled={albumBookPage<=0} onClick={()=>{setAlbumFlip('prev');setAlbumPage(albumBookPage-1)}}>‹ {tr('صفحه‌ی قبل','Previous')}</button><span>{albumBookPage===0?tr('جلد آلبوم','Album cover'):albumBookPage===albumBookTotal-1?tr('پایان آلبوم','End of album'):tr('صفحه','Page')+' '+toFaDigits(albumBookPage)+' '+tr('از','of')+' '+toFaDigits(visibleMemories.length)} · {toFaDigits(albumBookPage+1)}/{toFaDigits(albumBookTotal)}</span><button type="button" disabled={albumBookPage>=albumBookTotal-1} onClick={()=>{setAlbumFlip('next');setAlbumPage(albumBookPage+1)}}>{tr('ورق بعدی','Next page')} ›</button></nav>}
      {visibleMemories.length===0&&memorySearch&&<div className="album2-empty"><BookHeart size={26}/><strong>{albumView==='food'?tr('هنوز غذایی ثبت نشده','No food yet'):memorySearch?tr('خاطره‌ای با این جستجو پیدا نشد','No memory matches this search'):tr('در این فصل هنوز خاطره‌ای نیست','No memories this season yet')}</strong><span>{tr('با دکمه‌ی «خاطره‌ی تازه» اولین لحظه را ثبت کنید.','Add the first moment.')}</span></div>}
      {lightbox && (() => { const memory = data.memories.find((item) => item.id === lightbox.memoryId); const photos = memory?.photos ?? []; const photo = photos[lightbox.index]; return memory && photo ? <div className="memory-lightbox" role="dialog" aria-modal="true" aria-label={tr('نمایش عکس خاطره','Memory photo viewer')} onClick={() => setLightbox(null)}><button type="button" className="lightbox-close" aria-label={tr('بستن','Close')} onClick={() => setLightbox(null)}><X size={24}/></button>{photos.length > 1 && <button type="button" className="lightbox-prev" aria-label={tr('عکس قبلی','Previous photo')} onClick={(event) => { event.stopPropagation(); setLightbox({ memoryId: memory.id, index: (lightbox.index - 1 + photos.length) % photos.length }) }}><ChevronRight size={28}/></button>}<div className="lightbox-content" onClick={(event) => event.stopPropagation()} onTouchStart={(event) => { lightboxTouchStart.current = event.touches[0]?.clientX ?? null }} onTouchEnd={(event) => { const start = lightboxTouchStart.current; const end = event.changedTouches[0]?.clientX; lightboxTouchStart.current = null; if (start === null || end === undefined || Math.abs(end - start) < 45 || photos.length < 2) return; setLightbox({ memoryId: memory.id, index: (lightbox.index + (end < start ? 1 : -1) + photos.length) % photos.length }) }}><img src={photo} alt={memory.title}/><div className="lightbox-caption"><span>{lightbox.index + 1} / {photos.length}</span><h3>{memory.title}</h3><time>{new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { dateStyle: 'full' }).format(new Date(memory.createdAt))}</time><p>{memory.note}</p></div></div>{photos.length > 1 && <button type="button" className="lightbox-next" aria-label={tr('عکس بعدی','Next photo')} onClick={(event) => { event.stopPropagation(); setLightbox({ memoryId: memory.id, index: (lightbox.index + 1) % photos.length }) }}><ChevronLeft size={28}/></button>}</div> : null })()}
    </section>}
{section === 'dreams' && <section className="content-card dreams-redesign"><SectionArt kind="dreams"/><h3>{tr('رؤیاهای ما','Our Dreams')}</h3><p className="muted">{tr('از آرزوهای کوچک تا برنامه‌های بزرگ آینده.','From little wishes to big plans for the future.')}</p><div className="inline-form"><input value={dreamTitle} onChange={(event) => setDreamTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addDream() }} placeholder={tr('مثلاً اولین سفر دونفره','e.g. Our first trip together')}/><button className="primary-button compact" onClick={addDream}><Plus size={17}/> {tr('افزودن','Add')}</button></div>
<div className="dream-group"><h4>{tr('رؤیاهای پیشِ رو','Dreams ahead')} <span>{data.dreams.filter(d=>!d.done).length}</span></h4><div className="entry-list">{data.dreams.filter(d=>!d.done).map((dream) => <div id={'activity-dream-'+dream.id} className={heldDreamId === dream.id ? "dream-entry dream-held" : "dream-entry"} key={dream.id} onPointerDown={() => startDreamHold(dream.id)} onPointerUp={clearDreamHold} onPointerLeave={clearDreamHold} onPointerCancel={clearDreamHold} onContextMenu={(event) => { event.preventDefault(); clearDreamHold(); setHeldDreamId(dream.id) }}>
<input type="checkbox" aria-label={`«${dream.title}» را زندگی کردیم`} checked={false} onChange={() => toggleDreamDone(dream.id)}/>
{editingDreamId===dream.id ? <div className="dream-edit-inline"><input autoFocus value={editingDreamTitle} onChange={e=>setEditingDreamTitle(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')saveDreamEdit(dream.id);if(e.key==='Escape')setEditingDreamId(null)}}/><button type="button" aria-label={tr('ذخیره','Save')} onClick={()=>saveDreamEdit(dream.id)}><Heart size={15}/></button><button type="button" aria-label={tr('لغو','Cancel')} onClick={()=>setEditingDreamId(null)}><X size={15}/></button></div>:<span className="dream-text">{dream.title}</span>}
<OverflowMenu id={'dream-'+dream.id} label={tr('امکانات رؤیا','Dream actions')} wrapClassName="dream-actions dream-menu-wrap" buttonClassName="dream-icon-action dream-menu-trigger" iconSize={17}>{(close)=><><button onClick={()=>{setEditingDreamId(dream.id);setEditingDreamTitle(dream.title);close()}}><Pencil size={14}/>{tr('ویرایش رؤیا','Edit dream')}</button><button disabled={(data.trips??[]).some(trip=>trip.sourceDreamId===dream.id)} onClick={()=>{const tripId=crypto.randomUUID();const packing=['مدارک شناسایی و گذرنامه','کیف پول و کارت‌ها','گوشی و شارژر','داروها و وسایل شخصی','لباس و کفش مناسب'].map(text=>({id:crypto.randomUUID(),text,done:false}));setData(old=>({...old,trips:[{id:tripId,title:dream.title,destination:dream.title,dateRange:'',checklist:packing,experiences:[],budget:0,currency:'CAD',completed:false,createdAt:new Date().toISOString(),sourceDreamId:dream.id},...(old.trips??[])]}));close();setSharedTab('trips');setSection('shared')}}><BriefcaseBusiness size={14}/>{tr('تبدیل به برنامه سفر و مالی','Turn into travel & budget plan')}</button><button className="delete-action" onClick={()=>{close();if(window.confirm(`رؤیای «${dream.title}» حذف شود؟`))deleteDream(dream.id)}}><Trash2 size={14}/>{tr('حذف رؤیا','Delete dream')}</button></>}</OverflowMenu>
</div>)}</div></div>
<div className="dream-group completed-dream-group"><h4>{tr('رؤیاهایی که زندگی کردیم','Dreams we lived')} <span>{data.dreams.filter(d=>d.done).length}</span></h4>{data.dreams.filter(d=>d.done).length===0?<p className="muted dream-empty">{tr('هنوز رؤیایی به این بخش نیامده؛ به‌زودی پر از خاطره می‌شود.','This page is waiting for your little victories.')}</p>:<div className="entry-list">{data.dreams.filter(d=>d.done).map(dream=><div id={'activity-dream-'+dream.id} className="dream-entry dream-completed" key={dream.id}><input type="checkbox" aria-label={tr('بازگرداندن به رؤیاهای پیش رو','Move back to upcoming dreams')} checked={true} onChange={()=>toggleDreamDone(dream.id)}/><span className="dream-text">{dream.title}</span><small className="dream-achieved">{tr('زندگی‌اش کردیم 💗','We lived it 💗')}</small>{dream.doneAt&&<time>{tr('روزی که زندگی‌اش کردیم: ','The day we lived it: ')}{persianDate(new Date(dream.doneAt),{year:'numeric',month:'short',day:'numeric'})}</time>}<OverflowMenu id={'dream-done-'+dream.id} label={tr('امکانات رؤیا','Dream actions')} wrapClassName="dream-actions dream-menu-wrap" buttonClassName="dream-icon-action dream-menu-trigger" iconSize={17}>{(close)=><><button onClick={()=>{setEditingDreamId(dream.id);setEditingDreamTitle(dream.title);close()}}><Pencil size={14}/>{tr('ویرایش رؤیا','Edit dream')}</button><button className="delete-action" onClick={()=>{close();if(window.confirm(`رؤیای «${dream.title}» حذف شود؟`))deleteDream(dream.id)}}><Trash2 size={14}/>{tr('حذف رؤیا','Delete dream')}</button></>}</OverflowMenu>{editingDreamId===dream.id&&<div className="dream-edit-inline"><input value={editingDreamTitle} onChange={e=>setEditingDreamTitle(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')saveDreamEdit(dream.id)}}/><button onClick={()=>saveDreamEdit(dream.id)}><Heart size={15}/></button><button onClick={()=>setEditingDreamId(null)}><X size={15}/></button></div>}</div>)}</div>}</div></section>}
    {section === 'music' && <section className="content-card music-library taste-library">
      <SectionArt kind="library"/><div className="taste-page-head"><div className="music-intro"><span className="music-icon"><Sparkles size={22}/></span><div><h3>{tr('کتابخانه‌ی عشق','Love Library')}</h3><p className="muted">{tr('آهنگ‌ها، فیلم‌ها، سریال‌ها و کتاب‌هایی که بخشی از دنیای دونفره‌مان هستند.','Music, films, series and books that make up our shared world.')}</p></div></div><div className="taste-tabs" role="tablist" aria-label={tr('دسته‌بندی سلیقه مشترک','Shared taste categories')}><button role="tab" aria-selected={tasteTab==='music'} className={tasteTab==='music'?'active':''} onClick={()=>setTasteTab('music')}>♫ {tr('موسیقی','Music')}</button><button role="tab" aria-selected={tasteTab==='فیلم'} className={tasteTab==='فیلم'?'active':''} onClick={()=>setTasteTab('فیلم')}>🎬 {tr('فیلم','Films')}</button><button role="tab" aria-selected={tasteTab==='سریال'} className={tasteTab==='سریال'?'active':''} onClick={()=>setTasteTab('سریال')}>📺 {tr('سریال','Series')}</button><button role="tab" aria-selected={tasteTab==='کتاب'} className={tasteTab==='کتاب'?'active':''} onClick={()=>setTasteTab('کتاب')}>📚 {tr('کتاب','Books')}</button></div></div>
      {tasteTab==='music' && <>
      <div className="music-intro"><span className="music-icon"><Music2 size={22}/></span><div><h3>{tr('موسیقی مشترک ما','Our shared music')}</h3><p className="muted">{tr('آهنگ‌هایی که با شنیدنشان یاد هم می‌افتیم؛ هر ترانه، خاطره‌ی کوچکی از دنیای دونفره‌مان است.','Songs that remind us of each other; every melody is a small memory from our shared world.')}</p></div></div>
      <div className="music-tools"><label className="music-search"><span>{tr('جستجو','Search')}</span><span className="music-search-box"><input value={musicSearch} onChange={(e) => setMusicSearch(e.target.value)} placeholder={tr('نام آهنگ، هنرمند، خاطره یا متن آهنگ…','Song, artist, memory or lyrics…')}/>{musicSearch&&<button type="button" className="music-search-clear" aria-label={tr('پاک کردن جستجو','Clear search')} onClick={()=>setMusicSearch('')}>×</button>}</span></label><label className="music-filter"><span>{tr('فیلتر حس‌وحال','Filter by mood')}</span><select value={musicMoodFilter} onChange={(e) => setMusicMoodFilter(e.target.value)}><option value="all">{tr('همهٔ حس‌وحال‌ها','All moods')}</option>{musicMoods.map((mood) => <option key={mood} value={mood}>{language === 'fa' ? mood : ({'عاشقانه':'Romantic','دلتنگی':'Longing','آرامش':'Calm','خاطره‌انگیز':'Nostalgic','امید':'Hopeful','شادی':'Joyful','سفر':'Travel','سایر':'Other'} as Record<string,string>)[mood]}</option>)}</select></label></div>
      {!musicFormOpen&&<button type="button" className="music-add-toggle" aria-expanded={musicFormOpen} aria-controls="music-form" onClick={()=>setMusicFormOpen(true)}>{tr('ثبت آهنگ تازه 🎵','Add a new song 🎵')}</button>}
      {musicFormOpen&&      <div className="music-form" id="music-form"><h4>{musicEditingId?tr('ویرایش آهنگ','Edit song'):tr('ثبت یک آهنگ تازه','Add a song')}</h4>
        <div className="music-privacy">♡ {tr('فقط نام و لینک آهنگ ذخیره می‌شود؛ فایلی آپلود نمی‌شود و پخش داخل همین کارت انجام می‌شود.','Only the song name and link are stored; nothing is uploaded and playback happens inside the card.')}</div>
        <label>{tr('نام آهنگ','Song title')}<input value={musicTitle} onChange={(e) => setMusicTitle(e.target.value)} placeholder={tr('نام آهنگ','Song title')}/></label>
        <label>{tr('هنرمند / آهنگساز','Artist / Composer')}<input value={musicArtist} onChange={(e) => setMusicArtist(e.target.value)} placeholder={tr('نام هنرمند یا آهنگساز','Artist or composer')}/></label>
        <label>{tr('حس‌وحال','Mood')}<select value={musicMood} onChange={(e) => setMusicMood(e.target.value)}>{musicMoods.map((mood) => <option key={mood} value={mood}>{language === 'fa' ? mood : ({'عاشقانه':'Romantic','دلتنگی':'Longing','آرامش':'Calm','خاطره‌انگیز':'Nostalgic','امید':'Hopeful','شادی':'Joyful','سفر':'Travel','سایر':'Other'} as Record<string,string>)[mood]}</option>)}</select></label>
        <label>{tr('خاطرهٔ مشترک ما از این آهنگ','Our shared memory of this song')}<textarea value={musicMemory} onChange={(e) => setMusicMemory(e.target.value)} placeholder={tr('این آهنگ ما را یاد کدام لحظه می‌اندازد؟','Which moment does this song remind us of?')}/></label>
        <label>{tr('متن آهنگ (اختیاری)','Song lyrics (optional)')}<textarea id="music-lyrics-field" className="music-lyrics-input" value={musicLyrics} onChange={(e) => setMusicLyrics(e.target.value)} placeholder={tr('متن آهنگ را اینجا بنویس یا بچسبان؛ خط‌بندی‌اش حفظ می‌شود.','Write or paste the lyrics here; line breaks are kept.')}/></label>
        <DualDatePicker label={tr('تاریخ ارسال/خاطره‌ی آهنگ','Song sent / memory date')} value={musicDate} onChange={setMusicDate} profile={profile} language={language} accent="pink"/>
        <label>{tr('لینک آهنگ برای پخش (اختیاری)','Song link for playback (optional)')}<input type="url" inputMode="url" value={musicLink} onChange={(e) => setMusicLink(e.target.value)} placeholder="https://youtu.be/... یا https://open.spotify.com/..." dir="ltr"/><small className="music-link-help">{tr('برای پخش مستقیم داخل اپ، لینک یوتیوب، اسپاتیفای، ساندکلاود، آپارات یا لینک مستقیم فایل صوتی (mp3 و مانند آن) بگذار.','For direct in-app playback, use a YouTube, Spotify, SoundCloud, Aparat or direct audio-file link.')}</small>{musicLink.trim()&&(()=>{const kind=parseMusicLink(musicLink).kind;return kind==='external'||kind==='none'?<small className="music-link-kind warn">{tr('⚠ این لینک داخل اپ پخش نمی‌شود و فقط گزینه‌ی باز کردن در سایت دارد.','⚠ This link will not play inside the app; it only gets an open-on-site option.')}</small>:<small className="music-link-kind ok">{tr('✅ این لینک مستقیم داخل اپ پخش می‌شود.','✅ This link plays directly inside the app.')}</small>})()}</label>
        <button type="button" className="primary-button" disabled={!musicTitle.trim() || !musicArtist.trim() || !musicMemory.trim() || (!!musicLink.trim() && !/^https?:\/\//i.test(musicLink.trim()))} onClick={addMusicTrack}><Plus size={16}/>{musicEditingId?tr('ذخیره‌ی ویرایش آهنگ','Save song changes'):tr('ذخیره در موسیقی ما','Save to our music')}</button><button type="button" className="music-cancel-edit" onClick={resetMusicForm}>{musicEditingId?tr('لغو ویرایش','Cancel edit'):tr('لغو','Cancel')}</button>
      </div>}
      <div className="music-count">{tr('آهنگ‌های ثبت‌شده','Saved songs')}: {(data.music ?? []).length}</div>
      {visibleMusic.length ? <div className="music-grid">{visibleMusic.map((track,index) => <article className={'music-track music-tone-'+(index%4)} key={track.id} dir="rtl">
        <div className="music-card-heading">
          <div className="music-vinyl" aria-hidden="true"><span className="vinyl-label"><Music2 size={19}/></span></div>
          <div className="music-card-title"><h4>{track.title}</h4><p className="music-artist">{track.artist}</p><small className="music-mood-pill">{track.mood}</small></div>
          <Heart className="music-card-heart" size={21} fill="currentColor" aria-label={tr('با عشق ذخیره شده','Saved with love')}/>
          <OverflowMenu id={'music-'+track.id} label={tr('گزینه‌های این آهنگ','Options for this song')} wrapClassName="music-menu-wrap" buttonClassName="music-menu-button">{(close)=><>
              <button type="button" role="menuitem" onClick={()=>{close();startEditMusic(track)}}><Pencil size={15}/>{tr('ویرایش آهنگ','Edit song')}</button>
              <button type="button" role="menuitem" className="danger" onClick={() => { close(); if (window.confirm(tr('این آهنگ از آرشیو حذف شود؟','Delete this song from the collection?'))) deleteMusicTrack(track.id) }}><Trash2 size={15}/>{tr('حذف آهنگ','Delete song')}</button>
            </>}</OverflowMenu>
        </div>
        <MusicPlayer link={track.link} title={track.title} trackId={track.id} language={language} tr={tr}/>
        <div className="music-memory-label">{tr('خاطرهٔ مشترک ما','Our shared memory')}</div>
        <p className="music-memory">“{track.memory}”</p>
        {track.lyrics?<div className="music-lyrics-box"><button type="button" className="music-lyrics-toggle" aria-expanded={openLyricsId===track.id} onClick={()=>setOpenLyricsId(openLyricsId===track.id?null:track.id)}>🎵 {openLyricsId===track.id?tr('بستن متن آهنگ','Hide lyrics'):tr('متن آهنگ','Lyrics')} <span aria-hidden="true">{openLyricsId===track.id?'▴':'▾'}</span></button>{openLyricsId===track.id&&<div className="music-lyrics-text">{track.lyrics}</div>}</div>:<button type="button" className="music-lyrics-add" onClick={()=>startEditMusic(track,true)}>＋ {tr('افزودن متن آهنگ','Add lyrics')}</button>}
        <div className="music-track-bottom"><time>{tr('تاریخ ارسال/خاطره‌ی آهنگ','Sent / memory date')}: {(() => { const d = formatDualDate(musicSentDateKey(track), profile==='Kimia'?'jalaali':'gregorian', language); return d.primary + ' · ' + d.secondary })()}</time></div>
      </article>)}</div> : <div className="music-empty"><Music2 size={28}/><strong>{(data.music ?? []).length ? tr('آهنگی با این جستجو پیدا نشد.','No songs match this search.') : tr('هنوز آهنگی ثبت نکرده‌ایم.','No songs saved yet.')}</strong><span>{tr('اولین آهنگ خاطره‌انگیزتان را ثبت کنید.','Add the first song that means something to you.')}</span></div>}

      </>}
      {tasteTab!=='music' && <div className="shared-panel taste-media-panel">
      <div className="music-intro"><span className="music-icon">✦</span><div><h3>{tasteTab==='فیلم'?tr('فیلم‌های ما','Our films'):tasteTab==='سریال'?tr('سریال‌های ما','Our series'):tr('کتاب‌های ما','Our books')}</h3><p className="muted">{tr('چیزهایی که با هم می‌بینیم، می‌خوانیم و درباره‌شان حرف می‌زنیم.','Things we watch, read and talk about together.')}</p></div></div>
      <div className="shared-form taste-media-form">
        <label>{tr('عنوان','Title')}<input value={mediaTitle} onChange={e=>setMediaTitle(e.target.value)} placeholder={tr('عنوان فیلم، سریال یا کتاب','Title')}/></label>
        <label>{tr('یادداشت کوتاه مشترک','A short shared note')}<textarea value={mediaNote} onChange={e=>setMediaNote(e.target.value)} placeholder={tr('چرا می‌خواهیم تجربه‌اش کنیم؟ یا چه چیزی از آن یادمان بماند؟','Why is it on our list? What should we remember?')}/></label>
        <button className="primary-button" disabled={!mediaTitle.trim()} onClick={()=>{setData(old=>({...old,sharedMedia:[{id:crypto.randomUUID(),kind:tasteTab,title:mediaTitle.trim(),status:'در نوبت',note:mediaNote.trim(),kimiaRating:0,kimiaNote:'',raminRating:0,raminNote:'',createdAt:new Date().toISOString()},...(old.sharedMedia??[])]}));setMediaTitle('');setMediaNote('')}}><Plus size={16}/> {tr('افزودن به دنیای مشترک','Add to our world')}</button>
      </div>
      <div className="shared-filters"><select value={mediaFilter} onChange={e=>setMediaFilter(e.target.value)}><option value="همه">{tr('همه وضعیت‌ها','All statuses')}</option><option value="در نوبت">{tr('در نوبت','Up next')}</option><option value="در حال تجربه">{tr('در حال تجربه','In progress')}</option><option value="تمام‌شده">{tr('تمام‌شده','Finished')}</option></select></div>
      <div className="shared-list">{(data.sharedMedia??[]).filter(x=>x.kind===tasteTab&&(mediaFilter==='همه'||x.status===mediaFilter||(mediaFilter==='در حال تجربه'&&x.status==='در حال دیدن یا خواندن'))).map(item=><article className="media-card" key={item.id}>
        <div className="trip-heading"><b>{item.title}</b><OverflowMenu id={'media-'+item.id} label={tr('گزینه‌های این مورد','Item options')} wrapClassName="shared-item-menu" buttonClassName="shared-item-menu-button" iconSize={16}>{(close)=><button type="button" role="menuitem" className="danger" onClick={()=>{close();if(window.confirm(tr('این مورد حذف شود؟','Delete this item?')))setData(old=>({...old,sharedMedia:(old.sharedMedia??[]).filter(x=>x.id!==item.id)}))}}><Trash2 size={15}/>{tr('حذف','Delete')}</button>}</OverflowMenu></div>
        {item.note&&<p className="taste-shared-note">{item.note}</p>}
        <label className="taste-status-label">{tr('وضعیت','Status')}<select value={item.status==='در حال دیدن یا خواندن'?'در حال تجربه':item.status} onChange={e=>setData(old=>({...old,sharedMedia:(old.sharedMedia??[]).map(x=>x.id===item.id?{...x,status:e.target.value as typeof x.status}:x)}))}><option>در نوبت</option><option>در حال تجربه</option><option>تمام‌شده</option></select></label>
        <div className="review-grid"><label className="kimia-review">♡ کیمیا · {tr('امتیاز از ۱۰','Rating / 10')}<input type="number" min="0" max="10" value={item.kimiaRating} onChange={e=>setData(old=>({...old,sharedMedia:(old.sharedMedia??[]).map(x=>x.id===item.id?{...x,kimiaRating:Math.min(10,Math.max(0,Number(e.target.value)))}:x)}))}/><textarea placeholder={tr('نظر کوتاه کیمیا','Kimia’s note')} value={item.kimiaNote} onChange={e=>setData(old=>({...old,sharedMedia:(old.sharedMedia??[]).map(x=>x.id===item.id?{...x,kimiaNote:e.target.value}:x)}))}/></label><label className="ramin-review">♡ رامین · {tr('امتیاز از ۱۰','Rating / 10')}<input type="number" min="0" max="10" value={item.raminRating} onChange={e=>setData(old=>({...old,sharedMedia:(old.sharedMedia??[]).map(x=>x.id===item.id?{...x,raminRating:Math.min(10,Math.max(0,Number(e.target.value)))}:x)}))}/><textarea placeholder={tr('نظر کوتاه رامین','Ramin’s note')} value={item.raminNote} onChange={e=>setData(old=>({...old,sharedMedia:(old.sharedMedia??[]).map(x=>x.id===item.id?{...x,raminNote:e.target.value}:x)}))}/></label></div>
      </article>)}</div>
      {(data.sharedMedia??[]).filter(x=>x.kind===tasteTab).length===0&&<div className="music-empty"><span>♡</span><strong>{tr('هنوز چیزی در این بخش ثبت نشده.','Nothing here yet.')}</strong><span>{tr('اولین مورد را به فهرست دونفره‌تان اضافه کنید.','Add the first item to your shared list.')}</span></div>}
    </div>}
    </section>}
    {section === 'dates' && <section className={`content-card calendar-card calendar-palette-${calendarTab}`}>
      <SectionArt kind="calendar"/><div className={`calendar-head calendar-head-${calendarTab}`}><div className="calendar-title-row"><h3>{tr('تقویم ما','Our Calendar')}</h3><button type="button" className={'calendar-today-button'+(selectedCalendarDate===todayCalendarKey?' is-today':'')} onClick={jumpToToday} aria-label={tr('پرش به امروز','Jump to today')} title={tr('پرش به امروز','Jump to today')}>📍 {tr('امروز','Today')}</button><div className="calendar-mode-switch" role="group" aria-label={tr('مبنای تقویم','Calendar system')}><button type="button" className={calendarMode==='persian'?'active':''} aria-pressed={calendarMode==='persian'} onClick={()=>changeCalendarMode('persian')}>شمسی</button><button type="button" className={calendarMode==='gregorian'?'active':''} aria-pressed={calendarMode==='gregorian'} onClick={()=>changeCalendarMode('gregorian')}>میلادی</button></div></div><div className="calendar-date-top"><button type="button" className="calendar-month-arrow" aria-label={tr('ماه قبل','Previous month')} onClick={() => moveCalendarMonth(-1)}><ChevronRight size={19} aria-hidden="true"/></button><div className="calendar-selected-date calendar-selected-date-top">
        <div className="calendar-selected-head"><span className="calendar-weekday-chip">{calendarTab==='work'&&workOwner==='Ramin'?new Intl.DateTimeFormat('en-CA',{weekday:'long',timeZone:'America/Regina'}).format(selectedDateObj):calendarMode==='gregorian'?new Intl.DateTimeFormat(language==='fa'?'fa-IR-u-ca-gregory-nu-latn':'en-CA-u-ca-gregory',{weekday:'long'}).format(selectedDateObj):persianDate(selectedDateObj,{weekday:'long'})}</span><strong>{calendarTab==='work'&&workOwner==='Ramin'?new Intl.DateTimeFormat('en-CA-u-ca-gregory',{month:'long',day:'numeric',year:'numeric',timeZone:'America/Regina'}).format(selectedDateObj):calendarMode==='gregorian'?new Intl.DateTimeFormat(language==='fa'?'fa-IR-u-ca-gregory-nu-latn':'en-CA-u-ca-gregory',{month:'long',day:'numeric',year:'numeric'}).format(selectedDateObj):persianDate(selectedDateObj,{day:'numeric',month:'long',year:'numeric'})}</strong></div>
        <div className="calendar-date-references">
          {(calendarTab==='work'&&workOwner==='Ramin')||calendarMode==='gregorian'?<>
            <span><b>{tr('شمسی','Solar Hijri')}</b>{persianDate(selectedDateObj,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span>
            <span><b>{tr('قمری','Lunar')}</b>{new Intl.DateTimeFormat('fa-IR-u-ca-islamic-umalqura',{dateStyle:'full'}).format(selectedDateObj)}</span>
          </>:<>
            <span><b>{tr('قمری','Lunar')}</b>{new Intl.DateTimeFormat('fa-IR-u-ca-islamic-umalqura',{dateStyle:'full'}).format(selectedDateObj)}</span>
            <span><b>{tr('میلادی','Gregorian')}</b>{new Intl.DateTimeFormat('en-US-u-ca-gregory',{dateStyle:'full',timeZone:calendarTab==='work'&&workOwner==='Kimia'?'Asia/Tehran':'Asia/Tehran'}).format(selectedDateObj)}</span>
          </>}
        </div>
        </div><button type="button" className="calendar-month-arrow" aria-label={tr('ماه بعد','Next month')} onClick={() => moveCalendarMonth(1)}><ChevronLeft size={19} aria-hidden="true"/></button></div>
      <div className="calendar-tabs calendar-tabs-top" role="tablist" aria-label={tr('انتخاب تقویم','Choose calendar')}>
        <button type="button" role="tab" aria-selected={calendarTab==='events'} className={calendarTab==='events'?'active':''} onClick={()=>setCalendarTab('events')}><CalendarDays size={17}/><span>{tr('رویداد دونفره','Couple events')}</span></button>
        <button type="button" role="tab" aria-selected={calendarTab==='period'} className={calendarTab==='period'?'active':''} onClick={()=>setCalendarTab('period')}><HeartPulse size={17}/><span>{tr('پریود و PMS','Period & PMS')}</span></button>
        <button type="button" role="tab" aria-selected={calendarTab==='work'} className={calendarTab==='work'?'active':''} onClick={()=>setCalendarTab('work')}><BriefcaseBusiness size={17}/><span>{tr('کار و جلسه','Work & meetings')}</span></button>
      </div></div>
      <div className="calendar-weekdays" dir={calendarMode==='persian'?'rtl':'ltr'} {...calendarSwipeHandlers}>{(calendarMode==='persian'?['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه']:['Mon','Tue','Wed','Thu','Fri','Sat','Sun']).map((day,index)=><span key={index}>{day}</span>)}</div>
      <div className="calendar-grid" dir={calendarMode==='persian'?'rtl':'ltr'} {...calendarSwipeHandlers}>
        {Array.from({ length: monthCells.offset }, (_, index) => <span className="calendar-blank" key={'blank-'+index}/>)}
        {monthCells.days.map((day) => {
          const iso=localDateKey(day), selected=iso===selectedCalendarDate, isToday=iso===todayCalendarKey, hasEvents=calendarTab==='events'&&(data.events??[]).some((event)=>eventLocalDate(event)===iso), hasWork=calendarTab==='work'&&(data.workEvents??[]).some((event)=>!!workOccurrence(event,iso))
          const isPeriod=calendarTab==='period'&&displayPeriodCycles.some((cycle)=>dayBetween(iso,cycle.startDate,cycle.endDate))
          const isPms=calendarTab==='period'&&!isPeriod&&displayPeriodCycles.some((cycle)=>dayBetween(iso,addDateDays(cycle.startDate,-cycle.pmsDays),addDateDays(cycle.startDate,-1)))
          const isForecast=calendarTab==='period'&&!isPeriod&&forecastAfterLatest&&!!forecastEnd&&dayBetween(iso,forecastStart!,forecastEnd)
          const isForecastPms=calendarTab==='period'&&!isPeriod&&!isPms&&forecastAfterLatest&&!!latestCycle&&dayBetween(iso,addDateDays(forecastStart!,-latestCycle.pmsDays),addDateDays(forecastStart!,-1))
          const isOvulation=calendarTab==='period'&&ovulationVisible&&!isPeriod&&!isPms&&!isForecast&&!isForecastPms&&ovulationWindowList.some((window)=>dayBetween(iso,window.start,window.end))
          const classes=['calendar-day',selected?'selected':'',isToday?'is-today':'',hasWork?'has-work':'',isPeriod||isForecast?'cycle-period-day':'',isPms||isForecastPms?'cycle-pms-day':'',isOvulation?'cycle-ovulation-day':''].filter(Boolean).join(' ')
          return <button type="button" key={iso} className={classes} onClick={()=>setSelectedCalendarDate(iso)} aria-current={isToday?'date':undefined} aria-label={new Intl.DateTimeFormat(calendarMode==='persian'?'fa-IR-u-ca-persian':language==='fa'?'fa-IR-u-ca-gregory-nu-latn':'en-US-u-ca-gregory',{dateStyle:'full'}).format(day)}><strong>{calendarMode==='persian'?persianDate(day,{day:'numeric'}):new Intl.DateTimeFormat(language==='fa'?'fa-IR-u-ca-gregory-nu-latn':'en-US-u-ca-gregory',{day:'numeric'}).format(day)}</strong><span className="calendar-secondary-date">{calendarMode==='persian'?new Intl.DateTimeFormat('en-US-u-ca-gregory',{day:'numeric'}).format(day):persianDate(day,{day:'numeric'})}</span><span className="calendar-day-dots">{(isPeriod||isForecast)&&<i className="dot-period"/>}{(isPms||isForecastPms)&&<i className="dot-pms"/>}{isOvulation&&<OvulationHeart/>}{hasEvents&&<i className="dot-event"/>}{hasWork&&<i className="dot-work"/>}</span></button>
        })}
      </div>
      <div className="calendar-legend"><span className="legend-today"><i className="dot-today"/> {tr('امروز','Today')}</span>{calendarTab==='events'?<span><i className="dot-event"/> {tr('رویداد','Event')}</span>:calendarTab==='work'?<span><i className="dot-work"/> {tr('کار/جلسه','Work')}</span>:displayPeriodCycles.length?<><span><i className="dot-period"/> {tr('پریود','Period')}</span>{ovulationVisible&&<span><OvulationHeart/> {tr('تخمک‌گذاری','Ovulation')}</span>}<span><i className="dot-pms"/> PMS</span></>:ovulationVisible?<span><OvulationHeart/> {tr('تخمک‌گذاری','Ovulation')}</span>:null}</div>
      {calendarTab==='period' && displayPeriodCycles.length>0 && <div className="period-phase-map period-phase-under-calendar" aria-label={tr('نقشه‌ی فازهای چرخه','Cycle phase map')}>
        <div className="period-phase-bar" dir="ltr">
          {periodPhaseSegments.map((segment)=><span key={segment.id} className={'period-phase-segment '+segment.key} style={{width:segment.percent+'%'}}/>)}
          {periodMarkerPercent!==null&&<i className="period-phase-marker" style={{left:periodMarkerPercent+'%'}} aria-hidden="true"/>}
        </div>
        <div className="period-phase-legend">
          <span><i className="legend-period"/>{tr('پریود','Period')} · {periodNumberText(periodPhaseSegments[0].days)} {tr('روز','days')}</span>
          {ovulationVisible&&<span><OvulationHeart/>{tr('تخمک‌گذاری','Ovulation')} · {tr('تخمینی','estimated')}</span>}
          <span><i className="legend-calm"/>{tr('روزهای عادی','Calm days')} · {periodNumberText(calmSegmentDays)} {tr('روز','days')}</span>
          <span><i className="legend-pms"/>PMS · {periodNumberText(periodPhaseSegments[periodPhaseSegments.length-1].days)} {tr('روز','days')}</span>
        </div>
      </div>}
      {calendarTab==='events' && <div className="calendar-tab-panel" role="tabpanel">
        <SectionArt kind="special" className="section-art-special"/><div className="calendar-occasions"><b>{tr('روزهای خاص ما','Our Special Days')}</b>{selectedOccasions.length?selectedOccasions.map((occasion,index)=><span key={index}>✧ {occasion}</span>):<small>{tr('روز خاصی در فهرست داخلی برای این روز ثبت نشده.','No special day listed for this date.')}</small>}</div>
        <button type="button" className={'collapsible-form-button event-form-open-button'+(eventFormOpen?' is-open':'')} aria-expanded={eventFormOpen} aria-controls="calendar-event-form" onClick={()=>setEventFormOpen(v=>!v)}><Plus size={17}/>{eventEditingId?tr('ویرایش رویداد','Edit event'):tr('ثبت رویداد تازه','Add a new event')}<span className="collapsible-form-chevron" aria-hidden="true">{eventFormOpen?'▴':'▾'}</span></button>
        <div className={'collapsible-form'+(eventFormOpen?' is-open':'')} aria-hidden={!eventFormOpen}><div className="collapsible-form-inner"><div className="calendar-event-form" id="calendar-event-form" dir={language==='fa'?'rtl':'ltr'}><h4>{eventEditingId?tr('ویرایش رویداد','Edit event'):tr('ثبت رویداد تازه','Add a new event')}</h4><DualDatePicker label={tr('تاریخ رویداد','Event date')} value={selectedCalendarDate} onChange={(iso)=>{setSelectedCalendarDate(iso);setCalendarAnchor(dateFromKey(iso))}} profile={profile} language={language} accent="calendar"/><label>{tr('عنوان رویداد','Event title')}<input value={eventTitle} onChange={event=>setEventTitle(event.target.value)} onKeyDown={event=>{if(event.key==='Enter')addCalendarEvent()}} placeholder={tr('عنوان؛ تولد، سالگرد، قرار دونفره…','Title: birthday, anniversary, date…')}/></label><label>{tr('توضیحات (اختیاری)','Note (optional)')}<textarea value={eventNote} onChange={event=>setEventNote(event.target.value)} placeholder={tr('توضیحات کوتاه (اختیاری)','Short note (optional)')}/></label><button type="button" className="primary-button event-save-button" onClick={addCalendarEvent} disabled={!eventTitle.trim()}><Plus size={16}/>{eventEditingId?tr('ذخیره‌ی ویرایش','Save edit'):tr('ثبت رویداد','Save event')}</button>{eventEditingId&&<button type="button" className="event-cancel-form" onClick={resetEventForm}>{tr('لغو ویرایش','Cancel edit')}</button>}</div></div></div>
        <div className="calendar-events"><h4>{tr('رویدادهای این روز','Events on this day')} <span>{selectedEvents.length}</span></h4>{selectedEvents.length?selectedEvents.map(event=><article className="calendar-event" key={event.id}><span className="event-dot">♡</span><div><strong>{event.title}</strong>{event.note&&<small>{event.note}</small>}</div><OverflowMenu id={'event-menu-'+event.id} label={tr('گزینه‌های رویداد','Event options')} wrapClassName="event-menu-wrap" buttonClassName="event-menu-button" iconSize={17}>{(close)=><><button type="button" role="menuitem" onClick={()=>{close();startEditCalendarEvent(event)}}><Pencil size={14}/>{tr('ویرایش','Edit')}</button><button type="button" role="menuitem" className="menu-danger" onClick={()=>{close();if(window.confirm(tr('این رویداد حذف شود؟','Delete this event?')))deleteCalendarEvent(event.id)}}><Trash2 size={14}/>{tr('حذف','Delete')}</button></>}</OverflowMenu></article>):<p className="muted">{tr('برای این روز هنوز رویدادی ثبت نشده.','No events saved for this day yet.')}</p>}</div>
        <div className="calendar-all-events"><h4>{tr('همهٔ رویدادها','All events')}</h4>{(data.events??[]).length?[...(data.events??[])].sort((a,b)=>a.date.localeCompare(b.date)).map(event=><button type="button" key={event.id} onClick={()=>{const day=eventLocalDate(event);setSelectedCalendarDate(day);setCalendarAnchor(dateFromKey(day))}}><strong>{event.title}</strong><span>{calendarMode==='persian'?persianDate(dateFromKey(eventLocalDate(event)),{dateStyle:'medium'}):new Intl.DateTimeFormat(language==='fa'?'fa-IR-u-ca-gregory-nu-latn':'en-CA-u-ca-gregory',{dateStyle:'medium'}).format(dateFromKey(eventLocalDate(event)))}</span></button>):<p className="muted">{tr('رویدادی ثبت نشده است.','No events yet.')}</p>}</div>
      </div>}
      {calendarTab==='period' && <div className="calendar-tab-panel" role="tabpanel">
        <section className="cycle-tracker" aria-label={tr('ردیاب قاعدگی و PMS','Period and PMS tracker')}>
          <div className="cycle-heading"><div><span className="cycle-icon"><HeartPulse size={20}/></span><div><h3>{tr('چرخه قاعدگی و PMS','Period & PMS tracker')}</h3><p>{isKimia?tr('فقط روی گوشی تو','Only on your phone'):tr('نمایش فقط‌خواندنی','Read-only view')}</p></div></div></div>
          
          {isKimia&&repairTodayStart&&<div className="period-repair-card" role="alert">
            <b>{tr('شروع پریود امروز ثبت شده؛ اگر اشتباهی زده‌ای، همین‌جا درستش کن 🌸','A period start is saved for today; if that was an accidental tap, fix it right here 🌸')}</b>
            {repairTodayStart.kind==='remove'
              ? <button type="button" className="primary-button" onClick={removeAccidentalStart}>{tr('حذف شروع اشتباهی امروز','Remove today’s accidental start')}</button>
              : <button type="button" className="primary-button" onClick={()=>startEditPeriodCycle(repairTodayStart.cycle)}>{tr('اصلاح تاریخ‌های این دوره','Fix this period’s dates')}</button>}
          </div>}
          {isKimia&&<div className="period-status-cards">
            <div className="period-status-card is-phase"><span aria-hidden="true">🌸</span><div><small>{tr('وضعیت امروز','Today')}</small><strong>{todayIsOvulation&&carePhaseInfo.phase==='none'?tr('بازه‌ی تخمک‌گذاری','Ovulation window'):carePhaseLabel(carePhaseInfo.phase, language)}{carePhaseInfo.predicted?tr(' · پیش‌بینی',' · estimated'):''}</strong></div></div>
            <div className="period-status-card is-ovulation"><span aria-hidden="true"><OvulationHeart size={22}/></span><div><small>{tr('تخمک‌گذاری تخمینی','Estimated ovulation')}</small><strong>{!showOvulation?tr('نمایش خاموش است','Display is off'):nextOvulation?periodDateText(nextOvulation.start)+' '+tr('تا','to')+' '+periodDateText(nextOvulation.end):tr('پس از ثبت ۲ دوره','After 2 periods')}</strong></div></div>
          </div>}
          {isKimia&&<button type="button" className="soft-button period-quick-start" onClick={()=>correctActualStart(careToday)}>{tr('امروز پریودم شروع شد 🌸','My period started today 🌸')}</button>}
          {isKimia&&periodUndo&&<div className="period-undo-bar" role="status"><span>{tr('اگر اشتباهی ثبت شد، همین‌جا برگردان 🌸','If that was a mistake, undo it here 🌸')}</span><button type="button" onClick={undoActualStart}>{tr('برگرداندن ثبت','Undo')}</button></div>}
          <div className="care-card care-summary-card">
            <h4>{tr('کنارتم 💗','I’m here for you 💗')}</h4>
            {isKimia ? <>
              <p>{carePhaseInfo.phase==='none' ? tr('امروز خارج از بازه‌ی PMS و پریودی 🌸','Today you are outside your PMS and period window 🌸') : <><b>{carePhaseLabel(carePhaseInfo.phase, language)}{carePhaseInfo.predicted?tr(' (پیش‌بینی)',' (estimated)'):''}</b> — {careMessageForKimia(carePhaseInfo.phase, language, careDaySeed)}</>}</p>
              <div className="care-summary-grid">
                <div><small>{tr('وضعیت امروز','Today')}</small><strong>{carePhaseLabel(carePhaseInfo.phase, language)}{carePhaseInfo.predicted?tr(' · پیش‌بینی',' · estimated'):''}</strong></div>
                <div><small>{tr('شروع احتمالی بعدی','Next estimated start')}</small><strong>{forecastStart?(language==='fa'?jalaliDateLabel(forecastStart):dateLabel(forecastStart,'en')):tr('پس از ثبت ۲ دوره','After 2 periods')}</strong>{forecastStart&&forecastEnd&&<span>{tr('تا ','to ')}{language==='fa'?jalaliDateLabel(forecastEnd):dateLabel(forecastEnd,'en')}</span>}</div>
                <div><small>{tr('میانگین طول چرخه','Average cycle')}</small><strong>{averageCycleLength?averageCycleLength.toLocaleString(language==='fa'?'fa-IR':'en-CA')+' '+tr('روز','days'):tr('پس از ۲ شروع','After 2 starts')}</strong></div>
              </div>
              {renderCareIdeas()}
            </> : <>
              {careShare?.shareCycle && careShare.phase!=='none' ? <><p><b>{carePhaseLabel(careShare.phase, language)}{careShare.predicted?tr(' (پیش‌بینی)',' (estimated)'):''}</b></p><p>{careMessage(careShare.phase, language, careDaySeed)}</p></> : <p>{tr('هنوز اجازه‌ی نمایش وضعیت داده نشده؛ یک احوال‌پرسی عاشقانه همیشه قشنگ است 💗','Cycle sharing is not enabled yet; a loving check-in is always beautiful 💗')}</p>}
              {careShare?.shareMood && careShare.log && careShare.log.date===careToday && <div className="care-log-summary"><b>{tr('حال امروز کیمیا 🩷','Kimia today 🩷')}</b>{careLogFeelings(careShare.log).length>0&&<div>{careLogFeelings(careShare.log).join('، ')}</div>}{careShare.log.energy&&<div>{tr('انرژی: ','Energy: ')}{careShare.log.energy}</div>}{careLogHelps(careShare.log).length>0&&<div>{tr('به او انرژی می‌دهد: ','Energizes her: ')}{careLogHelps(careShare.log).join('، ')}</div>}{(careShare.log.needs?.length||careShare.log.wish)&&<div>{tr('امروز لازم دارد: ','Today she needs: ')}{[...(careShare.log.needs??[]),careShare.log.wish].filter(Boolean).join('، ')}</div>}</div>}
              {renderCareIdeas()}
              <div className="care-actions"><button type="button" className="primary-button" onClick={()=>{const msg=tr('کیمیا جان، کنارتم 💗 ','Kimia, I’m here for you 💗 ')+careMessage(careShare?.shareCycle?careShare.phase:'none',language,careDaySeed);setPreparedPeriodMessage(msg);void navigator.clipboard?.writeText(msg).catch(()=>undefined)}}>{tr('کپی پیام برای کیمیا','Copy message for Kimia')}</button></div>
              <div className="cycle-gentle-message ramin-support-action"><span>💗</span><button type="button" onClick={prepareSupportiveMessage}><MessageCircle size={16}/>{tr('آماده کردن پیام حمایتی برای کیمیا','Prepare a supportive message for Kimia')}</button></div>
              {preparedPeriodMessage&&<div className="period-message-preview"><p>{preparedPeriodMessage}</p><button type="button" onClick={()=>void navigator.clipboard?.writeText(preparedPeriodMessage)}><Copy size={15}/>{tr('کپی پیام','Copy message')}</button></div>}
            </>}
            {careNotice && <p role="status">{careNotice}</p>}
          </div>
          {!isKimia&&ovulationVisible&&<div className="period-status-cards"><div className="period-status-card is-ovulation"><span aria-hidden="true"><OvulationHeart size={22}/></span><div><small>{tr('تخمک‌گذاری تخمینی کیمیا','Kimia’s estimated ovulation')}</small><strong>{todayIsOvulation?tr('امروز در بازه‌ی تخمینی است','Today is in the estimated window'):nextOvulation?periodDateText(nextOvulation.start)+' '+tr('تا','to')+' '+periodDateText(nextOvulation.end):tr('بازه‌ی تازه‌ای ثبت نشده','No upcoming window yet')}</strong></div></div></div>}
          {!isKimia&&careShare?.shareHistory&&renderPeriodHistory(false)}
          {isKimia&&<>
          <div className="care-card care-log-link-card">
            <h4>{tr('ثبت حال امروز 💗','Today’s feelings 💗')}</h4>
            <p>{tr('خانه‌ی ثبت حالت حالا «حال دل ما» است؛ همان‌جا با همان انتخاب‌های امروزت ثبتش کن 🌸','Your daily feelings now live in Our Hearts, with the same selections 🌸')}</p>
            <div className="care-actions"><button type="button" className="primary-button" onClick={()=>{setSection('mood');window.setTimeout(()=>document.getElementById('care-log-home')?.scrollIntoView({behavior:'smooth',block:'start'}),80)}}>{tr('رفتن به ثبت حال در حال دل ما 💗','Open today’s feelings in Our Hearts 💗')}</button></div>
          </div>
              <details className="care-settings">
                <summary><span className="care-settings-icon"><Settings size={18}/></span><b>{tr('تنظیمات','Settings')}</b><span className="care-settings-count">{[careShare?.shareCycle,careShare?.shareMood,careShare?.shareHistory,careShare?.shareOvulation].filter(Boolean).length.toLocaleString(language==='fa'?'fa-IR':'en-CA')} {tr('از ۴ اجازه روشن است','of 4 permissions on')}</span><span className="care-settings-chevron" aria-hidden="true">⌄</span></summary>
              <div className="care-toggles">
                <div className="care-toggle"><div><b>{tr('نمایش تخمک‌گذاری','Show ovulation')}</b><small>{tr('بازه‌ی سبز روشن در نوار چرخه و تقویم؛ تخمینی و بر اساس ثبت‌های توست.','The light-green window in the cycle bar and calendar; an estimate from your records.')}</small></div><button type="button" role="switch" aria-checked={showOvulation} aria-label={tr('نمایش تخمک‌گذاری','Show ovulation')} className="care-switch" onClick={toggleOvulationDisplay}/></div>
                <div className="care-toggle"><div><b>{tr('نمایش تخمک‌گذاری به رامین','Share ovulation with Ramin')}</b><small>{tr('فقط بازه‌ی سبز تخمینی در تقویم رامین؛ جدا از بقیه‌ی اجازه‌ها و پیش‌فرض خاموش.','Only the estimated green window in Ramin’s calendar; separate from the other permissions and off by default.')}</small></div><button type="button" role="switch" aria-checked={!!careShare?.shareOvulation} aria-label={tr('نمایش تخمک‌گذاری به رامین','Share ovulation with Ramin')} className="care-switch" onClick={()=>publishCare({ shareOvulation: !careShare?.shareOvulation, ovulationWindows: !careShare?.shareOvulation ? ovulationWindows(sortedPeriodCycles, forecastStart).map((w)=>({start:w.start,end:w.end})) : undefined })}/></div>
                <div className="care-toggle"><div><b>{tr('نمایش وضعیت چرخه به رامین','Share cycle status with Ramin')}</b><small>{tr('فقط فاز امروز؛ تاریخ‌ها روی گوشی تو می‌ماند.','Only today’s phase; dates stay on your phone.')}</small></div><button type="button" role="switch" aria-checked={!!careShare?.shareCycle} aria-label={tr('نمایش وضعیت چرخه به رامین','Share cycle status')} className="care-switch" onClick={()=>publishCare({ shareCycle: !careShare?.shareCycle, phase: carePhaseInfo.phase, predicted: carePhaseInfo.predicted })}/></div>
                <div className="care-toggle"><div><b>{tr('نمایش حال و چیزهای انرژی‌بخش به رامین','Share feelings & energizers with Ramin')}</b><small>{tr('فقط ثبت امروز، جدا از اجازه‌ی بالا.','Only today’s log, separate from the toggle above.')}</small></div><button type="button" role="switch" aria-checked={!!careShare?.shareMood} aria-label={tr('نمایش حال به رامین','Share feelings')} className="care-switch" onClick={toggleShareMood}/></div>
                <div className="care-toggle"><div><b>{tr('نمایش تاریخچه‌ی دوره‌ها به رامین','Share period history with Ramin')}</b><small>{tr('دوره‌های گذشته در تقویم رامین؛ خاموش‌کردن نسخه‌ی اشتراکی را پاک می‌کند.','Past cycles in Ramin’s calendar; turning it off removes the shared copy.')}</small></div><button type="button" role="switch" aria-checked={!!careShare?.shareHistory} aria-label={tr('نمایش تاریخچه‌ی دوره‌ها به رامین','Share period history')} className="care-switch" onClick={()=>publishCare({ shareHistory: !careShare?.shareHistory, history: !careShare?.shareHistory ? sortedPeriodCycles.map((c)=>({startDate:c.startDate,endDate:c.endDate,pmsDays:c.pmsDays})) : undefined })}/></div>
              </div>
              </details>
          <details className="care-accordion period-entry-accordion"><summary><b>{tr('ثبت و اصلاح دوره 🌸','Log & correct a period 🌸')}</b><span className="care-accordion-chevron" aria-hidden="true">⌄</span></summary>
            <div className="care-accordion-body">
              <div className="period-entry-tabs" role="tablist" aria-label={tr('نوع ثبت دوره','Period entry type')}>
                <button type="button" role="tab" aria-selected={periodEntryTab==='actual'} className={periodEntryTab==='actual'?'active':''} onClick={()=>{setPeriodEntryTab('actual');setPeriodEntryFeedback(null)}}>{tr('شروع واقعی این دوره','Actual start')}</button>
                <button type="button" role="tab" aria-selected={periodEntryTab==='past'} className={periodEntryTab==='past'?'active':''} onClick={()=>{setPeriodEntryTab('past');setPeriodEntryFeedback(null)}}>{tr('ثبت دوره‌ی گذشته','Log a past period')}</button>
              </div>
              {periodEntryTab==='actual' ? <div className="period-entry-panel" role="tabpanel">
                <div className="care-actions period-entry-actions"><button type="button" className="primary-button" onClick={()=>correctActualStart(careToday)}>{tr('امروز پریودم شروع شد 🌸','My period started today 🌸')}</button></div>
                <DualDatePicker label={tr('تاریخ واقعی شروع','Actual start date')} value={actualStartInput} onChange={setActualStartInput} profile={profile} language={language} max={careToday} allowClear accent="period" placeholder={tr('تاریخ را انتخاب کن','Choose a date')}/>
                <div className="care-actions period-entry-actions"><button type="button" className="soft-button" disabled={!actualStartInput} onClick={()=>correctActualStart(actualStartInput)}>{tr('ثبت تاریخ واقعی','Save actual date')}</button></div>
              </div> : <div className="period-entry-panel cycle-entry" role="tabpanel">
                <div className="cycle-date-fields">
                  <DualDatePicker label={tr('تاریخ شروع','Start date')} value={periodStartInput} onChange={setPeriodStartInput} profile={profile} language={language} max={careToday} allowClear accent="period"/>
                  <DualDatePicker label={tr('تاریخ پایان','End date')} value={periodEndInput} onChange={setPeriodEndInput} profile={profile} language={language} min={periodStartInput||undefined} max={careToday} allowClear accent="period"/>
                  <label>{tr('مدت PMS پیش از شروع (روز)','PMS days before start')}<input type="number" min="0" max="14" value={pmsDaysInput} onChange={event=>setPmsDaysInput(event.target.value)}/></label>
                </div>
                {periodStartInput&&periodEndInput&&periodEndInput>=periodStartInput&&<p className="period-duration-preview">{tr('مدت این دوره','This period lasts')}: <b>{periodNumberText(periodDuration({startDate:periodStartInput,endDate:periodEndInput}))} {tr('روز','days')}</b></p>}
                <button type="button" className="primary-button period-entry-save" disabled={!periodStartInput||!periodEndInput} onClick={savePeriodCycle}><Plus size={16}/>{tr('ذخیره دوره در تاریخچه','Save period to history')}</button>
              </div>}
              {periodEntryFeedback&&<p className={'period-feedback '+periodEntryFeedback.kind} role="status">{periodEntryFeedback.text}</p>}
            </div>
          </details>
          <details className="care-accordion period-details-accordion"><summary><b>{tr('جزئیات چرخه و تاریخ انتخاب‌شده 🌷','Cycle details & selected date 🌷')}</b><span className="care-accordion-chevron" aria-hidden="true">⌄</span></summary>
            <div className="care-accordion-body period-details-body">
              <div className={'period-selected-status '+(selectedIsPeriod||selectedForecastPeriod?'is-period':selectedIsPms||selectedForecastPms?'is-pms':selectedIsOvulation?'is-ovulation':'is-calm')}>
                <span className="period-selected-icon" aria-hidden="true">{selectedIsPeriod||selectedForecastPeriod?'🌸':selectedIsPms||selectedForecastPms?'🌷':selectedIsOvulation?<OvulationHeart size={20}/>:'💗'}</span>
                <div><small>{periodDateText(selectedCalendarDate)}</small><strong>{selectedIsPeriod?tr('روزهای پریود','Period days'):selectedIsPms?tr('روزهای PMS','PMS days'):selectedForecastPeriod?tr('احتمال شروع پریود','Period may start around here'):selectedForecastPms?tr('احتمال PMS','PMS may be around here'):selectedIsOvulation?tr('بازه‌ی تخمینی تخمک‌گذاری','Estimated ovulation window'):tr('خارج از بازه‌ی ثبت‌شده','Outside tracked dates')}</strong>{(selectedForecastPeriod||selectedForecastPms||selectedIsOvulation)&&<p>{tr('تخمینی و قطعی نیست.','An estimate, not a certainty.')}</p>}</div>
              </div>
              <div className="period-stats-grid">
                <div><small>{tr('میانگین طول چرخه','Average cycle')}</small><strong>{averageCycleLength?periodNumberText(averageCycleLength)+' '+tr('روز','days'):tr('پس از ۲ شروع','After 2 starts')}</strong></div>
                <div><small>{tr('میانگین مدت پریود','Average period')}</small><strong>{periodStats.bleedLengths.length>=2&&periodStats.averageBleedLength?periodNumberText(periodStats.averageBleedLength)+' '+tr('روز','days'):tr('با ثبت بیشتر دقیق‌تر می‌شود','More records help')}</strong></div>
                <div><small>{tr('دامنه‌ی معمول چرخه','Usual cycle range')}</small><strong>{periodStats.usualCycleRange?periodNumberText(periodStats.usualCycleRange.min)+'–'+periodNumberText(periodStats.usualCycleRange.max)+' '+tr('روز','days'):tr('هنوز داده کافی نیست','Not enough data yet')}</strong></div>
                <div><small>{tr('شروع احتمالی بعدی','Next likely start')}</small><strong>{periodStats.likelyStartWindow?(periodStats.likelyStartWindow.start===periodStats.likelyStartWindow.end?periodDateText(periodStats.likelyStartWindow.start):periodDateText(periodStats.likelyStartWindow.start)+' '+tr('تا','to')+' '+periodDateText(periodStats.likelyStartWindow.end)):tr('پس از ثبت ۲ دوره','After 2 periods')}</strong></div>
              </div>
              <p className="period-estimate-note">{tr('عددها تخمینی و بر اساس ثبت‌های توست 🌸','Estimates based on your records 🌸')}</p>
              {selectedCyclePhase&&<div className="cycle-gentle-message period-gentle-message"><span>{selectedIsPeriod||selectedForecastPeriod?'🌸':selectedIsOvulation?<OvulationHeart size={18}/>:'🌷'}</span><p><b>{tr('کنارتم 💗','I’m here for you 💗')}</b> {tr('کیمیا این روزها بیشتر از همیشه به مهربانی تو نیاز دارد؛ به یک پیام، یک لبخند و حسِ «کنارتم».','These days Kimia needs your kindness more than ever; a message, a smile, and the feeling of “I’m here for you.”')}</p><button type="button" onClick={preparePeriodMessage}><MessageCircle size={16}/>{tr('آماده کردن پیام برای رامین','Prepare a message for Ramin')}</button></div>}
              {preparedPeriodMessage&&<div className="period-message-preview"><p>{preparedPeriodMessage}</p><button type="button" onClick={()=>void navigator.clipboard?.writeText(preparedPeriodMessage)}><Copy size={15}/>{tr('کپی پیام','Copy message')}</button></div>}
            </div>
          </details>
          {renderPeriodHistory(true)}
          </>}
          {!isKimia&&<p className="cycle-note">{tr('بدون اجازه‌ی جدا، تاریخچه فقط روی گوشی کیمیا می‌ماند.','Without separate permission, history stays only on Kimia’s phone.')}</p>}
        </section>
      </div>}
      {calendarTab==='work' && <div className="calendar-tab-panel" role="tabpanel">
        <button type="button" className={'work-form-open-button'+(workFormOpen?' is-open':'')} aria-expanded={workFormOpen} aria-controls="work-event-form" onClick={()=>setWorkFormOpen(v=>!v)}><Plus size={17}/>{workFormOpen?tr('بستن فرم ثبت برنامه','Close schedule form'):tr('ثبت برنامه‌ی تازه','Add a new schedule')}<span className="work-form-chevron" aria-hidden="true">▾</span></button>
        <div className={'work-form-collapse'+(workFormOpen?' is-open':'')} aria-hidden={!workFormOpen}><div className="work-form-collapse-inner"><div className="work-event-form" id="work-event-form" data-owner={workOwner} dir={language==='fa'?'rtl':'ltr'}><h4>{workEditing?tr('ویرایش جلسه','Edit meeting'):tr('ثبت کار یا جلسه','Add work or meeting')}</h4><DualDatePicker label={tr('تاریخ کار یا جلسه','Work or meeting date')} value={selectedCalendarDate} onChange={(iso)=>{setSelectedCalendarDate(iso);setCalendarAnchor(dateFromKey(iso))}} profile={profile} language={language} accent="work"/><label className="work-zone-label">{tr('ساعت را به وقت کدام شهر وارد می‌کنی؟','Which city time are you entering?')}</label><div className="work-city-dropdown"><button type="button" className="work-city-toggle" aria-expanded={cityMenuOpen} aria-haspopup="listbox" onClick={()=>setCityMenuOpen(v=>!v)}><span>{workEntryZone===TEHRAN_TZ?'🩷 ':workEntryZone===REGINA_TZ?'🩵 ':'📍 '}{cityLabel(workEntryZone,language)}</span><span className="work-city-chevron" aria-hidden="true">{cityMenuOpen?'▴':'▾'}</span></button>{cityMenuOpen&&<div className="work-city-panel"><div className="work-city-presets" role="listbox" aria-label={tr('شهرهای پرکاربرد','Common cities')}>{CITY_PRESETS.map(c=><button type="button" role="option" aria-selected={workEntryZone===c.tz} key={c.tz} className={workEntryZone===c.tz?'active':''} onClick={()=>{setWorkEntryZone(c.tz);setCityMenuOpen(false)}}>{c.tz===TEHRAN_TZ?'🩷 ':c.tz===REGINA_TZ?'🩵 ':''}{language==='fa'?c.fa:c.en}{workEntryZone===c.tz?' ✓':''}</button>)}</div><div className="work-zone-search"><input value={zoneSearch} onChange={e=>setZoneSearch(e.target.value)} placeholder={tr('شهر دیگری؟ جست‌وجو کن…','Another city? Search…')} aria-label={tr('جست‌وجوی شهر','Search city')}/>{zoneSearch.trim()&&<div className="work-zone-results">{allTimeZones().filter(tz=>(tz+' '+(CITY_FA[tz]||'')).toLowerCase().includes(zoneSearch.trim().toLowerCase())).slice(0,8).map(tz=><button type="button" key={tz} onClick={()=>{setWorkEntryZone(tz);setZoneSearch('');setCityMenuOpen(false)}}>{cityLabel(tz,language)} <small dir="ltr">{tz}</small></button>)}</div>}</div></div>}</div><p className="work-zone-hint">{tr('اصفهان و رجاینا خودکار حساب می‌شود.','Isfahan & Regina auto-calculated.')}</p><div className="work-time-fields"><label>{tr('ساعت شروع','Start time')}<Time24Select value={workStart} onChange={setWorkStart} language={language} label={tr('ساعت شروع','Start time')}/></label><label>{tr('ساعت پایان','End time')}<Time24Select value={workEnd} onChange={setWorkEnd} language={language} label={tr('ساعت پایان','End time')}/></label></div>{(()=>{const st=localDateTimeToUtc(selectedCalendarDate,workStart,workEntryZone),en=localDateTimeToUtc(selectedCalendarDate,workEnd,workEntryZone),loc=language==='fa'?'fa-IR':'en-CA';return <div className="work-dual-preview" aria-live="polite">{workEntryZone!==TEHRAN_TZ&&workEntryZone!==REGINA_TZ&&<span className="dual-city">📍 {cityLabel(workEntryZone,language)}<b dir="ltr">{cityTimeRange(st,en,workEntryZone,loc)}</b><small>{dayShiftLabel(st,workEntryZone,selectedCalendarDate,language)}</small></span>}<span className="dual-kimia">🩷 {tr('کیمیا · اصفهان','Kimia · Isfahan')}<b dir="ltr">{cityTimeRange(st,en,TEHRAN_TZ,loc)}</b><small>{dayShiftLabel(st,TEHRAN_TZ,selectedCalendarDate,language)}</small></span><span className="dual-ramin">🩵 {tr('رامین · رجاینا','Ramin · Regina')}<b dir="ltr">{cityTimeRange(st,en,REGINA_TZ,loc)}</b><small>{dayShiftLabel(st,REGINA_TZ,selectedCalendarDate,language)}</small></span></div>})()}<div className="work-quick-chips" aria-label={tr('انتخاب سریع نوع برنامه','Quick schedule type')}><button type="button" onClick={()=>setWorkNote(tr('جلسه','Meeting'))}>{tr('جلسه','Meeting')}</button><button type="button" onClick={()=>setWorkNote(tr('کلاس','Class'))}>{tr('کلاس','Class')}</button><button type="button" onClick={()=>setWorkNote(tr('شیفت کاری','Work shift'))}>{tr('شیفت کاری','Work shift')}</button><button type="button" onClick={()=>setWorkNote(tr('کار شخصی','Personal task'))}>{tr('کار شخصی','Personal task')}</button></div><label>{tr('توضیح کوتاه','Short note')}<input id="work-note-input" value={workNote} onChange={event=>setWorkNote(event.target.value)} onKeyDown={event=>{if(event.key==='Enter')addWorkEvent()}} placeholder={tr('مثلاً جلسه، شیفت کاری، کلاس…','e.g. meeting, work shift, class…')}/></label>{workEditing?.scope!=='one'&&<div className="work-repeat-box">
          <button type="button" className={'work-repeat-toggle'+((workEditing||workRepeat)?' active':'')} aria-pressed={!!workEditing||workRepeat} disabled={!!workEditing} onClick={()=>{const next=!workRepeat;setWorkRepeat(next);if(next){setWorkEndMode('none');setWorkUntil('');if(!workWeekdays.length)setWorkWeekdays([dateFromKey(selectedCalendarDate).getDay()])}}}>🔁 {tr('هر هفته تکرار شود','Repeat weekly')}</button>
          {(workEditing||workRepeat)&&<>
            <div className="work-weekday-chips" role="group" aria-label={tr('روزهای هفته','Weekdays')}>{WEEKDAY_ORDER.map(day=><button type="button" key={day} aria-pressed={workWeekdays.includes(day)} className={workWeekdays.includes(day)?'active':''} onClick={()=>setWorkWeekdays(current=>current.includes(day)?current.filter(d=>d!==day):[...current,day])}>{language==='fa'?WEEKDAY_FA[day]:WEEKDAY_EN[day].slice(0,3)}</button>)}</div>
            <div className="work-end-mode" role="group" aria-label={tr('پایان تکرار هفتگی','Weekly repeat end')}>
              <button type="button" aria-pressed={workEndMode==='none'} className={workEndMode==='none'?'active':''} onClick={()=>{setWorkEndMode('none');setWorkUntil('')}}>{tr('بدون پایان؛ همه‌ی ماه‌ها','No end; every month')}</button>
              <button type="button" aria-pressed={workEndMode==='date'} className={workEndMode==='date'?'active':''} onClick={()=>setWorkEndMode('date')}>{tr('تا تاریخ مشخص','Until a date')}</button>
            </div>
            {workEndMode==='date'&&<DualDatePicker className="work-until-label" label={tr('تاریخ پایان تکرار','Repeat end date')} value={workUntil} onChange={setWorkUntil} profile={profile} language={language} min={selectedCalendarDate} allowClear accent="work"/>}
            <p className="work-repeat-hint">{workEndMode==='date'&&workUntil?tr('تا این تاریخ، هر هفته در روزهای انتخابی و در همه‌ی ماه‌های بین راه دیده می‌شود.','Shown every week on the selected days, in every month until this date.'):tr('بدون تاریخ پایان، در ماه‌های بعد هم هر هفته دیده می‌شود تا وقتی خودت حذفش کنی.','With no end date, it appears every week in later months too, until you delete it.')}</p>
          </>}
        </div>}
        {workEditing&&<p className="work-editing-note">{workEditing.scope==='one'?tr('در حال ویرایش فقط همین جلسه هستی؛ اگر تاریخش را جابه‌جا کنی، همان یک جلسه در تقویم جابه‌جا می‌شود و بقیه‌ی تکرارها سر جایشان می‌مانند.','Editing only this meeting; if you move its date, that one meeting moves on the calendar and the other repeats stay put.'):tr('در حال ویرایش همه‌ی تکرارهای این برنامه‌ی هفتگی هستی.','Editing all repeats of this weekly schedule.')}</p>}
        <button type="button" className="primary-button work-save-button" disabled={!workNote.trim()||workEnd<=workStart||((workRepeat||workEditing?.scope==='all')&&!workWeekdays.length)||(workEndMode==='date'&&!workUntil)} onClick={addWorkEvent}><Plus size={16}/>{workEditing?tr('ذخیره‌ی ویرایش','Save edit'):tr('ثبت برنامه','Save schedule')}</button>
        {workEditing?<button type="button" className="work-cancel-edit" onClick={resetWorkForm}>{tr('لغو ویرایش','Cancel edit')}</button>:<button type="button" className="work-cancel-edit" onClick={()=>setWorkFormOpen(false)}>{tr('بستن فرم','Close form')}</button>}</div></div></div>
        <div className="work-day-segments" role="tablist" aria-label={tr('برنامه‌ها یا کارهای روزانه','Schedules or daily tasks')}>
          <button type="button" role="tab" aria-selected={workDayView==='programs'} className={'work-day-segment'+(workDayView==='programs'?' active':'')} onClick={()=>setWorkDayView('programs')}>{tr('برنامه‌های این روز','Schedules for this day')} · {language==='fa'?selectedWorkEvents.length.toLocaleString('fa-IR'):selectedWorkEvents.length}</button>
          <button type="button" role="tab" aria-selected={workDayView==='tasks'} className={'work-day-segment'+(workDayView==='tasks'?' active':'')} onClick={()=>setWorkDayView('tasks')}>{tr('کارهای روزانه','Daily tasks')}{dailyTaskCounts.total>0?` · ${language==='fa'?dailyTaskCounts.done.toLocaleString('fa-IR'):dailyTaskCounts.done} ${tr('از','of')} ${language==='fa'?dailyTaskCounts.total.toLocaleString('fa-IR'):dailyTaskCounts.total}`:''}</button>
        </div>
        <div className="work-day-tasks-panel" hidden={workDayView!=='tasks'}>
          <DailyTasksCard data={data} profile={profile} language={language} update={setData} variant="calendar" date={selectedCalendarDate} hideHeader onCountsChange={(done,total)=>setDailyTaskCounts(prev=>prev.done===done&&prev.total===total?prev:{done,total})}/>
        </div>
        <div className="work-events-list" hidden={workDayView!=='programs'}>{selectedWorkEvents.length?selectedWorkEvents.map(item=>{const zone=item.timeZone||(item.owner==='Kimia'?TEHRAN_TZ:REGINA_TZ);const st=item.startAt||localDateTimeToUtc(item.date,item.startTime,zone),en=item.endAt||localDateTimeToUtc(item.date,item.endTime,zone),loc=language==='fa'?'fa-IR':'en-CA';const menuKey=item.id+'-'+(item.occurrenceDate??item.date);return <article className="work-event-item work-event-item-compact" key={menuKey}>
              <div className="work-event-main">
                <div className="work-event-title-row"><span className="work-event-icon"><BriefcaseBusiness size={16}/></span><strong>{item.owner==='Kimia'?'🩷 '+tr('کیمیا','Kimia'):'🩵 '+tr('رامین','Ramin')} · {item.note}</strong></div>
                {item.occurrenceException&&<div className="work-exception-strip" role="note">{item.occurrenceException.kind==='moved'&&item.occurrenceException.fromDate&&item.occurrenceException.toDate
                  ? <><b>{tr('استثنای این هفته:','This week’s exception:')}</b> {language==='fa'
                      ? <>به‌جای {WEEKDAY_FA[dateFromKey(item.occurrenceException.fromDate).getDay()]}، {WEEKDAY_FA[dateFromKey(item.occurrenceException.toDate).getDay()]} برگزار می‌شود.</>
                      : <>held on {WEEKDAY_EN[dateFromKey(item.occurrenceException.toDate).getDay()]} instead of {WEEKDAY_EN[dateFromKey(item.occurrenceException.fromDate).getDay()]}.</>}</>
                  : item.occurrenceException.kind==='changed'
                    ? <><b>{tr('استثنای این هفته:','This week’s exception:')}</b> {tr('ساعت یا توضیح فقط همین جلسه تغییر کرده است.','only this meeting’s time or note changed.')}</>
                    : <><b>{tr('استثنای این هفته','This week’s exception')}</b> {tr('داخل همین برنامه‌ی ثابت نمایش داده می‌شود.','is shown inside this fixed program.')}</>}</div>}
                {item.recurrence&&<small className="work-recurring-badge">🔁 {tr('هر هفته','Weekly')}: {item.recurrence.weekdays.map(day=>language==='fa'?WEEKDAY_FA[day]:WEEKDAY_EN[day].slice(0,3)).join('، ')}{item.recurrence.until?` · ${tr('تا','until')} ${formatDualDate(item.recurrence.until,profile==='Kimia'?'jalaali':'gregorian',language).primary}`:''}</small>}
                <div className="work-event-times">
                  <div className="work-event-time dual-kimia"><span>🩷 {tr('اصفهان','Isfahan')}</span><b dir="ltr">{cityTimeRange(st,en,TEHRAN_TZ,loc)}</b>{dayShiftLabel(st,TEHRAN_TZ,item.date,language)&&<small>{dayShiftLabel(st,TEHRAN_TZ,item.date,language)}</small>}</div>
                  <div className="work-event-time dual-ramin"><span>🩵 {tr('رجاینا','Regina')}</span><b dir="ltr">{cityTimeRange(st,en,REGINA_TZ,loc)}</b>{dayShiftLabel(st,REGINA_TZ,item.date,language)&&<small>{dayShiftLabel(st,REGINA_TZ,item.date,language)}</small>}</div>
                </div>
                {zone!==TEHRAN_TZ&&zone!==REGINA_TZ&&<small className="work-event-third-zone">📍 {cityLabel(zone,language)}: <b dir="ltr">{cityTimeRange(st,en,zone,loc)}</b>{dayShiftLabel(st,zone,item.date,language)}</small>}
              </div>
              <OverflowMenu id={'work-'+menuKey} label={tr('گزینه‌های این جلسه‌ی کاری','Options for this work meeting')} wrapClassName="work-event-menu-wrap" buttonClassName="work-event-menu-button" onClose={()=>setWorkMenuAction(null)}>{(close)=><>
                {!item.recurrence?<>
                  <button type="button" role="menuitem" onClick={()=>{close();setWorkMenuAction(null);startEditWork(item,'all')}}><Pencil size={16}/>{tr('ویرایش','Edit')}</button>
                  <button type="button" role="menuitem" className="danger" onClick={()=>{close();setWorkMenuAction(null);deleteWorkEvent(item,'all')}}><Trash2 size={16}/>{tr('حذف','Delete')}</button>
                </>:!workMenuAction?<>
                  <button type="button" role="menuitem" onClick={()=>setWorkMenuAction('edit')}><Pencil size={16}/>{tr('ویرایش','Edit')}</button>
                  <button type="button" role="menuitem" className="danger" onClick={()=>setWorkMenuAction('delete')}><Trash2 size={16}/>{tr('حذف','Delete')}</button>
                </>:<>
                  <span className="work-menu-scope-title">{workMenuAction==='edit'?tr('ویرایش کدام؟','Edit which?'):tr('حذف کدام؟','Delete which?')}</span>
                  <button type="button" role="menuitem" className={workMenuAction==='delete'?'danger':undefined} onClick={()=>{const action=workMenuAction;close();setWorkMenuAction(null);if(action==='edit')startEditWork(item,'one');else deleteWorkEvent(item,'one')}}>{tr('فقط همین جلسه','Only this meeting')}</button>
                  <button type="button" role="menuitem" className={workMenuAction==='delete'?'danger':undefined} onClick={()=>{const action=workMenuAction;close();setWorkMenuAction(null);if(action==='edit')startEditWork(item,'all');else deleteWorkEvent(item,'all')}}>{tr('همه‌ی تکرارها','All repeats')}</button>
                  <button type="button" role="menuitem" className="work-menu-back" onClick={()=>setWorkMenuAction(null)}>{tr('بازگشت','Back')}</button>
                </>}
              </>}</OverflowMenu></article>}) : <p className="muted">{tr('برای این روز برنامه کاری ثبت نشده است.','No work or meetings saved for this day.')}</p>}
          {selectedMovedWorkEvents.map(item=><p className="work-moved-away-note" key={'moved-'+item.id+'-'+item.date} role="note">↪ {item.note} · {language==='fa'
            ? <>استثنای این هفته: به‌جای {WEEKDAY_FA[dateFromKey(item.date).getDay()]}، {item.occurrenceException?.toDate?WEEKDAY_FA[dateFromKey(item.occurrenceException.toDate).getDay()]:''} برگزار می‌شود.</>
            : <>This week’s exception: held on {item.occurrenceException?.toDate?WEEKDAY_EN[dateFromKey(item.occurrenceException.toDate).getDay()]:''} instead of {WEEKDAY_EN[dateFromKey(item.date).getDay()]}.</>}</p>)}
        </div>
      </div>}
    </section>}
    {section === 'shared' && <section className="content-card shared-hub">
      {sharedTab!=='letters' &&       <button type="button" className="account-back-link" onClick={()=>setSection('money')}><ChevronRight size={16}/> {tr('بازگشت به حساب ما','Back to Our Account')}</button>}
      {sharedTab==='letters'?<><SectionArt kind="letters"/><div className="mood-dashboard-heading"><div><h3>{tr('نامه و دلنوشته','Letters & Notes')}</h3></div><span>♡</span></div></>:sharedTab==='trips'?<><SectionArt kind="trips"/><div className="mood-dashboard-heading"><div><h3>{tr('سفرهای ما','Our Trips')}</h3><p className="muted">{tr('سفرهای دونفره‌مان، از رؤیا تا چمدان','Our trips together, from dream to suitcase')}</p></div><span>♡</span></div></>:sharedTab==='home'?<><SectionArt kind="future"/><div className="mood-dashboard-heading"><div><h3>{tr('خانه‌ی آینده‌ی ما','Our Future Home')}</h3><p className="muted">{tr('پیشرفت FHSA رامین، قدم‌به‌قدم تا خانه‌مان','Ramin’s FHSA progress, step by step to our home')}</p></div><span>♡</span></div></>:<><SectionArt kind="shopping"/><div className="mood-dashboard-heading"><div><h3>{tr('سبد ما','Our Basket')}</h3><p className="muted">{tr('لیست خرید مشترکمان، برای خانه و سفر و هدیه','Our shared shopping list for home, trips and gifts')}</p></div><span>♡</span></div></>}
      {sharedTab==='home' && <SharedBudgets data={data} profile={profile} language={language} update={setData} part="home"/>}
      {sharedTab==='shopping' && <div className="shared-panel">
        
        <div className="shared-form"><input value={shopTitle} onChange={e=>setShopTitle(e.target.value)} placeholder={tr('چه چیزی بخریم؟','What should we buy?')}/><div className="shared-fields">
          <select value={shopCategory} onChange={e=>setShopCategory(e.target.value)}><option>خانه و روزمره</option><option>هدیه و آرزوها</option><option>سفر و مناسبت</option></select>
          <select value={shopPriority} onChange={e=>setShopPriority(e.target.value as 'necessary'|'nice')}><option value="necessary">ضروری</option><option value="nice">دوست‌داشتنی</option></select>
          <input type="number" min="0" value={shopPrice} onChange={e=>setShopPrice(e.target.value)} placeholder="قیمت تقریبی"/>
          <select value={shopCurrency} onChange={e=>setShopCurrency(e.target.value as 'تومان'|'CAD'|'USD')}><option>تومان</option><option>CAD</option><option>USD</option></select></div>
          <input value={shopNote} onChange={e=>setShopNote(e.target.value)} placeholder={tr('یادداشت کوتاه (اختیاری)','Short note (optional)')}/>
          <button className="primary-button" disabled={!shopTitle.trim()} onClick={()=>{setData(old=>({...old,shoppingItems:[{id:crypto.randomUUID(),title:shopTitle.trim(),category:shopCategory,priority:shopPriority,price:Number(shopPrice)||0,currency:shopCurrency,note:shopNote.trim(),bought:false,createdAt:new Date().toISOString()},...(old.shoppingItems??[])]}));setShopTitle('');setShopPrice('');setShopNote('')}}><Plus size={16}/> افزودن به سبد</button></div>
        <div className="shared-filters"><select value={shopFilter} onChange={e=>setShopFilter(e.target.value)}><option>همه</option><option>خانه و روزمره</option><option>هدیه و آرزوها</option><option>سفر و مناسبت</option><option>باقی‌مانده</option><option>خریده‌شده</option></select></div>
        <div className="shared-list">{(data.shoppingItems??[]).filter(x=>shopFilter==='همه'||x.category===shopFilter||(shopFilter==='باقی‌مانده'&&!x.bought)||(shopFilter==='خریده‌شده'&&x.bought)).map(item=><article className={'shared-entry '+(item.bought?'is-done':'')} key={item.id}><label><input type="checkbox" checked={item.bought} onChange={e=>{if(e.target.checked&&item.price>0&&window.confirm(tr('هزینه این خرید هم در حساب ما ثبت شود؟','Also record this purchase in Our Account?')))transferExpense({title:item.title,amount:item.price,currency:item.currency,sourceType:'shopping',sourceId:item.id,sourceLabel:'سبد ما'});setData(old=>({...old,shoppingItems:(old.shoppingItems??[]).map(x=>x.id===item.id?{...x,bought:e.target.checked}:x)}))}}/><span><b>{item.title}</b><small>{item.category} · {item.priority==='necessary'?'ضروری':'دوست‌داشتنی'}{item.note?' · '+item.note:''}</small></span></label><strong>{item.price?item.price.toLocaleString()+' '+item.currency:'—'}</strong>{item.price>0&&!(data.accountExpenses??[]).some(x=>x.sourceType==='shopping'&&x.sourceId===item.id)&&<button className="account-transfer-chip" onClick={()=>transferExpense({title:item.title,amount:item.price,currency:item.currency,sourceType:'shopping',sourceId:item.id,sourceLabel:'سبد ما'})}>＋ {tr('ثبت در حساب ما','Add to account')}</button>}{(data.accountExpenses??[]).some(x=>x.sourceType==='shopping'&&x.sourceId===item.id)&&<span className="account-source-chip">✓ {tr('در حساب ثبت شد','In account')}</span>}<OverflowMenu id={'shop-'+item.id} label={tr('گزینه‌های این خرید','Shopping item options')} wrapClassName="shared-item-menu" buttonClassName="shared-item-menu-button" iconSize={16}>{(close)=><button type="button" role="menuitem" className="danger" onClick={()=>{close();if(window.confirm(tr('این مورد از سبد حذف شود؟','Remove this from the basket?')))setData(old=>({...old,shoppingItems:(old.shoppingItems??[]).filter(x=>x.id!==item.id)}))}}><Trash2 size={15}/>{tr('حذف','Delete')}</button>}</OverflowMenu></article>)}</div>
        <div className="shared-total"><b>جمع تقریبی باقی‌مانده</b>{['تومان','CAD','USD'].map(currency=><span key={currency}>{currency}: {(data.shoppingItems??[]).filter(x=>!x.bought&&x.currency===currency).reduce((sum,x)=>sum+x.price,0).toLocaleString()}</span>)}</div>
      </div>}
      {sharedTab==='trips' && <div className="shared-panel"><div className="shared-form"><input value={tripTitle} onChange={e=>setTripTitle(e.target.value)} placeholder="عنوان سفر"/><input value={tripDestination} onChange={e=>setTripDestination(e.target.value)} placeholder="مقصد"/><div className="shared-fields trip-date-fields"><DualDatePicker label={tr('تاریخ شروع سفر (اختیاری)','Trip start date (optional)')} value={tripStartDate} onChange={(iso)=>{setTripStartDate(iso);const dual=iso?formatDualDate(iso,profile==='Kimia'?'jalaali':'gregorian',language):null;setTripDates(iso&&tripEndDate?dual!.primary+' '+tr('تا','to')+' '+formatDualDate(tripEndDate,profile==='Kimia'?'jalaali':'gregorian',language).primary:iso?dual!.primary+' · '+dual!.secondary:'')}} profile={profile} language={language} max={tripEndDate||undefined} allowClear accent="blue"/><DualDatePicker label={tr('تاریخ پایان سفر (اختیاری)','Trip end date (optional)')} value={tripEndDate} onChange={(iso)=>{setTripEndDate(iso);const dual=iso?formatDualDate(iso,profile==='Kimia'?'jalaali':'gregorian',language):null;setTripDates(iso&&tripStartDate?formatDualDate(tripStartDate,profile==='Kimia'?'jalaali':'gregorian',language).primary+' '+tr('تا','to')+' '+dual!.primary:iso?dual!.primary+' · '+dual!.secondary:'')}} profile={profile} language={language} min={tripStartDate||undefined} allowClear accent="blue"/></div><input value={tripDates} onChange={e=>setTripDates(e.target.value)} placeholder={tr('بازه زمانی تقریبی یا توضیح تاریخ؛ مثلاً تابستان ۱۴۰۶','Approximate date range or note; e.g. summer 2027')}/><textarea value={tripChecklist} onChange={e=>setTripChecklist(e.target.value)} placeholder="وسایل چمدان؛ هر مورد در یک خط"/><textarea value={tripExperiences} onChange={e=>setTripExperiences(e.target.value)} placeholder="جاها و تجربه‌هایی که می‌خواهیم؛ هر مورد در یک خط"/><div className="shared-fields"><input type="number" min="0" value={tripBudget} onChange={e=>setTripBudget(e.target.value)} placeholder="برآورد هزینه"/><select value={tripCurrency} onChange={e=>setTripCurrency(e.target.value as 'تومان'|'CAD'|'USD')}><option>CAD</option><option>USD</option><option>تومان</option></select></div><button className="primary-button" disabled={!tripTitle.trim()||!tripDestination.trim()} onClick={()=>{const tasks=(s:string)=>s.split('\n').map(x=>x.trim()).filter(Boolean).map(text=>({id:crypto.randomUUID(),text,done:false}));setData(old=>({...old,trips:[{id:crypto.randomUUID(),title:tripTitle.trim(),destination:tripDestination.trim(),dateRange:tripDates.trim(),checklist:tasks(tripChecklist),experiences:tasks(tripExperiences),budget:Number(tripBudget)||0,currency:tripCurrency,completed:false,createdAt:new Date().toISOString()},...(old.trips??[])]}));setTripTitle('');setTripDestination('');setTripDates('');setTripStartDate('');setTripEndDate('');setTripChecklist('');setTripExperiences('');setTripBudget('')}}><Plus size={16}/> ثبت سفر</button></div>
        <div className="shared-list">{(data.trips??[]).map(trip=><article className="trip-card" key={trip.id}><div className="trip-heading"><div><b>{trip.title}</b><small>📍 {trip.destination} · {trip.dateRange||'بدون تاریخ'}</small></div><button className="soft-button" onClick={()=>setData(old=>({...old,trips:(old.trips??[]).map(x=>x.id===trip.id?{...x,completed:!x.completed}:x)}))}>{trip.completed?'✓ سفر انجام‌شده':'علامت‌گذاری انجام سفر'}</button></div><p className="muted">چمدان و وسایل</p>{trip.checklist.map(task=><div className="trip-task-row" key={task.id}><label className="trip-task"><input type="checkbox" checked={task.done} onChange={e=>{if(e.target.checked&&(task.amount??0)>0&&window.confirm(tr('هزینه این مورد هم در حساب ما ثبت شود؟','Also record this item in Our Account?')))transferExpense({title:task.text,amount:task.amount!,currency:task.currency||trip.currency,sourceType:'trip-task',sourceId:trip.id+':'+task.id,sourceLabel:trip.title});setData(old=>({...old,trips:(old.trips??[]).map(x=>x.id===trip.id?{...x,checklist:x.checklist.map(y=>y.id===task.id?{...y,done:e.target.checked}:y)}:x)}))}}/>{task.text}</label><div className="trip-cost-tools"><input type="number" min="0" value={task.amount??''} placeholder={tr('هزینه','Cost')} onChange={e=>setData(old=>({...old,trips:(old.trips??[]).map(x=>x.id===trip.id?{...x,checklist:x.checklist.map(y=>y.id===task.id?{...y,amount:Number(e.target.value)||0}:y)}:x)}))}/><select value={task.currency||trip.currency} onChange={e=>setData(old=>({...old,trips:(old.trips??[]).map(x=>x.id===trip.id?{...x,checklist:x.checklist.map(y=>y.id===task.id?{...y,currency:e.target.value as typeof trip.currency}:y)}:x)}))}><option>CAD</option><option>USD</option><option>تومان</option></select>{(task.amount??0)>0&&<button className="account-transfer-chip" disabled={(data.accountExpenses??[]).some(x=>(x.sourceType==='trip-task'&&x.sourceId===trip.id+':'+task.id)||(x.sourceType==='trip'&&x.sourceId===trip.id))} onClick={()=>transferExpense({title:task.text,amount:task.amount!,currency:task.currency||trip.currency,sourceType:'trip-task',sourceId:trip.id+':'+task.id,sourceLabel:trip.title})}>{(data.accountExpenses??[]).some(x=>x.sourceType==='trip-task'&&x.sourceId===trip.id+':'+task.id)?'✓ ثبت شد':tr('ثبت در حساب','Add to account')}</button>}</div></div>)}<p className="muted">جاها و تجربه‌ها</p>{trip.experiences.map(task=><div className="trip-task-row" key={task.id}><label className="trip-task"><input type="checkbox" checked={task.done} onChange={e=>{if(e.target.checked&&(task.amount??0)>0&&window.confirm(tr('هزینه این مورد هم در حساب ما ثبت شود؟','Also record this item in Our Account?')))transferExpense({title:task.text,amount:task.amount!,currency:task.currency||trip.currency,sourceType:'trip-task',sourceId:trip.id+':'+task.id,sourceLabel:trip.title});setData(old=>({...old,trips:(old.trips??[]).map(x=>x.id===trip.id?{...x,experiences:x.experiences.map(y=>y.id===task.id?{...y,done:e.target.checked}:y)}:x)}))}}/>{task.text}</label><div className="trip-cost-tools"><input type="number" min="0" value={task.amount??''} placeholder={tr('هزینه','Cost')} onChange={e=>setData(old=>({...old,trips:(old.trips??[]).map(x=>x.id===trip.id?{...x,experiences:x.experiences.map(y=>y.id===task.id?{...y,amount:Number(e.target.value)||0}:y)}:x)}))}/><select value={task.currency||trip.currency} onChange={e=>setData(old=>({...old,trips:(old.trips??[]).map(x=>x.id===trip.id?{...x,experiences:x.experiences.map(y=>y.id===task.id?{...y,currency:e.target.value as typeof trip.currency}:y)}:x)}))}><option>CAD</option><option>USD</option><option>تومان</option></select>{(task.amount??0)>0&&<button className="account-transfer-chip" disabled={(data.accountExpenses??[]).some(x=>x.sourceType==='trip-task'&&x.sourceId===trip.id+':'+task.id)} onClick={()=>transferExpense({title:task.text,amount:task.amount!,currency:task.currency||trip.currency,sourceType:'trip-task',sourceId:trip.id+':'+task.id,sourceLabel:trip.title})}>{(data.accountExpenses??[]).some(x=>x.sourceType==='trip-task'&&x.sourceId===trip.id+':'+task.id)?'✓ ثبت شد':tr('ثبت در حساب','Add to account')}</button>}</div></div>)}<small className="trip-budget">برآورد هزینه: {trip.budget.toLocaleString()} {trip.currency} · پیشرفت: {[...trip.checklist,...trip.experiences].filter(x=>x.done).length}/{trip.checklist.length+trip.experiences.length}</small>{trip.budget>0&&<div className="trip-account-row">{(data.accountExpenses??[]).some(x=>x.sourceType==='trip'&&x.sourceId===trip.id)?<span className="account-source-chip">✓ {tr('هزینه کلی سفر در حساب ثبت شده','Trip total added to account')}</span>:(data.accountExpenses??[]).some(x=>x.sourceType==='trip-task'&&x.sourceId.startsWith(trip.id+':'))?<span className="account-source-chip">{tr('هزینه‌های جزئی این سفر ثبت شده‌اند؛ برای جلوگیری از دوباره‌شماری، مبلغ کلی قابل انتقال نیست.','Individual trip costs are recorded; the trip total is locked to prevent double counting.')}</span>:<button className="account-transfer-chip" onClick={()=>transferExpense({title:'هزینه کلی سفر: '+trip.title,amount:trip.budget,currency:trip.currency,sourceType:'trip',sourceId:trip.id,sourceLabel:trip.title})}>＋ {tr('ثبت هزینه کلی سفر در حساب ما','Add trip cost to account')}</button>}</div>}</article>)}</div></div>}
      {sharedTab==='letters' && <div className="shared-panel letters-panel letters-mailbox-panel">
        {/* 1.0.354.0 Model 3 (Kimiya's choice): four mailboxes in a 2×2
            grid — صندوق کیمیا، صندوق رامین، صندوق آینده، صندوق دلتنگی.
            All closed by default; tapping one opens only its panel. */}
        <div className="mailbox-grid" role="group" aria-label={tr('صندوق‌های نامه','Letter mailboxes')}>
          {([
            { id:'kimia' as LetterMailbox, label:tr('صندوق کیمیا','Kimia’s mailbox'), count:letterMailboxCounts.kimia, unit:tr('نامه','letters'), badge:0 },
            { id:'ramin' as LetterMailbox, label:tr('صندوق رامین','Ramin’s mailbox'), count:letterMailboxCounts.ramin, unit:tr('نامه','letters'), badge:0 },
            { id:'future' as LetterMailbox, label:tr('صندوق آینده','Future mailbox'), count:letterMailboxCounts.future, unit:tr('نامه','letters'), badge:0 },
            { id:'longing' as LetterMailbox, label:tr('صندوق دلتنگی','Longing mailbox'), count:letterMailboxCounts.longing, unit:tr('پاکت','envelopes'), badge:sealedLongingForMe },
          ]).map(box=><button key={box.id} type="button" aria-expanded={openMailbox===box.id} className={'mailbox-card mailbox-'+box.id+(openMailbox===box.id?' is-open':'')} onClick={()=>{setOpenMailbox(current=>current===box.id?null:box.id);setOpenLetterId(null)}}>
            {box.badge>0&&<span className="mailbox-badge" aria-label={tr('پاکت مهرشده برای تو','Sealed envelope for you')}>⭐ {language==='fa'?toFaDigits(box.badge):box.badge}</span>}
            <svg className="mailbox-visual" viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 50V31a16 13 0 0 1 32 0v19z" fill="#fff"/>
              <path d="M16 35h32"/>
              <rect x="25" y="40" width="14" height="4" rx="2" fill="currentColor" stroke="none"/>
              <path d="M48 27V12"/>
              <path d="M48 12h10l-3 4 3 4H48z" fill="currentColor"/>
              <path d="M32 50v8"/>
              <path d="M32 30c-2.2-2.4-5-3.6-5-6 0-1.7 1.3-2.8 2.8-2.8 1 0 1.8.6 2.2 1.4.4-.8 1.2-1.4 2.2-1.4 1.5 0 2.8 1.1 2.8 2.8 0 2.4-2.8 3.6-5 6z" fill="currentColor" stroke="none"/>
            </svg>
            <strong className="mailbox-name">{box.label}</strong>
            <span className="mailbox-count">{language==='fa'?toFaDigits(box.count):box.count} {box.unit}</span>
          </button>)}
        </div>
        <button type="button" className="letter-compose-launch letter-compose-launch-top mailbox-compose" onClick={()=>{setLetterComposeMode(openMailbox==='future'?'future':'past');setLetterComposeOpen(true)}}><Feather size={19}/><span>{tr('نوشتن نامه‌ی جدید','Write a new letter')}</span><span className="compose-launch-heart" aria-hidden="true">💌</span></button>
        <button type="button" className={'fal-launch'+(falOpen?' is-open':'')} aria-expanded={falOpen} aria-controls="fal-today-panel" onClick={()=>setFalOpen(open=>!open)}><span aria-hidden="true">🌙</span><span>{tr('فال امروز ما','Our daily fal')}</span><ChevronDown size={19} className="fal-launch-chevron" aria-hidden="true"/></button>
        {/* 1.0.356.0 «فال امروز ما» — gold card behind its own button
            (Kimiya: «یه دکمه مثل نوشتن نامه جدید بشه»); the day's poem
            is recorded here with its date, never inside letters. */}
        {falOpen&&<section id="fal-today-panel" className="fal-today-card" aria-label={tr('فال امروز ما','Our daily fal')}>
          <div className="fal-today-head">
            <h4>🌙 {tr('فال امروز ما','Our daily fal')}</h4>
            <small>{jalaliDateLabel(falTodayKey)} · {dateLabel(falTodayKey,language)}</small>
          </div>
          <div className="fal-today-poem" dir={language==='fa'?'rtl':'ltr'}>{((language==='fa'?(falTodayRecord?.poemFa??HAFEZ_FALS[quoteIndex].fa):(falTodayRecord?.poemEn??HAFEZ_FALS[quoteIndex].en))).split('\n').map((line,i)=><span key={i}>{line}</span>)}</div>
          <p className="fal-today-reflection" dir={language==='fa'?'rtl':'ltr'}>{language==='fa'?(falTodayRecord?.reflectionFa??HAFEZ_FALS[quoteIndex].reflectionFa):(falTodayRecord?.reflectionEn??HAFEZ_FALS[quoteIndex].reflectionEn)}</p>
          <button type="button" className="fal-record-button" onClick={recordTodayFal} disabled={!!falTodayRecord}>{falTodayRecord?<><Check size={16}/>{tr('شعر امروز با تاریخش ثبت شد','Today’s poem is recorded with its date')}</>:<><BookHeart size={16}/>{tr('ثبت شعر امروز با تاریخ','Record today’s poem with its date')}</>}</button>
          <p className="fal-today-note">{tr('شعر هر روز با تاریخش همین‌جا می‌ماند؛ داخل نامه‌ها نمی‌رود 🤍','Each day’s poem stays here with its date; it never goes inside letters 🤍')}</p>
          {falHistory.length>0&&<div className="fal-history">
            <h5>{tr('فال روزهای گذشته','Past days’ fals')}</h5>
            {falHistory.map(record=><details key={record.id} className="fal-history-item">
              <summary><span>🌙 {jalaliDateLabel(record.date)}</span><small>{(language==='fa'?record.poemFa:(record.poemEn??record.poemFa)).split('\n')[0]}</small></summary>
              <div className="fal-history-poem" dir={language==='fa'?'rtl':'ltr'}>{(language==='fa'?record.poemFa:(record.poemEn??record.poemFa)).split('\n').map((line,i)=><span key={i}>{line}</span>)}</div>
              {(language==='fa'?record.reflectionFa:record.reflectionEn)&&<p className="fal-history-reflection">{language==='fa'?record.reflectionFa:record.reflectionEn}</p>}
              <small className="fal-history-date">{dateLabel(record.date,language)}</small>
            </details>)}
          </div>}
        </section>}
        {openMailbox&&<div className={'mailbox-panel mailbox-panel-'+openMailbox}>
          <div className="mailbox-panel-head">
            <h4>{openMailbox==='kimia'?tr('صندوق کیمیا 🩷','Kimia’s mailbox 🩷'):openMailbox==='ramin'?tr('صندوق رامین 🩵','Ramin’s mailbox 🩵'):openMailbox==='future'?tr('صندوق آینده 🔒','Future mailbox 🔒'):tr('صندوق دلتنگی ⭐','Longing mailbox ⭐')}</h4>
            <button type="button" className="mailbox-panel-close" aria-label={tr('بستن صندوق','Close mailbox')} onClick={()=>{setOpenMailbox(null);setOpenLetterId(null)}}><X size={17}/></button>
          </div>
          {openMailbox==='longing'
            ? <LongingEnvelopes data={data} profile={profile} language={language} update={setData}/>
            : <div className="letter-collection">
              {(() => {
                const legacy=(data.timeCapsules??[]).map(item=>({id:item.id,title:item.title,body:item.body,author:'Kimia' as const,date:item.createdAt.slice(0,10),unlockDate:item.unlockDate,photo:undefined,voiceNoteUrl:undefined,envelopeStyle:'blush' as const,waxSeal:'glass' as const,envelopeModel:'model-11',sheetModel:undefined,writtenAt:undefined,unlockAt:undefined,signature:undefined,createdAt:item.createdAt}));
                const all=[...(data.letters??[]),...legacy];
                const visible=all.filter(item=>letterMailboxOf(item,letterIsLocked)===openMailbox).sort((a,b)=>openMailbox==='future'?((a.unlockAt??a.unlockDate??'').localeCompare(b.unlockAt??b.unlockDate??'')):((b.writtenAt??b.date).localeCompare(a.writtenAt??a.date)));
                return visible.length?<div className="letter-row-list">{visible.map(item=>{
                  const locked=letterIsLocked(item);
                  const author=item.author==='Ramin'?'Ramin':'Kimia';
                  const isOpen=openLetterId===item.id&&!locked;
                  const chosenModel=envelopeModelById(item.envelopeModel);
                  const legacyModelId=locked?'model-11':item.envelopeStyle==='blush'?'model-02':item.envelopeStyle==='lavender'?'model-04':author==='Kimia'?'model-13':'model-14';
                  const envelopeImg=chosenModel?.src??envelopeModelById(legacyModelId)?.src??(locked?ENVELOPE_FUTURE:author==='Kimia'?ENVELOPE_KIMIA:ENVELOPE_RAMIN);
                  const closedParts=letterClosedParts(item,language);
                  const preview=locked?('🔒 '+tr('زمان باز شدن:','Opens at:')+' '+letterUnlockLabel(item,language)):(item.body.split('\n').find(line=>line.trim())??'').slice(0,90);
                  return <article id={'activity-letter-'+item.id} className={'letter-row '+(author==='Kimia'?'letter-kimia':'letter-ramin')+(isOpen?' is-open':'')+(locked?' is-locked':'')} key={item.id}>
                    <button type="button" className="letter-row-button" onClick={()=>{if(!locked)setOpenLetterId(current=>current===item.id?null:item.id)}} aria-expanded={isOpen} aria-label={(locked?tr('نامه‌ای برای آینده','A letter for the future'):item.title)+' — '+(locked?tr('مهر و موم تا روز موعود','sealed until its day'):isOpen?tr('بستن نامه','close letter'):tr('برای باز کردن لمس کن','tap to open'))}>
                      <img className="letter-row-thumb" src={envelopeImg} alt="" loading="lazy"/>
                      <span className="letter-row-main">
                        <strong className="letter-row-title">{locked?tr('نامه‌ای برای آینده 🔒','A letter for the future 🔒'):item.title}</strong>
                        <small className="letter-row-preview">{preview}{item.voiceNoteUrl?' 🎙':''}</small>
                        <small className="letter-row-meta"><span className={author==='Kimia'?'sender-kimia':'sender-ramin'}>{author==='Kimia'?'🩷':'🩵'} {tr('از طرف ','From ')}{author==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</span><span>📅 {closedParts.date}{closedParts.time?' · '+closedParts.time:''}</span></small>
                      </span>
                      <span className="letter-row-chevron" aria-hidden="true">{locked?'🔒':isOpen?'×':'‹'}</span>
                    </button>
                    {isOpen&&<div className="letter-sheet-wrap letter-sheet-reveal" ref={el=>{if(el&&!el.dataset.shown){el.dataset.shown='1';setTimeout(()=>el.scrollIntoView({behavior:'smooth',block:'start'}),900)}}} dir={language==='fa'?'rtl':'ltr'}>
                      <div className={'letter-sheet letter-sheet-rose sheet-model-'+(item.sheetModel??'rose')+' '+(author==='Kimia'?'sheet-kimia':'sheet-ramin')}>
                        {(item.sheetModel??'rose')==='rose'&&<><img className="letter-rose letter-rose-tl" src={LETTER_ROSE_TL} alt="" aria-hidden="true"/><img className="letter-rose letter-rose-br" src={LETTER_ROSE_TL} alt="" aria-hidden="true"/></>}
                        <h6 className="letter-sheet-title">{item.title}</h6>
                        <p className="letter-sheet-body">{item.body}</p>
                        {item.photo&&<button type="button" className="letter-photo-open" onClick={()=>setLetterViewer(item.photo!)}><img src={item.photo} alt={item.title}/><span>{tr('مشاهده عکس در اندازه کامل','View full size')}</span></button>}
                        {item.voiceNoteUrl&&<div className="letter-voice-note"><span>🎧 {tr('صدای همراه نامه','A voice note')}</span><audio controls preload="none" src={item.voiceNoteUrl}/></div>}
                        <div className="letter-sheet-footer"><div className="letter-sheet-signoff"><span className="letter-signoff-inner"><span className="letter-signoff-phrase">{((item.signature?.trim()==='با تمام عشقم'||!item.signature?.trim())?tr('برای تو، با تمام عشقم','For you, with all my love'):item.signature.trim())}</span><b className="letter-signoff-hand">{author==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</b></span></div></div>
                      </div>
                    </div>}
                    <div className="letter-row-footer"><OverflowMenu id={'letter-'+item.id} label={tr('گزینه‌های این نامه','Letter options')} wrapClassName="letter-menu" buttonClassName="letter-menu-button" iconSize={16}>{(close)=><button type="button" role="menuitem" className="danger" onClick={()=>{close();if(window.confirm(tr('این نامه حذف شود؟','Delete this letter?')))setData(old=>({...old,letters:(old.letters??[]).filter(x=>x.id!==item.id),timeCapsules:(old.timeCapsules??[]).filter(x=>x.id!==item.id)}))}}><Trash2 size={15}/>{tr('حذف نامه','Delete letter')}</button>}</OverflowMenu></div>
                  </article>
                })}</div>:<div className="letter-empty mailbox-empty"><img src={ENVELOPE_EVERYDAY} alt="" loading="lazy"/><p className="muted">{openMailbox==='future'?tr('هنوز نامه‌ای برای آینده مهر نشده؛ با دکمه‌ی نوشتن نامه‌ی جدید، یکی برای روز موعود بنویس 🔒','No future letter sealed yet; write one for its day 🔒'):tr('این صندوق هنوز خالی است؛ اولین پاکت عاشقانه را بسازید 💌','This mailbox is still empty; create the first love letter 💌')}</p></div>
              })()}
            </div>}
        </div>}
        {letterComposeOpen&&<div className="letter-compose-overlay" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setLetterComposeOpen(false)}}><section className="letter-compose-sheet" role="dialog" aria-modal="true" aria-labelledby="letter-compose-title" dir={language==='fa'?'rtl':'ltr'}>
          <div className="letter-compose-sheet-head"><div><span className="eyebrow">{tr('یک حرفِ ماندنی','A NOTE TO KEEP')}</span><h4 id="letter-compose-title">{tr('نامه‌ی تازه برای عشق من','A new letter for my love')}</h4></div><button type="button" className="letter-compose-close" onClick={()=>setLetterComposeOpen(false)} aria-label={tr('بستن','Close')}><X size={19}/></button></div>
          <div className="letter-compose">
            <div className="letter-compose-mode" role="tablist" aria-label={tr('نوع نامه','Letter kind')}>
              <button type="button" role="tab" aria-selected={letterComposeMode==='past'} className={letterComposeMode==='past'?'active':''} onClick={()=>{setLetterComposeMode('past');setLetterDate(localDateKey(new Date()));setLetterTime(localTimeKey(new Date()))}}>🌷 {tr('یادگاری گذشته','A past keepsake')}</button>
              <button type="button" role="tab" aria-selected={letterComposeMode==='future'} className={letterComposeMode==='future'?'active':''} onClick={()=>{setLetterComposeMode('future');setLetterDate(localDateKey(new Date(Date.now()+86400000)));setLetterTime(localTimeKey(new Date()))}}>🔒 {tr('نامه‌ای برای آینده','A letter for the future')}</button>
            </div>
            <input value={letterTitle} onChange={e=>setLetterTitle(e.target.value)} placeholder={tr('عنوان نامه؛ مثلاً دلتنگی‌های امشب…','Letter title…')}/>
            <textarea value={letterBody} onChange={e=>setLetterBody(e.target.value)} placeholder={letterComposeMode==='future'?tr('برای روزی که این نامه را باز می‌کنیم، چه می‌خواهی بنویسی؟','Write a message for the day this letter is opened…'):tr('از آن روز، حس‌وحال یا خاطره‌ای که می‌خواهی نگه داری بنویس…','Write the memory or feeling you want to keep…')}/>
            <div className="letter-date-label"><DualDatePicker label={letterComposeMode==='future'?tr('تاریخ باز شدن نامه','Unlock date'):tr('تاریخ این خاطره','Date of this memory')} value={letterDate} onChange={setLetterDate} profile={profile} language={language} min={letterComposeMode==='future'?localDateKey(new Date()):undefined} max={letterComposeMode==='past'?localDateKey(new Date()):undefined} accent="pink"/><small>{letterComposeMode==='future'?tr('نامه تا این تاریخ مهر و موم می‌ماند.','This letter stays sealed until this date.'):tr('تاریخی را انتخاب کن که این یادگاری به آن مربوط است.','Choose the date this keepsake belongs to.')}</small></div>
            <label className="letter-date-label">{letterComposeMode==='future'?tr('ساعت باز شدن نامه','Unlock time'):tr('ساعت نوشته شدن نامه','Time this letter was written')}<Time24Select value={letterTime} onChange={setLetterTime} language={language} label={letterComposeMode==='future'?tr('ساعت باز شدن نامه','Unlock time'):tr('ساعت نوشته شدن نامه','Time this letter was written')}/><small>{letterComposeMode==='future'?tr('نامه دقیقاً در همین تاریخ و ساعت، به وقت گوشی تو، باز می‌شود.','The letter opens at exactly this date and time, in your phone timezone.'):tr('ساعتی را انتخاب کن که این نامه یا خاطره نوشته شده است.','Choose the time this letter or memory was written.')}</small></label>
            <label className="letter-date-label">{tr('مهر و امضای پایان نامه','Signature at the end of the letter')}<select value={letterSignature} onChange={e=>setLetterSignature(e.target.value)}><option value="با مهرِ بی‌نهایت">{tr('با مهرِ بی‌نهایت','With infinite love')}</option><option value="برای تو، با تمام عشقم">{tr('برای تو، با تمام عشقم','For you, with all my love')}</option><option value="دلتنگ تو">{tr('دلتنگ تو','Missing you')}</option><option value="تا ابد کنارتم">{tr('تا ابد کنارتم','Beside you forever')}</option><option value="__custom">{tr('متن دلخواه خودم…','My own words…')}</option></select>{letterSignature==='__custom'&&<input value={letterSignatureCustom} maxLength={60} onChange={e=>setLetterSignatureCustom(e.target.value)} placeholder={tr('مثلاً: عاشقانه‌ترین سلام من','e.g. My most loving hello')}/>}<small>{tr('این جمله پایین نامه، کنار اسمت دیده می‌شود.','This phrase appears at the bottom of the letter, beside your name.')}</small></label>
            <div className="envelope-model-picker">
              <div className="envelope-model-head"><strong>{tr('مدل پاکت نامه‌ات را انتخاب کن 💌','Choose your envelope model 💌')}</strong><small>{tr('هر مدلی را که دوست داری بزن؛ همان پاکت در صندوقچه دیده می‌شود.','Tap the model you love; that envelope will show in the letter box.')}</small></div>
              <div className="envelope-model-grid" role="radiogroup" aria-label={tr('مدل پاکت نامه','Envelope model')}>
                <button type="button" role="radio" aria-checked={letterEnvelopeModel==='auto'} className={'envelope-model-option'+(letterEnvelopeModel==='auto'?' selected':'')} onClick={()=>setLetterEnvelopeModel('auto')}>
                  <img src={letterComposeMode==='future'?ENVELOPE_FUTURE:profile==='Kimia'?ENVELOPE_KIMIA:ENVELOPE_RAMIN} alt="" loading="lazy"/>
                  <span>{letterComposeMode==='future'?tr('شب صورتی آینده','Pink night, for the future'):profile==='Kimia'?tr('سرخابی کیمیا','Kimia magenta'):tr('آبی آسمانی رامین','Ramin sky blue')}</span>
                  {letterEnvelopeModel==='auto'&&<b aria-hidden="true">✓</b>}
                </button>
                {ENVELOPE_MODELS.map(model=><button type="button" role="radio" key={model.id} aria-checked={letterEnvelopeModel===model.id} className={'envelope-model-option'+(letterEnvelopeModel===model.id?' selected':'')} onClick={()=>setLetterEnvelopeModel(model.id)}>
                  <img src={model.src} alt="" loading="lazy"/>
                  <span>{language==='fa'?model.fa:model.en}</span>
                  {letterEnvelopeModel===model.id&&<b aria-hidden="true">✓</b>}
                </button>)}
              </div>
            </div>
            <div className="envelope-model-picker sheet-model-picker">
              <div className="envelope-model-head"><strong>{tr('طرح برگه‌ی داخل نامه 💌','Letter sheet design 💌')}</strong><small>{tr('برای این نامه کدام برگه را دوست داری؟','Which sheet do you love for this letter?')}</small></div>
              <div className="sheet-model-grid" role="radiogroup" aria-label={tr('طرح برگه نامه','Letter sheet design')}>
                {([['rose','رز کرمی','Cream rose','🌹'],['golomorgh','گل و مرغ سنتی','Gol-o-morgh','✿'],['pastel','پاستیلی مدرن','Modern pastel','💗'],['night','شب صورتی','Pink night','☾'],['shiraz','باغ شیراز','Shiraz garden','🕊️'],['snow','برفی','Snowy','❄️'],['autumn','پاییزی','Autumn','🍂'],['music','موسیقی','Music','🎵'],['sky','آبی آسمانی','Sky blue','🩵'],['gold','طلایی کلاسیک','Classic gold','✨']] as const).map(([id,fa,en,icon])=><button type="button" role="radio" key={id} aria-checked={letterSheetModel===id} className={'sheet-model-option sheet-thumb-'+id+(letterSheetModel===id?' selected':'')} onClick={()=>setLetterSheetModel(id)}><span className="sheet-thumb-paper sheet-mini" aria-hidden="true"><i className="sheet-mini-corner">{icon}</i><strong className="sheet-mini-title">{tr('برای تو','For you')}</strong><em className="sheet-mini-line"/><small className="sheet-mini-body">{tr('دوستت دارم، امروز و همیشه…','I love you, today and always…')}</small><em className="sheet-mini-line"/><small className="sheet-mini-sign">{tr('با تمام عشقم ♥','With all my love ♥')}</small></span><span>{language==='fa'?fa:en}</span>{letterSheetModel===id&&<b aria-hidden="true">✓</b>}</button>)}
              </div>
            </div>
            <label className="letter-date-label">{tr('لینک ویس (اختیاری)','Voice note link (optional)')}<input type="url" value={letterVoiceNoteUrl} onChange={e=>setLetterVoiceNoteUrl(e.target.value)} placeholder="https://…"/><small>{tr('پس از باز شدن نامه، پخش‌کننده‌ی صدا نمایش داده می‌شود.','An audio player appears when the letter is opened.')}</small></label>
            <label className="letter-photo-picker">📷 {tr('افزودن عکس نامه (اختیاری)','Add a letter photo (optional)')}<input type="file" accept="image/*" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setLetterError('');if(!file.type.startsWith('image/')){setLetterError(tr('لطفاً یک فایل تصویری انتخاب کنید.','Please choose an image file.'));return}if(file.size>15*1024*1024){setLetterError(tr('حجم عکس اولیه باید کمتر از ۱۵ مگابایت باشد.','Original image must be under 15 MB.'));return}setLetterPhotoBusy(true);try{const bitmap=await createImageBitmap(file);const scale=Math.min(1,1500/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);const ctx=canvas.getContext('2d');if(!ctx)throw new Error('canvas');ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('compress')),'image/jpeg',0.76));if(blob.size>2*1024*1024)throw new Error('large');const reader=new FileReader();reader.onload=()=>setLetterPhoto(String(reader.result));reader.onerror=()=>setLetterError(tr('خواندن عکس ناموفق بود.','Could not read the image.'));reader.readAsDataURL(blob)}catch{setLetterError(tr('فشرده‌سازی عکس ناموفق بود؛ عکس کوچک‌تری انتخاب کنید.','Could not compress this image; please choose a smaller one.'))}finally{setLetterPhotoBusy(false);e.currentTarget.value=''}}}/></label>
            {letterPhoto&&<div className="letter-photo-preview"><img src={letterPhoto} alt="Letter preview"/><button type="button" onClick={()=>setLetterPhoto('')}>{tr('حذف عکس','Remove photo')} ×</button></div>}
            {letterError&&<p className="letter-error">{letterError}</p>}
            <small className="letter-author-note">{tr('نویسنده:','Written by:')} <b className={profile==='Kimia'?'letter-author-kimia':'letter-author-ramin'}>{profile==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</b></small>
            <button className="primary-button" disabled={!letterTitle.trim()||(!letterBody.trim()&&!letterPhoto)||!letterDate||!letterTime||(letterComposeMode==='future'&&new Date(letterDate+'T'+letterTime).getTime()<=Date.now())||(letterComposeMode==='past'&&new Date(letterDate+'T'+letterTime).getTime()>Date.now())||letterPhotoBusy||(!!letterVoiceNoteUrl.trim()&&!/^https?:\/\//i.test(letterVoiceNoteUrl.trim()))} onClick={()=>{const now=new Date().toISOString();const future=letterComposeMode==='future';const author=profile==='Ramin'?'Ramin':'Kimia';const envelopeModel=letterEnvelopeModel==='auto'?(future?'model-11':author==='Kimia'?'model-13':'model-14'):letterEnvelopeModel;const envelopeStyle=(author==='Kimia'?'blush':'lavender') as 'blush'|'lavender';setData(old=>({...old,letters:[{id:crypto.randomUUID(),title:letterTitle.trim(),body:letterBody.trim(),author,date:future?now.slice(0,10):letterDate,unlockDate:future?letterDate:undefined,writtenAt:future?now:new Date(letterDate+'T'+letterTime).toISOString(),unlockAt:future?new Date(letterDate+'T'+letterTime).toISOString():undefined,signature:((letterSignature==='__custom'?letterSignatureCustom.trim():letterSignature)||'با مهرِ بی‌نهایت').slice(0,60),photo:letterPhoto||undefined,voiceNoteUrl:letterVoiceNoteUrl.trim()||undefined,envelopeStyle,waxSeal:'rose' as const,envelopeModel,sheetModel:letterSheetModel,createdAt:now},...(old.letters??[])]}));setLetterTitle('');setLetterBody('');setLetterPhoto('');setLetterVoiceNoteUrl('');setLetterEnvelopeModel('auto');setLetterSheetModel('rose');setLetterDate(localDateKey(new Date()));setLetterTime(localTimeKey(new Date()));setLetterSignature('با مهرِ بی‌نهایت');setLetterSignatureCustom('');setLetterComposeOpen(false);setOpenLetterId(null);setOpenMailbox(future?'future':author==='Ramin'?'ramin':'kimia')}}><Plus size={16}/>{letterPhotoBusy?tr('در حال فشرده‌سازی عکس…','Compressing photo…'):letterComposeMode==='future'?tr('مهر و موم برای آینده','Seal for the future'):tr('ثبت در یادگاری‌های گذشته','Save to the past')}</button>
          </div>
        </section></div>}
        </div>}
     </section>}
     {section === 'money' && <section className="content-card money-ledger"><SectionArt kind="money"/><div className="money-ledger-head"><span className="money-ledger-icon"><Wallet size={24}/></span><div><h3>{tr('حساب مشترک ما','Our shared account')}</h3><p>{tr('هزینه‌های دونفره، با منشأ روشن و بدون دوباره‌شماری.','Shared expenses, clearly sourced and never double-counted.')}</p></div></div>
      <div className="account-hub-shortcuts">
        <button type="button" className="account-hub-shortcut shopping-shortcut" onClick={()=>{setSharedTab('shopping');setSection('shared')}}>🛍️ <span><b>{tr('سبد ما','Our shopping list')}</b><small>{tr('خریدها و هزینه‌های خرید','Purchases & costs')}</small></span><ChevronLeft size={17}/></button>
        <button type="button" className="account-hub-shortcut travel-shortcut" onClick={()=>{setSharedTab('trips');setSection('shared')}}>🧳 <span><b>{tr('ماجراجویی ما','Our adventures')}</b><small>{tr('برنامه سفر، چمدان و بودجه','Trips, packing & budget')}</small></span><ChevronLeft size={17}/></button>
        <button type="button" className="account-hub-shortcut home-shortcut" onClick={()=>{setSharedTab('home');setSection('shared')}}>🏡 <span><b>{tr('خانه‌ی آینده‌ی ما','Our future home')}</b><small>{tr('پیشرفت FHSA رامین','Ramin’s FHSA progress')}</small></span><ChevronLeft size={17}/></button>
      </div>
      <SharedBudgets data={data} profile={profile} language={language} update={setData}/>
      <button type="button" className={'collapsible-form-button account-form-open-button'+(accountFormOpen?' is-open':'')} aria-expanded={accountFormOpen} aria-controls="account-manual-form" onClick={()=>setAccountFormOpen(v=>!v)}><Plus size={17}/>{tr('ثبت هزینه جدید','Add an expense')}<span className="collapsible-form-chevron" aria-hidden="true">{accountFormOpen?'▴':'▾'}</span></button>
      <div className={'collapsible-form'+(accountFormOpen?' is-open':'')} aria-hidden={!accountFormOpen}><div className="collapsible-form-inner"><div className="account-manual-form" id="account-manual-form"><h4>{tr('ثبت هزینه جدید','Add an expense')}</h4><input value={accountTitle} onChange={e=>setAccountTitle(e.target.value)} placeholder={tr('عنوان هزینه','Expense title')}/><div className="shared-fields"><input type="number" min="0" value={accountAmount} onChange={e=>setAccountAmount(e.target.value)} placeholder={tr('مبلغ واقعی','Actual amount')}/><select value={accountCurrency} onChange={e=>setAccountCurrency(e.target.value as typeof accountCurrency)}><option>CAD</option><option>USD</option><option>تومان</option></select></div><div className="shared-fields account-date-fields"><DualDatePicker label={tr('تاریخ هزینه','Expense date')} value={accountDate} onChange={setAccountDate} profile={profile} language={language} accent="green"/><input value={accountNote} onChange={e=>setAccountNote(e.target.value)} placeholder={tr('یادداشت (اختیاری)','Note (optional)')}/></div><button className="primary-button" disabled={!accountTitle.trim()||!(Number(accountAmount)>0)} onClick={()=>{transferExpense({title:accountTitle.trim(),amount:Number(accountAmount),currency:accountCurrency,date:accountDate,note:accountNote.trim(),sourceType:'manual',sourceId:crypto.randomUUID(),sourceLabel:tr('ثبت دستی','Manual entry')});setAccountTitle('');setAccountAmount('');setAccountNote('');setAccountFormOpen(false)}}><Plus size={16}/> {tr('افزودن هزینه','Add expense')}</button></div></div></div>
      <div className="account-ledger-summary"><strong>{tr('هزینه‌های ثبت‌شده','Recorded expenses')}</strong><span>{(data.accountExpenses??[]).length} {tr('مورد','entries')}</span></div>
      <div className="account-ledger-list">{(data.accountExpenses??[]).slice().sort((a,b)=>String(b.date??'').localeCompare(String(a.date??''))||String(b.createdAt??'').localeCompare(String(a.createdAt??''))).map(expense=><article className="account-expense-card" key={expense.id}><div className="account-expense-main"><strong>{expense.title}</strong><small>{dateLabel(expense.date,language)} · <span className="account-source-chip">{expense.sourceLabel}</span></small>{expense.note&&<p>{expense.note}</p>}</div><b>{expense.amount.toLocaleString()} {expense.currency}</b><OverflowMenu id={'expense-'+expense.id} label={tr('گزینه‌های این هزینه','Expense options')} wrapClassName="shared-item-menu" buttonClassName="shared-item-menu-button" iconSize={16}>{(close)=><button type="button" role="menuitem" className="danger" onClick={()=>{close();if(!window.confirm(tr('این هزینه از حساب مشترک حذف شود؟','Remove this expense from the shared account?')))return;setData(old=>({...old,accountExpenses:(old.accountExpenses??[]).filter(x=>x.id!==expense.id)}))}}><Trash2 size={15}/>{tr('حذف هزینه','Delete expense')}</button>}</OverflowMenu></article>)}</div>
      {(data.accountExpenses??[]).length===0&&<div className="empty-state"><Wallet size={30}/><strong>{tr('هنوز هزینه‌ای ثبت نشده','No expenses yet')}</strong><span>{tr('می‌توانی هزینه را مستقیم وارد کنی یا از سبد خرید و سفرها به حساب منتقل کنی.','Add an expense here or transfer it from shopping and trips.')}</span></div>}
      <p className="account-ledger-footnote">{tr('هر خرید یا مورد سفر با شناسه منبع یکتا ثبت می‌شود؛ انتقال دوباره همان مورد، هزینه تکراری ایجاد نمی‌کند. حذف از این صفحه فقط رکورد حساب را حذف می‌کند و آیتم اصلی در سبد یا سفر باقی می‌ماند.','Each source item can be transferred only once. Deleting an account entry leaves the original shopping/trip item intact.')}</p>
    </section>}
    {section === 'sky' && <SkyLove language={language} profile={profile} data={data}/>}
    {section === 'activity' && <section className="content-card activity-page" aria-label={tr('تازه‌های ما','Our latest')}>
      <SectionArt kind="activity"/><div className="activity-page-head"><span className="activity-page-icon"><Bell size={22}/></span><div><h3>{tr('تازه‌های ما','Our latest')}</h3><p>{tr('همه‌ی تازه‌های دنیای دونفره‌تان، از تازه‌ترین','Everything new in your shared world, newest first')}</p></div>{unreadActivityCount>0&&<span className="activity-unread-badge">{language==='fa'?toFaDigits(unreadActivityCount):unreadActivityCount}</span>}</div>
      <div className="presence-card" aria-label={tr('آخرین حضور ما در اپ','Our last seen in the app')}>
        {(['Kimia','Ramin'] as const).map(person => {
          const seen = data.presence?.[person]
          const onlineNow = isOnlinePresence(seen, clock)
          return <div key={person} className={'presence-row presence-' + person.toLowerCase()}>
            <span className="presence-name">{person==='Kimia' ? '🩷 ' + tr('کیمیا','Kimia') : '🩵 ' + tr('رامین','Ramin')}</span>
            {onlineNow
              ? <span className="presence-online"><i className="presence-dot" aria-hidden="true"/>{tr('آنلاین','Online')}</span>
              : <span className="presence-last">{tr('آخرین بار','Last seen')} {lastSeenText(seen, clock, language==='fa')}</span>}
            {seen && <small className="presence-abs">{new Intl.DateTimeFormat(language==='fa'?'fa-IR':'en-CA',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(seen))}</small>}
          </div>
        })}
        <small className="presence-note">{tr('با هر همگام‌سازی به‌روز می‌شود 💗','Updates with each sync 💗')}</small>
      </div>
      {allActivities.length ? (['today','yesterday','earlier'] as const).map(group=>{const items=allActivities.filter(item=>{const d=localDateKey(new Date(item.createdAt));const today=localDateKey(new Date());const y=new Date();y.setDate(y.getDate()-1);return group==='today'?d===today:group==='yesterday'?d===localDateKey(y):d<localDateKey(y)});if(!items.length)return null;return <div key={group} className="activity-group"><h4>{group==='today'?tr('امروز','Today'):group==='yesterday'?tr('دیروز','Yesterday'):tr('قبل‌تر','Earlier')}</h4><div className="activity-list">{items.map(item=>{const unread=isUnreadActivity(item);return <article key={item.id} className={'activity-item kind-'+item.kind+' '+(item.author==='Kimia'?'author-kimia':item.author==='Ramin'?'author-ramin':'author-shared')+' '+(unread?'is-unread':'')}><button type="button" className="activity-open" onClick={()=>openActivity(item)}><span className="activity-kind-icon">{activityKindIcon(item.kind)}</span><span className="activity-copy"><strong>{item.title}</strong><small>{item.author==='shared'?<b className="who-shared">{tr('مشترک','Shared')}</b>:<b className={item.author==='Kimia'?'who-kimia':'who-ramin'}>{item.author==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</b>} · {activityKindLabel(item.kind)} · {item.destination}</small></span><time>{relativeActivityTime(item.createdAt,language)}</time>{unread&&<i className="activity-unread-dot" aria-label={tr('خوانده‌نشده','Unread')}/>}</button></article>})}</div></div>}) : <div className="activity-empty"><Bell size={26}/><strong>{tr('هنوز فعالیتی ثبت نشده','No activity yet')}</strong><span>{tr('نامه، خاطره، رؤیا و بقیه‌ی تازه‌ها اینجا جمع می‌شوند 🌸','Letters, memories, dreams and more will gather here 🌸')}</span></div>}
    </section>}
    {section === 'settings' && <section className="content-card"><SectionArt kind="settings"/><h3>{tr('تنظیمات و حریم خصوصی','Settings & privacy')}</h3><div className="profile-settings-row"><div><strong>{tr('کاربر فعلی','Current user')}</strong><small>{profile==='Kimia'?tr('کیمیا','Kimia'):tr('رامین','Ramin')}</small></div><button type="button" className="soft-button" onClick={()=>setShowProfileModal(true)}>{tr('تغییر کاربر فعلی','Change current user')}</button></div><div className="profile-settings-row language-settings-row"><div><strong>{tr('زبان برنامه','App language')}</strong><small>{tr('زبان نمایش منوها و بخش‌های اپ را انتخاب کن.','Choose the display language for the app.')}</small></div><select aria-label={tr('زبان برنامه','App language')} value={language} onChange={(event)=>changeLanguage(event.target.value as 'fa'|'en')}><option value="fa">فارسی</option><option value="en">English</option></select></div><div className="profile-settings-row"><div><strong>{tr('اعلان‌ها و تازه‌های ما','Alerts & our latest')}</strong><small>{tr('زنگوله‌ی خانه‌ی عشق تازه‌ها را نشان می‌دهد؛ یادآوری اذان در تنظیمات آسمان عشق است و فقط وقتی اپ باز است کار می‌کند.','The Love Home bell shows the latest; the prayer reminder lives in Sky of Love settings and works only while the app is open.')}</small></div><button type="button" className="soft-button" onClick={()=>setSection('activity')}>{tr('دیدن تازه‌های ما','View our latest')}</button></div><ThemeSettings language={language}/><div className="profile-settings-row"><div><strong>{tr('به‌روزرسانی اپ','App update')}</strong><small>{tr('نسخه‌ی فعلی','Current version')} {APP_VERSION} · {tr('بدون پاک شدن اطلاعات، نسخه‌ی تازه را می‌گیرد.','Fetches the fresh version without deleting data.')}</small></div><button type="button" className="soft-button" onClick={()=>{const recover=(window as unknown as {__loveRecover?:()=>void}).__loveRecover;if(recover)recover();else{const u=new URL(window.location.href);u.searchParams.set('love-rescue','1');window.location.replace(u.toString())}}}>{tr('بررسی به‌روزرسانی','Check for update')}</button></div><div className="backup-tools"><h4>پشتیبان‌گیری و بازیابی کامل اطلاعات</h4><p className="muted">فایل پشتیبان شامل اطلاعات اپ و تاریخچه چرخه شخصی همین دستگاه است. آن را در جای امن نگه دارید.</p><button className="soft-button" onClick={()=>{const blob=createBackupZip({format:'us-couple-backup',version:APP_VERSION,createdAt:new Date().toISOString(),data,periodCycles});const url=URL.createObjectURL(blob);const anchor=document.createElement('a');anchor.href=url;anchor.download=`us-backup-${localDateKey(new Date())}.zip`;anchor.click();window.setTimeout(()=>URL.revokeObjectURL(url),2000);setBackupNotice('✓ فایل ZIP پشتیبان شامل همهٔ متن‌ها، عکس‌ها و اطلاعات ساخته شد.')}}>دریافت پشتیبان کامل (ZIP) <Send size={16}/></button><label className="restore-file">بازیابی از فایل پشتیبان<input type="file" accept=".zip,application/zip,application/json,.json" onChange={async e=>{const input=e.currentTarget;const file=e.target.files?.[0];if(!file)return;try{const parsed=await readBackupFile(file) as {data?:LocalState;periodCycles?:PeriodCycle[]}&LocalState;const payload=parsed.data??parsed;if(!payload||!Array.isArray(payload.moods)||!Array.isArray(payload.memories))throw new Error('invalid');if(!window.confirm('اطلاعات فایل به اطلاعات فعلی اضافه می‌شود و چیزی از اطلاعات فعلی پاک نمی‌شود. ادامه می‌دهید؟'))return;setDataRaw((current)=>normalizeState(restoreBackup(current,payload)));if(Array.isArray(parsed.periodCycles)){const restored=parsed.periodCycles;setPeriodCycles((current)=>{const ids=new Set(current.map((c)=>c.id));return [...current,...restored.filter((c)=>c&&!ids.has(c.id))].sort((a,b)=>String(a.startDate??'').localeCompare(String(b.startDate??'')))})}setBackupNotice('اطلاعات از فایل پشتیبان بازیابی شد. برای اشتراک با دستگاه دیگر، همگام‌سازی Google Drive را انجام دهید.')}catch{setBackupNotice('فایل انتخاب‌شده معتبر نیست یا ساختار پشتیبان را ندارد.')}input.value=''}}/></label>{backupNotice&&<p className="muted" role="status">{backupNotice}</p>}</div><label className="oauth-field"><span>آدرس اسکریپت گوگل (Web App URL)</span><input type="url" dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={driveUrl} onChange={(event) => { const value = event.target.value; setDriveUrl(value); localStorage.setItem('us-drive-script-url', value) }} placeholder="https://script.google.com/macros/s/.../exec"/></label><label className="oauth-field"><span>کلید مخفی</span><input type="password" dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={driveKey} onChange={(event) => { const value = event.target.value; setDriveKey(value); localStorage.setItem('us-drive-script-key', value) }}/><small>یک بار اسکریپت را با جیمیل مشترک در script.google.com منتشر کن (راهنما: docs/apps-script/README.md) و همین آدرس و کلید را روی هر دو گوشی وارد کن.</small></label><div className="drive-status-panel"><div className="drive-status-title"><Cloud size={18}/><strong>{tr('وضعیت کامل اتصال به Google Drive','Google Drive connection status')}</strong></div><div className="setting-row"><span>{tr('اتصال اینترنت','Internet connection')}</span><strong className={online ? 'status-good' : 'status-bad'}>{online ? '● برقرار' : '● قطع'}</strong></div><div className="setting-row"><span>{tr('آدرس و کلید اسکریپت','Script URL & key')}</span><strong className={driveUrl.trim() && driveKey.trim() ? 'status-good' : 'status-bad'}>{driveUrl.trim() && driveKey.trim() ? '● ثبت شده' : '● وارد نشده'}</strong></div><div className="setting-row"><span>{tr('وضعیت ذخیره‌سازی ابری','Cloud storage status')}</span><strong className={lastSynced ? 'status-good' : 'status-wait'}>{lastSynced ? '● ذخیره موفق تأیید شده' : '● هنوز آزمایش نشده'}</strong></div><div className="setting-row"><span>{tr('آخرین نتیجه','Last result')}</span><strong>{driveStatus}</strong></div><div className="setting-row"><span>{tr('آخرین همگام‌سازی موفق','Last successful sync')}</span><strong>{formatSyncStamp(lastSynced)}</strong></div></div><p className="muted">نیازی به ورود به گوگل روی گوشی نیست؛ اطلاعات در Drive همان جیمیلی ذخیره می‌شود که اسکریپت را منتشر کرده است.</p>{driveError && <p className="error-text">{driveError}</p>}<button className="primary-button" disabled={syncing} onClick={() => void syncWithDrive(true)}>{syncing ? 'در حال همگام‌سازی…' : driveSession ? 'همگام‌سازی اکنون' : 'اتصال و همگام‌سازی'} <Cloud size={16}/></button><button className="soft-button" onClick={() => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'us-backup.json'; anchor.click(); URL.revokeObjectURL(url) }}>دریافت نسخه پشتیبان <Send size={16}/></button></section>}
    </>}</SectionBoundary>
    {(() => { const goSection = (id: typeof section) => { if (id === 'shared') setSharedTab('letters'); setSection(id); setNavDrawer(false) }; return (<>
    {navOpen && <button type="button" className="nav-heart-backdrop" aria-hidden="true" tabIndex={-1} onClick={() => setNavDrawer(false)}/>}
    <nav className={'bottom-nav bottom-nav-heartmenu ' + (navOpen ? 'is-open' : 'is-closed')} aria-label={tr('بخش‌های برنامه','All app sections')}>
      <button type="button" className={'nav-heart-toggle' + (section === 'home' ? ' is-home' : '')} aria-expanded={navOpen} aria-label={tr('منوی عشق','Love menu')} onClick={() => setNavDrawer(!navOpen)}>
        <span className="nav-heart-badge" aria-hidden="true"><Heart size={44} fill="currentColor"/><Home size={16} className="nav-heart-home-icon"/>{unreadActivityCount>0&&<i className="nav-unread-badge">{language==='fa'?toFaDigits(unreadActivityCount):unreadActivityCount}</i>}</span>
        {heartTooltip !== 'hidden' && <span className={'nav-heart-label nav-heart-tooltip' + (heartTooltip === 'fading' ? ' is-fading' : '')} role="tooltip"><span className="nav-heart-label-text">{tr('منوی عشق','Love menu')}</span><span className="nav-heart-label-emoji" aria-hidden="true">💗</span></span>}
      </button>
      <div className="nav-heart-panel" aria-hidden={!navOpen}>
        <div className="nav-tiles">
          {nav.map((item) => { const Icon = item.icon; return <button type="button" key={item.id} tabIndex={navOpen ? 0 : -1} aria-current={section === item.id ? 'page' : undefined} className={'nav-tile nav-tile-' + item.id + (section === item.id ? ' active' : '')} onClick={() => goSection(item.id)}><Icon size={19}/><span className={item.label.length>11?'nav-label-long':undefined}>{item.label}</span>{item.id==='home'&&unreadActivityCount>0&&<i className="nav-tile-badge">{language==='fa'?toFaDigits(unreadActivityCount):unreadActivityCount}</i>}</button> })}
        </div>
      </div>
    </nav></>) })()}
    {section === 'settings' && <footer>نسخه {APP_VERSION} · ساخته‌شده با عشق، برای دنیای دونفره شما <Heart size={12} fill="currentColor"/> · قدرت گرفته از ایلیا</footer>}
      {showSyncLog && <div className="profile-welcome-overlay" role="presentation" onClick={() => setShowSyncLog(false)}><section className="profile-welcome-modal sync-log-modal" role="dialog" aria-modal="true" aria-label={tr('گزارش همگام‌سازی','Sync log')} onClick={(e) => e.stopPropagation()}><h2>{tr('همگام‌سازی با Google Drive','Google Drive sync')}</h2><div className="sync-log-status"><div><span>{tr('وضعیت','Status')}</span><strong>{driveStatus}</strong></div><div><span>{tr('آخرین همگام‌سازی موفق','Last success')}</span><strong>{formatSyncStamp(lastSynced)}</strong></div><div><span>{tr('تغییرات ذخیره‌نشده','Unsaved changes')}</span><strong>{needsSync ? tr('دارد','Yes') : tr('ندارد','No')}</strong></div></div>{driveError && <p className="error-text" role="alert">{driveError}</p>}{(!driveUrl.trim() || !driveKey.trim()) && <div className="sync-setup-guide" role="note"><strong>هنوز به Google Drive وصل نشده‌ای 🌸</strong><p>اطلاعاتت روی همین گوشی ذخیره و امن است و پاک نمی‌شود؛ فقط هنوز به گوشی رامین نمی‌رسد. برای وصل شدن: اول در تنظیمات، «آدرس اسکریپت گوگل» و «کلید مخفی» را وارد کن، بعد «اتصال و همگام‌سازی» را بزن. همین آدرس و کلید باید روی گوشی رامین هم وارد شود.</p><button type="button" className="primary-button" onClick={() => { setShowSyncLog(false); setSection('settings') }}>رفتن به تنظیمات اتصال</button></div>}
      <label className="auto-upload-toggle"><input type="checkbox" checked={autoUpload} onChange={(e) => { setAutoUpload(e.target.checked); localStorage.setItem('us-auto-upload', String(e.target.checked)); setNextUploadAt(Date.now() + UPLOAD_INTERVAL) }}/>{tr('آپلود خودکار هر ۷ دقیقه (دریافت خودکار هر ۵ دقیقه)','Auto upload every 7 min (auto download every 5 min)')}</label><div className="onboarding-actions"><button type="button" className="primary-button" disabled={syncing} onClick={() => void syncWithDrive(true, 'upload')}>{syncing && syncKind==='upload' ? <SyncArrowsIcon busy/> : <Send size={16}/>}{tr('آپلود همین الان','Upload now')}</button><button type="button" className="soft-button" disabled={syncing} onClick={() => void syncWithDrive(true, 'download')}>{syncing && syncKind==='download' ? <SyncArrowsIcon busy/> : <Cloud size={16}/>}{tr('دریافت اطلاعات جدید','Download updates')}</button></div><h4>{tr('گزارش‌ها','Log')}</h4><ul className="sync-log-list">{syncLogs.length ? syncLogs.map((log, i) => <li key={i} className={log.ok ? 'ok' : 'fail'}><b>{log.ok ? '✓' : '✕'}</b><div><strong>{log.kind === 'upload' ? tr('آپلود','Upload') : tr('دریافت','Download')} · {formatSyncStamp(log.at)}</strong><small>{log.message}</small></div></li>) : <li className="empty">{tr('هنوز گزارشی ثبت نشده است.','No entries yet.')}</li>}</ul><div className="onboarding-actions"><button type="button" className="text-button" onClick={() => { setSyncLogs([]); localStorage.removeItem('us-sync-logs') }}>{tr('پاک کردن گزارش‌ها','Clear log')}</button><button type="button" className="soft-button" onClick={() => setShowSyncLog(false)}>{tr('بستن','Close')}</button></div></section></div>}
      {onboardingStep === 'drive' && <div className="profile-welcome-overlay" role="presentation"><section className="profile-welcome-modal onboarding-drive" role="dialog" aria-modal="true" aria-labelledby="onboarding-drive-title"><div className="profile-welcome-heart"><Cloud size={25}/></div><p className="eyebrow">{tr('مرحله ۲ از ۲','STEP 2 OF 2')}</p><h2 id="onboarding-drive-title">{tr('اتصال به Google Drive','Connect Google Drive')}</h2><p>{tr('آدرس اسکریپت و کلید مخفی را وارد کن تا اطلاعات بین دو گوشی همگام شود. (راهنما: docs/apps-script/README.md)','Enter the script URL and secret key to sync between both phones.')}</p><label className="oauth-field"><span>{tr('آدرس اسکریپت (Web App URL)','Script URL')}</span><input type="url" dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={driveUrl} onChange={(event) => { const value = event.target.value; setDriveUrl(value); localStorage.setItem('us-drive-script-url', value) }} placeholder="https://script.google.com/macros/s/.../exec"/></label><label className="oauth-field"><span>{tr('کلید مخفی','Secret key')}</span><input type="password" dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={driveKey} onChange={(event) => { const value = event.target.value; setDriveKey(value); localStorage.setItem('us-drive-script-key', value) }}/></label>{onboardingError && <p className="error-text" role="alert">{onboardingError}</p>}<div className="onboarding-actions"><button type="button" className="primary-button" disabled={syncing || !driveUrl.trim() || !driveKey.trim()} onClick={async () => { setOnboardingError(''); const ok = await syncWithDrive(false); if (ok) finishOnboarding(); else setOnboardingError(tr('اتصال برقرار نشد. اینترنت، آدرس اسکریپت و کلید مخفی را بررسی کن؛ یا فعلاً رد کن و بعداً از تنظیمات وصل شو.','Connection failed. Check internet, URL and key, or skip and connect later in Settings.')) }}>{syncing ? <><SyncArrowsIcon busy/>{tr('در حال اتصال…','Connecting…')}</> : <><Cloud size={16}/>{tr('اتصال و ورود','Connect & continue')}</>}</button><button type="button" className="soft-button" disabled={syncing} onClick={() => finishOnboarding(tr('⚠️ Google Drive وصل نیست؛ اطلاعات فقط روی همین گوشی ذخیره می‌شود و به گوشی دیگر نمی‌رسد. از تنظیمات وصل شو یا نسخهٔ پشتیبان دستی بگیر.','⚠️ Google Drive is not connected; data stays on this phone only. Connect in Settings or use manual backup.'))}>{tr('رد کردن و ورود به اپ','Skip and open the app')}</button></div></section></div>}
      {(showProfileModal || onboardingStep === 'profile') && <div className="profile-welcome-overlay" role="presentation"><section className="profile-welcome-modal" role="dialog" aria-modal="true" aria-labelledby="profile-welcome-title"><div className="profile-welcome-heart"><Heart size={25} fill="currentColor"/></div><p className="eyebrow">A LITTLE WORLD FOR KIMIA & RAMIN</p><h2 id="profile-welcome-title">{tr('خوش اومدی! کدوم یکی از ما دوتا هستی؟','Welcome! Which one of us are you?')}</h2><p>{tr('برای اینکه یادداشت‌ها و حال‌وهوات به اسم خودت ثبت بشه، خودت رو انتخاب کن.','Choose yourself so your notes and check-ins are saved under your name.')}</p><div className="profile-choice-grid"><button type="button" className="profile-choice kimia-choice" onClick={()=>chooseProfile('Kimia')}><span>💗</span><strong>{tr('من کیمیا هستم','I’m Kimia')}</strong></button><button type="button" className="profile-choice ramin-choice" onClick={()=>chooseProfile('Ramin')}><span>💙</span><strong>{tr('من رامین هستم','I’m Ramin')}</strong></button></div><IosInstallGuide tr={tr}/></section></div>}{letterViewer && <div className="letter-viewer" role="dialog" aria-modal="true" aria-label="Letter photo" onClick={()=>setLetterViewer(null)}><button type="button" aria-label="Close" onClick={()=>setLetterViewer(null)}>×</button><img src={letterViewer} alt="Letter full size" onClick={e=>e.stopPropagation()}/></div>}
</main>
}
