Kimia.define("tabs/loveCards/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = LoveCardsTab;
var _SectionArt = _interopRequireDefault(get("components/SectionArt"));
var _model = get("tabs/loveCards/model");
var _helpers = get("app/helpers");
var _loveCards = get("tabs/loveCards/love-cards");
var _stickerText = get("tabs/loveCards/sticker-text");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function LoveCardsTab(props) {
  var _data$stickerSends, _data$stickerSends2, _data$savedCardTexts;
  const {
    setSection,
    language,
    profile,
    tr,
    data,
    loveTab,
    setLoveTab,
    builderOpen,
    setBuilderOpen,
    builderOwner,
    setBuilderOwner,
    builderMood,
    setBuilderMood,
    builderText,
    setBuilderText,
    builderBackground,
    setBuilderBackground,
    selectedStickerId,
    setSelectedStickerId,
    stickerCaption,
    setStickerCaption,
    giftStickerId,
    setGiftStickerId,
    giftRevealed,
    setGiftRevealed,
    giftEditMode,
    setGiftEditMode,
    giftForm,
    setGiftForm,
    stickerFavorites,
    setStickerFavorites,
    vaultUrls,
    stickerSection,
    setStickerSection,
    vaultNotice,
    vaultBusy,
    stickerRecent,
    allStickers,
    stickerDef,
    giftOptionsList,
    saveGiftOption,
    deleteGiftOption,
    restoreGiftDefaults,
    vaultCount,
    hasKimiaArt,
    hasRaminArt,
    sectionSender,
    stickerArtIdFor,
    stickerArtUrlFor,
    renderKimiaArtPicker,
    renderRaminArtPicker,
    renderStickerSyncStatus,
    renderStickerSyncBadge,
    openStickerTextEditor,
    renderStickerTextEditor,
    handleVaultImport,
    handleVaultExport,
    handleVaultDelete,
    sendSticker,
    builderArtId,
    builderCaption,
    saveBuilderCard,
    resetBuilder,
    saveBuilderText,
    setSyncNotice
  } = (0, _model.useModel)(props);
  return (0, _jsxRuntime.jsxs)("section", {
    className: "love-sticker-studio love-cards-studio",
    id: "love-sticker-studio",
    dir: language === 'fa' ? 'rtl' : 'ltr',
    children: [(0, _jsxRuntime.jsx)("div", {
      className: "sticker-studio-heading sticker-studio-heading-compact",
      children: (0, _jsxRuntime.jsx)("h4", {
        children: tr('هدیه‌های عاشقانه', 'Love Gifts')
      })
    }), (0, _jsxRuntime.jsx)(_SectionArt.default, {
      kind: "gifts"
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "love-subtabs",
      role: "tablist",
      "aria-label": tr('بخش‌های کارت‌های عشق', 'Love card sections'),
      children: [(0, _jsxRuntime.jsxs)("button", {
        type: "button",
        role: "tab",
        "aria-selected": loveTab === 'cards',
        className: 'love-subtab' + (loveTab === 'cards' ? ' active' : ''),
        onClick: () => setLoveTab('cards'),
        children: ["\uD83D\uDC97 ", tr('کارت‌ها', 'Cards')]
      }), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        role: "tab",
        "aria-selected": loveTab === 'vault',
        className: 'love-subtab' + (loveTab === 'vault' ? ' active' : ''),
        onClick: () => setLoveTab('vault'),
        children: ["\uD83D\uDD12 ", tr('استیکرها', 'Stickers')]
      }), (0, _jsxRuntime.jsx)("button", {
        type: "button",
        role: "tab",
        "aria-selected": loveTab === 'gift',
        className: 'love-subtab' + (loveTab === 'gift' ? ' active' : ''),
        onClick: () => setLoveTab('gift'),
        children: tr('کارت سورپرایز 🎁', 'Surprise card 🎁')
      })]
    }), loveTab === 'gift' && (0, _jsxRuntime.jsx)("div", {
      className: "surprise-card-section",
      children: (_giftOptionsList$find => {
        const gift = (_giftOptionsList$find = giftOptionsList.find(o => o.id === giftStickerId)) !== null && _giftOptionsList$find !== void 0 ? _giftOptionsList$find : giftOptionsList[0];
        return (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
          children: [(0, _jsxRuntime.jsxs)("div", {
            className: "sticker-gift-head",
            children: [(0, _jsxRuntime.jsx)("span", {
              children: tr('کارت سورپرایز 🎁', 'Surprise card 🎁')
            }), (0, _jsxRuntime.jsxs)("button", {
              type: "button",
              className: 'gift-edit-toggle' + (giftEditMode ? ' active' : ''),
              "aria-pressed": giftEditMode,
              onClick: () => {
                setGiftEditMode(v => !v);
                setGiftForm(null);
              },
              children: ["\u270F\uFE0F ", giftEditMode ? tr('تمام شد', 'Done') : tr('ویرایش گزینه‌ها', 'Edit options')]
            })]
          }), giftOptionsList.length === 0 ? (0, _jsxRuntime.jsxs)("div", {
            className: "gift-empty",
            children: [(0, _jsxRuntime.jsx)("p", {
              children: tr('همه‌ی گزینه‌ها حذف شده‌اند.', 'All options are deleted.')
            }), (0, _jsxRuntime.jsxs)("button", {
              type: "button",
              className: "gift-restore",
              onClick: restoreGiftDefaults,
              children: ["\u21A9\uFE0F ", tr('برگرداندن گزینه‌های پیش‌فرض', 'Restore default options')]
            })]
          }) : (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
            children: [(0, _jsxRuntime.jsx)("div", {
              className: "sticker-gift-chooser",
              role: "group",
              "aria-label": tr('انتخاب کارت سورپرایز', 'Choose the surprise card'),
              children: giftOptionsList.map(st => (0, _jsxRuntime.jsxs)("span", {
                className: 'sticker-gift-chip' + (gift && gift.id === st.id ? ' active' : ''),
                children: [(0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  className: "sticker-gift-option",
                  "aria-pressed": !!gift && gift.id === st.id,
                  onClick: () => {
                    setGiftStickerId(st.id);
                    setGiftRevealed(false);
                  },
                  children: [st.emoji, " ", language === 'fa' ? st.labelFa : st.labelEn]
                }), giftEditMode && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                  children: [(0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    className: "gift-chip-action",
                    "aria-label": tr('ویرایش ', 'Edit ') + (language === 'fa' ? st.labelFa : st.labelEn),
                    onClick: () => setGiftForm({
                      id: st.id,
                      emoji: st.emoji,
                      label: language === 'fa' ? st.labelFa : st.labelEn,
                      caption: language === 'fa' ? st.captionFa : st.captionEn
                    }),
                    children: "\u270F\uFE0F"
                  }), (0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    className: "gift-chip-action",
                    "aria-label": tr('حذف ', 'Delete ') + (language === 'fa' ? st.labelFa : st.labelEn),
                    onClick: () => deleteGiftOption(st.id, st.custom),
                    children: "\uD83D\uDDD1\uFE0F"
                  })]
                })]
              }, st.id))
            }), giftEditMode && (0, _jsxRuntime.jsxs)("div", {
              className: "gift-edit-bar",
              children: [(0, _jsxRuntime.jsxs)("button", {
                type: "button",
                className: "gift-add",
                onClick: () => setGiftForm({
                  id: null,
                  emoji: '🎁💗',
                  label: '',
                  caption: ''
                }),
                children: ["\uFF0B ", tr('افزودن سورپرایز', 'Add a surprise')]
              }), (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                className: "gift-restore",
                onClick: restoreGiftDefaults,
                children: ["\u21A9\uFE0F ", tr('برگرداندن پیش‌فرض‌ها', 'Restore defaults')]
              })]
            }), giftForm && (0, _jsxRuntime.jsxs)("div", {
              className: "gift-form",
              children: [(0, _jsxRuntime.jsxs)("label", {
                children: [tr('ایموجی', 'Emoji'), (0, _jsxRuntime.jsx)("input", {
                  value: giftForm.emoji,
                  maxLength: 12,
                  onChange: e => setGiftForm({
                    ...giftForm,
                    emoji: e.target.value
                  }),
                  "aria-label": tr('ایموجی سورپرایز', 'Surprise emoji')
                })]
              }), (0, _jsxRuntime.jsxs)("label", {
                children: [tr('نام سورپرایز', 'Surprise name'), (0, _jsxRuntime.jsx)("input", {
                  value: giftForm.label,
                  maxLength: 60,
                  onChange: e => setGiftForm({
                    ...giftForm,
                    label: e.target.value
                  }),
                  placeholder: tr('مثلاً چای و شعرخوانی دونفره', 'e.g. Tea and poetry together'),
                  "aria-label": tr('نام سورپرایز', 'Surprise name')
                })]
              }), (0, _jsxRuntime.jsxs)("label", {
                className: "gift-form-caption",
                children: [tr('متن روی کارت (اختیاری)', 'Card text (optional)'), (0, _jsxRuntime.jsx)("textarea", {
                  value: giftForm.caption,
                  maxLength: 180,
                  rows: 2,
                  onChange: e => setGiftForm({
                    ...giftForm,
                    caption: e.target.value
                  }),
                  placeholder: tr('وقتی کارت باز شود چه بنویسد؟', 'What should the opened card say?'),
                  "aria-label": tr('متن روی کارت', 'Card text')
                })]
              }), (0, _jsxRuntime.jsxs)("div", {
                className: "gift-form-actions",
                children: [(0, _jsxRuntime.jsx)("button", {
                  type: "button",
                  className: "gift-save",
                  disabled: !giftForm.label.trim(),
                  onClick: saveGiftOption,
                  children: tr('ذخیره', 'Save')
                }), (0, _jsxRuntime.jsx)("button", {
                  type: "button",
                  className: "gift-cancel",
                  onClick: () => setGiftForm(null),
                  children: tr('لغو', 'Cancel')
                })]
              })]
            }), gift && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
              children: [(0, _jsxRuntime.jsxs)("button", {
                type: "button",
                className: 'scratch-gift-card' + (giftRevealed ? ' is-revealed' : ''),
                "aria-expanded": giftRevealed,
                onClick: () => setGiftRevealed(v => !v),
                children: [(0, _jsxRuntime.jsx)("span", {
                  className: "gift-ribbon",
                  "aria-hidden": "true",
                  children: "\u2661\u221E"
                }), (0, _jsxRuntime.jsx)("small", {
                  children: tr('کارت سورپرایز دونفره', 'A SURPRISE FOR TWO')
                }), giftRevealed && stickerArtUrlFor(gift, profile) && (0, _jsxRuntime.jsx)("img", {
                  className: "scratch-gift-img",
                  src: stickerArtUrlFor(gift, profile),
                  alt: language === 'fa' ? gift.labelFa : gift.labelEn
                }), (0, _jsxRuntime.jsx)("strong", {
                  children: giftRevealed ? language === 'fa' ? gift.captionFa : gift.captionEn : tr('یک سورپرایز پنهان برای تو 🎁', 'A hidden surprise for you 🎁')
                }), (0, _jsxRuntime.jsxs)("em", {
                  children: [tr(profile === 'Kimia' ? 'برای رامین' : 'برای کیمیا', profile === 'Kimia' ? 'For Ramin' : 'For Kimia'), giftRevealed ? ' · ' + tr('با عشق، از طرف ' + (profile === 'Kimia' ? 'کیمیا' : 'رامین'), 'with love from ' + (profile === 'Kimia' ? 'Kimia' : 'Ramin')) : '']
                }), (0, _jsxRuntime.jsx)("span", {
                  className: "scratch-hint",
                  children: giftRevealed ? tr('برای پنهان کردن دوباره لمس کن', 'Tap to hide again') : tr('برای آشکار شدن پیام لمس کن', 'Tap to reveal')
                })]
              }), giftRevealed && (0, _jsxRuntime.jsx)("button", {
                type: "button",
                className: "sticker-send-gift",
                onClick: () => sendSticker(gift.id, language === 'fa' ? gift.captionFa : gift.captionEn, true),
                children: tr('🎁 فرستادن این سورپرایز برای ' + (profile === 'Kimia' ? 'رامین' : 'کیمیا'), '🎁 Send this surprise to ' + (profile === 'Kimia' ? 'Ramin' : 'Kimia'))
              })]
            })]
          })]
        });
      })()
    }), loveTab === 'vault' && (0, _jsxRuntime.jsxs)("div", {
      className: "sticker-vault",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "sticker-vault-head",
        children: [(0, _jsxRuntime.jsxs)("strong", {
          children: ["\uD83D\uDD12 ", tr('صندوقچه‌ی خصوصی استیکرها', 'Private sticker vault')]
        }), (0, _jsxRuntime.jsx)("span", {
          children: vaultCount ? tr(`${vaultCount.toLocaleString('fa-IR')} استیکر روی این گوشی`, `${vaultCount} stickers on this phone`) : tr('هنوز استیکری روی این گوشی نیست', 'No stickers on this phone yet')
        })]
      }), (0, _jsxRuntime.jsx)("p", {
        children: tr('پک خصوصی استیکرها را فقط یک بار روی یک گوشی وارد کن؛ بعد از آن، استیکرها از فضای خصوصی مشترک خودکار و امن به گوشی همسرت می‌رسند و او لازم نیست فایل پک را وارد کند. هیچ تصویری وارد سایت یا فضای عمومی نمی‌شود. اگر اتصال خصوصی هنوز فعال نیست، استیکرها روی همین گوشی امن می‌مانند و پس از اتصال، بارگذاری خودکار ادامه پیدا می‌کند.', 'Import the private sticker pack once on one phone; after that, stickers reach your partner automatically and safely through your private shared space, with no pack import needed. No image ever enters the public site. If the private connection is not active yet, stickers stay safe on this phone and upload automatically once connected.')
      }), renderStickerSyncStatus(), (0, _jsxRuntime.jsx)("p", {
        className: "sticker-vault-steps",
        children: tr('اگر همگام‌سازی کامل نشد، صاحب اسکریپت گوگل فقط یک بار کد تازه‌ی docs/apps-script/Code.gs را جایگزین کند و بعد Deploy ← Manage deployments ← Edit ← Version: New version را بزند. آدرس و کلید عوض نمی‌شوند؛ بعد «تلاش دوباره» را بزن.', 'If sync does not finish, the Google script owner replaces the code with the new docs/apps-script/Code.gs once, then chooses Deploy ← Manage deployments ← Edit ← Version: New version. The address and key stay the same; then tap Retry.')
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "sticker-vault-actions",
        children: [(0, _jsxRuntime.jsxs)("label", {
          className: "sticker-vault-btn",
          children: [vaultBusy ? tr('در حال انجام…', 'Working…') : tr('📦 انتخاب فایل پک', '📦 Choose pack file'), (0, _jsxRuntime.jsx)("input", {
            type: "file",
            accept: ".zip,application/zip",
            disabled: vaultBusy,
            onChange: e => {
              void handleVaultImport(e.target.files, 'pack');
              e.currentTarget.value = '';
            }
          })]
        }), (0, _jsxRuntime.jsxs)("label", {
          className: "sticker-vault-btn soft",
          children: [tr('🖼️ انتخاب عکس‌ها', '🖼️ Choose images'), (0, _jsxRuntime.jsx)("input", {
            type: "file",
            accept: "image/*",
            multiple: true,
            disabled: vaultBusy,
            onChange: e => {
              void handleVaultImport(e.target.files, 'images');
              e.currentTarget.value = '';
            }
          })]
        }), (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "sticker-vault-btn soft",
          disabled: vaultBusy || !vaultCount,
          onClick: () => void handleVaultExport(),
          children: tr('ساختن پشتیبان خصوصی پک', 'Export private backup pack')
        })]
      }), vaultNotice && (0, _jsxRuntime.jsx)("p", {
        className: "sticker-vault-notice",
        role: "status",
        children: vaultNotice
      }), renderKimiaArtPicker(), renderRaminArtPicker()]
    }), loveTab === 'cards' && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
      children: [(0, _jsxRuntime.jsx)("div", {
        className: "sticker-section-tabs",
        role: "tablist",
        "aria-label": tr('بخش فرستنده‌ی کارت‌ها', 'Card sender sections'),
        children: _stickerText.STICKER_SECTIONS.map(sec => (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          role: "tab",
          "aria-selected": stickerSection === sec.id,
          className: 'sticker-section-tab section-' + sec.id.toLowerCase() + (stickerSection === sec.id ? ' active' : ''),
          onClick: () => {
            setStickerSection(sec.id);
            setSelectedStickerId(null);
          },
          children: [sec.emoji, " ", language === 'fa' ? sec.fa : sec.en]
        }, sec.id))
      }), renderStickerSyncBadge(), stickerSection === 'both' && (0, _jsxRuntime.jsx)("p", {
        className: "sticker-shared-note",
        children: tr('💗 استیکر دونفره بعداً ساخته می‌شود.', '💗 The couple sticker will be made later.')
      }), stickerSection === 'Kimia' || stickerSection === 'both' && profile === 'Kimia' ? hasKimiaArt ? renderKimiaArtPicker() : (0, _jsxRuntime.jsxs)("div", {
        className: "sticker-art-import-hint",
        children: [(0, _jsxRuntime.jsx)("span", {
          children: tr('استیکرهای کیمیا هنوز نرسیده‌اند.', 'Kimia’s stickers have not arrived yet.')
        }), (0, _jsxRuntime.jsx)("button", {
          type: "button",
          onClick: () => setLoveTab('vault'),
          children: tr('تب استیکرها', 'Stickers tab')
        })]
      }) : null, stickerSection === 'Ramin' || stickerSection === 'both' && profile === 'Ramin' ? hasRaminArt ? renderRaminArtPicker() : (0, _jsxRuntime.jsx)("div", {
        className: "sticker-art-import-hint sticker-art-import-hint-ramin",
        children: (0, _jsxRuntime.jsx)("span", {
          children: tr('استیکرهای رامین هنوز نرسیده‌اند.', 'Ramin’s stickers have not arrived yet.')
        })
      }) : null, renderStickerTextEditor(), (() => {
        const favChips = stickerFavorites.map(id => stickerDef(id)).filter(st => !!st).slice(0, 8);
        const recentChips = stickerRecent.map(id => stickerDef(id)).filter(st => !!st).slice(0, 6);
        return favChips.length || recentChips.length ? (0, _jsxRuntime.jsxs)("div", {
          className: "ready-card-rows",
          children: [favChips.length > 0 && (0, _jsxRuntime.jsxs)("div", {
            className: "ready-card-row",
            children: [(0, _jsxRuntime.jsxs)("small", {
              children: ["\u2B50 ", tr('علاقه‌مندی‌های ما', 'Our favorites')]
            }), (0, _jsxRuntime.jsx)("div", {
              children: favChips.map(st => (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                "aria-label": language === 'fa' ? st.captionFa : st.captionEn,
                onClick: () => {
                  setStickerSection(st.owner);
                  setSelectedStickerId(st.id);
                  setStickerCaption(language === 'fa' ? st.captionFa : st.captionEn);
                },
                children: [st.emoji, " ", language === 'fa' ? st.captionFa : st.captionEn]
              }, st.id))
            })]
          }), recentChips.length > 0 && (0, _jsxRuntime.jsxs)("div", {
            className: "ready-card-row",
            children: [(0, _jsxRuntime.jsxs)("small", {
              children: ["\uD83D\uDD58 ", tr('تازه استفاده‌شده', 'Recently used')]
            }), (0, _jsxRuntime.jsx)("div", {
              children: recentChips.map(st => (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                "aria-label": language === 'fa' ? st.captionFa : st.captionEn,
                onClick: () => {
                  setStickerSection(st.owner);
                  setSelectedStickerId(st.id);
                  setStickerCaption(language === 'fa' ? st.captionFa : st.captionEn);
                },
                children: [st.emoji, " ", language === 'fa' ? st.captionFa : st.captionEn]
              }, st.id))
            })]
          })]
        }) : null;
      })(), (_data$customLoveCards => {
        const readyIds = new Set((0, _loveCards.readyCardsInSection)(stickerSection).map(c => c.id));
        const customIds = new Set(((_data$customLoveCards = data.customLoveCards) !== null && _data$customLoveCards !== void 0 ? _data$customLoveCards : []).filter(c => c.owner === stickerSection).map(c => c.id));
        const visible = (0, _stickerText.stickersInSection)(allStickers, stickerSection).filter(st => readyIds.has(st.id) || customIds.has(st.id));
        return visible.length ? (0, _jsxRuntime.jsx)("div", {
          className: "sticker-grid",
          children: visible.map(st => {
            const fav = stickerFavorites.includes(st.id);
            const artUrl = stickerArtUrlFor(st, sectionSender(stickerSection));
            return (0, _jsxRuntime.jsxs)("div", {
              className: 'sticker-tile owner-' + st.owner.toLowerCase() + (artUrl ? ' has-sticker' : '') + (selectedStickerId === st.id ? ' selected' : ''),
              children: [(0, _jsxRuntime.jsxs)("button", {
                type: "button",
                className: "sticker-tile-main",
                "aria-pressed": selectedStickerId === st.id,
                "aria-label": (language === 'fa' ? st.labelFa : st.labelEn) + ' — ' + tr('انتخاب برای فرستادن', 'select to send'),
                onClick: () => {
                  setSelectedStickerId(st.id);
                  setStickerCaption(language === 'fa' ? st.captionFa : st.captionEn);
                },
                children: [artUrl ? (0, _jsxRuntime.jsx)("img", {
                  className: "sticker-tile-img",
                  src: artUrl,
                  alt: language === 'fa' ? st.labelFa : st.labelEn
                }) : (0, _jsxRuntime.jsx)("span", {
                  className: "sticker-tile-emoji",
                  "aria-hidden": "true",
                  children: st.emoji
                }), (0, _jsxRuntime.jsx)("small", {
                  className: "sticker-tile-caption",
                  children: language === 'fa' ? st.captionFa : st.captionEn
                })]
              }), (0, _jsxRuntime.jsx)("button", {
                type: "button",
                className: "sticker-edit-text",
                "aria-label": tr('ویرایش متن زیر استیکر ', 'Edit text under sticker ') + (language === 'fa' ? st.labelFa : st.labelEn),
                title: tr('ویرایش متن زیر استیکر', 'Edit text under sticker'),
                onClick: () => openStickerTextEditor(st),
                children: "\u270F\uFE0F"
              }), (0, _jsxRuntime.jsx)("button", {
                type: "button",
                className: 'sticker-fav' + (fav ? ' active' : ''),
                "aria-pressed": fav,
                "aria-label": tr(fav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها', fav ? 'Remove from favorites' : 'Add to favorites'),
                onClick: () => setStickerFavorites(old => fav ? old.filter(id => id !== st.id) : [...old, st.id]),
                children: fav ? '⭐' : '☆'
              })]
            }, st.id);
          })
        }) : (0, _jsxRuntime.jsx)("p", {
          className: "sticker-empty",
          children: tr('هنوز کارتی نیست؛ با «ساخت کارت تازه» بساز ✨', 'No cards yet; make one with “Make a new card” ✨')
        });
      })(), selectedStickerId && (() => {
        const st = stickerDef(selectedStickerId);
        if (!st) return null;
        const artId = stickerArtIdFor(st, st.owner === 'both' ? profile : st.owner);
        const artUrl = artId ? vaultUrls[artId] : undefined;
        return (0, _jsxRuntime.jsxs)("div", {
          className: "sticker-composer",
          children: [(0, _jsxRuntime.jsx)("div", {
            className: "sticker-composer-head",
            children: (0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "sticker-composer-close",
              "aria-label": tr('بستن', 'Close'),
              onClick: () => setSelectedStickerId(null),
              children: "\xD7"
            })
          }), (0, _jsxRuntime.jsxs)("figure", {
            className: "sticker-composer-preview",
            children: [artUrl ? (0, _jsxRuntime.jsx)("img", {
              className: "sticker-composer-preview-img",
              src: artUrl,
              alt: ""
            }) : (0, _jsxRuntime.jsx)("span", {
              className: "sticker-composer-preview-emoji",
              "aria-hidden": "true",
              children: st.emoji
            }), (0, _jsxRuntime.jsx)("figcaption", {
              className: "sticker-composer-preview-caption",
              children: stickerCaption.trim() || (language === 'fa' ? st.captionFa : st.captionEn)
            })]
          }), (0, _jsxRuntime.jsxs)("label", {
            className: "sticker-caption-label",
            children: [tr('جمله‌ی تو زیر استیکر', 'Your words under the sticker'), (0, _jsxRuntime.jsx)("input", {
              value: stickerCaption,
              onChange: e => setStickerCaption(e.target.value),
              maxLength: 140,
              placeholder: tr('جمله‌ات رو زیر استیکر بنویس…', 'Write your words under the sticker…')
            })]
          }), (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            className: "sticker-action-soft sticker-composer-edit-text",
            onClick: () => openStickerTextEditor(st),
            children: ["\u270F\uFE0F ", tr('ویرایش متن زیر استیکر', 'Edit text under sticker')]
          }), (0, _jsxRuntime.jsxs)("div", {
            className: "sticker-composer-actions",
            children: [(0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "sticker-action-send",
              disabled: !stickerCaption.trim(),
              onClick: () => {
                sendSticker(st.id, stickerCaption.trim(), false, {
                  artId: artId !== null && artId !== void 0 ? artId : undefined,
                  owner: st.owner
                });
                setSelectedStickerId(null);
                setStickerCaption('');
                setSection('home');
              },
              children: tr('💗 فرستادن در اپ', '💗 Send in app')
            }), (0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "sticker-action-soft",
              onClick: () => {
                var _navigator$clipboard;
                void ((_navigator$clipboard = navigator.clipboard) === null || _navigator$clipboard === void 0 ? void 0 : _navigator$clipboard.writeText(stickerCaption));
                setSyncNotice(tr('متن کارت کپی شد ✓', 'Card text copied ✓'));
              },
              children: tr('کپی متن', 'Copy text')
            }), (0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "sticker-action-soft",
              onClick: async () => {
                const url = artUrl;
                if (url && navigator.share) {
                  try {
                    var _navigator$canShare, _navigator;
                    const blob = await (await fetch(url)).blob();
                    const file = new File([blob], (artId !== null && artId !== void 0 ? artId : st.id) + '.' + (blob.type === 'image/webp' ? 'webp' : 'png'), {
                      type: blob.type
                    });
                    if ((_navigator$canShare = (_navigator = navigator).canShare) !== null && _navigator$canShare !== void 0 && _navigator$canShare.call(_navigator, {
                      files: [file]
                    })) {
                      await navigator.share({
                        files: [file],
                        text: stickerCaption
                      });
                      return;
                    }
                  } catch {/* fall through */}
                }
                if (navigator.share) {
                  void navigator.share({
                    text: stickerCaption
                  }).catch(() => {});
                } else {
                  var _navigator$clipboard2;
                  void ((_navigator$clipboard2 = navigator.clipboard) === null || _navigator$clipboard2 === void 0 ? void 0 : _navigator$clipboard2.writeText(stickerCaption));
                  setSyncNotice(tr('متن کارت کپی شد ✓', 'Card text copied ✓'));
                }
              },
              children: tr('اشتراک‌گذاری', 'Share')
            }), artId && (0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "sticker-action-soft danger",
              onClick: () => void handleVaultDelete(artId),
              children: tr('حذف این استیکر از هر دو گوشی', 'Delete this sticker from both phones')
            })]
          })]
        });
      })(), ((_data$stickerSends = data.stickerSends) !== null && _data$stickerSends !== void 0 ? _data$stickerSends : []).length > 0 && (0, _jsxRuntime.jsxs)("div", {
        className: "sticker-recent",
        children: [(0, _jsxRuntime.jsx)("h5", {
          children: tr('آخرین کارت‌های عشق', 'Latest love cards')
        }), ((_data$stickerSends2 = data.stickerSends) !== null && _data$stickerSends2 !== void 0 ? _data$stickerSends2 : []).slice(0, 3).map(send => {
          var _ref, _st$emoji;
          const st = stickerDef(send.stickerId);
          const artUrl = (_ref = send.artId ? vaultUrls[send.artId] : undefined) !== null && _ref !== void 0 ? _ref : st ? stickerArtUrlFor(st, send.author) : vaultUrls[send.stickerId];
          return (0, _jsxRuntime.jsxs)("p", {
            className: 'sticker-recent-row author-' + send.author.toLowerCase(),
            children: [artUrl ? (0, _jsxRuntime.jsx)("img", {
              className: "sticker-recent-img",
              src: artUrl,
              alt: ""
            }) : (0, _jsxRuntime.jsx)("span", {
              "aria-hidden": "true",
              children: (_st$emoji = st === null || st === void 0 ? void 0 : st.emoji) !== null && _st$emoji !== void 0 ? _st$emoji : '💗'
            }), (0, _jsxRuntime.jsxs)("span", {
              children: [send.caption, !artUrl && (0, _jsxRuntime.jsx)("small", {
                className: "sticker-missing-note",
                children: tr('عکس خصوصی این استیکر هنوز روی این گوشی نیست', 'Private image not on this phone yet')
              })]
            }), (0, _jsxRuntime.jsxs)("small", {
              children: [send.author === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin'), " \xB7 ", (0, _helpers.relativeActivityTime)(send.createdAt, language)]
            })]
          }, send.id);
        })]
      }), (0, _jsxRuntime.jsx)("button", {
        type: "button",
        className: "builder-open-button",
        "aria-expanded": builderOpen,
        "aria-controls": "card-builder",
        onClick: () => {
          const next = !builderOpen;
          setBuilderOpen(next);
          if (next) window.setTimeout(() => {
            var _document$getElementB;
            return (_document$getElementB = document.getElementById('card-builder')) === null || _document$getElementB === void 0 ? void 0 : _document$getElementB.scrollIntoView({
              behavior: 'smooth',
              block: 'start'
            });
          }, 60);
        },
        children: builderOpen ? tr('بستن ساخت کارت', 'Close card maker') : tr('ساخت کارت تازه ✨', 'Make a new card ✨')
      })]
    }), loveTab === 'cards' && builderOpen && (0, _jsxRuntime.jsxs)("div", {
      className: "card-builder",
      id: "card-builder",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "builder-step",
        children: [(0, _jsxRuntime.jsxs)("strong", {
          children: ["\u06F1 \xB7 ", tr('کارت از طرف کیست؟', 'Who is the card from?')]
        }), (0, _jsxRuntime.jsx)("div", {
          className: "sticker-section-tabs",
          role: "tablist",
          "aria-label": tr('فرستنده‌ی کارت', 'Card sender'),
          children: _stickerText.STICKER_SECTIONS.map(sec => (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            role: "tab",
            "aria-selected": builderOwner === sec.id,
            className: 'sticker-section-tab section-' + sec.id.toLowerCase() + (builderOwner === sec.id ? ' active' : ''),
            onClick: () => {
              setBuilderOwner(sec.id);
              setBuilderBackground(sec.id === 'Kimia' ? 'kimia-pink' : sec.id === 'Ramin' ? 'ramin-sky' : 'both-love');
            },
            children: [sec.emoji, " ", sec.id === 'both' ? tr('مشترک', 'Shared') : language === 'fa' ? sec.fa.replace('کارت‌های ', '') : sec.en.replace('’s cards', '')]
          }, sec.id))
        }), builderOwner === 'both' && (0, _jsxRuntime.jsx)("p", {
          className: "sticker-shared-note",
          children: tr('💗 استیکر دونفره بعداً ساخته می‌شود.', '💗 The couple sticker will be made later.')
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "builder-step",
        children: [(0, _jsxRuntime.jsxs)("strong", {
          children: ["\u06F2 \xB7 ", tr('استیکر را انتخاب کن', 'Choose the sticker')]
        }), builderOwner === 'Kimia' || builderOwner === 'both' && profile === 'Kimia' ? renderKimiaArtPicker() : renderRaminArtPicker(), (0, _jsxRuntime.jsx)("div", {
          className: "builder-moods",
          role: "group",
          "aria-label": tr('حالت استیکر', 'Sticker mood'),
          children: _loveCards.BUILDER_MOODS.map(m => {
            const artId = builderArtId(builderOwner, m.id);
            const url = artId ? vaultUrls[artId] : undefined;
            return (0, _jsxRuntime.jsxs)("button", {
              type: "button",
              "aria-pressed": builderMood === m.id,
              className: 'builder-mood' + (builderMood === m.id ? ' active' : ''),
              onClick: () => setBuilderMood(m.id),
              children: [url ? (0, _jsxRuntime.jsx)("img", {
                src: url,
                alt: ""
              }) : (0, _jsxRuntime.jsx)("span", {
                "aria-hidden": "true",
                children: m.emoji
              }), (0, _jsxRuntime.jsx)("small", {
                children: language === 'fa' ? m.fa : m.en
              })]
            }, m.id);
          })
        }), !builderArtId(builderOwner, builderMood) && (0, _jsxRuntime.jsx)("p", {
          className: "builder-missing",
          children: tr('استیکر هنوز نرسیده؛ فعلاً ایموجی دیده می‌شود.', 'The sticker has not arrived yet; an emoji shows for now.')
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "builder-step",
        children: [(0, _jsxRuntime.jsxs)("strong", {
          children: ["\u06F3 \xB7 ", tr('متن زیر استیکر', 'Text under the sticker')]
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "builder-texts",
          children: [_loveCards.BUILDER_TEXTS.map(t => (0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: builderText === (language === 'fa' ? t.fa : t.en) ? 'active' : '',
            onClick: () => setBuilderText(language === 'fa' ? t.fa : t.en),
            children: language === 'fa' ? t.fa : t.en
          }, t.fa)), ((_data$savedCardTexts = data.savedCardTexts) !== null && _data$savedCardTexts !== void 0 ? _data$savedCardTexts : []).slice(0, 8).map(t => (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            className: 'saved' + (builderText === t.text ? ' active' : ''),
            onClick: () => setBuilderText(t.text),
            children: ["\uD83D\uDCBE ", t.text]
          }, t.id))]
        }), (0, _jsxRuntime.jsx)("textarea", {
          className: "builder-text-input",
          value: builderText,
          maxLength: 180,
          rows: 2,
          onChange: e => setBuilderText(e.target.value),
          placeholder: tr('یا متن دلخواهت را اینجا بنویس…', 'Or write your own text here…'),
          "aria-label": tr('متن دلخواه زیر استیکر', 'Your text under the sticker')
        }), (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: "builder-save-text",
          disabled: !builderCaption,
          onClick: saveBuilderText,
          children: ["\uD83D\uDCBE ", tr('ذخیره‌ی این متن برای بعد', 'Save this text for later')]
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "builder-step",
        children: [(0, _jsxRuntime.jsxs)("strong", {
          children: ["\u06F4 \xB7 ", tr('رنگ کارت', 'Card color')]
        }), (0, _jsxRuntime.jsx)("div", {
          className: "builder-backgrounds",
          role: "group",
          "aria-label": tr('رنگ پس‌زمینه‌ی کارت', 'Card background color'),
          children: (0, _loveCards.backgroundsFor)(builderOwner).map(bg => (0, _jsxRuntime.jsx)("button", {
            type: "button",
            "aria-pressed": builderBackground === bg.id,
            className: builderBackground === bg.id ? 'active' : '',
            style: {
              background: bg.css
            },
            onClick: () => setBuilderBackground(bg.id),
            children: (0, _jsxRuntime.jsx)("span", {
              children: language === 'fa' ? bg.fa : bg.en
            })
          }, bg.id))
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "builder-step",
        children: [(0, _jsxRuntime.jsxs)("strong", {
          children: ["\u06F5 \xB7 ", tr('پیش‌نمایش و ارسال', 'Preview & send')]
        }), (0, _jsxRuntime.jsxs)("figure", {
          className: "builder-preview",
          style: {
            background: (0, _loveCards.cardBackground)(builderBackground).css
          },
          children: [(_BUILDER_MOODS$find => {
            const artId = builderArtId(builderOwner, builderMood);
            const url = artId ? vaultUrls[artId] : undefined;
            return url ? (0, _jsxRuntime.jsx)("img", {
              src: url,
              alt: ""
            }) : (0, _jsxRuntime.jsx)("span", {
              className: "builder-preview-emoji",
              "aria-hidden": "true",
              children: (_BUILDER_MOODS$find = _loveCards.BUILDER_MOODS.find(m => m.id === builderMood)) === null || _BUILDER_MOODS$find === void 0 ? void 0 : _BUILDER_MOODS$find.emoji
            });
          })(), (0, _jsxRuntime.jsx)("figcaption", {
            children: builderCaption || tr('متنت اینجا، زیر استیکر، دیده می‌شود…', 'Your text will appear here, under the sticker…')
          })]
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "builder-actions",
          children: [(0, _jsxRuntime.jsxs)("button", {
            type: "button",
            className: "builder-send",
            disabled: !builderCaption,
            onClick: () => saveBuilderCard(true),
            children: ["\uD83D\uDC97 ", tr('ارسال برای ' + (profile === 'Kimia' ? 'رامین' : 'کیمیا'), 'Send to ' + (profile === 'Kimia' ? 'Ramin' : 'Kimia'))]
          }), (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            disabled: !builderCaption,
            onClick: () => saveBuilderCard(false),
            children: ["\u2B50 ", tr('ذخیره در علاقه‌مندی‌ها', 'Save to favorites')]
          }), (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            onClick: resetBuilder,
            children: ["\u2728 ", tr('ساخت کارت تازه', 'Make a new card')]
          })]
        })]
      })]
    })]
  });
}

})
