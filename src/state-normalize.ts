import type { LocalState, PeriodCycle } from './types'

// Legacy / synced / restored records can contain almost any shape (numbers as
// strings, null entries, objects where text belongs, epoch numbers instead of
// ISO dates...). Rendering must never throw because of one such record, so
// every collection is coerced to its declared shape here while preserving the
// record itself and any extra fields it carries.

type Rec = Record<string, any>

const isRec = (v: unknown): v is Rec => !!v && typeof v === 'object' && !Array.isArray(v)
export const safeText = (v: unknown, fallback = ''): string =>
  typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : typeof v === 'boolean' ? String(v) : fallback
export const safeNumber = (v: unknown, fallback = 0): number => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.replace(/[,\s]/g, '')) : NaN
  return Number.isFinite(n) ? n : fallback
}
export const safeBool = (v: unknown): boolean => v === true || v === 'true' || v === 1
export const safeInstant = (v: unknown): string => {
  if (typeof v === 'number' && Number.isFinite(v)) { const d = new Date(v); return Number.isFinite(d.getTime()) ? d.toISOString() : '' }
  if (typeof v !== 'string' || !v.trim()) return ''
  const d = new Date(v)
  return Number.isFinite(d.getTime()) ? d.toISOString() : ''
}
export const safeDateKey = (v: unknown): string => {
  const s = safeText(v).slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return ''
  const d = new Date(s + 'T12:00:00')
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) !== '' ? s : ''
}
const safeTime = (v: unknown, fallback = ''): string => {
  const s = safeText(v)
  return /^\d{1,2}:\d{2}/.test(s) ? s.slice(0, 5).padStart(5, '0') : fallback
}
const ownerOf = (x: Rec): 'Kimia' | 'Ramin' =>
  x.owner === 'Ramin' || x.creator === 'Ramin' || x.userId === 'Ramin' || x.author === 'Ramin' ? 'Ramin' : 'Kimia'
const currencyOf = (v: unknown): 'تومان' | 'CAD' | 'USD' => (v === 'CAD' || v === 'USD' ? v : 'تومان')
const textArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.map((x) => safeText(x)).filter((x) => x !== '') : []
const records = (v: unknown): Rec[] => (Array.isArray(v) ? v.filter(isRec) : [])
const base = (x: Rec, i: number): Rec => ({
  ...x,
  id: safeText(x.id) || 'recovered-' + i,
  createdAt: safeInstant(x.createdAt) || safeInstant(x.date) || '',
})

export const normalizeMoods = (value: unknown): LocalState['moods'] =>
  records(value).map((x, i) => ({
    ...base(x, i),
    owner: ownerOf(x),
    creator: ownerOf(x),
    userId: ownerOf(x),
    emoji: safeText(x.emoji, '💗') || '💗',
    label: safeText(x.label, 'ثبت حال') || 'ثبت حال',
    note: safeText(x.note),
  })) as LocalState['moods']

export const normalizePeriodCycles = (value: unknown): PeriodCycle[] =>
  records(value)
    .map((x, i) => ({
      ...x,
      id: safeText(x.id) || 'recovered-cycle-' + i,
      startDate: safeDateKey(x.startDate),
      endDate: safeDateKey(x.endDate) || safeDateKey(x.startDate),
      pmsDays: Math.min(14, Math.max(0, Math.round(safeNumber(x.pmsDays, 5)))),
      createdAt: safeInstant(x.createdAt),
    }))
    .filter((c) => c.startDate !== '')
    .sort((a, b) => a.startDate.localeCompare(b.startDate)) as PeriodCycle[]

const task = (x: Rec, i: number): Rec => ({
  ...base(x, i), text: safeText(x.text), done: safeBool(x.done),
  ...(x.amount === undefined ? {} : { amount: safeNumber(x.amount) }),
  ...(x.currency === undefined ? {} : { currency: currencyOf(x.currency) }),
})

function normalizeSyncMeta(v: unknown): LocalState['syncMeta'] {
  if (!isRec(v)) return undefined
  const nested = (o: unknown) => {
    if (!isRec(o)) return undefined
    const out: Record<string, Record<string, number>> = {}
    for (const [k, ids] of Object.entries(o)) {
      if (!isRec(ids)) continue
      out[k] = {}
      for (const [id, t] of Object.entries(ids)) if (Number.isFinite(safeNumber(t, NaN))) out[k][id] = safeNumber(t)
    }
    return out
  }
  const flat = (o: unknown) => {
    if (!isRec(o)) return undefined
    const out: Record<string, number> = {}
    for (const [k, t] of Object.entries(o)) if (Number.isFinite(safeNumber(t, NaN))) out[k] = safeNumber(t)
    return out
  }
  return { modified: nested(v.modified), deleted: nested(v.deleted), fields: flat(v.fields) }
}

