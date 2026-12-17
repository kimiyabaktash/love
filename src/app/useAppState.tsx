import { BookHeart,CalendarDays,Dices,Gift,Home,Images,Music2,Pencil,Settings,Smile,Sparkles,SunMoon,Trash2,Wallet } from 'lucide-react'
import { useEffect,useMemo,useRef,useState,type MouseEvent as ReactMouseEvent,type TouchEvent as ReactTouchEvent,type SetStateAction } from 'react'
import DualDatePicker from '../components/DualDatePicker'
import OverflowMenu from '../components/OverflowMenu'
import { ALBUM_COVERS,ALBUM_ENDINGS,albumCoverOf,albumEndingOf,loadAlbumCover,loadAlbumEnding } from '../tabs/memories/album-covers'
import { ALBUM_SEASONS,type AlbumSeason,DOWNLOAD_INTERVAL,REGINA_TZ,type Section,TEHRAN_TZ,UPLOAD_INTERVAL,addDateDays,albumSeasonOf,calendarParts,dateFromKey,dateLabel,dayBetween,dayNumber,eventLocalDate,getPersianMonthStart,hashState,initial,jalaliDateLabel,letterIsLocked,localDateKey,localDateTimeToUtc,localTimeKey,normalizeState,readLocal,savePreSyncBackup,writeLocal } from './helpers'
import { careMessage,type CareLog,type CarePhase } from '../tabs/calendar/care-support'
import { StickerScriptUpgradeError,stickerSyncTransport,syncSharedData } from '../lib/google-drive'
import { dailyHafezIndex } from '../tabs/home/hafez-fal'
import { letterCounts as countLetters,letterAuthorMatches,otherProfile as partnerOf,type LetterAuthorFilter } from '../tabs/letters/letters-filter'
import { READY_CARDS,customCardDef,makeCustomLoveCard } from '../tabs/loveCards/love-cards'
import { cleanLyrics,editMusicTrack,musicMatchesSearch,musicSentDateKey,sortMusicBySentDate } from '../tabs/music/music-lyrics'
import { correctActualPeriodStart,cyclePhaseSegments,cycleStats,periodHistoryRows,selectedCycleMarkerPercent,upsertPeriodCycle,type PeriodEntryError } from '../tabs/calendar/period-care'
import { MOOD_OPTIONS,normalizeMoods,normalizePeriodCycles } from '../lib/state-normalize'
import { availableKimiaArtSets,availableRaminArtSets,availableRaminArtStyles,isPrivateStickerArtId,normalizeKimiaArtPreference,normalizeRaminArtPreference,resolveBothArtId,resolveKimiaArtId,resolveRaminArtId,resolveStickerCardArtId,type KimiaArtPreference,type RaminArtPreference,type StickerArtPerson,type StickerArtStyle,type StickerMood } from '../tabs/loveCards/sticker-card-art'
import { STICKERS,stickerById,type StickerDef } from '../tabs/loveCards/sticker-manifest'
import { syncStickerLibrary,type StickerSyncProgress } from '../tabs/loveCards/sticker-sync'
import { applyStickerText,defaultStickerSection,latestStickerText,makeStickerTextReset,makeStickerTextVersion,type StickerSection } from '../tabs/loveCards/sticker-text'
import { applyStickerManifest,deleteVaultSticker,exportStickerPack,importStickerImages,importStickerPack,loadVault,localStickerSyncData,saveSyncedSticker } from '../tabs/loveCards/sticker-vault'
import { mergeStates,stampChanges } from '../lib/sync-merge'
import type { LocalState,MusicTrack,PeriodCycle,QuizQuestion,WorkEvent } from '../types'
import { deleteWorkEvent as deleteWorkRecord,editWorkEvent as editWorkRecord,workOccurrencesOn,type WorkEditScope } from '../tabs/calendar/work-recurrence'

