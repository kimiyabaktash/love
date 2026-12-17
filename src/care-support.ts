export type CarePhase = 'approaching-pms' | 'pms' | 'period' | 'none'
export type CareLog = { date: string; feelings: string[]; customFeeling?: string; energy: string; helps: string[]; customHelp?: string; wish: string; needs?: string[]; updatedAt: string }

export const blankCareLog = (date = ''): CareLog => ({ date, feelings: [], customFeeling: '', energy: '', helps: [], customHelp: '', wish: '', updatedAt: '' })

// A saved feelings log belongs to its own day only: a new day always
// starts blank so yesterday's selections are never shown as today's.
export const careLogForToday = (log: CareLog | null | undefined, today: string): CareLog =>
  log && log.date === today ? log : blankCareLog(today)

export const careLogFeelings = (log?: CareLog | null): string[] => [...(log?.feelings ?? []), ...(log?.customFeeling?.trim() ? [log.customFeeling.trim()] : [])]
export const careLogHelps = (log?: CareLog | null): string[] => [...(log?.helps ?? []), ...(log?.customHelp?.trim() ? [log.customHelp.trim()] : [])]
export type CareShare = {
  shareCycle: boolean
  shareMood: boolean
  shareHistory?: boolean
  history?: { startDate: string; endDate: string; pmsDays: number }[]
  // Separate consent (default off): estimated ovulation windows for Ramin.
  // Only the windows themselves are published, never the period history.
  shareOvulation?: boolean
  ovulationWindows?: { start: string; end: string }[]
  phase: CarePhase
  predicted?: boolean
  log?: CareLog
  updatedAt: string
}

export const CARE_FEELINGS = ['خسته‌ام', 'حساس‌ترم', 'دلتنگم', 'بی‌حوصله‌ام', 'درد دارم', 'خوابم کم بوده', 'آرامم', 'به آغوش نیاز دارم']
export const CARE_HELPS = ['حرف زدن آرام', 'تماس تصویری', 'چای و شیرینی', 'موسیقی و سنتور', 'قانون‌نوازی', 'تنبک و ریتم', 'شعر و حافظ', 'استراحت و سکوت', 'خنده و شوخی ملایم']

