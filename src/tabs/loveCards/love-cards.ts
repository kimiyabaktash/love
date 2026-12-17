import type { StickerDef, StickerOwner } from './sticker-manifest'
import type { StickerMood } from './sticker-card-art'
import type { CustomLoveCard } from '../../types'

/* Simple, useful love cards (Kimia's redesign, 2026-12-14).
 * The old long list of near-duplicate default cards no longer fills the
 * screen: ready cards are a small curated set, and the card builder is
 * the main way to make a card. Old card data, favorites and send
 * history are preserved in state; they just are not the main view. */

export type ReadyCard = StickerDef & { mood: StickerMood }

const ready = (
  id: string, owner: StickerOwner, mood: StickerMood, emoji: string,
  labelFa: string, labelEn: string, captionFa: string, captionEn: string,
): ReadyCard => ({ id, owner, mood, emoji, labelFa, labelEn, captionFa, captionEn, category: 'romantic' })

export const READY_CARDS: ReadyCard[] = [
  // Kimia 🩷 — eight useful cards, one mood each, no duplicates.
  ready('ready-kimia-hello', 'Kimia', 'hello', '👋🩷', 'سلام', 'Hello', 'سلام عشق دلم 🩷', 'Hello my love 🩷'),
  ready('ready-kimia-missing', 'Kimia', 'missing', '🥺🩷', 'دلتنگتم', 'I miss you', 'دلم برات تنگ شده 🩷', 'I miss you 🩷'),
  ready('ready-kimia-kiss', 'Kimia', 'kiss', '😘🩷', 'بوس', 'Kiss', 'یه بوس از دور 😘', 'A kiss from afar 😘'),
  ready('ready-kimia-hug', 'Kimia', 'hug', '🫂🩷', 'بغل', 'Hug', 'بغلت می‌کنم 🫂', 'Hugging you 🫂'),
  ready('ready-kimia-heart', 'Kimia', 'heart', '💖', 'قلبم برای تو', 'My heart for you', 'قلبم برای توست 💖', 'My heart is yours 💖'),
  ready('ready-kimia-laugh', 'Kimia', 'laugh', '🤭🩷', 'خنده‌ات قشنگه', 'Your laugh', 'خنده‌ات قشنگه 🤭', 'Your laugh is lovely 🤭'),
  ready('ready-kimia-morning', 'Kimia', 'smile', '🌅🩷', 'صبح بخیر', 'Good morning', 'صبح بخیر عشقم 🌅', 'Good morning my love 🌅'),
  ready('ready-kimia-night', 'Kimia', 'sleepy', '🌙🩷', 'شب بخیر', 'Good night', 'شب بخیر از دو شهر 🌙', 'Good night from two cities 🌙'),
  // Ramin 🩵
  ready('ready-ramin-hello', 'Ramin', 'hello', '👋🩵', 'سلام', 'Hello', 'سلام عشق دلم 🩵', 'Hello my love 🩵'),
  ready('ready-ramin-missing', 'Ramin', 'missing', '🥺🩵', 'دلتنگتم', 'I miss you', 'دلم برات تنگ شده 🩵', 'I miss you 🩵'),
  ready('ready-ramin-kiss', 'Ramin', 'kiss', '😘🩵', 'بوس', 'Kiss', 'یه بوس از دور 😘', 'A kiss from afar 😘'),
  ready('ready-ramin-hug', 'Ramin', 'hug', '🫂🩵', 'بغل', 'Hug', 'بغلت می‌کنم 🫂', 'Hugging you 🫂'),
  ready('ready-ramin-heart', 'Ramin', 'heart', '🩵', 'قلبم برای تو', 'My heart for you', 'قلبم برای توست 🩵', 'My heart is yours 🩵'),
  ready('ready-ramin-laugh', 'Ramin', 'laugh', '😂🩵', 'خنده‌ات قشنگه', 'Your laugh', 'خنده‌ات قشنگه 😂', 'Your laugh is lovely 😂'),
  ready('ready-ramin-morning', 'Ramin', 'smile', '🌅🩵', 'صبح بخیر', 'Good morning', 'صبح بخیر عشقم 🌅', 'Good morning my love 🌅'),
  ready('ready-ramin-night', 'Ramin', 'sleepy', '🌙🩵', 'شب بخیر', 'Good night', 'شب بخیر از دو شهر 🌙', 'Good night from two cities 🌙'),
  // Shared 💗 — six practical long-distance cards.
  ready('ready-both-video', 'both', 'hello', '📹💗', 'تماس تصویری بگیریم؟', 'Video call?', 'امشب تماس تصویری؟ 📹', 'Video call tonight? 📹'),
  ready('ready-both-tea', 'both', 'smile', '🍵💗', 'چای دونفره', 'Tea together', 'چای دونفره؟ 🍵', 'Tea together? 🍵'),
  ready('ready-both-song', 'both', 'heart', '🎵💗', 'آهنگ مشترک', 'Our song', 'یه آهنگ مشترک گوش بدیم؟ 🎵', 'Shall we listen to our song? 🎵'),
  ready('ready-both-film', 'both', 'laugh', '🎬💗', 'فیلم هم‌زمان', 'Film together', 'فیلم رو هم‌زمان ببینیم؟ 🎬', 'Film at the same time? 🎬'),
  ready('ready-both-date', 'both', 'kiss', '💗', 'قرار امشب', 'Tonight’s date', 'قرار امشبمون سر جاشه 💗', 'Our date tonight is on 💗'),
  ready('ready-both-meeting', 'both', 'missing', '✈️💗', 'دیدار بعدی', 'Next meeting', 'برای دیدار بعدی برنامه بچینیم؟ ✈️', 'Shall we plan our next meeting? ✈️'),
]

