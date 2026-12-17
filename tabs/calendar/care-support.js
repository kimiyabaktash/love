Kimia.define("tabs/calendar/care-support", (exports, get, session) => {
"use strict";
const blankCareLog = (date = '') => ({
  date,
  feelings: [],
  customFeeling: '',
  energy: '',
  helps: [],
  customHelp: '',
  wish: '',
  updatedAt: ''
});

// A saved feelings log belongs to its own day only: a new day always
// starts blank so yesterday's selections are never shown as today's.
const careLogForToday = (log, today) => log && log.date === today ? log : blankCareLog(today);
const careLogFeelings = log => {
  var _log$feelings, _log$customFeeling;
  return [...((_log$feelings = log === null || log === void 0 ? void 0 : log.feelings) !== null && _log$feelings !== void 0 ? _log$feelings : []), ...(log !== null && log !== void 0 && (_log$customFeeling = log.customFeeling) !== null && _log$customFeeling !== void 0 && _log$customFeeling.trim() ? [log.customFeeling.trim()] : [])];
};
const careLogHelps = log => {
  var _log$helps, _log$customHelp;
  return [...((_log$helps = log === null || log === void 0 ? void 0 : log.helps) !== null && _log$helps !== void 0 ? _log$helps : []), ...(log !== null && log !== void 0 && (_log$customHelp = log.customHelp) !== null && _log$customHelp !== void 0 && _log$customHelp.trim() ? [log.customHelp.trim()] : [])];
};
const CARE_FEELINGS = ['خسته‌ام', 'حساس‌ترم', 'دلتنگم', 'بی‌حوصله‌ام', 'درد دارم', 'خوابم کم بوده', 'آرامم', 'به آغوش نیاز دارم'];
const CARE_HELPS = ['حرف زدن آرام', 'تماس تصویری', 'چای و شیرینی', 'موسیقی و سنتور', 'قانون‌نوازی', 'تنبک و ریتم', 'شعر و حافظ', 'استراحت و سکوت', 'خنده و شوخی ملایم'];
const MESSAGES = {
  'approaching-pms': {
    fa: [((globalThis.Couple?.man??'مرد')+" جان، روزهای نزدیک به PMS "+(globalThis.Couple?.woman??'زن')+" در راه است؛ مثل نسیمی که خبر از باران می‌دهد. اگر این روزها کمی بیشتر کنار دلش باشی، با یک احوال‌پرسی گرم و حرف‌های قشنگت، قلبش آرام‌تر می‌شود 💗"), ("عشقم، کم‌کم به روزهای حساس "+(globalThis.Couple?.woman??'زن')+" نزدیک می‌شویم. شاید یک چای دونفره از راه دور و شنیدن صدای سنتورت، بهترین آغوش این روزها باشد 🩵"), ((globalThis.Couple?.man??'مرد')+" جان، "+(globalThis.Couple?.woman??'زن')+" در آستانه‌ی روزهای PMS است؛ نه چیزی از تو کم می‌شود، نه باری روی دوشت است؛ فقط اگر دلت خواست، کمی مهربان‌تر و صبورتر کنارش باش 🌷"), ("روزهای لطیف‌تر "+(globalThis.Couple?.woman??'زن')+" نزدیک است. یک جمله‌ی عاشقانه از خودت، یک شعر کوتاه، یا همان چهارمضراب "+(globalThis.Couple?.woman??'زن')+" می‌تواند روزش را روشن کند ✨")],
    en: [((globalThis.Couple?.man??'Man')+", "+(globalThis.Couple?.woman??'Woman')+"’s PMS days are approaching. A warm check-in and your kind words can make her heart feel held 💗"), ((globalThis.Couple?.woman??'Woman')+"’s more tender days are near. A tea together over video call and your santur could be the sweetest embrace 🩵")]
  },
  pms: {
    fa: [((globalThis.Couple?.man??'مرد')+" جان، "+(globalThis.Couple?.woman??'زن')+" این روزها در PMS است؛ دلش لطیف‌تر از همیشه است. اگر با صبوری گوش بدهی و بی‌قضاوت کنارش باشی، همین همراهی برایش یک دنیاست 💗"), ("عشقم، امروز "+(globalThis.Couple?.woman??'زن')+" شاید خسته‌تر یا حساس‌تر باشد. یک تماس تصویری آرام، چای و شیرینی و حرف‌های قشنگت می‌تواند مثل آغوشی از راه دور باشد 🍵"), ((globalThis.Couple?.man??'مرد')+" جان، در روزهای PMS "+(globalThis.Couple?.woman??'زن')+"، مهربانی‌های کوچک بزرگ دیده می‌شوند؛ یک پیام عاشقانه، یک شعر، یا شنیدن صدای قانونش. هر کدام که دلت خواست، او را خوشحال می‌کند 🌸"), ((globalThis.Couple?.woman??'زن')+" این روزها به آرامش بیشتری نیاز دارد. اگر خواستی، امشب کمی زودتر احوالش را بپرس و بگذار بداند تنها نیست؛ همین دانستن، نصف آرامش است 💞")],
    en: [((globalThis.Couple?.man??'Man')+", "+(globalThis.Couple?.woman??'Woman')+" is in her PMS days and her heart is extra tender. Listening patiently, without judgment, means the world to her 💗"), ((globalThis.Couple?.woman??'Woman')+" may feel more tired or sensitive today. A calm video call, tea and sweets, and your kind words can feel like a long-distance embrace 🍵")]
  },
  period: {
    fa: [((globalThis.Couple?.man??'مرد')+" جان، پریود "+(globalThis.Couple?.woman??'زن')+" شروع شده است؛ بدنش این روزها به استراحت و دلش به مهربانی تو نیاز دارد. اگر کنارش باشی، حتی از راه دور، درد و خستگی‌اش سبک‌تر می‌شود 💗"), ("عشقم، "+(globalThis.Couple?.woman??'زن')+" در روزهای پریود است. یک احوال‌پرسی گرم، چای دونفره از راه دور و جمله‌های عاشقانه‌ات می‌تواند بهترین مرهم این روزها باشد 🌹"), ((globalThis.Couple?.man??'مرد')+" جان، امروز "+(globalThis.Couple?.woman??'زن')+" شاید کم‌انرژی‌تر باشد. اگر دلت خواست، با سنتورت برایش بنواز یا چهارمضراب "+(globalThis.Couple?.woman??'زن')+" را یادش بیاور؛ موسیقی تو برایش آغوش است 🎶"), ("روزهای پریود "+(globalThis.Couple?.woman??'زن')+" رسیده است. صبوری و توجه کوچکت، مثل یک پیام «کنارتم»، برایش از هر هدیه‌ای قشنگ‌تر است 💞")],
    en: [((globalThis.Couple?.man??'Man')+", "+(globalThis.Couple?.woman??'Woman')+"’s period has started. Her body needs rest and her heart needs your kindness; even from far away, your care makes it lighter 💗"), ((globalThis.Couple?.woman??'Woman')+" is on her period. A warm check-in, tea over video call, and your loving words can be the sweetest comfort 🌹")]
  }
};
const CARE_INVITATIONS = ['🍵 یک چای دونفره از راه دور، با شیرینی و حرف‌های آرام', ("🎶 نواختن سنتور یا شنیدن «چهارمضراب "+(globalThis.Couple?.woman??'زن')+"» با هم"), '📜 خواندن یک شعر یا فال حافظ دونفره', '💌 فرستادن یک جمله‌ی عاشقانه از دل خودت', '🎥 تماس تصویری کوتاه، بدون عجله و بدون قضاوت', '🌷 پرسیدن اینکه امروز چه چیزی حالش را بهتر می‌کند'];

// 1.0.356.0 — «ایده‌های مهربانانه» are editable shared records (add /
// edit / delete via ⋮ menus). Defaults seed once with stable ids in
// normalizeState; deletions tombstone through syncMeta like every other
// record list, so a deleted default never comes back on reload/sync.

const DEFAULT_CARE_IDEAS = CARE_INVITATIONS.map((text, i) => ({
  id: 'care-idea-' + (i + 1),
  text,
  createdAt: '2026-01-01T00:00:00.000Z'
}));
function careMessage(phase, language, daySeed) {
  if (phase === 'none') return language === 'fa' ? ("امروز "+(globalThis.Couple?.woman??'زن')+" خارج از بازه‌ی PMS و پریود است؛ با این حال یک احوال‌پرسی عاشقانه همیشه قشنگ است 💗") : ((globalThis.Couple?.woman??'Woman')+" is outside her PMS and period window today; a loving check-in is still always beautiful 💗");
  const list = MESSAGES[phase][language];
  return list[Math.abs(daySeed) % list.length];
}
function carePhaseLabel(phase, language) {
  if (language === 'en') return phase === 'period' ? 'Period days' : phase === 'pms' ? 'PMS days' : phase === 'approaching-pms' ? 'Approaching PMS' : 'Calm days';
  return phase === 'period' ? 'روزهای پریود 🌸' : phase === 'pms' ? 'روزهای PMS 🌷' : phase === 'approaching-pms' ? 'نزدیک شدن به PMS 🌿' : 'روزهای آرام 💗';
}
const KIMIA_MESSAGES = {
  'approaching-pms': {
    fa: [((globalThis.Couple?.woman??'زن')+" جان، روزهای لطیف‌ترت نزدیک است 🌷 با خودت مهربان باش؛ "+(globalThis.Couple?.man??'مرد')+" کنارت است و دلش پیش توست 💗"), ("عزیزم، کم‌کم به روزهای PMS نزدیک می‌شوی؛ هر وقت دلت خواست استراحت کن و بدان تنها نیستی، "+(globalThis.Couple?.man??'مرد')+" کنارت است 🌸"), ((globalThis.Couple?.woman??'زن')+" جان، این روزها دلت لطیف‌تر می‌شود و اشکالی ندارد؛ یک چای گرم و کمی آرامش حق توست، "+(globalThis.Couple?.man??'مرد')+" هم کنارت است 🍵💗")],
    en: [((globalThis.Couple?.woman??'Woman')+", your more tender days are near 🌷 Be gentle with yourself; "+(globalThis.Couple?.man??'Man')+" is right here with you 💗"), ("You are approaching your PMS days; rest whenever you wish and know you are not alone — "+(globalThis.Couple?.man??'Man')+" is with you 🌸")]
  },
  pms: {
    fa: [((globalThis.Couple?.woman??'زن')+" جان، روزهای PMS توست و دلت لطیف‌تر از همیشه است 🌷 با خودت مهربان باش؛ "+(globalThis.Couple?.man??'مرد')+" کنارت است و دوستت دارد 💗"), ("عزیزم، اگر امروز خسته‌تر یا حساس‌تری، هیچ اشکالی ندارد؛ استراحت کن و بدان "+(globalThis.Couple?.man??'مرد')+" کنارت است 🌸"), ((globalThis.Couple?.woman??'زن')+" جان، این روزها آرام‌تر پیش برو و به دلت گوش بده؛ یک چای و شیرینی و حسِ «کنارتم» "+(globalThis.Couple?.man??'مرد')+" برای توست 🍵💞")],
    en: [((globalThis.Couple?.woman??'Woman')+", these are your PMS days and your heart is extra tender 🌷 Be kind to yourself; "+(globalThis.Couple?.man??'Man')+" is here and loves you 💗"), ("If you feel more tired or sensitive today, that is completely okay; rest and know "+(globalThis.Couple?.man??'Man')+" is with you 🌸")]
  },
  period: {
    fa: [("روزهای پریودت رسیده "+(globalThis.Couple?.woman??'زن')+" جان 🌸 استراحت کن و به خودت مهربان باش؛ "+(globalThis.Couple?.man??'مرد')+" کنارت است 💗"), ((globalThis.Couple?.woman??'زن')+" جان، بدنت این روزها به استراحت نیاز دارد و دلت به مهربانی؛ هر دو حق توست و "+(globalThis.Couple?.man??'مرد')+" کنارت است 🌹"), ("عزیزم، در روزهای پریودت آرام‌تر پیش برو؛ یک چای گرم، کمی سکوت و حسِ «کنارتم» "+(globalThis.Couple?.man??'مرد')+" برای توست 🍵💞")],
    en: [("Your period days are here, "+(globalThis.Couple?.woman??'Woman')+" 🌸 Rest and be gentle with yourself; "+(globalThis.Couple?.man??'Man')+" is right here with you 💗"), ("Your body needs rest these days and your heart deserves kindness; both are yours, and "+(globalThis.Couple?.man??'Man')+" is with you 🌹")]
  }
};
function careMessageForKimia(phase, language, daySeed) {
  if (phase === 'none') return language === 'fa' ? ("امروز خارج از بازه‌ی PMS و پریودی "+(globalThis.Couple?.woman??'زن')+" جان 🌸 "+(globalThis.Couple?.man??'مرد')+" کنارت است 💗") : ("You are outside your PMS and period window today, "+(globalThis.Couple?.woman??'Woman')+" 🌸 "+(globalThis.Couple?.man??'Man')+" is with you 💗");
  const list = KIMIA_MESSAGES[phase][language];
  return list[Math.abs(daySeed) % list.length];
}

// 1.0.356.0 — Ramin's special supportive messages for Kimiya's PMS days.
// Sent only while she is in PMS and only under her cycle-sharing consent;
// no closed-app notification (she declined those). Synced shared records.

const SUPPORT_MESSAGE_PRESETS = [{
  fa: 'کنارتم، حتی از دور 💗',
  en: 'I’m here for you, even from far away 💗'
}, {
  fa: 'دوستت دارم، استراحت کن 🌷',
  en: 'I love you; please rest 🌷'
}, {
  fa: 'هر وقت خواستی حرف بزنیم، من هستم 🩵',
  en: 'Whenever you want to talk, I’m here 🩵'
}, {
  fa: 'امروز لازم نیست قوی باشی؛ من کنارت هستم 💞',
  en: 'You don’t have to be strong today; I’m beside you 💞'
}];

Object.assign(exports, { blankCareLog, careLogForToday, careLogFeelings, careLogHelps, CARE_FEELINGS, CARE_HELPS, CARE_INVITATIONS, DEFAULT_CARE_IDEAS, careMessage, carePhaseLabel, careMessageForKimia, SUPPORT_MESSAGE_PRESETS })
})