const MESSAGES: Record<Exclude<CarePhase, 'none'>, { fa: string[]; en: string[] }> = {
  'approaching-pms': {
    fa: [
      'رامین جان، روزهای نزدیک به PMS کیمیا در راه است؛ مثل نسیمی که خبر از باران می‌دهد. اگر این روزها کمی بیشتر کنار دلش باشی، با یک احوال‌پرسی گرم و حرف‌های قشنگت، قلبش آرام‌تر می‌شود 💗',
      'عشقم، کم‌کم به روزهای حساس کیمیا نزدیک می‌شویم. شاید یک چای دونفره از راه دور و شنیدن صدای سنتورت، بهترین آغوش این روزها باشد 🩵',
      'رامین جان، کیمیا در آستانه‌ی روزهای PMS است؛ نه چیزی از تو کم می‌شود، نه باری روی دوشت است؛ فقط اگر دلت خواست، کمی مهربان‌تر و صبورتر کنارش باش 🌷',
      'روزهای لطیف‌تر کیمیا نزدیک است. یک جمله‌ی عاشقانه از خودت، یک شعر کوتاه، یا همان چهارمضراب کیمیا می‌تواند روزش را روشن کند ✨',
    ],
    en: [
      'Ramin, Kimia’s PMS days are approaching. A warm check-in and your kind words can make her heart feel held 💗',
      'Kimia’s more tender days are near. A tea together over video call and your santur could be the sweetest embrace 🩵',
    ],
  },
  pms: {
    fa: [
      'رامین جان، کیمیا این روزها در PMS است؛ دلش لطیف‌تر از همیشه است. اگر با صبوری گوش بدهی و بی‌قضاوت کنارش باشی، همین همراهی برایش یک دنیاست 💗',
      'عشقم، امروز کیمیا شاید خسته‌تر یا حساس‌تر باشد. یک تماس تصویری آرام، چای و شیرینی و حرف‌های قشنگت می‌تواند مثل آغوشی از راه دور باشد 🍵',
      'رامین جان، در روزهای PMS کیمیا، مهربانی‌های کوچک بزرگ دیده می‌شوند؛ یک پیام عاشقانه، یک شعر، یا شنیدن صدای قانونش. هر کدام که دلت خواست، او را خوشحال می‌کند 🌸',
      'کیمیا این روزها به آرامش بیشتری نیاز دارد. اگر خواستی، امشب کمی زودتر احوالش را بپرس و بگذار بداند تنها نیست؛ همین دانستن، نصف آرامش است 💞',
    ],
    en: [
      'Ramin, Kimia is in her PMS days and her heart is extra tender. Listening patiently, without judgment, means the world to her 💗',
      'Kimia may feel more tired or sensitive today. A calm video call, tea and sweets, and your kind words can feel like a long-distance embrace 🍵',
    ],
  },
  period: {
    fa: [
      'رامین جان، پریود کیمیا شروع شده است؛ بدنش این روزها به استراحت و دلش به مهربانی تو نیاز دارد. اگر کنارش باشی، حتی از راه دور، درد و خستگی‌اش سبک‌تر می‌شود 💗',
      'عشقم، کیمیا در روزهای پریود است. یک احوال‌پرسی گرم، چای دونفره از راه دور و جمله‌های عاشقانه‌ات می‌تواند بهترین مرهم این روزها باشد 🌹',
      'رامین جان، امروز کیمیا شاید کم‌انرژی‌تر باشد. اگر دلت خواست، با سنتورت برایش بنواز یا چهارمضراب کیمیا را یادش بیاور؛ موسیقی تو برایش آغوش است 🎶',
      'روزهای پریود کیمیا رسیده است. صبوری و توجه کوچکت، مثل یک پیام «کنارتم»، برایش از هر هدیه‌ای قشنگ‌تر است 💞',
    ],
    en: [
      'Ramin, Kimia’s period has started. Her body needs rest and her heart needs your kindness; even from far away, your care makes it lighter 💗',
      'Kimia is on her period. A warm check-in, tea over video call, and your loving words can be the sweetest comfort 🌹',
    ],
  },
}

export const CARE_INVITATIONS = [
  '🍵 یک چای دونفره از راه دور، با شیرینی و حرف‌های آرام',
  '🎶 نواختن سنتور یا شنیدن «چهارمضراب کیمیا» با هم',
  '📜 خواندن یک شعر یا فال حافظ دونفره',
  '💌 فرستادن یک جمله‌ی عاشقانه از دل خودت',
  '🎥 تماس تصویری کوتاه، بدون عجله و بدون قضاوت',
  '🌷 پرسیدن اینکه امروز چه چیزی حالش را بهتر می‌کند',
]

// 1.0.356.0 — «ایده‌های مهربانانه» are editable shared records (add /
// edit / delete via ⋮ menus). Defaults seed once with stable ids in
// normalizeState; deletions tombstone through syncMeta like every other
// record list, so a deleted default never comes back on reload/sync.
export type CareIdea = { id: string; text: string; createdAt: string; updatedAt?: string }
export const DEFAULT_CARE_IDEAS: CareIdea[] = CARE_INVITATIONS.map((text, i) => ({
  id: 'care-idea-' + (i + 1), text, createdAt: '2026-01-01T00:00:00.000Z',
}))

export function careMessage(phase: CarePhase, language: 'fa' | 'en', daySeed: number): string {
  if (phase === 'none') return language === 'fa' ? 'امروز کیمیا خارج از بازه‌ی PMS و پریود است؛ با این حال یک احوال‌پرسی عاشقانه همیشه قشنگ است 💗' : 'Kimia is outside her PMS and period window today; a loving check-in is still always beautiful 💗'
  const list = MESSAGES[phase][language]
  return list[Math.abs(daySeed) % list.length]
}