export function readyCardsInSection(section: StickerOwner): ReadyCard[] {
  return READY_CARDS.filter((card) => card.owner === section)
}

export const BUILDER_MOODS: { id: StickerMood; fa: string; en: string; emoji: string }[] = [
  { id: 'smile', fa: 'لبخند', en: 'Smile', emoji: '😊' },
  { id: 'hello', fa: 'سلام', en: 'Hello', emoji: '👋' },
  { id: 'kiss', fa: 'بوس', en: 'Kiss', emoji: '😘' },
  { id: 'hug', fa: 'بغل', en: 'Hug', emoji: '🫂' },
  { id: 'heart', fa: 'قلب', en: 'Heart', emoji: '💖' },
  { id: 'laugh', fa: 'خنده', en: 'Laugh', emoji: '😂' },
  { id: 'missing', fa: 'دلتنگی', en: 'Missing you', emoji: '🥺' },
  { id: 'sleepy', fa: 'خواب‌آلود', en: 'Sleepy', emoji: '🌙' },
]

export const BUILDER_TEXTS: { fa: string; en: string }[] = [
  { fa: 'سلام عشق دلم', en: 'Hello my love' },
  { fa: 'دلم برات تنگ شده', en: 'I miss you' },
  { fa: 'یه بوس از دور', en: 'A kiss from afar' },
  { fa: 'بغلت می‌کنم', en: 'Hugging you' },
  { fa: 'کنارتم', en: 'I am right here with you' },
  { fa: 'امشب تماس تصویری؟', en: 'Video call tonight?' },
  { fa: 'چای دونفره؟', en: 'Tea together?' },
  { fa: 'شب بخیر از دو شهر', en: 'Good night from two cities' },
]

export type CardBackground = { id: string; fa: string; en: string; css: string; owner: StickerOwner | 'any' }
export const CARD_BACKGROUNDS: CardBackground[] = [
  { id: 'kimia-pink', fa: 'صورتی کیمیا', en: 'Kimia pink', owner: 'Kimia', css: 'linear-gradient(150deg,#FFF0F7,#FFD6E8 55%,#FBCFE8)' },
  { id: 'kimia-peach', fa: 'هلویی لطیف', en: 'Soft peach', owner: 'Kimia', css: 'linear-gradient(150deg,#FFF7ED,#FFE4E6 55%,#FDE68A)' },
  { id: 'ramin-sky', fa: 'آبی آسمانی رامین', en: 'Ramin sky blue', owner: 'Ramin', css: 'linear-gradient(150deg,#EFF9FF,#DBF1FE 55%,#BAE6FD)' },
  { id: 'ramin-mint', fa: 'سبزآبی آرام', en: 'Calm teal', owner: 'Ramin', css: 'linear-gradient(150deg,#ECFDF5,#E0F2FE 55%,#A5F3FC)' },
  { id: 'both-love', fa: 'صورتی و آبی ما', en: 'Our pink & blue', owner: 'both', css: 'linear-gradient(130deg,#FFF0F7,#F3E8FF 52%,#E0F2FE)' },
  { id: 'both-sunset', fa: 'غروب دونفره', en: 'Our sunset', owner: 'both', css: 'linear-gradient(150deg,#FFF7ED,#FCE7F3 52%,#E0E7FF)' },
]
export function cardBackground(id?: string): CardBackground {
  return CARD_BACKGROUNDS.find((bg) => bg.id === id) ?? CARD_BACKGROUNDS[4]
}
export function backgroundsFor(owner: StickerOwner): CardBackground[] {
  return CARD_BACKGROUNDS.filter((bg) => bg.owner === owner || bg.owner === 'both')
}

export function makeCustomLoveCard(input: {
  owner: StickerOwner; mood: StickerMood; artId?: string; caption: string
  background: string; author: 'Kimia' | 'Ramin'; now?: Date
}): CustomLoveCard {
  const at = (input.now ?? new Date()).toISOString()
  const caption = input.caption.trim().slice(0, 180)
  return {
    id: `custom-card-${(input.now ?? new Date()).getTime()}-${Math.random().toString(36).slice(2, 9)}`,
    owner: input.owner, mood: input.mood,
    ...(input.artId ? { artId: input.artId } : {}),
    captionFa: caption, captionEn: caption,
    background: input.background, author: input.author,
    createdAt: at, updatedAt: at,
  }
}

export function customCardDef(card: CustomLoveCard): ReadyCard {
  return {
    id: card.id, owner: card.owner, mood: (card.mood as StickerMood) || 'heart',
    category: 'romantic', emoji: '💗',
    labelFa: 'کارت ساخته‌ی ما', labelEn: 'Our handmade card',
    captionFa: card.captionFa, captionEn: card.captionEn || card.captionFa,
  }
}
