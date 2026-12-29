// Sticker choices, gift options and lantern state.
export const STICKERS = [['sticker-ramin-blue.webp', 'استیکر آبی'], ['sticker-ramin-red.webp', 'استیکر قرمز'], ['sticker-ramin-yellow.webp', 'استیکر زرد'],
  ['sticker-ramin-striped.webp', 'استیکر راه‌راه'], ['sticker-ramin-striped-romantic.webp', 'استیکر عاشقانه'], ['sticker-ramin-blue-mood.webp', 'استیکر حال']]
export const GIFTS = [['call', 'تماس تصویری با چای'], ['movie', 'فیلم دیدن هم‌زمان'], ['letter', 'یک نامه‌ی دست‌نویس'], ['song', 'یک آهنگ برای تو'], ['date', 'قرار عاشقانه']]
export const lanternState = card => card.seenAt ? 'lit' : 'sealed'
