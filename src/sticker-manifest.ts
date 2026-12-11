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
export type StickerCategoryId = 'greeting' | 'romantic' | 'fun' | 'support' | 'date'
export type StickerOwner = 'Kimia' | 'Ramin' | 'both'

export type StickerDef = {
  id: string
  owner: StickerOwner
  category: StickerCategoryId
  /** Placeholder artwork until approved cartoon assets are plugged in. */
  emoji: string
  labelFa: string
  labelEn: string
  captionFa: string
  captionEn: string
}

export const STICKER_CATEGORIES: { id: StickerCategoryId | 'favorites' | 'recent'; fa: string; en: string; emoji: string }[] = [
  { id: 'favorites', fa: 'علاقه‌مندی‌ها', en: 'Favorites', emoji: '⭐' },
  { id: 'recent', fa: 'تازه استفاده‌شده', en: 'Recently used', emoji: '🕘' },
  { id: 'greeting', fa: 'سلام و دلتنگی', en: 'Hello & missing you', emoji: '👋' },
  { id: 'romantic', fa: 'عاشقانه', en: 'Romantic', emoji: '💗' },
  { id: 'fun', fa: 'خنده و شیطنت', en: 'Laughter & play', emoji: '😄' },
  { id: 'support', fa: 'حمایت و آرامش', en: 'Support & calm', emoji: '🫂' },
  { id: 'date', fa: 'قرار دونفره', en: 'Date ideas', emoji: '☕' },
]

