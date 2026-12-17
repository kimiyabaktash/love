Kimia.define("tabs/loveCards/sticker-manifest", (exports, get, session) => {
"use strict";

exports.stickerById = exports.STICKER_CATEGORIES = exports.STICKERS = exports.RAMIN_PHRASES = void 0;
/* Love-card / sticker manifest.
 *
 * PRIVACY GATE: no personal or cartoon-likeness image is bundled in
 * this public repository. Kimia chose private stickers (2026-12-11): artwork lives only in
 * each phone's private vault (sticker-vault.ts) and travels as an
 * importable pack file. Emoji is only a fallback placeholder.
 * Love-card ideas are long-distance feasible (video call / online).
 * Ids match the prepared cartoon asset names (ramin-*, kimia-*) so
 * a pack imported on both phones resolves sent events on both.
 */

const STICKER_CATEGORIES = exports.STICKER_CATEGORIES = [{
  id: 'favorites',
  fa: 'علاقه‌مندی‌ها',
  en: 'Favorites',
  emoji: '⭐'
}, {
  id: 'recent',
  fa: 'تازه استفاده‌شده',
  en: 'Recently used',
  emoji: '🕘'
}, {
  id: 'greeting',
  fa: 'سلام و دلتنگی',
  en: 'Hello & missing you',
  emoji: '👋'
}, {
  id: 'romantic',
  fa: 'عاشقانه',
  en: 'Romantic',
  emoji: '💗'
}, {
  id: 'fun',
  fa: 'خنده و شیطنت',
  en: 'Laughter & play',
  emoji: '😄'
}, {
  id: 'support',
  fa: 'حمایت و آرامش',
  en: 'Support & calm',
  emoji: '🫂'
}, {
  id: 'date',
  fa: 'قرار دونفره',
  en: 'Date ideas',
  emoji: '🍵'
}, {
  id: 'music',
  fa: 'رقص و ساز',
  en: 'Dance & music',
  emoji: '🎶'
}];
const STICKERS = exports.STICKERS = [{
  id: 'ramin-hello-hearts',
  owner: 'Ramin',
  category: 'greeting',
  emoji: '👋🩵',
  labelFa: 'سلام عشق دلم',
  labelEn: 'Hello my love',
  captionFa: 'سلام عشق دلم 🩵',
  captionEn: 'Hello my love 🩵'
}, {
  id: 'kimia-salam',
  owner: 'Kimia',
  category: 'greeting',
  emoji: '👋💗',
  labelFa: 'سلام عزیز دلم',
  labelEn: 'Hi darling',
  captionFa: 'سلام عزیز دلم 💗',
  captionEn: 'Hi darling 💗'
}, {
  id: 'ramin-deltang',
  owner: 'Ramin',
  category: 'greeting',
  emoji: '💗∞',
  labelFa: ("دلتنگتم "+(globalThis.Couple?.man??'مرد')),
  labelEn: ("I miss you, "+(globalThis.Couple?.man??'Man')),
  captionFa: ("دلتنگتم "+(globalThis.Couple?.man??'مرد')+" 💗"),
  captionEn: ("I miss you, "+(globalThis.Couple?.man??'Man')+" 💗")
}, {
  id: 'kimia-deltang',
  owner: 'Kimia',
  category: 'greeting',
  emoji: '🥺💗',
  labelFa: ("دلتنگتم "+(globalThis.Couple?.woman??'زن')),
  labelEn: ("I miss you, "+(globalThis.Couple?.woman??'Woman')),
  captionFa: ("دلتنگتم "+(globalThis.Couple?.woman??'زن')+" 💗"),
  captionEn: ("I miss you, "+(globalThis.Couple?.woman??'Woman')+" 💗")
}, {
  id: 'ramin-heart',
  owner: 'Ramin',
  category: 'romantic',
  emoji: '🩵',
  labelFa: 'قلبم پیش توست',
  labelEn: 'My heart is with you',
  captionFa: 'قلبم پیش توست 🩵',
  captionEn: 'My heart is with you 🩵'
}, {
  id: 'kimia-heart',
  owner: 'Kimia',
  category: 'romantic',
  emoji: '💖',
  labelFa: 'عاشقتم',
  labelEn: 'I love you',
  captionFa: 'عاشقتم، همین‌قدر ساده و عمیق 💖',
  captionEn: 'I love you, simply and deeply 💖'
}, {
  id: 'both-infinity',
  owner: 'both',
  category: 'romantic',
  emoji: '♾️💗',
  labelFa: 'تا بی‌نهایت',
  labelEn: 'To infinity',
  captionFa: 'تا بی‌نهایت با تو ♾️💗',
  captionEn: 'With you to infinity ♾️💗'
}, {
  id: 'ramin-laughing',
  owner: 'Ramin',
  category: 'fun',
  emoji: '😂',
  labelFa: 'خنده‌ات قشنگه',
  labelEn: 'Your laugh is lovely',
  captionFa: 'خنده‌ات قشنگ‌ترین صدای دنیاست 😂💗',
  captionEn: 'Your laugh is my favourite sound 😂💗'
}, {
  id: 'kimia-khande',
  owner: 'Kimia',
  category: 'fun',
  emoji: '🤭💗',
  labelFa: 'شیطنت',
  labelEn: 'Playful',
  captionFa: 'یه شیطنت کوچیک برای خندوندنت 🤭',
  captionEn: 'A little mischief to make you laugh 🤭'
}, {
  id: 'ramin-thumbs-up',
  owner: 'Ramin',
  category: 'fun',
  emoji: '👍🏻✨',
  labelFa: 'چشم، رو جفت چشام',
  labelEn: 'Of course, gladly',
  captionFa: 'چشم، رو جفت چشام! 👍🏻✨',
  captionEn: 'Of course, gladly! 👍🏻✨'
}, {
  id: 'ramin-peace',
  owner: 'Ramin',
  category: 'support',
  emoji: '✌🏻🩵',
  labelFa: 'آرام باش عزیزم',
  labelEn: 'Stay calm, love',
  captionFa: 'آرام باش عزیزم، من کنارتم 🩵',
  captionEn: 'Stay calm, love. I am right here 🩵'
}, {
  id: 'kimia-support',
  owner: 'Kimia',
  category: 'support',
  emoji: '🫂💗',
  labelFa: 'بغل مجازی',
  labelEn: 'Virtual hug',
  captionFa: 'یه بغل محکم مجازی برایت 🫂💗',
  captionEn: 'A tight virtual hug for you 🫂💗'
}, {
  id: 'both-proud',
  owner: 'both',
  category: 'support',
  emoji: '🌟',
  labelFa: 'بهت افتخار می‌کنم',
  labelEn: 'Proud of you',
  captionFa: 'بهت افتخار می‌کنم، همیشه 🌟',
  captionEn: 'I am proud of you, always 🌟'
}, {
  id: 'both-coffee',
  owner: 'both',
  category: 'date',
  emoji: '🍵💗',
  labelFa: 'چای دونفره از راه دور',
  labelEn: 'Tea together from afar',
  captionFa: 'هرکدوم چای‌مون رو بریزیم و با تماس تصویری چای دونفره بخوریم؟ 🍵💗',
  captionEn: 'Shall we each pour a tea and drink it together on a video call? 🍵💗'
}, {
  id: 'both-dinner',
  owner: 'both',
  category: 'date',
  emoji: '🍕',
  labelFa: 'شام دونفره با تماس تصویری',
  labelEn: 'Dinner together on video call',
  captionFa: 'هرکدام غذای خودش را آماده کند و با تماس تصویری، سر یک سفره‌ی مجازی شام بخوریم 🍕💗',
  captionEn: 'Each of us prepares our own food and we eat dinner together on a video call 🍕💗'
}, {
  id: 'both-video-call',
  owner: 'both',
  category: 'date',
  emoji: '📹💗',
  labelFa: 'تماس تصویری؟',
  labelEn: 'Video call?',
  captionFa: 'امشب تماس تصویری؟ دلم برای صدایت تنگ شده 📹💗',
  captionEn: 'Video call tonight? I miss your voice 📹💗'
}, {
  id: 'ramin-arms-crossed',
  owner: 'Ramin',
  category: 'fun',
  emoji: '😏🩵',
  labelFa: 'قهر الکی',
  labelEn: 'Pretend sulking',
  captionFa: 'قهر الکی نکن، دلم برات تنگ شده 😏💗',
  captionEn: 'No pretend sulking, I miss you 😏💗'
}, {
  id: 'ramin-thinking',
  owner: 'Ramin',
  category: 'support',
  emoji: '🤔🩵',
  labelFa: 'در فکر توام',
  labelEn: 'Thinking of you',
  captionFa: 'همه‌ی فکرم پیش توست 🤔💗',
  captionEn: 'All my thoughts are with you 🤔💗'
}, {
  id: 'ramin-thinking-yellow',
  owner: 'Ramin',
  category: 'support',
  emoji: '🤔💛',
  labelFa: 'در فکر توام',
  labelEn: 'Thinking of you',
  captionFa: 'همه‌ی فکرم پیش توست 🤔💗',
  captionEn: 'All my thoughts are with you 🤔💗'
}, {
  id: 'ramin-thinking-red',
  owner: 'Ramin',
  category: 'support',
  emoji: '🤔❤️',
  labelFa: 'فکرم پیش توست',
  labelEn: 'My mind is with you',
  captionFa: 'فکرم پیش توست، حتی از دور 🤔💗',
  captionEn: 'My mind is with you, even from afar 🤔💗'
}, {
  id: 'ramin-barbecue',
  owner: 'Ramin',
  category: 'date',
  emoji: '🍳📹',
  labelFa: 'آشپزی دونفره آنلاین',
  labelEn: 'Cooking together online',
  captionFa: 'یک غذای یکسان انتخاب کنیم و هرکدام در آشپزخانه‌ی خودش، با تماس تصویری با هم بپزیم 🍳💗',
  captionEn: 'Let’s choose the same dish and cook it together on a video call, each in our own kitchen 🍳💗'
}, {
  id: 'ramin-video-call',
  owner: 'Ramin',
  category: 'greeting',
  emoji: '📹🩵',
  labelFa: 'تماس تصویری بگیریم؟',
  labelEn: 'Shall we video-call?',
  captionFa: 'تماس تصویری بگیریم؟ دلم برای دیدنت تنگ شده 📹💗',
  captionEn: 'Shall we video-call? I miss seeing you 📹💗'
}, {
  id: 'ramin-coffee-lake',
  owner: 'Ramin',
  category: 'date',
  emoji: '🍵🩵',
  labelFa: 'چای و حرف‌های قشنگ',
  labelEn: 'Tea & sweet talk',
  captionFa: 'با یک استکان چای و تماس تصویری، حرف‌های قشنگ بزنیم؟ 🍵💗',
  captionEn: 'A glass of tea, a video call, and sweet talk? 🍵💗'
}, {
  id: 'ramin-laughing-2',
  owner: 'Ramin',
  category: 'fun',
  emoji: '🤣🩵',
  labelFa: 'بخند عشقم',
  labelEn: 'Laugh, my love',
  captionFa: 'بخند عشقم؛ خنده‌ات از راه دور هم به دلم می‌رسه 🤣💗',
  captionEn: 'Laugh, my love; it reaches my heart from far away 🤣💗'
}, {
  id: 'both-video-date',
  owner: 'both',
  category: 'date',
  emoji: '📹💗',
  labelFa: 'قرار تصویری امشب',
  labelEn: 'Video date tonight',
  captionFa: 'امشب قرار تصویری داریم؛ مثل یک قرار واقعی آماده شو 📹💗',
  captionEn: 'Video date tonight; get ready like a real date 📹💗'
}, {
  id: 'both-film-together',
  owner: 'both',
  category: 'date',
  emoji: '🎬💗',
  labelFa: 'فیلم هم‌زمان',
  labelEn: 'Film together',
  captionFa: 'یک فیلم انتخاب کنیم و هم‌زمان با تماس تصویری ببینیم؟ 🎬💗',
  captionEn: 'Shall we pick a film and watch it at the same time on a call? 🎬💗'
}, {
  id: 'both-sleep-call',
  owner: 'both',
  category: 'romantic',
  emoji: '🌙💗',
  labelFa: 'با صدایت بخوابم',
  labelEn: 'Fall asleep to your voice',
  captionFa: 'امشب با صدای تو و تماس باز بخوابم؟ 🌙💗',
  captionEn: 'May I fall asleep to your voice on an open call tonight? 🌙💗'
}, {
  id: 'both-online-game',
  owner: 'both',
  category: 'date',
  emoji: '🎲💗',
  labelFa: 'بازی آنلاین دونفره',
  labelEn: 'Online game together',
  captionFa: 'یک بازی آنلاین دونفره بزنیم و کلی بخندیم؟ 🎲💗',
  captionEn: 'Shall we play an online game together and laugh a lot? 🎲💗'
}, {
  id: 'both-song-together',
  owner: 'both',
  category: 'date',
  emoji: '🎵💗',
  labelFa: 'آهنگ مشترک',
  labelEn: 'Our song together',
  captionFa: 'یک آهنگ رو هم‌زمان گوش بدیم و به هم فکر کنیم؟ 🎵💗',
  captionEn: 'Shall we listen to one song at the same time and think of each other? 🎵💗'
}, {
  id: 'both-memories-share',
  owner: 'both',
  category: 'romantic',
  emoji: '🖼️💗',
  labelFa: 'عکس و خاطره‌بازی',
  labelEn: 'Photos & memories',
  captionFa: 'عکس‌هامون رو با اشتراک صفحه ببینیم و خاطره‌بازی کنیم؟ 🖼️💗',
  captionEn: 'Shall we screen-share our photos and relive memories? 🖼️💗'
}, {
  id: 'both-virtual-kiss',
  owner: 'both',
  category: 'romantic',
  emoji: '😘💗',
  labelFa: 'بوسه از راه دور',
  labelEn: 'A kiss from afar',
  captionFa: 'یک بوسه‌ی گرم از اصفهان تا کانادا برایت 😘💗',
  captionEn: 'A warm kiss for you, from Isfahan to Canada 😘💗'
}, {
  id: 'both-countdown-call',
  owner: 'both',
  category: 'greeting',
  emoji: '⏳💗',
  labelFa: 'شمارش معکوس تماس',
  labelEn: 'Countdown to our call',
  captionFa: 'دارم برای تماس بعدیمون لحظه‌شماری می‌کنم ⏳💗',
  captionEn: 'I am counting down to our next call ⏳💗'
}, {
  id: 'both-good-morning',
  owner: 'both',
  category: 'greeting',
  emoji: '🌅💗',
  labelFa: 'صبح بخیر از دو شهر',
  labelEn: 'Good morning, two cities',
  captionFa: 'صبح بخیر عشقم؛ از شهر من تا شهر تو، دلم پیش توست 🌅💗',
  captionEn: 'Good morning my love; from my city to yours, my heart is with you 🌅💗'
}, {
  id: 'both-good-night',
  owner: 'both',
  category: 'greeting',
  emoji: '🌙🩵',
  labelFa: 'شب بخیر از دو شهر',
  labelEn: 'Good night, two cities',
  captionFa: 'شب بخیر عشقم؛ زیر یک آسمان، با یک دل 🌙💗',
  captionEn: 'Good night my love; under one sky, with one heart 🌙💗'
}, {
  id: 'both-voice-note',
  owner: 'both',
  category: 'romantic',
  emoji: '🎙️💗',
  labelFa: 'پیام صوتی',
  labelEn: 'Voice note',
  captionFa: 'یک پیام صوتی با صدای قشنگت برایم بفرست 🎙️💗',
  captionEn: 'Send me a voice note in your lovely voice 🎙️💗'
}, {
  id: 'both-poem-aloud',
  owner: 'both',
  category: 'date',
  emoji: '📖💗',
  labelFa: 'شعرخوانی در تماس',
  labelEn: 'Poem aloud on call',
  captionFa: 'در تماس امشب یک شعر عاشقانه برای هم بخوانیم؟ 📖💗',
  captionEn: 'Shall we read a love poem to each other on tonight’s call? 📖💗'
}, {
  id: 'both-plan-trip',
  owner: 'both',
  category: 'date',
  emoji: '✈️💗',
  labelFa: 'برنامه‌ی دیدار بعدی',
  labelEn: 'Plan our next meeting',
  captionFa: 'بیا برای دیدار بعدیمون با هم برنامه بچینیم ✈️💗',
  captionEn: 'Let’s plan our next meeting together ✈️💗'
}, {
  id: 'both-tea-sweets',
  owner: 'both',
  category: 'date',
  emoji: '🍵🍰',
  labelFa: 'چای و شیرینی دونفره',
  labelEn: 'Tea & sweets together',
  captionFa: 'چای بریز و شیرینی موردعلاقه‌ات رو بیار؛ با تماس تصویری چای و شیرینی دونفره بخوریم 🍵🍰💗',
  captionEn: 'Pour some tea and bring your favourite sweets; tea and sweets together on a video call 🍵🍰💗'
}, {
  id: 'ramin-santur',
  owner: 'Ramin',
  category: 'date',
  emoji: '🎼🩵',
  labelFa: ("سنتور "+(globalThis.Couple?.man??'مرد')),
  labelEn: ((globalThis.Couple?.man??'Man')+"’s santur"),
  captionFa: 'امشب با سنتورت برام بزن؛ دلم برای صدای سنتور و دست‌های تو تنگ شده 🎼💗',
  captionEn: 'Play your santur for me tonight; I miss its sound and your hands 🎼💗'
}, {
  id: 'both-chaharmezrab-kimia',
  owner: 'both',
  category: 'romantic',
  emoji: '🎶💗',
  labelFa: ("چهارمضراب "+(globalThis.Couple?.woman??'زن')),
  labelEn: ("Chaharmezrab "+(globalThis.Couple?.woman??'Woman')),
  captionFa: ("چهارمضراب "+(globalThis.Couple?.woman??'زن')+" رو دوباره برام بزن؛ هر مضرابش قلبم رو می‌لرزونه 🎶💗"),
  captionEn: ("Play Chaharmezrab "+(globalThis.Couple?.woman??'Woman')+" for me again; every stroke makes my heart tremble 🎶💗")
}, {
  id: 'both-payvar-music',
  owner: 'both',
  category: 'date',
  emoji: '🎵🩵',
  labelFa: 'موسیقی سنتی و پایور',
  labelEn: 'Traditional music & Payvar',
  captionFa: 'یک قطعه از مکتب استاد پایور با هم گوش بدیم و درباره‌اش حرف بزنیم؟ 🎵💗',
  captionEn: 'Shall we listen to a piece from Master Payvar’s school and talk about it? 🎵💗'
}, {
  id: 'both-poetry-calligraphy',
  owner: 'both',
  category: 'date',
  emoji: '✒️💗',
  labelFa: 'شعر و خوشنویسی',
  labelEn: 'Poetry & calligraphy',
  captionFa: 'یک شعر انتخاب کنیم؛ تو بخوان و من با خوشنویسی برات بنویسمش ✒️💗',
  captionEn: 'Let’s choose a poem; you read it and I will write it for you in calligraphy ✒️💗'
}, {
  id: 'both-abgoosht',
  owner: 'both',
  category: 'date',
  emoji: '🍲💗',
  labelFa: 'آبگوشت پختن با تماس تصویری',
  labelEn: 'Cooking abgoosht on video call',
  captionFa: 'هرکدام آبگوشت خودش را بپزد و با تماس تصویری حرف بزنیم و با هم بخوریم؛ مثل سر یک سفره 🍲💗',
  captionEn: 'Each of us cooks our own abgoosht and we talk and eat together on a video call 🍲💗'
}, {
  id: 'both-future-coop',
  owner: 'both',
  category: 'romantic',
  emoji: '🐓💗',
  labelFa: 'رؤیای مرغ و خروس خانه‌مان',
  labelEn: 'Our future chicken coop',
  captionFa: 'برای خانه‌ی آینده‌مون جای مرغ و خروس‌ها رو با هم طراحی کنیم؟ 🐓💗',
  captionEn: 'Shall we design the chicken coop corner for our future home together? 🐓💗'
}, {
  id: 'both-kawasaki-dream',
  owner: 'both',
  category: 'date',
  emoji: '🏍️🩵',
  labelFa: 'برنامه‌ریزی سفر موتورسواری آینده',
  labelEn: 'Plan a future motorcycle trip',
  captionFa: 'برای آینده برنامه بچینیم: یک روز با موتور سبزآبی‌ات، جاده و باد و ما دو نفر 🏍️💗',
  captionEn: 'Let’s plan for the future: one day, your green-blue motorcycle, the road, the wind, and us 🏍️💗'
}, {
  id: 'both-dance-video',
  owner: 'both',
  category: 'music',
  emoji: '💃💗',
  labelFa: 'رقص دونفره با تماس تصویری',
  labelEn: 'Dance together on video call',
  captionFa: 'آهنگ موردعلاقه‌مون رو بذاریم و با تماس تصویری با هم برقصیم؟ 💃💗',
  captionEn: 'Shall we play our favourite song and dance together on a video call? 💃💗'
}, {
  id: 'kimia-qanun',
  owner: 'Kimia',
  category: 'music',
  emoji: '🎼💗',
  labelFa: ("قانون‌نوازی "+(globalThis.Couple?.woman??'زن')+" برای "+(globalThis.Couple?.man??'مرد')),
  labelEn: ((globalThis.Couple?.woman??'Woman')+" plays qanun for "+(globalThis.Couple?.man??'Man')),
  captionFa: 'امشب قانونم رو برای تو می‌زنم؛ هر نت، یک بوسه از اصفهان تا رجاینا 🎼💗',
  captionEn: 'Tonight I play my qanun for you; every note a kiss from Isfahan to Regina 🎼💗'
}, {
  id: 'kimia-tombak',
  owner: 'Kimia',
  category: 'music',
  emoji: '🥁💗',
  labelFa: ("تنبک‌نوازی "+(globalThis.Couple?.woman??'زن')),
  labelEn: ((globalThis.Couple?.woman??'Woman')+" plays tombak"),
  captionFa: 'با تنبکم برات ریتم می‌زنم؛ تو هم با قلبت همراهش بزن 🥁💗',
  captionEn: 'I will play tombak rhythms for you; beat along with your heart 🥁💗'
}, {
  id: 'both-qanun-santur',
  owner: 'both',
  category: 'music',
  emoji: '🎶🩵',
  labelFa: 'هم‌نوازی قانون و سنتور',
  labelEn: 'Qanun & santur duet',
  captionFa: 'قانون من و سنتور تو، از راه دور هم‌نوازی کنیم؟ سازهامون به هم می‌رسن، مثل دل‌هامون 🎶💗',
  captionEn: 'My qanun and your santur, a duet from afar? Our instruments will meet, like our hearts 🎶💗'
}, {
  id: 'both-tombak-santur',
  owner: 'both',
  category: 'music',
  emoji: '🥁🩵',
  labelFa: 'ریتم تنبک و سنتور',
  labelEn: 'Tombak rhythm & santur',
  captionFa: 'تو سنتور بزن، من با تنبک ریتمش رو نگه می‌دارم؛ یک قطعه‌ی دونفره از دو شهر 🥁🎼💗',
  captionEn: 'You play santur, I keep the rhythm on tombak; a duet from two cities 🥁🎼💗'
}, {
  id: 'both-dance-traditional',
  owner: 'both',
  category: 'music',
  emoji: '💃🎵',
  labelFa: 'رقص و موسیقی سنتی',
  labelEn: 'Dance & traditional music',
  captionFa: 'یک قطعه‌ی سنتی بذاریم و با تماس تصویری برقصیم و بخندیم؟ 💃🎵💗',
  captionEn: 'Shall we play a traditional piece and dance and laugh on a video call? 💃🎵💗'
}, {
  id: 'both-play-together',
  owner: 'both',
  category: 'music',
  emoji: '🎻💗',
  labelFa: 'ساز زدن دونفره از راه دور',
  labelEn: 'Playing together from afar',
  captionFa: 'سازهامون رو بیاریم و از راه دور با هم ساز بزنیم؛ قانون، تنبک و سنتور، یک گروه عاشقانه 🎶💗',
  captionEn: 'Let’s bring our instruments and play together from afar; qanun, tombak and santur, one loving ensemble 🎶💗'
}, {
  id: 'both-teach-rhythm',
  owner: 'both',
  category: 'music',
  emoji: '👏💗',
  labelFa: 'آموزش یک ریتم به هم',
  labelEn: 'Teach each other a rhythm',
  captionFa: 'امشب یک ریتم تازه به هم یاد بدیم؛ من تنبک، تو سنتور 👏🎶💗',
  captionEn: 'Tonight let’s teach each other a new rhythm; me on tombak, you on santur 👏🎶💗'
}];

/* Ramin's own phrases: Kimia will send his exact sentences later.
 * Add them here verbatim (do not invent or paraphrase); UI can then
 * surface them as romantic cards in his sky-blue identity. */

const RAMIN_PHRASES = exports.RAMIN_PHRASES = [];
const stickerById = id => STICKERS.find(s => s.id === id);
exports.stickerById = stickerById;

})
