/* Love-card / sticker manifest.
 *
 * PRIVACY GATE: no personal or cartoon-likeness image is bundled in
 * this public repository. Each sticker's artwork is pluggable via
 * `image`: once Kimia chooses public bundling vs private Drive/local
 * storage, fill `image.src` (bundled data-URI/asset, Drive file, or
 * local object URL) and the UI renders it automatically. Until then
 * the intentional emoji placeholder tile is shown.
 * Ids match the prepared cartoon asset names (ramin-*, kimia-*) so
 * plugging approved artwork in later is a one-line change per sticker.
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
  image?: { kind: 'bundled' | 'drive' | 'local'; src?: string; altFa: string; altEn: string }
}

export const STICKER_CATEGORIES: { id: StickerCategoryId | 'favorites'; fa: string; en: string; emoji: string }[] = [
  { id: 'favorites', fa: 'علاقه‌مندی‌ها', en: 'Favorites', emoji: '⭐' },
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
  { id: 'both-coffee', owner: 'both', category: 'date', emoji: '☕🥂', labelFa: 'قهوه دونفره', labelEn: 'Coffee for two', captionFa: 'قهوه دونفره؟ ☕💗', captionEn: 'Coffee for two? ☕💗' },
  { id: 'both-dinner', owner: 'both', category: 'date', emoji: '🍕', labelFa: 'یک شام مهمان من', labelEn: 'Dinner is on me', captionFa: 'یک شام مهمان من 🍕💗', captionEn: 'Dinner is on me 🍕💗' },
  { id: 'both-video-call', owner: 'both', category: 'date', emoji: '📹💗', labelFa: 'تماس تصویری؟', labelEn: 'Video call?', captionFa: 'امشب تماس تصویری؟ دلم برای صدایت تنگ شده 📹💗', captionEn: 'Video call tonight? I miss your voice 📹💗' },
]

export const stickerById = (id: string): StickerDef | undefined => STICKERS.find((s) => s.id === id)