export function normalizeState(value: unknown, fallbackWheel: LocalState['wheelItems'] = []): LocalState {
  const raw: Rec = isRec(value) ? value : {}
  const out: Rec = { ...raw }
  out.moods = normalizeMoods(raw.moods)
  out.dreams = records(raw.dreams).map((x, i) => ({ ...base(x, i), title: safeText(x.title), done: safeBool(x.done), author: ownerOf(x), doneAt: safeInstant(x.doneAt) || undefined }))
  out.memories = records(raw.memories).map((x, i) => ({ ...base(x, i), title: safeText(x.title), note: safeText(x.note), author: ownerOf(x), albumId: safeText(x.albumId) || undefined, photos: Array.isArray(x.photos) ? x.photos.filter((y: unknown) => typeof y === 'string' && y !== '') : [] }))
  out.albums = records(raw.albums).map((x, i) => ({ ...base(x, i), title: safeText(x.title) }))
  out.music = records(raw.music).map((x, i) => ({ ...base(x, i), title: safeText(x.title), artist: safeText(x.artist), mood: safeText(x.mood), memory: safeText(x.memory), link: safeText(x.link) || undefined, lyrics: safeText(x.lyrics).trim() ? safeText(x.lyrics) : undefined, sentDate: safeDateKey(x.sentDate) || undefined, author: x.author === 'Ramin' || x.author === 'Kimia' ? x.author : undefined, favorite: safeBool(x.favorite) || undefined }))
  out.events = records(raw.events).map((x, i) => ({ ...base(x, i), title: safeText(x.title), note: safeText(x.note), date: safeDateKey(x.date) || safeInstant(x.startAt).slice(0, 10), startAt: safeInstant(x.startAt) || undefined, timeZone: safeText(x.timeZone) || undefined }))
  out.workEvents = records(raw.workEvents).map((x, i) => ({ ...base(x, i), date: safeDateKey(x.date) || safeInstant(x.startAt).slice(0, 10), owner: ownerOf(x), startTime: safeTime(x.startTime, '09:00'), endTime: safeTime(x.endTime, '10:00'), startAt: safeInstant(x.startAt) || undefined, endAt: safeInstant(x.endAt) || undefined, timeZone: safeText(x.timeZone) || undefined, note: safeText(x.note), recurrence: isRec(x.recurrence) ? { weekdays: (() => { const days = [...new Set((Array.isArray(x.recurrence.weekdays) ? x.recurrence.weekdays : []).map((d: unknown) => Math.round(safeNumber(d, -1))).filter((d: number) => d >= 0 && d <= 6))]; const start = safeDateKey(x.date) || safeInstant(x.startAt).slice(0, 10); return days.length ? days : start ? [new Date(start + 'T12:00:00Z').getUTCDay()] : [] })(), until: safeDateKey(x.recurrence.until) && safeDateKey(x.recurrence.until) >= (safeDateKey(x.date) || safeInstant(x.startAt).slice(0, 10)) ? safeDateKey(x.recurrence.until) : undefined, exceptions: isRec(x.recurrence.exceptions) ? Object.fromEntries(Object.entries(x.recurrence.exceptions).filter(([k, v]) => safeDateKey(k) && isRec(v)).map(([k, v]) => [k, { skipped: safeBool((v as Rec).skipped) || undefined, startTime: safeTime((v as Rec).startTime) || undefined, endTime: safeTime((v as Rec).endTime) || undefined, note: safeText((v as Rec).note) || undefined }])) : undefined } : undefined }))
  out.letters = records(raw.letters).map((x, i) => ({ ...base(x, i), title: safeText(x.title), body: safeText(x.body), author: ownerOf(x), date: safeDateKey(x.date) || safeInstant(x.writtenAt).slice(0, 10) || safeInstant(x.createdAt).slice(0, 10), unlockDate: safeDateKey(x.unlockDate) || undefined, writtenAt: safeInstant(x.writtenAt) || undefined, unlockAt: safeInstant(x.unlockAt) || undefined, photo: safeText(x.photo) || undefined, voiceNoteUrl: safeText(x.voiceNoteUrl) || undefined, envelopeModel: safeText(x.envelopeModel) || undefined, sheetModel: ['rose','golomorgh','pastel','night'].includes(safeText(x.sheetModel)) ? safeText(x.sheetModel) : 'rose', signature: safeText(x.signature) || undefined, signatureModel: ({gold:'gold',rose:'rose',wax:'rose',satin:'rose',ribbon:'rose',minimal:'heart',golomorgh:'golomorgh',heart:'heart',blossom:'blossom'} as Record<string,string>)[safeText(x.signatureModel)] || 'rose' }))
  out.timeCapsules = records(raw.timeCapsules).map((x, i) => ({ ...base(x, i), title: safeText(x.title), body: safeText(x.body), unlockDate: safeDateKey(x.unlockDate) }))
  out.stickerSends = records(raw.stickerSends).map((x, i) => ({ ...base(x, i), stickerId: safeText(x.stickerId), caption: safeText(x.caption), author: ownerOf(x), gift: safeBool(x.gift), artId: safeText(x.artId) || undefined, owner: x.owner === 'Kimia' || x.owner === 'Ramin' || x.owner === 'both' ? x.owner : undefined, background: safeText(x.background) || undefined }))
  out.customLoveCards = records(raw.customLoveCards).map((x, i) => ({ ...base(x, i), owner: x.owner === 'Kimia' || x.owner === 'Ramin' || x.owner === 'both' ? x.owner : 'both', mood: safeText(x.mood) || 'heart', artId: safeText(x.artId) || undefined, captionFa: safeText(x.captionFa), captionEn: safeText(x.captionEn) || safeText(x.captionFa), background: safeText(x.background) || 'both-love', author: ownerOf(x), updatedAt: safeInstant(x.updatedAt) || safeInstant(x.createdAt) || new Date(0).toISOString() }))
  out.savedCardTexts = records(raw.savedCardTexts).map((x, i) => ({ ...base(x, i), text: safeText(x.text), author: ownerOf(x) })).filter((x) => x.text)
  out.giftOptions = records(raw.giftOptions).map((x, i) => ({ ...base(x, i), emoji: safeText(x.emoji) || undefined, labelFa: safeText(x.labelFa) || undefined, labelEn: safeText(x.labelEn) || undefined, captionFa: safeText(x.captionFa) || undefined, captionEn: safeText(x.captionEn) || undefined, hidden: safeBool(x.hidden), custom: safeBool(x.custom) }))
  out.stickerTexts = records(raw.stickerTexts).map((x, i) => ({ ...base(x, i), cardId: safeText(x.cardId), captionFa: safeText(x.captionFa) || undefined, captionEn: safeText(x.captionEn) || undefined, reset: safeBool(x.reset), author: ownerOf(x), updatedAt: safeInstant(x.updatedAt) || safeInstant(x.createdAt) || new Date(0).toISOString() })).filter((x) => x.cardId)
  out.relationshipLogs = records(raw.relationshipLogs).map((x, i) => ({ ...base(x, i), feeling: safeText(x.feeling), gratitude: safeText(x.gratitude), plan: safeText(x.plan) }))
  out.disputes = records(raw.disputes).map((x, i) => ({ ...base(x, i), topic: safeText(x.topic), kimia: safeText(x.kimia), ramin: safeText(x.ramin), status: x.status === 'solved' || x.status === 'turns' ? x.status : 'talking' }))
  out.wheelItems = records(raw.wheelItems).map((x, i) => ({ ...x, id: safeText(x.id) || 'recovered-wheel-' + i, category: x.category === 'decision' ? 'decision' : 'surprise', text: safeText(x.text) }))
  if (!out.wheelItems.length) out.wheelItems = fallbackWheel
  out.quizCustomQuestions = records(raw.quizCustomQuestions).map((x, i) => ({ ...x, id: safeText(x.id) || 'recovered-quiz-' + i, packId: safeText(x.packId, 'custom'), fa: safeText(x.fa), en: safeText(x.en), optionsFa: textArray(x.optionsFa), optionsEn: textArray(x.optionsEn), hidden: safeBool(x.hidden) }))
  out.accountExpenses = records(raw.accountExpenses).map((x, i) => ({ ...base(x, i), title: safeText(x.title), amount: safeNumber(x.amount), currency: currencyOf(x.currency), date: safeDateKey(x.date) || safeInstant(x.createdAt).slice(0, 10), note: safeText(x.note) || undefined, sourceType: ['shopping', 'trip', 'trip-task', 'manual'].includes(x.sourceType) ? x.sourceType : 'manual', sourceId: safeText(x.sourceId) || safeText(x.id) || 'recovered-' + i, sourceLabel: safeText(x.sourceLabel) }))
  out.shoppingItems = records(raw.shoppingItems).map((x, i) => ({ ...base(x, i), title: safeText(x.title), category: safeText(x.category), priority: x.priority === 'nice' ? 'nice' : 'necessary', price: safeNumber(x.price), currency: currencyOf(x.currency), note: safeText(x.note), bought: safeBool(x.bought) }))
  out.trips = records(raw.trips).map((x, i) => ({ ...base(x, i), title: safeText(x.title), destination: safeText(x.destination), dateRange: safeText(x.dateRange), sourceDreamId: safeText(x.sourceDreamId) || undefined, checklist: records(x.checklist).map(task), experiences: records(x.experiences).map(task), budget: safeNumber(x.budget), currency: currencyOf(x.currency), completed: safeBool(x.completed) }))
  out.sharedMedia = records(raw.sharedMedia).map((x, i) => ({ ...base(x, i), kind: ['فیلم', 'سریال', 'کتاب'].includes(x.kind) ? x.kind : 'فیلم', title: safeText(x.title), note: safeText(x.note) || undefined, status: ['در نوبت', 'در حال تجربه', 'در حال دیدن یا خواندن', 'تمام‌شده'].includes(x.status) ? x.status : 'در نوبت', kimiaRating: Math.min(5, Math.max(0, safeNumber(x.kimiaRating))), kimiaNote: safeText(x.kimiaNote), raminRating: Math.min(5, Math.max(0, safeNumber(x.raminRating))), raminNote: safeText(x.raminNote) }))
  if (isRec(raw.careShare)) { const c=raw.careShare; const log=isRec(c.log)?{date:safeDateKey(c.log.date),feelings:textArray(c.log.feelings),customFeeling:safeText(c.log.customFeeling).slice(0,120),energy:safeText(c.log.energy),helps:textArray(c.log.helps),customHelp:safeText(c.log.customHelp).slice(0,120),wish:safeText(c.log.wish),updatedAt:safeInstant(c.log.updatedAt)}:undefined; out.careShare={shareCycle:safeBool(c.shareCycle),shareMood:safeBool(c.shareMood),shareHistory:safeBool(c.shareHistory),history:safeBool(c.shareHistory)&&Array.isArray(c.history)?c.history.filter(isRec).map((h:any)=>({startDate:safeDateKey(h.startDate),endDate:safeDateKey(h.endDate),pmsDays:Math.max(0,Math.min(14,Number(h.pmsDays)||0))})).filter((h:any)=>h.startDate&&h.endDate):undefined,phase:['approaching-pms','pms','period'].includes(safeText(c.phase))?safeText(c.phase):'none',predicted:safeBool(c.predicted),log:c.shareMood&&log?log:undefined,updatedAt:safeInstant(c.updatedAt)}; if(!out.careShare.shareCycle){out.careShare.phase='none';out.careShare.predicted=false} }
  for (const k of ['deletedMusicIds', 'deletedEventIds', 'deletedDreamIds', 'deletedMemoryIds']) out[k] = textArray(raw[k])
  if (isRec(raw.quizResponses)) {
    const quiz: Rec = {}
    for (const [pack, questions] of Object.entries(raw.quizResponses)) {
      if (!isRec(questions)) continue
      quiz[pack] = {}
      for (const [q, answers] of Object.entries(questions)) {
        if (!isRec(answers)) continue
        quiz[pack][q] = {}
        for (const who of ['Kimia', 'Ramin']) if (answers[who] !== undefined) quiz[pack][q][who] = safeNumber(answers[who])
      }
    }
    out.quizResponses = quiz
  } else delete out.quizResponses
  out.syncMeta = normalizeSyncMeta(raw.syncMeta)
  out.lastSyncedAt = safeInstant(raw.lastSyncedAt) || undefined
  return out as LocalState
}

