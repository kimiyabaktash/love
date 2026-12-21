Kimia.define("tabs/loveCards/screen", (exports, get, session) => {
"use strict";

// 1.1.0.51 — «کارت عشق ما + فانوس دلتنگی» (Kimiya): cards and the old
// surprise card merged into one simple flow — sticker, sentence,
// optional hidden surprise, optional date/gift — and the card arrives
// sealed on the partner's home as the watercolor lantern. The shared
// sticker album subtab stays as it was.
// 1.1.0.57 — Kimiya: «توی بخش هدیه ها لازم نیست باشه»: the sticker
// sets section left Love Gifts entirely; sets live only in Settings
// (separate Kimia/Ramin sections, add behind one compact button).
// Choosing a sticker inside the love-card form stays, grouped too.
// Kimiya then asked «به جای استیکرها در هدیه های عاشقانه ساختن هدیه
// تازه بیاد»: the «ساختن هدیه تازه» button now sits at the top of
// the tab where the «استیکرها» subtab was — one place only, the old
// inner create toggle is gone; «فانوس‌های ما» stays separate below.
// 1.1.0.59 — Kimiya: «تب هدیه مثل این بخش باشه ساخت هدیه بره جای
// استیکر و هدیه و کارتها توی همین بخش بمونه مثل تقویم». Love Gifts
// now has two side-by-side subtabs like the calendar: «کارت عشق ما»
// (the lanterns/cards list, default) and «ساختن هدیه تازه» exactly
// where the old «استیکرها» subtab sat, holding only the create
// form. No stickers subtab, no create button in two places, and
// sending a gift returns to the cards subtab.
const { Trash2, Pencil } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: SectionArt } = get("components/SectionArt")
const { default: StickerSheetCell } = get("components/StickerSheetCell")
const { default: LanternCard } = get("components/LanternCard")
const { SHEET_CELLS, groupSheetsByOwner, sheetDisplayName } = get("lib/sticker-sheets")
const { sortCards } = get("lib/love-cards")
const { relativeActivityTime } = get("app/helpers")
const { useModel } = get("tabs/loveCards/model")

function Screen(props) {
  const {
    language, tr, loveTab, setLoveTab, data, setData, profile, setSection, setSyncNotice,
    cardSheets, pickedSheet, setPickedSheetId, pickedCell, setPickedCell,
    stickerCaption, setStickerCaption, canSend, sendCard, openCard, deleteCard,
    giftStickerId, setGiftStickerId,
    hiddenSurprise, setHiddenSurprise,
    giftEditMode, setGiftEditMode, giftForm, setGiftForm,
    giftOptionsList, saveGiftOption, deleteGiftOption, restoreGiftDefaults
  } = useModel(props);
  const nameOf = owner => owner === 'Kimia'
    ? (globalThis.Couple?.woman ?? tr('کیمیا', 'Kimia'))
    : (globalThis.Couple?.man ?? tr('رامین', 'Ramin'));
  const partnerName = nameOf(profile === 'Kimia' ? 'Ramin' : 'Kimia');
  const sheetOfSend = send => (data.stickerSheets || []).find(sheet => sheet.id === send.sheetId);
  const cards = sortCards(data.stickerSends);

  const giftEditor = Dom.element(Dom.group, {
    children: [
      Dom.element("div", {
        className: "sticker-gift-head",
        children: [
          Dom.element("span", { children: tr('یک قرار یا هدیه هم رویش بگذار؟ (اختیاری)', 'Add a date or gift too? (optional)') }),
          Dom.element("button", {
            type: "button",
            className: 'gift-edit-toggle' + (giftEditMode ? ' active' : ''),
            "aria-pressed": giftEditMode,
            onClick: () => { setGiftEditMode(v => !v); setGiftForm(null); },
            children: [giftEditMode ? tr('تمام شد', 'Done') : tr('ویرایش گزینه‌ها', 'Edit options')]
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
              children: [tr('برگرداندن گزینه‌های پیش‌فرض', 'Restore default options')]
            })
          ]
        })
        : Dom.element("div", {
          className: "sticker-gift-chooser", role: "group",
          "aria-label": tr('انتخاب قرار یا هدیه', 'Choose a date or gift'),
          children: [
            Dom.element("span", {
              className: 'sticker-gift-chip' + (giftStickerId === null ? ' active' : ''),
              children: Dom.element("button", {
                type: "button", className: "sticker-gift-option",
                "aria-pressed": giftStickerId === null,
                onClick: () => setGiftStickerId(null),
                children: tr('بدون قرار', 'No date')
              })
            }, 'none'),
            ...giftOptionsList.map(st => Dom.element("span", {
              className: 'sticker-gift-chip' + (giftStickerId === st.id ? ' active' : ''),
              children: [
                Dom.element("button", {
                  type: "button", className: "sticker-gift-option",
                  "aria-pressed": giftStickerId === st.id,
                  onClick: () => setGiftStickerId(giftStickerId === st.id ? null : st.id),
                  children: language === 'fa' ? st.labelFa : st.labelEn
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
                          setGiftForm({ id: st.id, label: language === 'fa' ? st.labelFa : st.labelEn, caption: language === 'fa' ? st.captionFa : st.captionEn });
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
          ]
        }),
      giftEditMode && Dom.element("div", {
        className: "gift-edit-bar",
        children: [
          Dom.element("button", {
            type: "button", className: "gift-add",
            onClick: () => setGiftForm({ id: null, label: '', caption: '' }),
            children: [tr('افزودن سورپرایز', 'Add a surprise')]
          }),
          Dom.element("button", {
            type: "button", className: "gift-restore", onClick: restoreGiftDefaults,
            children: [tr('برگرداندن پیش‌فرض‌ها', 'Restore defaults')]
          })
        ]
      }),
      giftForm && Dom.element("div", {
        className: "gift-form",
        children: [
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
      })
    ]
  });

  const activeTab = loveTab === 'create' ? 'create' : 'cards';
  const createPanel = Dom.element("div", {
    className: "love-cards-panel",
    children: [
      Dom.element("section", {
        className: "love-create-section",
        "aria-label": tr('ساختن هدیه تازه', 'Create a new gift'),
        children: [
          Dom.element("div", {
            className: "love-create-panel",
            children: [
      Dom.element(Dom.group, {
          children: [
            // 1.1.0.56 — set choice is two separate sections too:
            // «ست‌های کیمیا» and «ست‌های رامین», never mixed chips.
            ...groupSheetsByOwner(cardSheets).map(({ owner, sheets: own }) =>
              Dom.element("section", {
                className: "sheet-group sheet-group-" + owner.toLowerCase() + " love-card-set-group",
                "aria-label": tr('ست‌های ', 'Sets of ') + nameOf(owner),
                children: [
                  Dom.element("h5", { children: tr('ست‌های ', 'Sets of ') + nameOf(owner) }),
                  own.length
                    ? Dom.element("div", {
                      className: "sheet-choice-row love-card-set-chips", role: "group",
                      "aria-label": tr('انتخاب ست استیکر ', 'Choose a sticker set of ') + nameOf(owner),
                      children: own.map(sheet => Dom.element("button", {
                        type: "button", "aria-pressed": pickedSheet && pickedSheet.id === sheet.id,
                        className: "sheet-choice sheet-choice-" + owner.toLowerCase() + (pickedSheet && pickedSheet.id === sheet.id ? " is-active" : ""),
                        onClick: () => { setPickedSheetId(sheet.id); setPickedCell(null); },
                        children: sheetDisplayName(data.stickerSheets, sheet, nameOf(sheet.owner), language)
                      }, sheet.id))
                    })
                    : Dom.element("div", {
                      className: "sheet-empty sheet-group-empty",
                      children: [
                        Dom.element("p", { children: tr('هنوز ستی برای ' + nameOf(owner) + ' نیست؛ افزودن ست در تنظیمات، بخش «استیکرها» است.', 'No sets for ' + nameOf(owner) + ' yet; adding sets lives in Settings, under Stickers.') }),
                        Dom.element("button", {
                          type: "button", className: "sheet-save",
                          onClick: () => setSection('settings'),
                          children: tr('رفتن به تنظیمات', 'Go to Settings')
                        })
                      ]
                    })
                ]
              }, owner)),
            pickedSheet && Dom.element("div", {
              className: "sheet-grid love-card-grid",
              children: Array.from({ length: SHEET_CELLS }, (_, cell) => Dom.element("button", {
                type: "button",
                className: "sheet-grid-cell" + (pickedCell === cell ? " is-picked" : ""),
                "aria-pressed": pickedCell === cell,
                "aria-label": sheetDisplayName(data.stickerSheets, pickedSheet, nameOf(pickedSheet.owner), language) + ' · ' + tr('استیکر ', 'Sticker ') + (cell + 1),
                onClick: () => setPickedCell(cell),
                children: Dom.element(StickerSheetCell, { sheet: pickedSheet, cell, className: "is-album" })
              }, cell))
            }),
            pickedSheet && pickedCell !== null && Dom.element(Dom.group, {
              children: [
                Dom.element("div", {
                  className: "sheet-send-row love-card-send-row",
                  children: [
                    Dom.element(StickerSheetCell, { sheet: pickedSheet, cell: pickedCell, className: "is-mood-ticket" }),
                    Dom.element("input", {
                      type: "text", value: stickerCaption, maxLength: 140,
                      "aria-label": tr('جمله زیر استیکر', 'Words under the sticker'),
                      placeholder: tr('جمله‌ات رو زیر استیکر بنویس…', 'Write your words under the sticker…'),
                      onChange: e => setStickerCaption(e.target.value.slice(0, 140))
                    })
                  ]
                }),
                Dom.element("label", {
                  className: "love-card-hidden-toggle",
                  children: [
                    Dom.element("span", {
                      children: [
                        Dom.element("b", { children: tr('سورپرایز پنهان باشد؟', 'Keep it a hidden surprise?') }),
                        Dom.element("small", { children: tr('اول فانوس بسته می‌رسد، با لمس باز می‌شود', 'It arrives as a sealed lantern and opens with a tap') })
                      ]
                    }),
                    Dom.element("input", {
                      type: "checkbox", checked: hiddenSurprise,
                      "aria-label": tr('سورپرایز پنهان باشد؟', 'Keep it a hidden surprise?'),
                      onChange: e => setHiddenSurprise(e.target.checked)
                    }),
                    Dom.element("span", { className: "love-card-switch", "aria-hidden": "true" })
                  ]
                }),
                giftEditor,
                Dom.element("button", {
                  type: "button", className: "sheet-save love-card-send",
                  disabled: !canSend,
                  onClick: sendCard,
                  children: tr('فرستادن فانوس برای ' + partnerName, 'Send the lantern to ' + partnerName)
                })
              ]
            })
          ]
        })
            ]
          })
        ]
      })
    ]
  });

  const lanternPanel = Dom.element("div", {
    className: "love-cards-panel",
    children: [
      Dom.element("section", {
        className: "love-lantern-list-section",
        "aria-label": tr('فانوس‌های ما', 'Our lanterns'),
        children: [
          Dom.element("h5", { className: "love-lantern-list-title", children: tr('فانوس‌های ما', 'Our lanterns') }),
          cards.length > 0
            ? Dom.element("div", {
        className: "sticker-recent love-card-list",
        children: [
          ...cards.slice(0, 12).map(send => Dom.element("div", {
            className: "love-card-item",
            id: 'love-card-item-' + send.id,
            children: [
              Dom.element(LanternCard, {
                card: send, sheet: sheetOfSend(send), profile, tr, language, nameOf,
                onOpen: openCard, compact: true
              }),
              Dom.element("div", {
                className: "love-card-item-meta",
                children: [
                  Dom.element("small", { children: [nameOf(send.author), " · ", relativeActivityTime(send.createdAt, language)] }),
                  Dom.element(OverflowMenu, {
                    id: 'love-card-' + send.id,
                    label: tr('گزینه‌های کارت', 'Card options'),
                    wrapClassName: "love-card-menu",
                    buttonClassName: "gift-chip-action",
                    iconSize: 15,
                    children: close => Dom.element("button", {
                      type: "button", role: "menuitem", className: "danger",
                      onClick: () => { close(); deleteCard(send.id); },
                      children: [Dom.element(Trash2, { size: 15 }), tr('حذف کارت', 'Delete card')]
                    })
                  })
                ]
              })
            ]
          }, send.id))
        ]
      })
            : Dom.element("p", {
              className: "love-lantern-empty",
              children: tr('هنوز فانوسی میان ما روشن نشده؛ اولین هدیه را در زیرتب «ساختن هدیه تازه» بساز تا دل همدلت روشن شود.', 'No lantern has lit between you yet; create the first gift in the Create a new gift subtab.')
            })
        ]
      })
    ]
  });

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
        className: "love-subtabs",
        role: "tablist",
        "aria-label": tr('انتخاب بخش هدیه‌ها', 'Choose a gifts section'),
        children: [
          Dom.element("button", {
            type: "button", role: "tab",
            "aria-selected": activeTab === 'cards',
            className: activeTab === 'cards' ? 'active' : '',
            onClick: () => setLoveTab('cards'),
            children: tr('کارت عشق ما', 'Our love card')
          }),
          Dom.element("button", {
            type: "button", role: "tab",
            "aria-selected": activeTab === 'create',
            className: activeTab === 'create' ? 'active' : '',
            onClick: () => setLoveTab('create'),
            children: tr('ساختن هدیه تازه', 'Create a new gift')
          })
        ]
      }),
      activeTab === 'create' ? createPanel : lanternPanel
    ]
  });
}

Object.assign(exports, { default: Screen })
})
