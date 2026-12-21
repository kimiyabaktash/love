Kimia.define("tabs/loveCards/screen", (exports, get, session) => {
"use strict";

// 1.1.0.46 — هدیه‌های عاشقانه: کارت‌ها فقط از آلبوم مشترک استیکر
// تغذیه می‌شوند (کتابخانه قدیمی، ست‌های شماره‌دار، سبک‌ها و
// صندوقچه به خواست کیمیا حذف شدند). کارت‌های قدیمی با قلب دیده
// می‌شوند و داده‌شان دست نخورده می‌ماند.
const { Trash2, Pencil } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: SectionArt } = get("components/SectionArt")
const { default: StickerAlbum } = get("tabs/loveCards/sticker-album")
const { default: StickerSheetCell } = get("components/StickerSheetCell")
const { SHEET_CELLS } = get("lib/sticker-sheets")
const { relativeActivityTime } = get("app/helpers")
const { useModel } = get("tabs/loveCards/model")

function Screen(props) {
  const {
    language, tr, loveTab, setLoveTab, data, setData, profile, setSection, setSyncNotice,
    cardSheets, pickedSheet, setPickedSheetId, pickedCell, setPickedCell,
    stickerCaption, setStickerCaption, sendSheetCard,
    giftStickerId, setGiftStickerId, giftRevealed, setGiftRevealed,
    giftEditMode, setGiftEditMode, giftForm, setGiftForm,
    giftOptionsList, saveGiftOption, deleteGiftOption, restoreGiftDefaults, sendGift
  } = useModel(props);
  const nameOf = owner => owner === 'Kimia'
    ? (globalThis.Couple?.woman ?? tr('کیمیا', 'Kimia'))
    : (globalThis.Couple?.man ?? tr('رامین', 'Ramin'));
  const partnerName = nameOf(profile === 'Kimia' ? 'Ramin' : 'Kimia');
  const sheetOfSend = send => (data.stickerSheets || []).find(sheet => sheet.id === send.sheetId);

  const cardsPanel = Dom.element("div", {
    className: "love-cards-panel",
    children: [
      cardSheets.length === 0
        ? Dom.element("div", {
          className: "sheet-empty",
          children: [
            Dom.element("p", { children: tr('هنوز ستی در آلبوم مشترک نیست؛ اول شیت‌هایتان را بگذارید تا از میانشان کارت بفرستید 💗', 'No sets in the shared album yet; add your sheets first, then send cards from them 💗') }),
            Dom.element("button", {
              type: "button", className: "sheet-save",
              onClick: () => setLoveTab('vault'),
              children: tr('رفتن به آلبوم استیکرها', 'Go to the sticker album')
            })
          ]
        })
        : Dom.element(Dom.group, {
          children: [
            Dom.element("div", {
              className: "sheet-choice-row love-card-set-chips", role: "group",
              "aria-label": tr('انتخاب ست استیکر', 'Choose a sticker set'),
              children: cardSheets.map(sheet => Dom.element("button", {
                type: "button", "aria-pressed": pickedSheet && pickedSheet.id === sheet.id,
                className: "sheet-choice" + (pickedSheet && pickedSheet.id === sheet.id ? " is-active" : ""),
                onClick: () => { setPickedSheetId(sheet.id); setPickedCell(null); },
                children: (sheet.owner === 'Kimia' ? '💗 ' : '💙 ') + sheet.name
              }, sheet.id))
            }),
            pickedSheet && Dom.element("div", {
              className: "sheet-grid love-card-grid",
              children: Array.from({ length: SHEET_CELLS }, (_, cell) => Dom.element("button", {
                type: "button",
                className: "sheet-grid-cell" + (pickedCell === cell ? " is-picked" : ""),
                "aria-pressed": pickedCell === cell,
                "aria-label": pickedSheet.name + ' · ' + tr('استیکر ', 'Sticker ') + (cell + 1),
                onClick: () => setPickedCell(cell),
                children: Dom.element(StickerSheetCell, { sheet: pickedSheet, cell, className: "is-album" })
              }, cell))
            }),
            pickedSheet && pickedCell !== null && Dom.element("div", {
              className: "sheet-send-row love-card-send-row",
              children: [
                Dom.element(StickerSheetCell, { sheet: pickedSheet, cell: pickedCell, className: "is-mood-ticket" }),
                Dom.element("input", {
                  type: "text", value: stickerCaption, maxLength: 140,
                  "aria-label": tr('جمله زیر استیکر', 'Words under the sticker'),
                  placeholder: tr('جمله‌ات رو زیر استیکر بنویس…', 'Write your words under the sticker…'),
                  onChange: e => setStickerCaption(e.target.value.slice(0, 140))
                }),
                Dom.element("button", {
                  type: "button", className: "sheet-save", disabled: !stickerCaption.trim(),
                  onClick: sendSheetCard,
                  children: tr('💗 فرستادن', '💗 Send')
                })
              ]
            })
          ]
        }),
      (data.stickerSends || []).length > 0 && Dom.element("div", {
        className: "sticker-recent",
        children: [
          Dom.element("h5", { children: tr('آخرین کارت‌های عشق', 'Latest love cards') }),
          ...(data.stickerSends || []).slice(0, 3).map(send => {
            const sheet = sheetOfSend(send);
            return Dom.element("p", {
              className: 'sticker-recent-row author-' + send.author.toLowerCase(),
              children: [
                sheet && Number.isInteger(send.cell)
                  ? Dom.element(StickerSheetCell, { sheet, cell: send.cell, className: "is-mood-chip" })
                  : Dom.element("span", { "aria-hidden": "true", children: send.stickerDef?.emoji || '💗' }),
                Dom.element("span", { children: send.caption }),
                Dom.element("small", { children: [nameOf(send.author), " · ", relativeActivityTime(send.createdAt, language)] })
              ]
            }, send.id);
          })
        ]
      })
    ]
  });

  const gift = giftOptionsList.find(o => o.id === giftStickerId) || giftOptionsList[0];
  const giftPanel = Dom.element("div", {
    className: "surprise-card-section",
    children: [
      Dom.element("div", {
        className: "sticker-gift-head",
        children: [
          Dom.element("span", { children: tr('کارت سورپرایز 🎁', 'Surprise card 🎁') }),
          Dom.element("button", {
            type: "button",
            className: 'gift-edit-toggle' + (giftEditMode ? ' active' : ''),
            "aria-pressed": giftEditMode,
            onClick: () => { setGiftEditMode(v => !v); setGiftForm(null); },
            children: ["✏️ ", giftEditMode ? tr('تمام شد', 'Done') : tr('ویرایش گزینه‌ها', 'Edit options')]
          })
        ]
      }),
      giftOptionsList.length === 0
        ? Dom.element("div", {
          className: "gift-empty",
          children: [
            Dom.element("p", { children: tr('همه‌ی گزینه‌ها حذف شده‌اند.', 'All options are deleted.') }),
            Dom.element("button", {
              type: "button", className: "gift-restore", onClick: restoreGiftDefaults,
              children: ["↩️ ", tr('برگرداندن گزینه‌های پیش‌فرض', 'Restore default options')]
            })
          ]
        })
        : Dom.element(Dom.group, {
          children: [
            Dom.element("div", {
              className: "sticker-gift-chooser", role: "group",
              "aria-label": tr('انتخاب کارت سورپرایز', 'Choose the surprise card'),
              children: giftOptionsList.map(st => Dom.element("span", {
                className: 'sticker-gift-chip' + (gift && gift.id === st.id ? ' active' : ''),
                children: [
                  Dom.element("button", {
                    type: "button", className: "sticker-gift-option",
                    "aria-pressed": !!gift && gift.id === st.id,
                    onClick: () => { setGiftStickerId(st.id); setGiftRevealed(false); },
                    children: [st.emoji, " ", language === 'fa' ? st.labelFa : st.labelEn]
                  }),
                  giftEditMode && Dom.element(OverflowMenu, {
                    id: 'gift-' + st.id,
                    label: tr('گزینه‌های این سورپرایز', 'Surprise options'),
                    wrapClassName: "gift-chip-menu",
                    buttonClassName: "gift-chip-action",
                    iconSize: 15,
                    children: close => Dom.element(Dom.group, {
                      children: [
                        Dom.element("button", {
                          type: "button", role: "menuitem",
                          onClick: () => {
                            close();
                            setGiftForm({ id: st.id, emoji: st.emoji, label: language === 'fa' ? st.labelFa : st.labelEn, caption: language === 'fa' ? st.captionFa : st.captionEn });
                          },
                          children: [Dom.element(Pencil, { size: 15 }), tr('ویرایش', 'Edit')]
                        }),
                        Dom.element("button", {
                          type: "button", role: "menuitem", className: "danger",
                          onClick: () => { close(); deleteGiftOption(st.id, st.custom); },
                          children: [Dom.element(Trash2, { size: 15 }), tr('حذف', 'Delete')]
                        })
                      ]
                    })
                  })
                ]
              }, st.id))
            }),
            giftEditMode && Dom.element("div", {
              className: "gift-edit-bar",
              children: [
                Dom.element("button", {
                  type: "button", className: "gift-add",
                  onClick: () => setGiftForm({ id: null, emoji: '🎁💗', label: '', caption: '' }),
                  children: ["＋ ", tr('افزودن سورپرایز', 'Add a surprise')]
                }),
                Dom.element("button", {
                  type: "button", className: "gift-restore", onClick: restoreGiftDefaults,
                  children: ["↩️ ", tr('برگرداندن پیش‌فرض‌ها', 'Restore defaults')]
                })
              ]
            }),
            giftForm && Dom.element("div", {
              className: "gift-form",
              children: [
                Dom.element("label", {
                  children: [tr('ایموجی', 'Emoji'), Dom.element("input", {
                    value: giftForm.emoji, maxLength: 12,
                    onChange: e => setGiftForm({ ...giftForm, emoji: e.target.value }),
                    "aria-label": tr('ایموجی سورپرایز', 'Surprise emoji')
                  })]
                }),
                Dom.element("label", {
                  children: [tr('نام سورپرایز', 'Surprise name'), Dom.element("input", {
                    value: giftForm.label, maxLength: 60,
                    onChange: e => setGiftForm({ ...giftForm, label: e.target.value }),
                    placeholder: tr('مثلاً چای و شعرخوانی دونفره', 'e.g. Tea and poetry together'),
                    "aria-label": tr('نام سورپرایز', 'Surprise name')
                  })]
                }),
                Dom.element("label", {
                  className: "gift-form-caption",
                  children: [tr('متن روی کارت (اختیاری)', 'Card text (optional)'), Dom.element("textarea", {
                    value: giftForm.caption, maxLength: 180, rows: 2,
                    onChange: e => setGiftForm({ ...giftForm, caption: e.target.value }),
                    placeholder: tr('وقتی کارت باز شود چه بنویسد؟', 'What should the opened card say?'),
                    "aria-label": tr('متن روی کارت', 'Card text')
                  })]
                }),
                Dom.element("div", {
                  className: "gift-form-actions",
                  children: [
                    Dom.element("button", { type: "button", className: "gift-save", disabled: !giftForm.label.trim(), onClick: saveGiftOption, children: tr('ذخیره', 'Save') }),
                    Dom.element("button", { type: "button", className: "gift-cancel", onClick: () => setGiftForm(null), children: tr('لغو', 'Cancel') })
                  ]
                })
              ]
            }),
            gift && Dom.element(Dom.group, {
              children: [
                Dom.element("button", {
                  type: "button",
                  className: 'scratch-gift-card' + (giftRevealed ? ' is-revealed' : ''),
                  "aria-expanded": giftRevealed,
                  onClick: () => setGiftRevealed(v => !v),
                  children: [
                    Dom.element("span", { className: "gift-ribbon", "aria-hidden": "true", children: "♡∞" }),
                    Dom.element("small", { children: tr('کارت سورپرایز دونفره', 'A SURPRISE FOR TWO') }),
                    giftRevealed && Dom.element("span", { className: "scratch-gift-emoji", "aria-hidden": "true", children: gift.emoji }),
                    Dom.element("strong", { children: giftRevealed ? (language === 'fa' ? gift.captionFa : gift.captionEn) : tr('یک سورپرایز پنهان برای تو 🎁', 'A hidden surprise for you 🎁') }),
                    Dom.element("em", { children: [tr('برای ' + partnerName, 'For ' + partnerName), giftRevealed ? ' · ' + tr('با عشق، از طرف ' + nameOf(profile), 'with love from ' + nameOf(profile)) : ''] }),
                    Dom.element("span", { className: "scratch-hint", children: giftRevealed ? tr('برای پنهان کردن دوباره لمس کن', 'Tap to hide again') : tr('برای آشکار شدن پیام لمس کن', 'Tap to reveal') })
                  ]
                }),
                giftRevealed && Dom.element("button", {
                  type: "button", className: "sticker-send-gift",
                  onClick: () => sendGift(gift),
                  children: tr('🎁 فرستادن این سورپرایز برای ' + partnerName, '🎁 Send this surprise to ' + partnerName)
                })
              ]
            })
          ]
        })
    ]
  });

  const subtabs = [
    { id: 'cards', label: '💗 ' + tr('کارت‌ها', 'Cards') },
    { id: 'vault', label: '🖼️ ' + tr('استیکرها', 'Stickers') },
    { id: 'gift', label: tr('کارت سورپرایز 🎁', 'Surprise card 🎁') }
  ];
  return Dom.element("section", {
    className: "love-sticker-studio love-cards-studio",
    id: "love-sticker-studio",
    dir: language === 'fa' ? 'rtl' : 'ltr',
    children: [
      Dom.element("div", {
        className: "sticker-studio-heading sticker-studio-heading-compact",
        children: Dom.element("h4", { children: tr('هدیه‌های عاشقانه', 'Love Gifts') })
      }),
      Dom.element(SectionArt, { kind: "gifts" }),
      Dom.element("div", {
        className: "love-subtabs", role: "tablist",
        "aria-label": tr('بخش‌های کارت‌های عشق', 'Love card sections'),
        children: subtabs.map(tab => Dom.element("button", {
          type: "button", role: "tab", "aria-selected": loveTab === tab.id,
          className: 'love-subtab' + (loveTab === tab.id ? ' active' : ''),
          onClick: () => setLoveTab(tab.id),
          children: tab.label
        }, tab.id))
      }),
      loveTab === 'gift' ? giftPanel
        : loveTab === 'vault'
          ? Dom.element(StickerAlbum, { data, setData, profile, tr, setSection, setSyncNotice })
          : cardsPanel
    ]
  });
}

Object.assign(exports, { default: Screen })
})