// ---- Mood helpers (pure; unit-tested with malformed fixtures) ----
export const localDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
export const formatMoodDate = (v: unknown, language: 'fa' | 'en'): string => {
  const iso = safeInstant(v)
  if (!iso) return language === 'fa' ? 'بدون تاریخ' : 'No date'
  try {
    return new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso))
  } catch { return iso.slice(0, 10) }
}
const MOOD_SCORES: Record<string, number> = { 'عاشق و خوشحال': 5, 'در فکر تو': 4, 'نیاز به آغوش / توجه': 2, 'بیا حرف بزنیم': 3, 'پرانرژی / ذوق‌زده': 5, 'خوب و سرحال': 4, 'آرام / شکرگزار': 5, 'در حال بهتر شدن': 3, 'مشغول / درگیر کار': 3, 'خواب‌آلود': 2, 'دلتنگ': 3, 'عصبانی': 1, 'ناراحت / غمگین': 1, 'خسته / بی‌حال': 2, 'کلافه / استرسی': 1, 'بیمار': 2 }
export const moodScore = (label: unknown): number => MOOD_SCORES[safeText(label)] ?? 3

export const moodPeriodRange = (view: 'day' | 'week' | 'month' | 'year', offset = 0) => {
  const now = new Date()
  if (view === 'day') { const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset); return { start, end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1) } }
  if (view === 'week') { const back = (now.getDay() + 6) % 7; const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back + offset * 7); return { start, end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7) } }
  if (view === 'month') { const start = new Date(now.getFullYear(), now.getMonth() + offset, 1); return { start, end: new Date(start.getFullYear(), start.getMonth() + 1, 1) } }
  const start = new Date(now.getFullYear() + offset, 0, 1); return { start, end: new Date(start.getFullYear() + 1, 0, 1) }
}

