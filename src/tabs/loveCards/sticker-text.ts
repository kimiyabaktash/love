import type { StickerDef, StickerOwner } from './sticker-manifest'
import type { StickerTextVersion } from '../../types'

/* Editable text under each love-card sticker.
 *
 * Every edit (and every reset to the original text) is an immutable
 * version record in the shared state. The private Drive sync merges
 * records by id as a union, so simultaneous edits from both phones are
 * both kept; the newest version is the one shown. */

export type StickerSection = StickerOwner

export const STICKER_SECTIONS: { id: StickerSection; fa: string; en: string; emoji: string }[] = [
  { id: 'Kimia', fa: 'کارت‌های کیمیا', en: 'Kimia’s cards', emoji: '🩷' },
  { id: 'Ramin', fa: 'کارت‌های رامین', en: 'Ramin’s cards', emoji: '🩵' },
  { id: 'both', fa: 'کارت‌های مشترک ما', en: 'Our shared cards', emoji: '💗' },
]

export function defaultStickerSection(profile: 'Kimia' | 'Ramin'): StickerSection {
  return profile
}

export function stickersInSection<T extends Pick<StickerDef, 'owner'>>(
  stickers: T[],
  section: StickerSection,
): T[] {
  return stickers.filter((sticker) => sticker.owner === section)
}

export function latestStickerText(
  versions: StickerTextVersion[] | undefined,
  cardId: string,
): StickerTextVersion | undefined {
  return (versions ?? [])
    .filter((version) => version.cardId === cardId)
    .sort((a, b) =>
      String(b.updatedAt).localeCompare(String(a.updatedAt))
      || String(b.createdAt).localeCompare(String(a.createdAt))
      || b.id.localeCompare(a.id))[0]
}

/** Effective card with the newest edited text applied. A reset version
 * (or an empty caption) falls back to the card's original text, so a
 * card never ends up textless by accident. */
export function applyStickerText<T extends StickerDef>(
  card: T,
  versions: StickerTextVersion[] | undefined,
): T {
  const latest = latestStickerText(versions, card.id)
  if (!latest || latest.reset) return card
  const captionFa = latest.captionFa?.trim()
  const captionEn = latest.captionEn?.trim()
  if (!captionFa && !captionEn) return card
  return {
    ...card,
    captionFa: captionFa || card.captionFa,
    captionEn: captionEn || card.captionEn,
  }
}

export function makeStickerTextVersion(
  cardId: string,
  caption: string,
  language: 'fa' | 'en',
  author: 'Kimia' | 'Ramin',
  now = new Date(),
): StickerTextVersion {
  const at = now.toISOString()
  const text = caption.trim().slice(0, 180)
  return {
    id: `${cardId}::${now.getTime()}::${Math.random().toString(36).slice(2, 10)}`,
    cardId,
    ...(language === 'fa' ? { captionFa: text, captionEn: text } : { captionEn: text, captionFa: text }),
    author,
    createdAt: at,
    updatedAt: at,
  }
}

export function makeStickerTextReset(
  cardId: string,
  author: 'Kimia' | 'Ramin',
  now = new Date(),
): StickerTextVersion {
  const at = now.toISOString()
  return {
    id: `${cardId}::reset::${now.getTime()}::${Math.random().toString(36).slice(2, 10)}`,
    cardId,
    reset: true,
    author,
    createdAt: at,
    updatedAt: at,
  }
}
