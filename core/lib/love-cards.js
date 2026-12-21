Kimia.define("lib/love-cards", (exports, get, session) => {
"use strict";

// 1.1.0.51 — «کارت عشق ما + فانوس دلتنگی» (Kimiya): cards and the old
// surprise card are one flow. A new card carries lantern:true; it
// arrives sealed on the recipient's home as the watercolor lantern and
// opening it stamps seenAt/seenBy, which syncs back so the sender's
// lantern lights up. Legacy cards (no lantern flag) were already
// visible everywhere, so they count as seen and never seal shut.
// 1.1.0.54 — gift/date options carry no emoji icons at all and their
// ready-made texts are romantic, never instructions (Kimiya's
// screenshot: big heart/camera stickers and «آماده شو»). Old saved
// cards/options whose text still equals a previous default are shown
// with the new romantic text; free user text is kept, minus any
// attached gift icon. Pure helpers only; views own rendering.

// [id, labelFa, labelEn, captionFa, captionEn, oldCaptionFa, oldCaptionEn]
const GIFT_ROWS = [
  ["both-coffee", "چای دونفره از راه دور", "Tea together from afar",
    "دلم می‌خواهد با یک استکان چای روبه‌روی لبخندت بنشینم؛ حتی از دور، چای با تو گرم‌ترین لحظه‌ی روزم است.",
    "I long to sit across from your smile with a glass of tea; even from afar, tea with you is the warmest moment of my day.",
    "هرکدوم چای‌مون رو بریزیم و با تماس تصویری چای دونفره بخوریم؟ 🍵💗",
    "Shall we each pour a tea and drink it together on a video call? 🍵💗"],
  ["both-dinner", "شام دونفره با تماس تصویری", "Dinner together on video call",
    "امشب دلم هوای سفره‌ای را دارد که آن سویش تو نشسته‌ای؛ شام دونفره‌مان از راه دور هم بوی خانه می‌دهد.",
    "Tonight my heart longs for a table with you sitting across from me; our dinner from afar still smells like home.",
    "هرکدام غذای خودش را آماده کند و با تماس تصویری، سر یک سفره‌ی مجازی شام بخوریم 🍕💗",
    "Each of us prepares our own food and we eat dinner together on a video call 🍕💗"],
  ["both-video-call", "تماس تصویری", "Video call",
    "دلم برای صدایت تنگ شده؛ دیدن لبخندت، حتی از پشت صفحه، نزدیک‌ترین حسِ کنار تو بودن است.",
    "I miss your voice; seeing your smile, even through a screen, is the closest feeling to being beside you.",
    "امشب تماس تصویری؟ دلم برای صدایت تنگ شده 📹💗",
    "Video call tonight? I miss your voice 📹💗"],
  ["ramin-barbecue", "آشپزی دونفره آنلاین", "Cooking together online",
    "دوست دارم کنار تو، هرکدام در آشپزخانه‌ی خودمان، یک غذای مشترک بپزیم و میان خنده‌هایمان بوی خانه بپیچد.",
    "I would love to cook one shared dish with you, each in our own kitchen, with the smell of home between our laughter.",
    "یک غذای یکسان انتخاب کنیم و هرکدام در آشپزخانه‌ی خودش، با تماس تصویری با هم بپزیم 🍳💗",
    "Let’s choose the same dish and cook it together on a video call, each in our own kitchen 🍳💗"],
  ["ramin-coffee-lake", "چای و حرف‌های قشنگ", "Tea & sweet talk",
    "یک استکان چای و حرف‌های قشنگ تو؛ همین برایم شبیه نشستن کنار توست، آرام و پر از مهر.",
    "A glass of tea and your sweet words; for me that feels like sitting beside you, calm and full of love.",
    "با یک استکان چای و تماس تصویری، حرف‌های قشنگ بزنیم؟ 🍵💗",
    "A glass of tea, a video call, and sweet talk? 🍵💗"],
  ["both-video-date", "قرار تصویری امشب", "Video date tonight",
    "امشب دلم می‌خواهد صدایت را بشنوم و لبخندت را از نزدیک ببینم؛ قرار تصویری‌مان نزدیک‌ترین آغوشِ دور از هم است.",
    "Tonight I long to hear your voice and see your smile up close; our video date is the nearest embrace while we are apart.",
    "امشب قرار تصویری داریم؛ مثل یک قرار واقعی آماده شو 📹💗",
    "Video date tonight; get ready like a real date 📹💗"],
  ["both-film-together", "فیلم هم‌زمان", "Film together",
    "دلم می‌خواهد یک فیلم را با تو ببینم و در سکوت صحنه‌هایش حضورت را کنارم حس کنم؛ هم‌زمان، هرچند دور.",
    "I long to watch a film with you and feel you beside me in its quiet scenes; together in time, however far apart.",
    "یک فیلم انتخاب کنیم و هم‌زمان با تماس تصویری ببینیم؟ 🎬💗",
    "Shall we pick a film and watch it at the same time on a call? 🎬💗"],
  ["both-online-game", "بازی آنلاین دونفره", "Online game together",
    "بازی دونفره با تو برایم بهانه‌ای است برای شنیدن خنده‌ات؛ همان خنده‌ای که دلم برایش تنگ شده.",
    "Playing together is my excuse to hear your laughter; the very laughter my heart misses.",
    "یک بازی آنلاین دونفره بزنیم و کلی بخندیم؟ 🎲💗",
    "Shall we play an online game together and laugh a lot? 🎲💗"],
  ["both-song-together", "آهنگ مشترک", "Our song together",
    "یک آهنگ مشترک، هم‌زمان در گوش هر دوی ما؛ انگار قلب‌هایمان یک ریتم را با هم می‌زنند.",
    "One shared song in both our ears at the same time; as if our hearts beat to a single rhythm.",
    "یک آهنگ رو هم‌زمان گوش بدیم و به هم فکر کنیم؟ 🎵💗",
    "Shall we listen to one song at the same time and think of each other? 🎵💗"],
  ["both-poem-aloud", "شعرخوانی در تماس", "Poem aloud on call",
    "دلم می‌خواهد صدای تو شعری عاشقانه بخواند و من با چشم‌های بسته، کنارت باشم.",
    "I long to hear your voice read a love poem while I sit beside you with my eyes closed.",
    "در تماس امشب یک شعر عاشقانه برای هم بخوانیم؟ 📖💗",
    "Shall we read a love poem to each other on tonight’s call? 📖💗"],
  ["both-plan-trip", "برنامه‌ی دیدار بعدی", "Plan our next meeting",
    "فکر دیدار بعدی‌مان دلم را روشن می‌کند؛ دوست دارم با هم برای آن روز قشنگ خیال ببافیم.",
    "The thought of our next meeting lights up my heart; I would love to dream that beautiful day together.",
    "بیا برای دیدار بعدیمون با هم برنامه بچینیم ✈️💗",
    "Let’s plan our next meeting together ✈️💗"],
  ["both-tea-sweets", "چای و شیرینی دونفره", "Tea & sweets together",
    "چای و شیرینی دونفره با تو، حتی از راه دور، طعم شیرینِ کنار تو بودن را دارد.",
    "Tea and sweets with you, even from afar, carry the sweet taste of being beside you.",
    "چای بریز و شیرینی موردعلاقه‌ات رو بیار؛ با تماس تصویری چای و شیرینی دونفره بخوریم 🍵🍰💗",
    "Pour some tea and bring your favourite sweets; tea and sweets together on a video call 🍵🍰💗"],
  ["both-payvar-music", "موسیقی سنتی و پایور", "Traditional music & Payvar",
    "شنیدن یک قطعه از مکتب استاد پایور با تو، برایم شبیه سفری آرام در کنار قلب توست.",
    "Listening to a piece from Master Payvar’s school with you feels like a gentle journey beside your heart.",
    "یک قطعه از مکتب استاد پایور با هم گوش بدیم و درباره‌اش حرف بزنیم؟ 🎵💗",
    "Shall we listen to a piece from Master Payvar’s school and talk about it? 🎵💗"],
  ["both-poetry-calligraphy", "شعر و خوشنویسی", "Poetry & calligraphy",
    "دوست دارم شعری را با صدای تو بشنوم و همان را با خوشنویسی برایت بنویسم؛ حرف‌های تو، خطِ دست من.",
    "I would love to hear a poem in your voice and write it for you in calligraphy; your words, my handwriting.",
    "یک شعر انتخاب کنیم؛ تو بخوان و من با خوشنویسی برات بنویسمش ✒️💗",
    "Let’s choose a poem; you read it and I will write it for you in calligraphy ✒️💗"],
  ["both-abgoosht", "آبگوشت پختن با تماس تصویری", "Cooking abgoosht on video call",
    "آبگوشت دونفره‌مان، هرکدام در خانه‌ی خودش، دلم را به سفره‌ای می‌برد که آن سویش تو نشسته‌ای.",
    "Our abgoosht, each in our own home, carries my heart to a table with you sitting across from me.",
    "هرکدام آبگوشت خودش را بپزد و با تماس تصویری حرف بزنیم و با هم بخوریم؛ مثل سر یک سفره 🍲💗",
    "Each of us cooks our own abgoosht and we talk and eat together on a video call 🍲💗"],
  ["both-kawasaki-dream", "سفر موتورسواری آینده", "A future motorcycle trip",
    "خیال آن روز را دوست دارم: جاده، باد، موتور سبزآبی‌ات و ما دو نفر؛ سفری که از همین حالا دلم برایش می‌تپد.",
    "I love imagining that day: the road, the wind, your green-blue motorcycle, and us; a journey my heart already beats for.",
    "برای آینده برنامه بچینیم: یک روز با موتور سبزآبی‌ات، جاده و باد و ما دو نفر 🏍️💗",
    "Let’s plan for the future: one day, your green-blue motorcycle, the road, the wind, and us 🏍️💗"]
];
const GIFT_DEFAULTS = GIFT_ROWS.map(([id, labelFa, labelEn, captionFa, captionEn]) =>
  ({ id, labelFa, labelEn, captionFa, captionEn }));
const OLD_GIFT_CAPTIONS = new Map();
for (const [id, , , captionFa, captionEn, oldFa, oldEn] of GIFT_ROWS) {
  OLD_GIFT_CAPTIONS.set(oldFa, { id, fa: captionFa, en: captionEn });
  OLD_GIFT_CAPTIONS.set(oldEn, { id, fa: captionFa, en: captionEn });
}

// Gift/date icons (hearts, camera, tea, film, …) never render on a
// lantern card, gift chip, creation option or the home card again.
const GIFT_ICONS = /[💗💙🩵🩷❤️🧡💛💚💜🖤🤍🤎♥📹📷🎥🎁🏮🍵🍕🍳🎬🎲🎵🎶📖✈🍰✒🍲🏍☕🍽🎂🌹💐💌\uFE0F]/gu;
const stripGiftIcons = text => String(text || '')
  .replace(GIFT_ICONS, '')
  .replace(/\s+/g, ' ')
  .replace(/\s+([؟?!.،؛:])/g, '$1')
  .trim();

// Text for a gift option/card definition in one language: a saved
// text that still equals the old ready-made default becomes the new
// romantic text; anything the user wrote themselves is kept, only
// stripped of attached gift icons.
function giftOptionText(def, language) {
  const fa = language === 'fa';
  const fallback = GIFT_DEFAULTS.find(item => item.id === (def && def.id)) || null;
  const rawLabel = stripGiftIcons(fa ? def && def.labelFa : def && def.labelEn);
  const rawCaption = stripGiftIcons(fa ? def && def.captionFa : def && def.captionEn);
  const label = rawLabel || (fallback ? (fa ? fallback.labelFa : fallback.labelEn) : '');
  let caption = rawCaption;
  const old = OLD_GIFT_CAPTIONS.get(fa ? def && def.captionFa : def && def.captionEn)
    || [...OLD_GIFT_CAPTIONS.entries()].find(([oldText]) => stripGiftIcons(oldText) === rawCaption)?.[1];
  if (old) caption = fa ? old.fa : old.en;
  else if (!caption && fallback) caption = fa ? fallback.captionFa : fallback.captionEn;
  return { label, caption };
}

// A card's own sentence: an old ready-made gift text saved as the
// caption becomes the romantic version; free text stays as written,
// minus attached gift icons.
function cleanCardCaption(card, language) {
  const raw = String((card && card.caption) || '').trim();
  if (!raw) return '';
  const old = OLD_GIFT_CAPTIONS.get(raw)
    || [...OLD_GIFT_CAPTIONS.entries()].find(([oldText]) => stripGiftIcons(oldText) === stripGiftIcons(raw))?.[1];
  if (old) return language === 'fa' ? old.fa : old.en;
  return stripGiftIcons(raw);
}

const byNewest = (a, b) =>
  String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
const sortCards = cards => [...(cards || [])].sort(byNewest);
const isLanternCard = card => !!card && card.lantern === true;
const isCardSeen = card => !isLanternCard(card) || !!card.seenAt;
// Sealed for the recipient only: hidden surprise, not opened yet.
const isCardSealed = (card, profile) =>
  isLanternCard(card) && card.hidden === true && !card.seenAt && card.author !== profile;
const unreadIncoming = (cards, profile) =>
  sortCards(cards).filter(card => isLanternCard(card) && card.author !== profile && !card.seenAt);
const latestOutgoing = (cards, profile) =>
  sortCards(cards).find(card => isLanternCard(card) && card.author === profile) || null;
const latestIncoming = (cards, profile) =>
  sortCards(cards).find(card => isLanternCard(card) && card.author !== profile) || null;
// The one lantern shown on home: a just-opened or unread incoming
// card first, otherwise simply the latest card either partner sent.
function homeLanternCard(cards, profile, openedId) {
  const sorted = sortCards(cards);
  return sorted.find(card => card.id === openedId && card.author !== profile)
    || unreadIncoming(sorted, profile)[0]
    || sorted[0]
    || null;
}

// Opening a card: only the recipient stamps it, only once. Returns the
// same list reference when nothing changes so callers can skip saving.
function markCardSeen(cards, id, profile, nowIso) {
  const list = cards || [];
  const card = list.find(item => item.id === id);
  if (!card || !isLanternCard(card) || card.author === profile || card.seenAt) return list;
  return list.map(item => item.id === id
    ? { ...item, seenAt: nowIso, seenBy: profile }
    : item);
}

Object.assign(exports, {
  GIFT_DEFAULTS, stripGiftIcons, giftOptionText, cleanCardCaption,
  sortCards, isLanternCard, isCardSeen, isCardSealed,
  unreadIncoming, latestOutgoing, latestIncoming, homeLanternCard, markCardSeen
})
})