export type MoodTrendPoint = { label: string; kimia: number | null; ramin: number | null }
export const buildMoodTrend = (value: unknown, view: 'day' | 'week' | 'month' | 'year'): MoodTrendPoint[] => {
  const list = normalizeMoods(value)
  const now = new Date()
  const buckets: { key: string; label: string }[] = []
  if (view === 'day') { for (let hour = 0; hour < 24; hour++) buckets.push({ key: 'h:' + hour, label: String(hour).padStart(2, '0') }) }
  else if (view === 'week') { const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)); for (let i = 0; i < 7; i++) { const d = new Date(start); d.setDate(d.getDate() + i); buckets.push({ key: 'd:' + localDateKey(d), label: new Intl.DateTimeFormat('fa-IR', { weekday: 'short' }).format(d) }) } }
  else if (view === 'month') { const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(); for (let i = 1; i <= days; i++) buckets.push({ key: 'd:' + localDateKey(new Date(now.getFullYear(), now.getMonth(), i)), label: String(i) }) }
  else { for (let i = 0; i < 12; i++) buckets.push({ key: 'm:' + i, label: new Intl.DateTimeFormat('fa-IR', { month: 'short' }).format(new Date(now.getFullYear(), i, 1)) }) }
  return buckets.map((bucket) => {
    const scores = { Kimia: [] as number[], Ramin: [] as number[] }
    for (const item of list) {
      const d = new Date(item.createdAt)
      if (!Number.isFinite(d.getTime())) continue
      const key = view === 'day' ? 'h:' + d.getHours() : view === 'year' ? 'm:' + d.getMonth() : 'd:' + localDateKey(d)
      if (key === bucket.key) scores[item.owner === 'Ramin' ? 'Ramin' : 'Kimia'].push((moodScore(item.label) - 1) * 25)
    }
    const avg = (values: number[]) => (values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null)
    return { label: bucket.label, kimia: avg(scores.Kimia), ramin: avg(scores.Ramin) }
  })
}

export const summarizeMoodRange = (value: unknown, range: { start: Date; end: Date }) => {
  const list = normalizeMoods(value)
  const latestByDay = new Map<string, LocalState['moods'][number]>()
  for (const item of list) {
    const instant = new Date(item.createdAt)
    if (!Number.isFinite(instant.getTime()) || instant < range.start || instant >= range.end) continue
    const key = item.owner + ':' + localDateKey(instant)
    const prev = latestByDay.get(key)
    if (!prev || prev.createdAt < item.createdAt) latestByDay.set(key, item)
  }
  return (['Kimia', 'Ramin'] as const).map((owner) => {
    const entries = [...latestByDay.values()].filter((item) => item.owner === owner)
    const average = entries.length ? entries.reduce((sum, item) => sum + moodScore(item.label), 0) / entries.length : null
    return { owner, days: entries.length, score: average === null ? null : Math.round((average - 1) * 25) }
  })
}
