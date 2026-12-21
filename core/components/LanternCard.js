Kimia.define("components/LanternCard", (exports, get, session) => {
"use strict";

// 1.1.0.51 — «فانوس دلتنگی» watercolor card (Kimiya): a love card
// arrives sealed under the moon lantern; tapping opens it (sticker,
// sentence, surprise/date) and the sender's lantern lights up.
// Shared by home and the love-cards tab so both show the same states.
const { LANTERN_CLOSED, LANTERN_LIT } = get("components/lantern-assets")
const { default: StickerSheetCell } = get("components/StickerSheetCell")
const { isCardSealed, isCardSeen } = get("lib/love-cards")

function LanternCard({ card, sheet, profile, tr, language, nameOf, onOpen, compact = false }) {
  if (!card) return null;
  const mine = card.author === profile;
  const sealed = isCardSealed(card, profile);
  const seen = isCardSeen(card);
  const senderName = nameOf(card.author);
  const recipientName = nameOf(card.author === 'Kimia' ? 'Ramin' : 'Kimia');
  const gift = card.gift && card.stickerDef ? card.stickerDef : null;
  const giftLabel = gift ? (language === 'fa' ? gift.labelFa : gift.labelEn) : '';
  const giftCaption = gift ? (language === 'fa' ? gift.captionFa : gift.captionEn) : '';

  const title = mine
    ? seen
      ? tr('فانوس روشن شد؛ ' + recipientName + ' کارتت را دید', 'The lantern lit up; ' + recipientName + ' saw your card')
      : tr('فانوس دلتنگی‌ات در راه است', 'Your longing lantern is on its way')
    : seen
      ? tr('فانوس روشن شد', 'The lantern lit up')
      : tr('فانوس دلتنگی از ' + senderName + ' داری', 'A longing lantern from ' + senderName);
  const hint = mine
    ? seen ? '' : tr('وقتی ' + recipientName + ' بازش کند، فانوس روشن می‌شود', 'It lights up when ' + recipientName + ' opens it')
    : seen ? '' : tr('برای بازکردنش لمس کن', 'Tap to open it');

  const content = !sealed && Dom.element("div", {
    className: "lantern-card-content",
    children: [
      sheet && Number.isInteger(card.cell)
        ? Dom.element(StickerSheetCell, { sheet, cell: card.cell, className: "is-card", label: tr('استیکر کارت عشق', 'Love card sticker') })
        : Dom.element("span", { className: "lantern-card-emoji", "aria-hidden": "true", children: gift?.emoji || card.stickerDef?.emoji || '💗' }),
      card.caption && Dom.element("p", { className: "lantern-card-caption", children: card.caption }),
      gift && Dom.element("p", {
        className: "lantern-card-gift",
        children: [
          Dom.element("span", { "aria-hidden": "true", children: (gift.emoji || '🎁') + ' ' }),
          Dom.element("b", { children: giftLabel }),
          giftCaption && giftCaption !== card.caption
            ? Dom.element("span", { children: ' — ' + giftCaption })
            : null
        ]
      })
    ]
  });

  const body = [
    Dom.element("img", {
      className: "lantern-card-art",
      src: seen ? LANTERN_LIT : LANTERN_CLOSED,
      alt: "",
      "aria-hidden": "true",
      loading: "lazy",
      decoding: "async",
      draggable: false
    }),
    Dom.element("div", {
      className: "lantern-card-text",
      children: [
        Dom.element("strong", { children: title }),
        hint && Dom.element("small", { children: hint })
      ]
    }),
    content
  ];
  const className = "lantern-card" + (compact ? " is-compact" : "") +
    (seen ? " is-lit" : " is-sealed") + (mine ? " is-mine" : " is-theirs");
  if (!mine && !seen && onOpen) {
    return Dom.element("button", {
      type: "button",
      className,
      "aria-label": title + (hint ? '، ' + hint : ''),
      onClick: () => onOpen(card.id),
      children: body
    });
  }
  return Dom.element("article", { className, children: body });
}

Object.assign(exports, { default: LanternCard })
})
