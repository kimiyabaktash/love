Kimia.define("tabs/loveCards/sticker-text", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.STICKER_SECTIONS = void 0;
exports.applyStickerText = applyStickerText;
exports.defaultStickerSection = defaultStickerSection;
exports.latestStickerText = latestStickerText;
exports.makeStickerTextReset = makeStickerTextReset;
exports.makeStickerTextVersion = makeStickerTextVersion;
exports.stickersInSection = stickersInSection;
/* Editable text under each love-card sticker.
 *
 * Every edit (and every reset to the original text) is an immutable
 * version record in the shared state. The private Drive sync merges
 * records by id as a union, so simultaneous edits from both phones are
 * both kept; the newest version is the one shown. */

const STICKER_SECTIONS = exports.STICKER_SECTIONS = [{
  id: 'Kimia',
  fa: 'کارت‌های کیمیا',
  en: 'Kimia’s cards',
  emoji: '🩷'
}, {
  id: 'Ramin',
  fa: 'کارت‌های رامین',
  en: 'Ramin’s cards',
  emoji: '🩵'
}, {
  id: 'both',
  fa: 'کارت‌های مشترک ما',
  en: 'Our shared cards',
  emoji: '💗'
}];
function defaultStickerSection(profile) {
  return profile;
}
function stickersInSection(stickers, section) {
  return stickers.filter(sticker => sticker.owner === section);
}
function latestStickerText(versions, cardId) {
  return (versions !== null && versions !== void 0 ? versions : []).filter(version => version.cardId === cardId).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)) || String(b.createdAt).localeCompare(String(a.createdAt)) || b.id.localeCompare(a.id))[0];
}

/** Effective card with the newest edited text applied. A reset version
 * (or an empty caption) falls back to the card's original text, so a
 * card never ends up textless by accident. */
function applyStickerText(card, versions) {
  var _latest$captionFa, _latest$captionEn;
  const latest = latestStickerText(versions, card.id);
  if (!latest || latest.reset) return card;
  const captionFa = (_latest$captionFa = latest.captionFa) === null || _latest$captionFa === void 0 ? void 0 : _latest$captionFa.trim();
  const captionEn = (_latest$captionEn = latest.captionEn) === null || _latest$captionEn === void 0 ? void 0 : _latest$captionEn.trim();
  if (!captionFa && !captionEn) return card;
  return {
    ...card,
    captionFa: captionFa || card.captionFa,
    captionEn: captionEn || card.captionEn
  };
}
function makeStickerTextVersion(cardId, caption, language, author, now = new Date()) {
  const at = now.toISOString();
  const text = caption.trim().slice(0, 180);
  return {
    id: `${cardId}::${now.getTime()}::${Math.random().toString(36).slice(2, 10)}`,
    cardId,
    ...(language === 'fa' ? {
      captionFa: text,
      captionEn: text
    } : {
      captionEn: text,
      captionFa: text
    }),
    author,
    createdAt: at,
    updatedAt: at
  };
}
function makeStickerTextReset(cardId, author, now = new Date()) {
  const at = now.toISOString();
  return {
    id: `${cardId}::reset::${now.getTime()}::${Math.random().toString(36).slice(2, 10)}`,
    cardId,
    reset: true,
    author,
    createdAt: at,
    updatedAt: at
  };
}

})