export const STICKERS: StickerDef[] = [
  { id: 'ramin-hello-hearts', owner: 'Ramin', category: 'greeting', emoji: '👋🩵', labelFa: 'سلام عشق دلم', labelEn: 'Hello my love', captionFa: 'سلام عشق دلم 🩵', captionEn: 'Hello my love 🩵' },
  { id: 'kimia-salam', owner: 'Kimia', category: 'greeting', emoji: '👋💗', labelFa: 'سلام عزیز دلم', labelEn: 'Hi darling', captionFa: 'سلام عزیز دلم 💗', captionEn: 'Hi darling 💗' },
  { id: 'ramin-deltang', owner: 'Ramin', category: 'greeting', emoji: '💗∞', labelFa: 'دلتنگتم رامین', labelEn: 'I miss you, Ramin', captionFa: 'دلتنگتم رامین 💗', captionEn: 'I miss you, Ramin 💗' },
  { id: 'kimia-deltang', owner: 'Kimia', category: 'greeting', emoji: '🥺💗', labelFa: 'دلتنگتم کیمیا', labelEn: 'I miss you, Kimia', captionFa: 'دلتنگتم کیمیا 💗', captionEn: 'I miss you, Kimia 💗' },
  { id: 'ramin-heart', owner: 'Ramin', category: 'romantic', emoji: '🩵', labelFa: 'قلبم پیش توست', labelEn: 'My heart is with you', captionFa: 'قلبم پیش توست 🩵', captionEn: 'My heart is with you 🩵' },
  { id: 'kimia-heart', owner: 'Kimia', category: 'romantic', emoji: '💖', labelFa: 'عاشقتم', labelEn: 'I love you', captionFa: 'عاشقتم، همین‌قدر ساده و عمیق 💖', captionEn: 'I love you, simply and deeply 💖' },
  { id: 'both-infinity', owner: 'both', category: 'romantic', emoji: '♾️💗', labelFa: 'تا بی‌نهایت', labelEn: 'To infinity', captionFa: 'تا بی‌نهایت با تو ♾️💗', captionEn: 'With you to infinity ♾️💗' },
  { id: 'ramin-laughing', owner: 'Ramin', category: 'fun', emoji: '😂', labelFa: 'خنده‌ات قشنگه', labelEn: 'Your laugh is lovely', captionFa: 'خنده‌ات قشنگ‌ترین صدای دنیاست 😂💗', captionEn: 'Your laugh is my favourite sound 😂💗' },
  { id: 'kimia-khande', owner: 'Kimia', category: 'fun', emoji: '🤭💗', labelFa: 'شیطنت', labelEn: 'Playful', captionFa: 'یه شیطنت کوچیک برای خندوندنت 🤭', captionEn: 'A little mischief to make you laugh 🤭' },
  { id: 'ramin-thumbs-up', owner: 'Ramin', category: 'fun', emoji: '👍🏻✨', labelFa: 'چشم، رو جفت چشام', labelEn: 'Of course, gladly', captionFa: 'چشم، رو جفت چشام! 👍🏻✨', captionEn: 'Of course, gladly! 👍🏻✨' },
  { id: 'ramin-peace', owner: 'Ramin', category: 'support', emoji: '✌🏻🩵', labelFa: 'آرام باش عزیزم', labelEn: 'Stay calm, love', captionFa: 'آرام باش عزیزم، من کنارتم 🩵', captionEn: 'Stay calm, love. I am right here 🩵' },
  { id: 'kimia-support', owner: 'Kimia', category: 'support', emoji: '🫂💗', labelFa: 'بغل مجازی', labelEn: 'Virtual hug', captionFa: 'یه بغل محکم مجازی برایت 🫂💗', captionEn: 'A tight virtual hug for you 🫂💗' },
  { id: 'both-proud', owner: 'both', category: 'support', emoji: '🌟', labelFa: 'بهت افتخار می‌کنم', labelEn: 'Proud of you', captionFa: 'بهت افتخار می‌کنم، همیشه 🌟', captionEn: 'I am proud of you, always 🌟' },
  { id: 'both-coffee', owner: 'both', category: 'date', emoji: '☕🥂', labelFa: 'قهوه دونفره آنلاین', labelEn: 'Online coffee together', captionFa: 'هرکدوم قهوه‌مون رو برداریم و با تماس تصویری قهوه دونفره بخوریم؟ ☕💗', captionEn: 'Shall we each grab a coffee and have it together on a video call? ☕💗' },
  { id: 'both-dinner', owner: 'both', category: 'date', emoji: '🍕', labelFa: 'شام با تماس تصویری', labelEn: 'Dinner over video call', captionFa: 'امشب شاممون رو با هم و با تماس تصویری بخوریم؛ مهمان دل منی 🍕💗', captionEn: 'Let’s have dinner together over a video call tonight 🍕💗' },
  { id: 'both-video-call', owner: 'both', category: 'date', emoji: '📹💗', labelFa: 'تماس تصویری؟', labelEn: 'Video call?', captionFa: 'امشب تماس تصویری؟ دلم برای صدایت تنگ شده 📹💗', captionEn: 'Video call tonight? I miss your voice 📹💗' },
  { id: 'ramin-arms-crossed', owner: 'Ramin', category: 'fun', emoji: '😏🩵', labelFa: 'قهر الکی', labelEn: 'Pretend sulking', captionFa: 'قهر الکی نکن، دلم برات تنگ شده 😏💗', captionEn: 'No pretend sulking, I miss you 😏💗' },
  { id: 'ramin-thinking', owner: 'Ramin', category: 'support', emoji: '🤔🩵', labelFa: 'در فکر توام', labelEn: 'Thinking of you', captionFa: 'همه‌ی فکرم پیش توست 🤔💗', captionEn: 'All my thoughts are with you 🤔💗' },
  { id: 'ramin-barbecue', owner: 'Ramin', category: 'date', emoji: '🍢📹', labelFa: 'کباب و تماس تصویری', labelEn: 'Barbecue & video call', captionFa: 'کباب درست کن و با تماس تصویری با هم شام بخوریم؟ 🍢💗', captionEn: 'Make barbecue and let’s have dinner together on a video call? 🍢💗' },
  { id: 'ramin-video-call', owner: 'Ramin', category: 'greeting', emoji: '📹🩵', labelFa: 'تماس تصویری بگیریم؟', labelEn: 'Shall we video-call?', captionFa: 'تماس تصویری بگیریم؟ دلم برای دیدنت تنگ شده 📹💗', captionEn: 'Shall we video-call? I miss seeing you 📹💗' },
  { id: 'ramin-coffee-lake', owner: 'Ramin', category: 'date', emoji: '☕🩵', labelFa: 'قهوه و حرف‌های قشنگ', labelEn: 'Coffee & sweet talk', captionFa: 'با یک قهوه و تماس تصویری، حرف‌های قشنگ بزنیم؟ ☕💗', captionEn: 'Coffee, a video call, and sweet talk? ☕💗' },
  { id: 'ramin-laughing-2', owner: 'Ramin', category: 'fun', emoji: '🤣🩵', labelFa: 'بخند عشقم', labelEn: 'Laugh, my love', captionFa: 'بخند عشقم؛ خنده‌ات از راه دور هم به دلم می‌رسه 🤣💗', captionEn: 'Laugh, my love; it reaches my heart from far away 🤣💗' },
  { id: 'both-video-date', owner: 'both', category: 'date', emoji: '📹💗', labelFa: 'قرار تصویری امشب', labelEn: 'Video date tonight', captionFa: 'امشب قرار تصویری داریم؛ مثل یک قرار واقعی آماده شو 📹💗', captionEn: 'Video date tonight; get ready like a real date 📹💗' },
  { id: 'both-film-together', owner: 'both', category: 'date', emoji: '🎬💗', labelFa: 'فیلم هم‌زمان', labelEn: 'Film together', captionFa: 'یک فیلم انتخاب کنیم و هم‌زمان با تماس تصویری ببینیم؟ 🎬💗', captionEn: 'Shall we pick a film and watch it at the same time on a call? 🎬💗' },
  { id: 'both-sleep-call', owner: 'both', category: 'romantic', emoji: '🌙💗', labelFa: 'با صدایت بخوابم', labelEn: 'Fall asleep to your voice', captionFa: 'امشب با صدای تو و تماس باز بخوابم؟ 🌙💗', captionEn: 'May I fall asleep to your voice on an open call tonight? 🌙💗' },
  { id: 'both-online-game', owner: 'both', category: 'date', emoji: '🎲💗', labelFa: 'بازی آنلاین دونفره', labelEn: 'Online game together', captionFa: 'یک بازی آنلاین دونفره بزنیم و کلی بخندیم؟ 🎲💗', captionEn: 'Shall we play an online game together and laugh a lot? 🎲💗' },
  { id: 'both-song-together', owner: 'both', category: 'date', emoji: '🎵💗', labelFa: 'آهنگ مشترک', labelEn: 'Our song together', captionFa: 'یک آهنگ رو هم‌زمان گوش بدیم و به هم فکر کنیم؟ 🎵💗', captionEn: 'Shall we listen to one song at the same time and think of each other? 🎵💗' },
  { id: 'both-memories-share', owner: 'both', category: 'romantic', emoji: '🖼️💗', labelFa: 'عکس و خاطره‌بازی', labelEn: 'Photos & memories', captionFa: 'عکس‌هامون رو با اشتراک صفحه ببینیم و خاطره‌بازی کنیم؟ 🖼️💗', captionEn: 'Shall we screen-share our photos and relive memories? 🖼️💗' },
  { id: 'both-virtual-kiss', owner: 'both', category: 'romantic', emoji: '😘💗', labelFa: 'بوسه از راه دور', labelEn: 'A kiss from afar', captionFa: 'یک بوسه‌ی گرم از اصفهان تا کانادا برایت 😘💗', captionEn: 'A warm kiss for you, from Isfahan to Canada 😘💗' },
  { id: 'both-countdown-call', owner: 'both', category: 'greeting', emoji: '⏳💗', labelFa: 'شمارش معکوس تماس', labelEn: 'Countdown to our call', captionFa: 'دارم برای تماس بعدیمون لحظه‌شماری می‌کنم ⏳💗', captionEn: 'I am counting down to our next call ⏳💗' },
  { id: 'both-good-morning', owner: 'both', category: 'greeting', emoji: '🌅💗', labelFa: 'صبح بخیر از دو شهر', labelEn: 'Good morning, two cities', captionFa: 'صبح بخیر عشقم؛ از شهر من تا شهر تو، دلم پیش توست 🌅💗', captionEn: 'Good morning my love; from my city to yours, my heart is with you 🌅💗' },
  { id: 'both-good-night', owner: 'both', category: 'greeting', emoji: '🌙🩵', labelFa: 'شب بخیر از دو شهر', labelEn: 'Good night, two cities', captionFa: 'شب بخیر عشقم؛ زیر یک آسمان، با یک دل 🌙💗', captionEn: 'Good night my love; under one sky, with one heart 🌙💗' },
  { id: 'both-voice-note', owner: 'both', category: 'romantic', emoji: '🎙️💗', labelFa: 'پیام صوتی', labelEn: 'Voice note', captionFa: 'یک پیام صوتی با صدای قشنگت برایم بفرست 🎙️💗', captionEn: 'Send me a voice note in your lovely voice 🎙️💗' },
  { id: 'both-poem-aloud', owner: 'both', category: 'date', emoji: '📖💗', labelFa: 'شعرخوانی در تماس', labelEn: 'Poem aloud on call', captionFa: 'در تماس امشب یک شعر عاشقانه برای هم بخوانیم؟ 📖💗', captionEn: 'Shall we read a love poem to each other on tonight’s call? 📖💗' },
  { id: 'both-plan-trip', owner: 'both', category: 'date', emoji: '✈️💗', labelFa: 'برنامه‌ی دیدار بعدی', labelEn: 'Plan our next meeting', captionFa: 'بیا برای دیدار بعدیمون با هم برنامه بچینیم ✈️💗', captionEn: 'Let’s plan our next meeting together ✈️💗' },
]

export const stickerById = (id: string): StickerDef | undefined => STICKERS.find((s) => s.id === id)