/** All app state, effects and actions. Tabs read it through useApp(). */
export function useAppState() {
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
  const [moodLabels, setMoodLabels] = useState<Record<string,string[]>>({Kimia:['دلم پر از عشق توئه'],Ramin:['خوبم']})
  const [moodNotes, setMoodNotes] = useState<Record<string,string>>({Kimia:'',Ramin:''})
  const [moodSavedNotice, setMoodSavedNotice] = useState('')
  const [quoteIndex, setQuoteIndex] = useState(() => dailyHafezIndex(new Date()))
  useEffect(() => {
    // Daily poem is derived only from the Tehran calendar date, never device-local storage.
    setQuoteIndex(dailyHafezIndex(new Date()))
  }, [])
  const [savedFortunes, setSavedFortunes] = useState<number[]>([])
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
  type StickerSyncUi = { phase: 'pending'|'syncing'|'done'|'error'|'upgrade'; progress?: StickerSyncProgress; message?: string }
  const [stickerSyncUi, setStickerSyncUi] = useState<StickerSyncUi>({ phase: 'pending' })
  const stickerSyncLock = useRef(false)
  const stickerSyncFailures = useRef(0)
  const stickerSyncTimer = useRef<number | undefined>(undefined)
  const runStickerSyncRef = useRef<() => void>(() => {})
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
  const refreshVault = async () => { const vault = await loadVault(); setVaultUrls(old => { Object.values(old).forEach(u => URL.revokeObjectURL(u)); return vault.urls }); setCustomStickers(vault.custom) }
  useEffect(() => { void refreshVault().catch(() => setVaultNotice(tr('خواندن صندوقچه‌ی خصوصی استیکرها روی این گوشی ممکن نشد.','Could not read the private sticker vault on this phone.'))) }, [])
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
    <div className="sticker-art-picker-head"><strong>{tr('استیکرهای رامین روی کارت‌ها','Ramin stickers on the cards')}</strong><span>{tr('خصوصی و همگام‌شده','Private & synced')}</span></div>
    {raminArtSets.length > 1 && <div className="sticker-art-picker-row"><small>{tr('ست عکس','Photo set')}</small>{raminArtSets.map(set => <button type="button" key={set} className={'sticker-art-choice'+(activeRaminArtPreference.set===set?' active':'')} aria-pressed={activeRaminArtPreference.set===set} onClick={()=>setRaminArtPreference(old=>({ ...old, set }))}>{tr('ست ','Set ')}{language==='fa'?set.toLocaleString('fa-IR'):set}</button>)}</div>}
    {raminArtStyles.length > 1 && <div className="sticker-art-picker-row"><small>{tr('سبک','Style')}</small>{raminArtStyles.map(style => <button type="button" key={style} className={'sticker-art-choice'+(activeRaminArtPreference.style===style?' active':'')} aria-pressed={activeRaminArtPreference.style===style} onClick={()=>setRaminArtPreference(old=>({ ...old, style }))}>{style==='faithful'?tr('کارتونی شبیه‌تر','Faithful cartoon'):tr('چیبی کوچولو','Chibi')}</button>)}</div>}
  </div> : null
  const stickerSyncText = () => {
    if (!driveUrl.trim() || !driveKey.trim()) return tr('🔒 استیکرها خصوصی روی این گوشی‌اند و در انتظار اتصال خصوصی‌اند؛ بعد از وصل‌شدن فضای مشترک، خودکار برای همسرت همگام می‌شوند و لازم نیست او پک وارد کند.','🔒 Stickers are private on this phone and waiting for the private connection; once connected they sync to your partner automatically, no pack import needed.')
    if (stickerSyncUi.phase === 'syncing') { const pr = stickerSyncUi.progress; const count = pr && pr.total ? ` (${language==='fa'?pr.done.toLocaleString('fa-IR'):pr.done}/${language==='fa'?pr.total.toLocaleString('fa-IR'):pr.total})` : ''; return (pr?.phase==='downloading' ? tr('💗 استیکرهای خصوصی در حال رسیدن به این گوشی‌اند…','💗 Private stickers are arriving on this phone…') : pr?.phase==='uploading' ? tr('💗 استیکرهای خصوصی در حال همگام‌شدن برای همسرت‌اند…','💗 Private stickers are syncing for your partner…') : tr('💗 در حال بررسی همگام‌سازی خصوصی استیکرها…','💗 Checking private sticker sync…')) + count }
    if (stickerSyncUi.phase === 'done') return tr('✓ استیکرها خصوصی و خودکار بین دو گوشی همگام‌اند؛ هیچ تصویری عمومی نشده است.','✓ Stickers sync privately and automatically between both phones; nothing was made public.')
    if (stickerSyncUi.phase === 'upgrade') return stickerSyncUi.message || tr('اسکریپت خصوصی باید یک بار به‌روزرسانی شود؛ استیکرها روی گوشی امن و در انتظار همگام‌سازی‌اند.','The private script needs a one-time update; stickers are safe on this phone and waiting to sync.')
    if (stickerSyncUi.phase === 'error') return (stickerSyncUi.message || tr('همگام‌سازی استیکرها کامل نشد؛ خودکار دوباره تلاش می‌شود و چیزی پاک نشده است.','Sticker sync did not finish; it will retry automatically and nothing was deleted.'))
    return tr('🔒 همگام‌سازی خصوصی استیکرها به‌زودی خودکار انجام می‌شود.','🔒 Private sticker sync will run automatically shortly.')
  }
  const renderStickerSyncStatus = () => <div className={'sticker-sync-status phase-'+stickerSyncUi.phase} role="status"><span>{stickerSyncText()}</span>{(!driveUrl.trim() || !driveKey.trim()) ? <button type="button" onClick={()=>setSection('settings')}>{tr('اتصال خصوصی','Connect privately')}</button> : (stickerSyncUi.phase==='error'||stickerSyncUi.phase==='upgrade') ? <button type="button" onClick={()=>runStickerSyncRef.current()}>{tr('تلاش دوباره','Retry')}</button> : null}</div>
  const renderStickerSyncBadge = () => stickerSyncUi.phase==='done' && driveUrl.trim() && driveKey.trim() ? null : <div className="sticker-sync-badge" role="status"><span>{stickerSyncUi.phase==='syncing' ? tr('در حال همگام‌سازی…','Syncing…') : tr('در انتظار همگام‌سازی','Waiting to sync')}</span><button type="button" onClick={()=>setLoveTab('vault')}>{tr('استیکرها','Stickers')}</button></div>
  const openStickerTextEditor = (st: StickerDef) => setStickerTextEdit({ cardId: st.id, value: language==='fa'?st.captionFa:st.captionEn })
  const saveStickerText = () => { if (!stickerTextEdit || !stickerTextEdit.value.trim()) return; const version = makeStickerTextVersion(stickerTextEdit.cardId, stickerTextEdit.value, language, profile); setData(old => ({ ...old, stickerTexts: [...(old.stickerTexts ?? []), version] })); setStickerTextEdit(null); setSyncNotice(tr('✏️ متن زیر استیکر ذخیره شد و خصوصی برای همسرت همگام می‌شود.','✏️ Card text saved; it syncs privately to your partner.')) }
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
  const handleVaultImport = async (files: FileList | null, kind: 'pack'|'images') => { if (!files?.length) return; setVaultBusy(true); setVaultNotice(''); try { const count = kind === 'pack' ? await importStickerPack(files[0]) : await importStickerImages([...files], 'romantic', profile); await refreshVault(); setVaultNotice(tr(`🔒 ${count} استیکر خصوصی روی همین گوشی ذخیره شد؛ هیچ تصویری عمومی نشد.`,`🔒 ${count} private stickers saved on this phone; nothing was made public.`)) } catch { setVaultNotice(tr('وارد کردن استیکرها ممکن نشد؛ فایل پک یا عکس‌ها را بررسی کن.','Import failed; please check the pack or image files.')) } finally { setVaultBusy(false) } }
  const handleVaultExport = async () => { setVaultBusy(true); try { const blob = await exportStickerPack(allStickers); const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'infinite-love-private-stickers.zip'; anchor.click(); window.setTimeout(() => URL.revokeObjectURL(url), 2000); setVaultNotice(tr('فایل پشتیبان خصوصی ساخته شد؛ برای رسیدن استیکرها به همسرت لازم نیست آن را بفرستی، همگام‌سازی خصوصی خودکار انجام می‌شود.','Private backup pack created; your partner does not need it — private sync delivers the stickers automatically.')) } catch { setVaultNotice(tr('هنوز استیکر خصوصی روی این گوشی نیست که پک شود.','No private stickers on this phone to pack yet.')) } finally { setVaultBusy(false) } }
  const handleVaultDelete = async (id: string) => { if (!window.confirm(tr('این استیکر خصوصی از هر دو گوشی حذف شود؟ حذفش خصوصی همگام می‌شود و با واردکردن دوباره‌ی پک برمی‌گردد.','Delete this private sticker from both phones? The deletion syncs privately and re-importing the pack restores it.'))) return; await deleteVaultSticker(id); await refreshVault(); setSelectedStickerId(null); runStickerSyncRef.current() }
  const sendSticker = (stickerId: string, caption: string, gift = false, snapshot?: { artId?: string; owner?: StickerSection; background?: string }) => { setData(old => ({ ...old, stickerSends: [{ id: crypto.randomUUID(), stickerId, caption, author: profile, gift, ...(snapshot?.artId ? { artId: snapshot.artId } : {}), ...(snapshot?.owner ? { owner: snapshot.owner } : {}), ...(snapshot?.background ? { background: snapshot.background } : {}), createdAt: new Date().toISOString() }, ...(old.stickerSends ?? [])] })); setStickerRecent(old => { const next = [stickerId, ...old.filter(id => id !== stickerId)].slice(0, 12); localStorage.setItem(`us-sticker-recent-${profile.toLowerCase()}`, JSON.stringify(next)); return next }); setSyncNotice(tr('💗 کارت عشق برای '+(profile==='Kimia'?'رامین':'کیمیا')+' فرستاده شد','💗 Love card sent to '+(profile==='Kimia'?'Ramin':'Kimia'))) }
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
  const [moodTab, setMoodTab] = useState<'mine'|'partner'|'relationship'>('mine')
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
  const [workEditing, setWorkEditing] = useState<{ id: string; occurrenceDate: string; scope: WorkEditScope } | null>(null)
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
  const [eventNote, setEventNote] = useState('')
  const [periodCycles, setPeriodCycles] = useState<PeriodCycle[]>(() => { try { return normalizePeriodCycles(JSON.parse(localStorage.getItem('us-private-period-cycles') || '[]')) } catch { return [] } })
  const [periodStartInput, setPeriodStartInput] = useState('')
  const [periodEndInput, setPeriodEndInput] = useState('')
  const [pmsDaysInput, setPmsDaysInput] = useState('5')
  const [preparedPeriodMessage, setPreparedPeriodMessage] = useState('')
  const [actualStartInput, setActualStartInput] = useState('')
  const [showFeelingSuggestions, setShowFeelingSuggestions] = useState(false)
  const [showHelpSuggestions, setShowHelpSuggestions] = useState(false)
  const [periodEntryTab, setPeriodEntryTab] = useState<'actual' | 'past'>('actual')
  const [periodEntryFeedback, setPeriodEntryFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [historyVisibleCount, setHistoryVisibleCount] = useState(5)
  const [editingCycleId, setEditingCycleId] = useState<string | null>(null)
  const [editCycleStart, setEditCycleStart] = useState('')
  const [editCycleEnd, setEditCycleEnd] = useState('')
  const [editCyclePmsDays, setEditCyclePmsDays] = useState('5')
  const [historyFeedback, setHistoryFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [careLogLocal, setCareLogLocal] = useState<CareLog>(() => { try { const v = JSON.parse(localStorage.getItem('us-care-log-private') || 'null'); if (v && typeof v === 'object') return { date: String(v.date||''), feelings: Array.isArray(v.feelings)?v.feelings:[], customFeeling: String(v.customFeeling||''), energy: String(v.energy||''), helps: Array.isArray(v.helps)?v.helps:[], customHelp: String(v.customHelp||''), wish: String(v.wish||''), updatedAt: String(v.updatedAt||'') } } catch {} return { date:'', feelings:[], customFeeling:'', energy:'', helps:[], customHelp:'', wish:'', updatedAt:'' } })
  const [careNotice, setCareNotice] = useState('')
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
  const [sharedTab, setSharedTab] = useState<'shopping'|'trips'|'media'|'letters'>('letters')
  const [shopTitle,setShopTitle]=useState(''); const [shopCategory,setShopCategory]=useState('خانه و روزمره'); const [shopPriority,setShopPriority]=useState<'necessary'|'nice'>('necessary'); const [shopPrice,setShopPrice]=useState(''); const [shopCurrency,setShopCurrency]=useState<'تومان'|'CAD'|'USD'>('تومان'); const [shopNote,setShopNote]=useState(''); const [shopFilter,setShopFilter]=useState('همه')
  const [tripTitle,setTripTitle]=useState(''); const [tripDestination,setTripDestination]=useState(''); const [tripDates,setTripDates]=useState(''); const [tripStartDate,setTripStartDate]=useState(''); const [tripEndDate,setTripEndDate]=useState(''); const [tripChecklist,setTripChecklist]=useState(''); const [tripExperiences,setTripExperiences]=useState(''); const [tripBudget,setTripBudget]=useState(''); const [tripCurrency,setTripCurrency]=useState<'تومان'|'CAD'|'USD'>('CAD')
  const [tasteTab,setTasteTab]=useState<'music'|'فیلم'|'سریال'|'کتاب'>('music')
  const [mediaTitle,setMediaTitle]=useState(''); const [mediaNote,setMediaNote]=useState(''); const [mediaFilter,setMediaFilter]=useState('همه')
  const [letterTab,setLetterTab]=useState<'all'|'future'|'past'>('all')
  const [letterAuthorFilter,setLetterAuthorFilter]=useState<LetterAuthorFilter>('all')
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
    : section === 'shared' ? (sharedTab === 'shopping' ? 'finance' : sharedTab === 'trips' ? 'travel' : sharedTab === 'media' ? 'music' : letterTab === 'future' ? 'time-capsule' : 'letters')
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
  const selectedForecastPeriod = !!forecastStart && !!forecastEnd && dayBetween(selectedCalendarDate, forecastStart, forecastEnd)
  const selectedForecastPms = !!forecastStart && !!latestCycle && dayBetween(selectedCalendarDate, addDateDays(forecastStart, -latestCycle.pmsDays), addDateDays(forecastStart, -1))
  const selectedCyclePhase = selectedIsPeriod || selectedIsPms || selectedForecastPeriod || selectedForecastPms
  const periodPhaseSegments = cyclePhaseSegments(periodStats, latestCycle?.pmsDays ?? 5)
  const periodMarkerPercent = selectedCycleMarkerPercent(selectedCalendarDate, periodStats)
  const savePeriodCycle = () => {
    const result = upsertPeriodCycle(periodCycles, { id: crypto.randomUUID(), startDate: periodStartInput, endDate: periodEndInput, pmsDays: Number(pmsDaysInput) || 0, createdAt: new Date().toISOString() }, { today: localDateKey(new Date()) })
    if (!result.ok) { setPeriodEntryFeedback({ kind: 'error', text: periodErrorText(result.error) }); return }
    setPeriodCycles(result.cycles); setPeriodStartInput(''); setPeriodEndInput(''); setPmsDaysInput('5'); setPreparedPeriodMessage('')
    setPeriodEntryFeedback({ kind: 'success', text: tr('دوره‌ی گذشته با مهربانی به تاریخچه اضافه شد 💗','The past period was added to your history 💗') })
  }
  const deletePeriodCycle = (id: string) => { setPeriodCycles((current) => current.filter((cycle) => cycle.id !== id)); if (editingCycleId === id) setEditingCycleId(null); setHistoryFeedback({ kind: 'success', text: tr('آن دوره از تاریخچه حذف شد.','That period was removed from history.') }) }
  const startEditPeriodCycle = (cycle: PeriodCycle) => { setEditingCycleId(cycle.id); setEditCycleStart(cycle.startDate); setEditCycleEnd(cycle.endDate); setEditCyclePmsDays(String(cycle.pmsDays)); setHistoryFeedback(null) }
  const saveEditedPeriodCycle = () => {
    const existing = periodCycles.find((cycle) => cycle.id === editingCycleId)
    if (!existing) return
    const result = upsertPeriodCycle(periodCycles, { ...existing, startDate: editCycleStart, endDate: editCycleEnd, pmsDays: Number(editCyclePmsDays) || 0 }, { today: localDateKey(new Date()), allowFuture: editCycleEnd > localDateKey(new Date()) && existing.endDate > localDateKey(new Date()) })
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
  const saveCareLog = () => {
    const log: CareLog = { ...careLogLocal, customFeeling: careLogLocal.customFeeling?.trim().slice(0,120) || '', customHelp: careLogLocal.customHelp?.trim().slice(0,120) || '', date: careToday, updatedAt: new Date().toISOString() }
    setCareLogLocal(log); localStorage.setItem('us-care-log-private', JSON.stringify(log))
    if (careShare?.shareMood) publishCare({ log })
    setCareNotice(careShare?.shareMood ? tr('ثبت شد و با اجازه‌ی خودت برای رامین هم نمایش داده می‌شود 💗','Saved and, with your permission, shown to Ramin 💗') : tr('فقط روی گوشی خودت ثبت شد و برای رامین نمایش داده نمی‌شود 🌸','Saved only on your phone; not shown to Ramin 🌸'))
  }
  const correctActualStart = (start: string) => {
    const result = correctActualPeriodStart(periodCycles, start, { today: careToday, fallbackBleedDays: averageBleedLength, newId: crypto.randomUUID(), createdAt: new Date().toISOString() })
    if (!result.ok) { setPeriodEntryFeedback({ kind: 'error', text: periodErrorText(result.error) }); return }
    setPeriodCycles(result.cycles); setActualStartInput('')
    const text = result.changed ? tr('شروع واقعی ثبت شد؛ پیش‌بینی‌ها با همین تاریخ تازه حساب می‌شوند 💗','Actual start saved; predictions now use this date 💗') : tr('همین تاریخ قبلاً به‌عنوان شروع دوره ثبت شده بود 🌸','This date was already saved as the period start 🌸')
    setPeriodEntryFeedback({ kind: 'success', text }); setCareNotice(text)
  }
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
  const enableCareNotifications = async () => {
    if (!('Notification' in window)) { setCareNotice(tr('این مرورگر اعلان را پشتیبانی نمی‌کند؛ بنر داخل اپ را می‌بینی 💗','This browser does not support notifications; you will see the in-app banner 💗')); return }
    const result = await Notification.requestPermission().catch(() => 'denied')
    setCareNotice(result === 'granted' ? tr('اعلان فعال شد؛ وقتی اپ باز است یا تازه همگام می‌شود، پیام «کنارتم» می‌رسد 💗','Notifications on; the care message arrives when the app is open or freshly synced 💗') : tr('اجازه‌ی اعلان داده نشد؛ بنر داخل اپ همچنان نمایش داده می‌شود 🌸','Notification permission not granted; the in-app banner still shows 🌸'))
  }
  const periodDateText = (key: string) => language === 'fa' ? jalaliDateLabel(key) : dateLabel(key, 'en')
  const periodNumberText = (value: number) => value.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-CA')
  const renderPeriodHistory = (editable: boolean) => {
    const rows = periodHistoryRows(displayPeriodCycles, careToday)
    const visibleRows = rows.slice(0, historyVisibleCount)
    return <details className="cycle-history cycle-history-accordion period-history-panel">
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
                {editable && editingCycleId === row.cycle.id && <div className="cycle-history-edit">
                  <div className="cycle-date-fields">
                    <DualDatePicker label={tr('تاریخ شروع','Start date')} value={editCycleStart} onChange={setEditCycleStart} profile={profile} language={language} max={editCycleEnd||undefined} accent="period"/>
                    <DualDatePicker label={tr('تاریخ پایان','End date')} value={editCycleEnd} onChange={setEditCycleEnd} profile={profile} language={language} min={editCycleStart||undefined} accent="period"/>
                    <label>{tr('مدت PMS (روز)','PMS days')}<input type="number" min="0" max="14" value={editCyclePmsDays} onChange={(event)=>setEditCyclePmsDays(event.target.value)}/></label>
                  </div>
                  <div className="care-actions"><button type="button" className="primary-button" onClick={saveEditedPeriodCycle}>{tr('ذخیره‌ی اصلاح','Save changes')}</button><button type="button" className="soft-button" onClick={()=>setEditingCycleId(null)}>{tr('انصراف','Cancel')}</button></div>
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
  const addCalendarEvent = () => {
    if (!eventTitle.trim()) return
    const startAt = localDateTimeToUtc(selectedCalendarDate, '12:00')
    setData((current) => ({ ...current, events: [...(current.events ?? []), { id: crypto.randomUUID(), title: eventTitle.trim(), note: eventNote.trim(), date: selectedCalendarDate, startAt, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, createdAt: new Date().toISOString() }] }))
    setEventTitle('')
    setEventNote('')
  }
  const deleteCalendarEvent = (id: string) => setData((current) => ({ ...current, events: (current.events ?? []).filter((event) => event.id !== id), deletedEventIds: [...new Set([...(current.deletedEventIds ?? []), id])] }))
  const resetWorkForm = () => { setWorkNote(''); setWorkRepeat(false); setWorkWeekdays([]); setWorkUntil(''); setWorkEndMode('none'); setWorkEditing(null); setWorkMenuAction(null) }
  const addWorkEvent = () => {
    if (!workNote.trim() || workEnd <= workStart) return
    const timeZone = workEntryZone
    const note = workNote.trim()
    const until = workEndMode === 'date' ? workUntil || undefined : undefined
    if (workEndMode === 'date' && !until) return
    if (workEditing) {
      const { id, occurrenceDate, scope } = workEditing
      if (scope === 'all' && !workWeekdays.length && (data.workEvents ?? []).some((event) => event.id === id && event.recurrence)) return
      setData((current) => ({
        ...current,
        workEvents: editWorkRecord(current.workEvents, id, occurrenceDate, scope, {
          startTime: workStart,
          endTime: workEnd,
          note,
          weekdays: workWeekdays,
          until,
        }).map((event) => event.id === id && scope === 'all'
          ? { ...event, timeZone, startAt: localDateTimeToUtc(event.date, workStart, timeZone), endAt: localDateTimeToUtc(event.date, workEnd, timeZone) }
          : event),
      }))
      resetWorkForm()
      return
    }
    if (workRepeat && !workWeekdays.length) return
    const item: WorkEvent = { id: crypto.randomUUID(), date: selectedCalendarDate, owner: workOwner, startTime: workStart, endTime: workEnd, startAt: localDateTimeToUtc(selectedCalendarDate, workStart, timeZone), endAt: localDateTimeToUtc(selectedCalendarDate, workEnd, timeZone), timeZone, note, createdAt: new Date().toISOString(), ...(workRepeat ? { recurrence: { weekdays: [...workWeekdays].sort(), until, exceptions: {} } } : {}) }
    setData((current) => ({ ...current, workEvents: [...(current.workEvents ?? []), item] }))
    resetWorkForm()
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
    setWorkEditing({ id: item.id, occurrenceDate, scope })
    setWorkNote(scope === 'one' ? item.note : series.note)
    setWorkStart(scope === 'one' ? item.startTime : series.startTime)
    setWorkEnd(scope === 'one' ? item.endTime : series.endTime)
    setWorkRepeat(Boolean(series.recurrence))
    setWorkWeekdays(series.recurrence?.weekdays ?? [])
    setWorkUntil(series.recurrence?.until ?? '')
    setWorkEndMode(series.recurrence?.until ? 'date' : 'none')
    if (series.timeZone) setWorkEntryZone(series.timeZone)
    setSelectedCalendarDate(occurrenceDate)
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
  const addMood = (owner: 'Kimia'|'Ramin', labels: string[]) => {
    if (!labels.length) return
    const createdAt = new Date().toISOString()
    const selected = MOOD_OPTIONS.filter((m) => labels.includes(m.label))
    const entry = { id: crypto.randomUUID(), owner, creator: owner, userId: owner, emoji: selected.map((m) => m.emoji).join('') || '💗', label: selected.map((m) => m.label).join('، '), labels: selected.map((m) => m.label), note: moodNotes[owner] || '', createdAt }
    // Optimistically prepend the entry to React state: the current mood,
    // today's status, and the history all update in the same render.
    setData((current) => ({ ...current, moods: [entry, ...current.moods] }))
    setMoodNotes((old) => ({ ...old, [owner]: '' }))
    setSelectedMoodIds([])
    setShowAllMoodHistory(false)
    setMoodSavedNotice(owner)
  }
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
  const dataHash = useMemo(() => hashState(data), [data])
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
        const newHash = hashState(merged)
        setSyncedHash(newHash)
        localStorage.setItem('us-drive-synced-hash', newHash)
        setNextUploadAt(Date.now() + UPLOAD_INTERVAL)
      }
      const changedLocally = hashState(merged) !== hashState(snapshot)
      // Anything typed while the request was in flight is merged on top (its newer edit times win).
      setDataRaw((current) => normalizeState(current === snapshot ? merged : mergeStates(current, merged)))
      const syncedAt = new Date().toISOString()
      setLastSynced(syncedAt)
      localStorage.setItem('us-drive-last-synced', syncedAt)
      runStickerSyncRef.current()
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

  // Private sticker sync over the same Apps Script + secret key as the
  // shared data. Images never enter the repo or a public URL; the other
  // phone downloads them into its own vault automatically.
  const runStickerSync = async () => {
    if (stickerSyncLock.current) return
    if (!driveUrl.trim() || !driveKey.trim()) { setStickerSyncUi({ phase: 'pending' }); return }
    if (!navigator.onLine) { setStickerSyncUi({ phase: 'error', message: tr('اینترنت قطع است؛ استیکرها روی گوشی امن‌اند و با وصل‌شدن اینترنت خودکار همگام می‌شوند.','You are offline; stickers are safe on this phone and will sync automatically when you reconnect.') }); return }
    stickerSyncLock.current = true
    setStickerSyncUi({ phase: 'syncing', progress: { phase: 'checking', done: 0, total: 0 } })
    try {
      const local = await localStickerSyncData()
      await syncStickerLibrary({
        localEntries: local.entries,
        localBlobs: local.blobs,
        transport: stickerSyncTransport({ url: driveUrl, key: driveKey }),
        saveDownloaded: saveSyncedSticker,
        applyManifest: applyStickerManifest,
        onProgress: (progress) => setStickerSyncUi({ phase: 'syncing', progress }),
      })
      stickerSyncFailures.current = 0
      await refreshVault()
      setStickerSyncUi({ phase: 'done' })
    } catch (error) {
      stickerSyncFailures.current += 1
      const upgrade = error instanceof StickerScriptUpgradeError
      setStickerSyncUi({ phase: upgrade ? 'upgrade' : 'error', message: error instanceof Error ? error.message : undefined })
      window.clearTimeout(stickerSyncTimer.current)
      const delay = Math.min(300_000, 15_000 * 2 ** Math.min(5, stickerSyncFailures.current - 1))
      stickerSyncTimer.current = window.setTimeout(() => runStickerSyncRef.current(), delay)
    } finally { stickerSyncLock.current = false }
  }
  runStickerSyncRef.current = () => { void runStickerSync() }
  useEffect(() => {
    if (!ready) return
    if (!driveSession) { setStickerSyncUi((old) => old.phase === 'done' ? old : { phase: 'pending' }); return }
    runStickerSyncRef.current()
    const timer = window.setInterval(() => runStickerSyncRef.current(), DOWNLOAD_INTERVAL)
    const again = () => { if (document.visibilityState === 'visible') runStickerSyncRef.current() }
    window.addEventListener('focus', again)
    window.addEventListener('online', again)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', again); window.removeEventListener('online', again) }
  }, [ready, driveSession])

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

  const nav = [
    { id: 'home' as const, label: tr('خانه‌ی عشق','Love Home'), icon: Home }, { id: 'sky' as const, label: tr('آسمان عشق','Sky of Love'), icon: SunMoon }, { id: 'mood' as const, label: tr('حال دل ما','Our Hearts'), icon: Smile },
    { id: 'memories' as const, label: tr('خاطرات ما','Our Memories'), icon: Images }, { id: 'fun' as const, label: tr('بازی و سرگرمی','Games & Fun'), icon: Dices }, { id: 'dreams' as const, label: tr('رؤیاهای ما','Our Dreams'), icon: Sparkles },
    { id: 'love' as const, label: tr('هدیه‌های عاشقانه','Love Gifts'), icon: Gift }, { id: 'music' as const, label: tr('کتابخانه‌ی عشق','Love Library'), icon: Music2 }, { id: 'dates' as const, label: tr('تقویم ما','Our Calendar'), icon: CalendarDays },
    { id: 'money' as const, label: tr('حساب مشترک ما','Our Shared Account'), icon: Wallet }, { id: 'shared' as const, label: tr('نامه و دلنوشته','Letters & Notes'), icon: BookHeart }, { id: 'settings' as const, label: tr('تنظیمات','Settings'), icon: Settings },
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
    if (item.kind === 'letter') { setSharedTab('letters'); setLetterAuthorFilter('all'); setLetterTab(letterIsLocked(item) ? 'future' : 'past') }
    if (item.kind === 'event') setCalendarTab('events')
    if (item.kind === 'dispute') setFunTab('dispute')
    if (item.kind === 'shopping') { setSharedTab('shopping'); setSection('shared'); return }
    if (item.kind === 'trip') { setSharedTab('trips'); setSection('shared'); return }
    if (item.targetId) setActivityTarget(item.targetId)
    setSection(item.section)
  }
  const letterCountItems=[...(data.letters??[]),...(data.timeCapsules??[]).map(item=>({author:'Kimia' as const,unlockDate:item.unlockDate,unlockAt:undefined}))]
  const letterPartner=partnerOf(profile)
  const letterCounts=countLetters(letterCountItems,profile,letterAuthorFilter,letterIsLocked)
  const letterVisibleCount=letterCountItems.filter(item=>letterAuthorMatches(item.author,letterAuthorFilter,profile)&&(letterTab==='all'||(letterTab==='future'?letterIsLocked(item):!letterIsLocked(item)))).length
  const letterMineLabel=tr('نامه‌های من '+(profile==='Kimia'?'🩷':'🩵'),'My letters '+(profile==='Kimia'?'🩷':'🩵'))
  const letterOtherLabel=letterPartner==='Ramin'?tr('نامه‌های رامین 🩵','Ramin’s letters 🩵'):tr('نامه‌های کیمیا 🩷','Kimia’s letters 🩷')
  const letterSummary=tr(letterVisibleCount+' نامه · '+(letterAuthorFilter==='all'?'همه‌ی نامه‌ها':letterAuthorFilter==='mine'?letterMineLabel:letterOtherLabel)+' · '+(letterTab==='all'?'همه‌ی زمان‌ها':letterTab==='past'?'بازشده و گذشته 🌷':'آینده و قفل‌دار 🔒'),letterVisibleCount+' letters · '+(letterAuthorFilter==='all'?'All letters':letterAuthorFilter==='mine'?letterMineLabel:letterOtherLabel)+' · '+(letterTab==='all'?'All times':letterTab==='past'?'Opened & past':'Future & sealed'))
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

  return { section, setSection, navOpen, setNavOpen, heartTooltip, setHeartTooltip, setNavDrawer, language, setLanguage, profile, setProfile, showProfileModal, setShowProfileModal, onboardingStep, setOnboardingStep, onboardingError, setOnboardingError, chooseProfile, finishOnboarding, tr, changeLanguage, data, setDataRaw, moodRecords, setData, storageError, setStorageError, activityReadIds, setActivityReadIds, activityDismissedIds, setActivityDismissedIds, activityTarget, setActivityTarget, activityLastVisit, setActivityLastVisit, activityStorageProfile, setActivityStorageProfile, moodLabels, setMoodLabels, moodNotes, setMoodNotes, moodSavedNotice, setMoodSavedNotice, quoteIndex, setQuoteIndex, savedFortunes, setSavedFortunes, loveTab, setLoveTab, builderOpen, setBuilderOpen, builderOwner, setBuilderOwner, builderMood, setBuilderMood, builderText, setBuilderText, builderBackground, setBuilderBackground, selectedStickerId, setSelectedStickerId, stickerCaption, setStickerCaption, giftStickerId, setGiftStickerId, giftRevealed, setGiftRevealed, giftEditMode, setGiftEditMode, giftForm, setGiftForm, stickerFavorites, setStickerFavorites, vaultUrls, setVaultUrls, kimiaArtPreference, setKimiaArtPreference, raminArtPreference, setRaminArtPreference, stickerSection, setStickerSection, stickerTextEdit, setStickerTextEdit, stickerSyncUi, setStickerSyncUi, stickerSyncLock, stickerSyncFailures, stickerSyncTimer, runStickerSyncRef, customStickers, setCustomStickers, vaultNotice, setVaultNotice, vaultBusy, setVaultBusy, stickerRecent, setStickerRecent, allStickers, stickerDef, giftOptionOverrides, giftOptionsList, saveGiftOption, deleteGiftOption, restoreGiftDefaults, refreshVault, vaultCount, kimiaArtSets, activeKimiaArtPreference, hasKimiaArt, raminArtSets, raminArtStyles, activeRaminArtPreference, hasRaminArt, sectionSender, stickerArtIdFor, stickerArtUrlFor, renderKimiaArtPicker, renderRaminArtPicker, stickerSyncText, renderStickerSyncStatus, renderStickerSyncBadge, openStickerTextEditor, saveStickerText, resetStickerText, renderStickerTextEditor, handleVaultImport, handleVaultExport, handleVaultDelete, sendSticker, builderArtId, builderCaption, saveBuilderCard, resetBuilder, saveBuilderText, relationshipView, setRelationshipView, moodTab, setMoodTab, selectedMoodIds, setSelectedMoodIds, showAllMoodHistory, setShowAllMoodHistory, quizRole, setQuizRole, quizOption, setQuizOption, quizCompared, setQuizCompared, dreamTitle, setDreamTitle, editingDreamId, setEditingDreamId, editingDreamTitle, setEditingDreamTitle, memoryTitle, setMemoryTitle, memoryNote, setMemoryNote, memoryAlbumId, setMemoryAlbumId, albumTitle, setAlbumTitle, newAlbumCover, setNewAlbumCover, coverGalleryOpen, setCoverGalleryOpen, albumsDrawerOpen, setAlbumsDrawerOpen, albumStyleOpen, setAlbumStyleOpen, albumEnding, setAlbumEnding, chooseAlbumEnding, activeAlbumId, setActiveAlbumId, editingAlbumId, setEditingAlbumId, editAlbumTitle, setEditAlbumTitle, editAlbumCover, setEditAlbumCover, deletingAlbumId, setDeletingAlbumId, pendingPhotos, setPendingPhotos, compressingPhotos, setCompressingPhotos, photoError, setPhotoError, lightbox, setLightbox, editingMemoryId, setEditingMemoryId, memoryFormOpen, setMemoryFormOpen, albumView, setAlbumView, albumPage, setAlbumPage, memorySearch, setMemorySearch, albumFlip, setAlbumFlip, albumTouch, calendarTouchStart, calendarSwipeSuppressUntil, activeSeason, setActiveSeason, memoryRating, setMemoryRating, memoryDate, setMemoryDate, heldDreamId, setHeldDreamId, dreamHoldTimer, lightboxTouchStart, ready, setReady, online, setOnline, driveUrl, setDriveUrl, driveKey, setDriveKey, syncedHash, setSyncedHash, driveConnected, setDriveConnected, driveSession, lastSynced, setLastSynced, driveStatus, setDriveStatus, driveError, setDriveError, syncing, setSyncing, syncNotice, setSyncNotice, calendarAnchor, setCalendarAnchor, calendarTab, setCalendarTab, calendarMode, setCalendarMode, changeCalendarMode, workOwner, workStart, setWorkStart, workEnd, setWorkEnd, workNote, setWorkNote, workRepeat, setWorkRepeat, workWeekdays, setWorkWeekdays, workUntil, setWorkUntil, workEndMode, setWorkEndMode, workEditing, setWorkEditing, workMenuAction, setWorkMenuAction, workEntryZone, setWorkEntryZoneState, setWorkEntryZone, zoneSearch, setZoneSearch, cityMenuOpen, setCityMenuOpen, nowTick, setNowTick, selectedCalendarDate, setSelectedCalendarDate, eventTitle, setEventTitle, eventNote, setEventNote, periodCycles, setPeriodCycles, periodStartInput, setPeriodStartInput, periodEndInput, setPeriodEndInput, pmsDaysInput, setPmsDaysInput, preparedPeriodMessage, setPreparedPeriodMessage, actualStartInput, setActualStartInput, showFeelingSuggestions, setShowFeelingSuggestions, showHelpSuggestions, setShowHelpSuggestions, periodEntryTab, setPeriodEntryTab, periodEntryFeedback, setPeriodEntryFeedback, historyVisibleCount, setHistoryVisibleCount, editingCycleId, setEditingCycleId, editCycleStart, setEditCycleStart, editCycleEnd, setEditCycleEnd, editCyclePmsDays, setEditCyclePmsDays, historyFeedback, setHistoryFeedback, careLogLocal, setCareLogLocal, careNotice, setCareNotice, careBannerDismissed, setCareBannerDismissed, musicTitle, setMusicTitle, musicArtist, setMusicArtist, musicMood, setMusicMood, musicMemory, setMusicMemory, musicLink, setMusicLink, musicLyrics, setMusicLyrics, musicDate, setMusicDate, musicEditingId, setMusicEditingId, musicFormOpen, setMusicFormOpen, openLyricsId, setOpenLyricsId, musicSearch, setMusicSearch, musicMoodFilter, setMusicMoodFilter, funTab, setFunTab, quizPackId, setQuizPackId, quizCustomText, setQuizCustomText, quizCustomOptions, setQuizCustomOptions, quizShowCreator, setQuizShowCreator, quizEditing, setQuizEditing, wheelCategory, setWheelCategory, wheelSpinning, setWheelSpinning, wheelRotation, setWheelRotation, wheelResult, setWheelResult, wheelNewItem, setWheelNewItem, disputeTopic, setDisputeTopic, disputeKimia, setDisputeKimia, disputeRamin, setDisputeRamin, sharedTab, setSharedTab, shopTitle, setShopTitle, shopCategory, setShopCategory, shopPriority, setShopPriority, shopPrice, setShopPrice, shopCurrency, setShopCurrency, shopNote, setShopNote, shopFilter, setShopFilter, tripTitle, setTripTitle, tripDestination, setTripDestination, tripDates, setTripDates, tripStartDate, setTripStartDate, tripEndDate, setTripEndDate, tripChecklist, setTripChecklist, tripExperiences, setTripExperiences, tripBudget, setTripBudget, tripCurrency, setTripCurrency, tasteTab, setTasteTab, mediaTitle, setMediaTitle, mediaNote, setMediaNote, mediaFilter, setMediaFilter, letterTab, setLetterTab, letterAuthorFilter, setLetterAuthorFilter, letterComposeMode, setLetterComposeMode, letterComposeOpen, setLetterComposeOpen, openLetterId, setOpenLetterId, letterEnvelopeModel, setLetterEnvelopeModel, letterSheetModel, setLetterSheetModel, letterVoiceNoteUrl, setLetterVoiceNoteUrl, letterTitle, setLetterTitle, letterBody, setLetterBody, letterDate, setLetterDate, letterTime, setLetterTime, letterSignature, setLetterSignature, letterSignatureCustom, setLetterSignatureCustom, letterPhoto, setLetterPhoto, letterPhotoBusy, setLetterPhotoBusy, letterError, setLetterError, letterViewer, setLetterViewer, backupNotice, setBackupNotice, accountTitle, setAccountTitle, accountAmount, setAccountAmount, accountCurrency, setAccountCurrency, accountDate, setAccountDate, accountNote, setAccountNote, transferExpense, activeTheme, sectionTheme, monthStart, monthCells, selectedEvents, selectedWorkEvents, selectedDateObj, hijriParts, selectedOccasions, sortedPeriodCycles, sharedHistoryCycles, displayPeriodCycles, periodStats, averageCycleLength, averageBleedLength, latestCycle, forecastStart, forecastEnd, periodErrorText, selectedIsPeriod, selectedIsPms, selectedForecastPeriod, selectedForecastPms, selectedCyclePhase, periodPhaseSegments, periodMarkerPercent, savePeriodCycle, deletePeriodCycle, startEditPeriodCycle, saveEditedPeriodCycle, preparePeriodMessage, isKimia, prepareSupportiveMessage, careToday, carePhaseInfo, careShare, careDaySeed, publishCare, saveCareLog, correctActualStart, careBannerKey, enableCareNotifications, periodDateText, periodNumberText, renderPeriodHistory, musicMoods, visibleMusic, resetMusicForm, startEditMusic, addMusicTrack, deleteMusicTrack, addCalendarEvent, deleteCalendarEvent, resetWorkForm, addWorkEvent, deleteWorkEvent, startEditWork, moveCalendarMonth, calendarSwipeStart, calendarSwipeEnd, calendarSwipeCancel, calendarSwipeClickGuard, calendarSwipeHandlers, todayCalendarKey, jumpToToday, addMood, deleteMood, deleteSelectedMoods, deleteOwnMoodHistory, addDream, saveDreamEdit, toggleDreamDone, startDreamHold, clearDreamHold, deleteDream, createMemoryAlbum, albumCountOf, selectAlbum, startEditAlbum, saveEditAlbum, deleteAlbum, compressMemoryImage, handleMemoryPhotos, addMemory, editMemory, cancelMemoryEdit, deleteMemory, syncLock, syncFailures, nextAutoSyncAt, lastAutoAttemptAt, latestData, dataHash, needsSync, syncLogs, setSyncLogs, showSyncLog, setShowSyncLog, autoUpload, setAutoUpload, syncKind, setSyncKind, nextUploadAt, setNextUploadAt, clock, setClock, addSyncLog, syncWithDrive, syncRef, runStickerSync, quizPacks, quizOverrides, packQuestions, activeQuizQuestions, quizProgress, saveQuizQuestion, startEditQuiz, deleteQuiz, restoreQuizDefaults, nav, allActivities, otherProfile, isUnreadActivity, recentActivities, unreadActivityCount, activityKindLabel, activityKindIcon, openActivity, letterCountItems, letterPartner, letterCounts, letterVisibleCount, letterMineLabel, letterOtherLabel, letterSummary, albumSeasonDefaults, activeAlbumModel, memoryQuery, activeAlbum, visibleMemories, albumBookTotal, albumBookPage, albumBookAlbum, albumBookCover, albumBookTitle }
}

export type AppState = ReturnType<typeof useAppState>