export function carePhaseLabel(phase: CarePhase, language: 'fa' | 'en'): string {
  if (language === 'en') return phase === 'period' ? 'Period days' : phase === 'pms' ? 'PMS days' : phase === 'approaching-pms' ? 'Approaching PMS' : 'Calm days'
  return phase === 'period' ? 'روزهای پریود 🌸' : phase === 'pms' ? 'روزهای PMS 🌷' : phase === 'approaching-pms' ? 'نزدیک شدن به PMS 🌿' : 'روزهای آرام 💗'
}
const KIMIA_MESSAGES: Record<Exclude<CarePhase, 'none'>, { fa: string[]; en: string[] }> = {
  'approaching-pms': {
    fa: [
      'کیمیا جان، روزهای لطیف‌ترت نزدیک است 🌷 با خودت مهربان باش؛ رامین کنارت است و دلش پیش توست 💗',
      'عزیزم، کم‌کم به روزهای PMS نزدیک می‌شوی؛ هر وقت دلت خواست استراحت کن و بدان تنها نیستی، رامین کنارت است 🌸',
      'کیمیا جان، این روزها دلت لطیف‌تر می‌شود و اشکالی ندارد؛ یک چای گرم و کمی آرامش حق توست، رامین هم کنارت است 🍵💗',
    ],
    en: [
      'Kimia, your more tender days are near 🌷 Be gentle with yourself; Ramin is right here with you 💗',
      'You are approaching your PMS days; rest whenever you wish and know you are not alone — Ramin is with you 🌸',
    ],
  },
  pms: {
    fa: [
      'کیمیا جان، روزهای PMS توست و دلت لطیف‌تر از همیشه است 🌷 با خودت مهربان باش؛ رامین کنارت است و دوستت دارد 💗',
      'عزیزم، اگر امروز خسته‌تر یا حساس‌تری، هیچ اشکالی ندارد؛ استراحت کن و بدان رامین کنارت است 🌸',
      'کیمیا جان، این روزها آرام‌تر پیش برو و به دلت گوش بده؛ یک چای و شیرینی و حسِ «کنارتم» رامین برای توست 🍵💞',
    ],
    en: [
      'Kimia, these are your PMS days and your heart is extra tender 🌷 Be kind to yourself; Ramin is here and loves you 💗',
      'If you feel more tired or sensitive today, that is completely okay; rest and know Ramin is with you 🌸',
    ],
  },
  period: {
    fa: [
      'روزهای پریودت رسیده کیمیا جان 🌸 استراحت کن و به خودت مهربان باش؛ رامین کنارت است 💗',
      'کیمیا جان، بدنت این روزها به استراحت نیاز دارد و دلت به مهربانی؛ هر دو حق توست و رامین کنارت است 🌹',
      'عزیزم، در روزهای پریودت آرام‌تر پیش برو؛ یک چای گرم، کمی سکوت و حسِ «کنارتم» رامین برای توست 🍵💞',
    ],
    en: [
      'Your period days are here, Kimia 🌸 Rest and be gentle with yourself; Ramin is right here with you 💗',
      'Your body needs rest these days and your heart deserves kindness; both are yours, and Ramin is with you 🌹',
    ],
  },
}

export function careMessageForKimia(phase: CarePhase, language: 'fa' | 'en', daySeed: number): string {
  if (phase === 'none') return language === 'fa' ? 'امروز خارج از بازه‌ی PMS و پریودی کیمیا جان 🌸 رامین کنارت است 💗' : 'You are outside your PMS and period window today, Kimia 🌸 Ramin is with you 💗'
  const list = KIMIA_MESSAGES[phase][language]
  return list[Math.abs(daySeed) % list.length]
}


// 1.0.356.0 — Ramin's special supportive messages for Kimiya's PMS days.
// Sent only while she is in PMS and only under her cycle-sharing consent;
// no closed-app notification (she declined those). Synced shared records.
export type SupportMessage = { id: string; text: string; author: 'Ramin'; createdAt: string }
export const SUPPORT_MESSAGE_PRESETS = [
  { fa: 'کنارتم، حتی از دور 💗', en: 'I’m here for you, even from far away 💗' },
  { fa: 'دوستت دارم، استراحت کن 🌷', en: 'I love you; please rest 🌷' },
  { fa: 'هر وقت خواستی حرف بزنیم، من هستم 🩵', en: 'Whenever you want to talk, I’m here 🩵' },
  { fa: 'امروز لازم نیست قوی باشی؛ من کنارت هستم 💞', en: 'You don’t have to be strong today; I’m beside you 💞' },
]
