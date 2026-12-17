Kimia.define("tabs/loveCards/screen", (exports, get, session) => {
"use strict";
const { BUILDER_MOODS, BUILDER_TEXTS, backgroundsFor, cardBackground, readyCardsInSection } = get("tabs/loveCards/love-cards")
const { STICKER_SECTIONS, stickersInSection } = get("tabs/loveCards/sticker-text")
const { Trash2, Pencil } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: SectionArt } = get("components/SectionArt")
const { relativeActivityTime } = get("app/helpers")
const { useModel } = get("tabs/loveCards/model")
function Screen(props) {
  var _data$stickerSends, _data$stickerSends2, _data$savedCardTexts;
  const {
    language,
    tr,
    loveTab,
    setLoveTab,
    data,
    profile,
    handleVaultImport,
    handleVaultExport,
    handleVaultDelete,
    setSection,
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
    pendingStickerHashes,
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
    openStickerTextEditor,
    renderStickerTextEditor,
    sendSticker,
    sendArtUrl,
    builderArtId,
    builderCaption,
    saveBuilderCard,
    resetBuilder,
    saveBuilderText,
    setSyncNotice
  } = useModel(props);
  return Dom.element("section", {
    className: "love-sticker-studio love-cards-studio",
    id: "love-sticker-studio",
    dir: language === 'fa' ? 'rtl' : 'ltr',
    children: [Dom.element("div", {
      className: "sticker-studio-heading sticker-studio-heading-compact",
      children: Dom.element("h4", {
        children: tr('هدیه‌های عاشقانه', 'Love Gifts')
      })
    }), Dom.element(SectionArt, {
      kind: "gifts"
    }), Dom.element("div", {
      className: "love-subtabs",
      role: "tablist",
      "aria-label": tr('بخش‌های کارت‌های عشق', 'Love card sections'),
      children: [Dom.element("button", {
        type: "button",
        role: "tab",
        "aria-selected": loveTab === 'cards',
        className: 'love-subtab' + (loveTab === 'cards' ? ' active' : ''),
        onClick: () => setLoveTab('cards'),
        children: ["\uD83D\uDC97 ", tr('کارت‌ها', 'Cards')]
      }), Dom.element("button", {
        type: "button",
        role: "tab",
        "aria-selected": loveTab === 'vault',
        className: 'love-subtab' + (loveTab === 'vault' ? ' active' : ''),
        onClick: () => setLoveTab('vault'),
        children: ["\uD83D\uDD12 ", tr('استیکرها', 'Stickers')]
      }), Dom.element("button", {
        type: "button",
        role: "tab",
        "aria-selected": loveTab === 'gift',
        className: 'love-subtab' + (loveTab === 'gift' ? ' active' : ''),
        onClick: () => setLoveTab('gift'),
        children: tr('کارت سورپرایز 🎁', 'Surprise card 🎁')
      })]
    }), loveTab === 'gift' && Dom.element("div", {
      className: "surprise-card-section",
      children: (_giftOptionsList$find => {
        const gift = (_giftOptionsList$find = giftOptionsList.find(o => o.id === giftStickerId)) !== null && _giftOptionsList$find !== void 0 ? _giftOptionsList$find : giftOptionsList[0];
        return Dom.element(Dom.group, {
          children: [Dom.element("div", {
            className: "sticker-gift-head",
            children: [Dom.element("span", {
              children: tr('کارت سورپرایز 🎁', 'Surprise card 🎁')
            }), Dom.element("button", {
              type: "button",
              className: 'gift-edit-toggle' + (giftEditMode ? ' active' : ''),
              "aria-pressed": giftEditMode,
              onClick: () => {
                setGiftEditMode(v => !v);
                setGiftForm(null);
              },
              children: ["\u270F\uFE0F ", giftEditMode ? tr('تمام شد', 'Done') : tr('ویرایش گزینه‌ها', 'Edit options')]
            })]
          }), giftOptionsList.length === 0 ? Dom.element("div", {
            className: "gift-empty",
            children: [Dom.element("p", {
              children: tr('همه‌ی گزینه‌ها حذف شده‌اند.', 'All options are deleted.')
            }), Dom.element("button", {
              type: "button",
              className: "gift-restore",
              onClick: restoreGiftDefaults,
              children: ["\u21A9\uFE0F ", tr('برگرداندن گزینه‌های پیش‌فرض', 'Restore default options')]
            })]
          }) : Dom.element(Dom.group, {
            children: [Dom.element("div", {
              className: "sticker-gift-chooser",
              role: "group",
              "aria-label": tr('انتخاب کارت سورپرایز', 'Choose the surprise card'),
              children: giftOptionsList.map(st => Dom.element("span", {
                className: 'sticker-gift-chip' + (gift && gift.id === st.id ? ' active' : ''),
                children: [Dom.element("button", {
                  type: "button",
                  className: "sticker-gift-option",
                  "aria-pressed": !!gift && gift.id === st.id,
                  onClick: () => {
                    setGiftStickerId(st.id);
                    setGiftRevealed(false);
                  },
                  children: [st.emoji, " ", language === 'fa' ? st.labelFa : st.labelEn]
                }), giftEditMode && Dom.element(OverflowMenu, {
                  id: 'gift-' + st.id,
                  label: tr('گزینه‌های این سورپرایز', 'Surprise options'),
                  wrapClassName: "gift-chip-menu",
                  buttonClassName: "gift-chip-action",
                  iconSize: 15,
                  children: close => Dom.element(Dom.group, {
                    children: [Dom.element("button", {
                      type: "button",
                      role: "menuitem",
                      onClick: () => {
                        close();
                        setGiftForm({
                          id: st.id,
                          emoji: st.emoji,
                          label: language === 'fa' ? st.labelFa : st.labelEn,
                          caption: language === 'fa' ? st.captionFa : st.captionEn
                        });
                      },
                      children: [Dom.element(Pencil, {
                        size: 15
                      }), tr('ویرایش', 'Edit')]
                    }), Dom.element("button", {
                      type: "button",
                      role: "menuitem",
                      className: "danger",
                      onClick: () => {
                        close();
                        deleteGiftOption(st.id, st.custom);
                      },
                      children: [Dom.element(Trash2, {
                        size: 15
                      }), tr('حذف', 'Delete')]
                    })]
                  })
                })]
              }, st.id))
            }), giftEditMode && Dom.element("div", {
              className: "gift-edit-bar",
              children: [Dom.element("button", {
                type: "button",
                className: "gift-add",
                onClick: () => setGiftForm({
                  id: null,
                  emoji: '🎁💗',
                  label: '',
                  caption: ''
                }),
                children: ["\uFF0B ", tr('افزودن سورپرایز', 'Add a surprise')]
              }), Dom.element("button", {
                type: "button",
                className: "gift-restore",
                onClick: restoreGiftDefaults,
                children: ["\u21A9\uFE0F ", tr('برگرداندن پیش‌فرض‌ها', 'Restore defaults')]
              })]
            }), giftForm && Dom.element("div", {
              className: "gift-form",
              children: [Dom.element("label", {
                children: [tr('ایموجی', 'Emoji'), Dom.element("input", {
                  value: giftForm.emoji,
                  maxLength: 12,
                  onChange: e => setGiftForm({
                    ...giftForm,
                    emoji: e.target.value
                  }),
                  "aria-label": tr('ایموجی سورپرایز', 'Surprise emoji')
                })]
              }), Dom.element("label", {
                children: [tr('نام سورپرایز', 'Surprise name'), Dom.element("input", {
                  value: giftForm.label,
                  maxLength: 60,
                  onChange: e => setGiftForm({
                    ...giftForm,
                    label: e.target.value
                  }),
                  placeholder: tr('مثلاً چای و شعرخوانی دونفره', 'e.g. Tea and poetry together'),
                  "aria-label": tr('نام سورپرایز', 'Surprise name')
                })]
              }), Dom.element("label", {
                className: "gift-form-caption",
                children: [tr('متن روی کارت (اختیاری)', 'Card text (optional)'), Dom.element("textarea", {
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
              }), Dom.element("div", {
                className: "gift-form-actions",
                children: [Dom.element("button", {
                  type: "button",
                  className: "gift-save",
                  disabled: !giftForm.label.trim(),
                  onClick: saveGiftOption,
                  children: tr('ذخیره', 'Save')
                }), Dom.element("button", {
                  type: "button",
                  className: "gift-cancel",
                  onClick: () => setGiftForm(null),
                  children: tr('لغو', 'Cancel')
                })]
              })]
            }), gift && Dom.element(Dom.group, {
              children: [Dom.element("button", {
                type: "button",
                className: 'scratch-gift-card' + (giftRevealed ? ' is-revealed' : ''),
                "aria-expanded": giftRevealed,
                onClick: () => setGiftRevealed(v => !v),
                children: [Dom.element("span", {
                  className: "gift-ribbon",
                  "aria-hidden": "true",
                  children: "\u2661\u221E"
                }), Dom.element("small", {
                  children: tr('کارت سورپرایز دونفره', 'A SURPRISE FOR TWO')
                }), giftRevealed && stickerArtUrlFor(gift, profile) && Dom.element("img", {
                  className: "scratch-gift-img",
                  src: stickerArtUrlFor(gift, profile),
                  alt: language === 'fa' ? gift.labelFa : gift.labelEn
                }), Dom.element("strong", {
                  children: giftRevealed ? language === 'fa' ? gift.captionFa : gift.captionEn : tr('یک سورپرایز پنهان برای تو 🎁', 'A hidden surprise for you 🎁')
                }), Dom.element("em", {
                  children: [tr(profile === 'Kimia' ? ("برای "+(globalThis.Couple?.man??'مرد')) : ("برای "+(globalThis.Couple?.woman??'زن')), profile === 'Kimia' ? ("For "+(globalThis.Couple?.man??'Man')) : ("For "+(globalThis.Couple?.woman??'Woman'))), giftRevealed ? ' · ' + tr('با عشق، از طرف ' + (profile === 'Kimia' ? (globalThis.Couple?.woman??'زن') : (globalThis.Couple?.man??'مرد')), 'with love from ' + (profile === 'Kimia' ? 'Kimia' : 'Ramin')) : '']
                }), Dom.element("span", {
                  className: "scratch-hint",
                  children: giftRevealed ? tr('برای پنهان کردن دوباره لمس کن', 'Tap to hide again') : tr('برای آشکار شدن پیام لمس کن', 'Tap to reveal')
                })]
              }), giftRevealed && Dom.element("button", {
                type: "button",
                className: "sticker-send-gift",
                onClick: () => sendSticker(gift.id, language === 'fa' ? gift.captionFa : gift.captionEn, true),
                children: tr('🎁 فرستادن این سورپرایز برای ' + (profile === 'Kimia' ? (globalThis.Couple?.man??'مرد') : (globalThis.Couple?.woman??'زن')), '🎁 Send this surprise to ' + (profile === 'Kimia' ? 'Ramin' : 'Kimia'))
              })]
            })]
          })]
        });
      })()
    }), loveTab === 'vault' && Dom.element("div", {
      className: "sticker-vault",
      children: [Dom.element("div", {
        className: "sticker-vault-head",
        children: [Dom.element("strong", {
          children: ["\uD83D\uDD12 ", tr('صندوقچه‌ی خصوصی استیکرها', 'Private sticker vault')]
        }), Dom.element("span", {
          children: vaultCount ? tr(`${vaultCount.toLocaleString('fa-IR')} استیکر روی این گوشی`, `${vaultCount} stickers on this phone`) : tr('هنوز استیکری روی این گوشی نیست', 'No stickers on this phone yet')
        })]
      }), Dom.element("p", {
        children: tr('تصاویر فقط در کتابخانه خصوصی همین دستگاه ذخیره می‌شوند.', 'Images are stored in this device’s private library.')
      }), pendingStickerHashes.length > 0 && Dom.element("p", {
        className: "sticker-vault-steps",
        role: "status",
        children: tr('تصاویر ثبت‌شده پس از همگام‌سازی به گوشی دیگر می‌رسند.', 'Saved images are sent to the other phone when you sync.')
      }), Dom.element("div", {
        className: "sticker-vault-actions",
        children: [Dom.element("label", {
          className: "sticker-vault-btn",
          children: [vaultBusy ? tr('در حال انجام…', 'Working…') : tr('📦 انتخاب فایل پک', '📦 Choose pack file'), Dom.element("input", {
            type: "file",
            accept: ".zip,application/zip",
            disabled: vaultBusy,
            onChange: e => {
              void handleVaultImport(e.target.files, 'pack');
              e.currentTarget.value = '';
            }
          })]
        }), Dom.element("label", {
          className: "sticker-vault-btn soft",
          children: [tr('🖼️ انتخاب عکس‌ها', '🖼️ Choose images'), Dom.element("input", {
            type: "file",
            accept: "image/*",
            multiple: true,
            disabled: vaultBusy,
            onChange: e => {
              void handleVaultImport(e.target.files, 'images');
              e.currentTarget.value = '';
            }
          })]
        }), Dom.element("button", {
          type: "button",
          className: "sticker-vault-btn soft",
          disabled: vaultBusy || !vaultCount,
          onClick: () => void handleVaultExport(),
          children: tr('ساختن پشتیبان خصوصی پک', 'Export private backup pack')
        })]
      }), vaultNotice && Dom.element("p", {
        className: "sticker-vault-notice",
        role: "status",
        children: vaultNotice
      }), renderKimiaArtPicker(), renderRaminArtPicker()]
    }), loveTab === 'cards' && Dom.element(Dom.group, {
      children: [Dom.element("div", {
        className: "sticker-section-tabs",
        role: "tablist",
        "aria-label": tr('بخش فرستنده‌ی کارت‌ها', 'Card sender sections'),
        children: STICKER_SECTIONS.map(sec => Dom.element("button", {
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
      }), stickerSection === 'both' && Dom.element("p", {
        className: "sticker-shared-note",
        children: tr('💗 استیکر دونفره بعداً ساخته می‌شود.', '💗 The couple sticker will be made later.')
      }), stickerSection === 'Kimia' || stickerSection === 'both' && profile === 'Kimia' ? hasKimiaArt ? renderKimiaArtPicker() : Dom.element("div", {
        className: "sticker-art-import-hint",
        children: [Dom.element("span", {
          children: tr(("استیکرهای "+(globalThis.Couple?.woman??'زن')+" روی این گوشی نیستند؛ از تب استیکرها واردشان کن."), ((globalThis.Couple?.woman??'Woman')+"’s stickers are not on this phone; import them from the Stickers tab."))
        }), Dom.element("button", {
          type: "button",
          onClick: () => setLoveTab('vault'),
          children: tr('تب استیکرها', 'Stickers tab')
        })]
      }) : null, stickerSection === 'Ramin' || stickerSection === 'both' && profile === 'Ramin' ? hasRaminArt ? renderRaminArtPicker() : Dom.element("div", {
        className: "sticker-art-import-hint sticker-art-import-hint-ramin",
        children: Dom.element("span", {
          children: tr(("استیکرهای "+(globalThis.Couple?.man??'مرد')+" روی این گوشی نیستند؛ از تب استیکرها واردشان کن."), ((globalThis.Couple?.man??'Man')+"’s stickers are not on this phone; import them from the Stickers tab."))
        })
      }) : null, renderStickerTextEditor(), (() => {
        const favChips = stickerFavorites.map(id => stickerDef(id)).filter(st => !!st).slice(0, 8);
        const recentChips = stickerRecent.map(id => stickerDef(id)).filter(st => !!st).slice(0, 6);
        return favChips.length || recentChips.length ? Dom.element("div", {
          className: "ready-card-rows",
          children: [favChips.length > 0 && Dom.element("div", {
            className: "ready-card-row",
            children: [Dom.element("small", {
              children: ["\u2B50 ", tr('علاقه‌مندی‌های ما', 'Our favorites')]
            }), Dom.element("div", {
              children: favChips.map(st => Dom.element("button", {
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
          }), recentChips.length > 0 && Dom.element("div", {
            className: "ready-card-row",
            children: [Dom.element("small", {
              children: ["\uD83D\uDD58 ", tr('تازه استفاده‌شده', 'Recently used')]
            }), Dom.element("div", {
              children: recentChips.map(st => Dom.element("button", {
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
        const readyIds = new Set(readyCardsInSection(stickerSection).map(c => c.id));
        const customIds = new Set(((_data$customLoveCards = data.customLoveCards) !== null && _data$customLoveCards !== void 0 ? _data$customLoveCards : []).filter(c => c.owner === stickerSection).map(c => c.id));
        const visible = stickersInSection(allStickers, stickerSection).filter(st => readyIds.has(st.id) || customIds.has(st.id));
        return visible.length ? Dom.element("div", {
          className: "sticker-grid",
          children: visible.map(st => {
            const fav = stickerFavorites.includes(st.id);
            const artUrl = stickerArtUrlFor(st, sectionSender(stickerSection));
            return Dom.element("div", {
              className: 'sticker-tile owner-' + st.owner.toLowerCase() + (artUrl ? ' has-sticker' : '') + (selectedStickerId === st.id ? ' selected' : ''),
              children: [Dom.element("button", {
                type: "button",
                className: "sticker-tile-main",
                "aria-pressed": selectedStickerId === st.id,
                "aria-label": (language === 'fa' ? st.labelFa : st.labelEn) + ' — ' + tr('انتخاب برای فرستادن', 'select to send'),
                onClick: () => {
                  setSelectedStickerId(st.id);
                  setStickerCaption(language === 'fa' ? st.captionFa : st.captionEn);
                },
                children: [artUrl ? Dom.element("img", {
                  className: "sticker-tile-img",
                  src: artUrl,
                  alt: language === 'fa' ? st.labelFa : st.labelEn
                }) : Dom.element("span", {
                  className: "sticker-tile-emoji",
                  "aria-hidden": "true",
                  children: st.emoji
                }), Dom.element("small", {
                  className: "sticker-tile-caption",
                  children: language === 'fa' ? st.captionFa : st.captionEn
                })]
              }), Dom.element(OverflowMenu, {
                id: 'sticker-' + st.id,
                label: tr('گزینه‌های استیکر ', 'Sticker options ') + (language === 'fa' ? st.labelFa : st.labelEn),
                wrapClassName: "sticker-edit-text",
                buttonClassName: "sticker-edit-menu-button",
                iconSize: 16,
                children: close => Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  onClick: () => {
                    close();
                    openStickerTextEditor(st);
                  },
                  children: [Dom.element(Pencil, {
                    size: 15
                  }), tr('ویرایش متن زیر استیکر', 'Edit text under sticker')]
                })
              }), Dom.element("button", {
                type: "button",
                className: 'sticker-fav' + (fav ? ' active' : ''),
                "aria-pressed": fav,
                "aria-label": tr(fav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها', fav ? 'Remove from favorites' : 'Add to favorites'),
                onClick: () => setStickerFavorites(old => fav ? old.filter(id => id !== st.id) : [...old, st.id]),
                children: fav ? '⭐' : '☆'
              })]
            }, st.id);
          })
        }) : Dom.element("p", {
          className: "sticker-empty",
          children: tr('هنوز کارتی نیست؛ با «ساخت کارت تازه» بساز ✨', 'No cards yet; make one with “Make a new card” ✨')
        });
      })(), selectedStickerId && (() => {
        const st = stickerDef(selectedStickerId);
        if (!st) return null;
        const artId = stickerArtIdFor(st, st.owner === 'both' ? profile : st.owner);
        const artUrl = artId ? vaultUrls[artId] : undefined;
        return Dom.element("div", {
          className: "sticker-composer",
          children: [Dom.element("div", {
            className: "sticker-composer-head",
            children: [Dom.element(OverflowMenu, {
              id: "sticker-composer-menu",
              label: tr('گزینه‌های این استیکر', 'This sticker’s options'),
              wrapClassName: "sticker-composer-menu",
              buttonClassName: "sticker-composer-menu-button",
              iconSize: 17,
              children: close => Dom.element(Dom.group, {
                children: [Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  onClick: () => {
                    close();
                    openStickerTextEditor(st);
                  },
                  children: [Dom.element(Pencil, {
                    size: 15
                  }), tr('ویرایش متن زیر استیکر', 'Edit text under sticker')]
                }), artId && Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  className: "danger",
                  onClick: () => {
                    close();
                    void handleVaultDelete(artId);
                  },
                  children: [Dom.element(Trash2, {
                    size: 15
                  }), tr('حذف این استیکر از این گوشی', 'Delete this sticker from this phone')]
                })]
              })
            }), Dom.element("button", {
              type: "button",
              className: "sticker-composer-close",
              "aria-label": tr('بستن', 'Close'),
              onClick: () => setSelectedStickerId(null),
              children: "\xD7"
            })]
          }), Dom.element("figure", {
            className: "sticker-composer-preview",
            children: [artUrl ? Dom.element("img", {
              className: "sticker-composer-preview-img",
              src: artUrl,
              alt: ""
            }) : Dom.element("span", {
              className: "sticker-composer-preview-emoji",
              "aria-hidden": "true",
              children: st.emoji
            }), Dom.element("figcaption", {
              className: "sticker-composer-preview-caption",
              children: stickerCaption.trim() || (language === 'fa' ? st.captionFa : st.captionEn)
            })]
          }), Dom.element("label", {
            className: "sticker-caption-label",
            children: [tr('جمله‌ی تو زیر استیکر', 'Your words under the sticker'), Dom.element("input", {
              value: stickerCaption,
              onChange: e => setStickerCaption(e.target.value),
              maxLength: 140,
              placeholder: tr('جمله‌ات رو زیر استیکر بنویس…', 'Write your words under the sticker…')
            })]
          }), Dom.element("div", {
            className: "sticker-composer-actions",
            children: [Dom.element("button", {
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
            }), Dom.element("button", {
              type: "button",
              className: "sticker-action-soft",
              onClick: () => {
                var _navigator$clipboard;
                void ((_navigator$clipboard = navigator.clipboard) === null || _navigator$clipboard === void 0 ? void 0 : _navigator$clipboard.writeText(stickerCaption));
                setSyncNotice(tr('متن کارت کپی شد ✓', 'Card text copied ✓'));
              },
              children: tr('کپی متن', 'Copy text')
            }), Dom.element("button", {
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
            })]
          })]
        });
      })(), ((_data$stickerSends = data.stickerSends) !== null && _data$stickerSends !== void 0 ? _data$stickerSends : []).length > 0 && Dom.element("div", {
        className: "sticker-recent",
        children: [Dom.element("h5", {
          children: tr('آخرین کارت‌های عشق', 'Latest love cards')
        }), ((_data$stickerSends2 = data.stickerSends) !== null && _data$stickerSends2 !== void 0 ? _data$stickerSends2 : []).slice(0, 3).map(send => {
          var _st$emoji;
          const st = stickerDef(send.stickerId);
          const artUrl = sendArtUrl(send);
          return Dom.element("p", {
            className: 'sticker-recent-row author-' + send.author.toLowerCase(),
            children: [artUrl ? Dom.element("img", {
              className: "sticker-recent-img",
              src: artUrl,
              alt: ""
            }) : Dom.element("span", {
              "aria-hidden": "true",
              children: (_st$emoji = st === null || st === void 0 ? void 0 : st.emoji) !== null && _st$emoji !== void 0 ? _st$emoji : '💗'
            }), Dom.element("span", {
              children: [send.caption, !artUrl && Dom.element("small", {
                className: "sticker-missing-note",
                children: send.imageHash ? tr('در حال رسیدن عکس استیکر…', 'Sticker photo on its way…') : tr('عکس این استیکر روی این گوشی نیست', 'Sticker photo not on this phone')
              })]
            }), Dom.element("small", {
              children: [send.author === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man')), " \xB7 ", relativeActivityTime(send.createdAt, language)]
            })]
          }, send.id);
        })]
      }), Dom.element("button", {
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
    }), loveTab === 'cards' && builderOpen && Dom.element("div", {
      className: "card-builder",
      id: "card-builder",
      children: [Dom.element("div", {
        className: "builder-step",
        children: [Dom.element("strong", {
          children: ["\u06F1 \xB7 ", tr('کارت از طرف کیست؟', 'Who is the card from?')]
        }), Dom.element("div", {
          className: "sticker-section-tabs",
          role: "tablist",
          "aria-label": tr('فرستنده‌ی کارت', 'Card sender'),
          children: STICKER_SECTIONS.map(sec => Dom.element("button", {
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
        }), builderOwner === 'both' && Dom.element("p", {
          className: "sticker-shared-note",
          children: tr('💗 استیکر دونفره بعداً ساخته می‌شود.', '💗 The couple sticker will be made later.')
        })]
      }), Dom.element("div", {
        className: "builder-step",
        children: [Dom.element("strong", {
          children: ["\u06F2 \xB7 ", tr('استیکر را انتخاب کن', 'Choose the sticker')]
        }), builderOwner === 'Kimia' || builderOwner === 'both' && profile === 'Kimia' ? renderKimiaArtPicker() : renderRaminArtPicker(), Dom.element("div", {
          className: "builder-moods",
          role: "group",
          "aria-label": tr('حالت استیکر', 'Sticker mood'),
          children: BUILDER_MOODS.map(m => {
            const artId = builderArtId(builderOwner, m.id);
            const url = artId ? vaultUrls[artId] : undefined;
            return Dom.element("button", {
              type: "button",
              "aria-pressed": builderMood === m.id,
              className: 'builder-mood' + (builderMood === m.id ? ' active' : ''),
              onClick: () => setBuilderMood(m.id),
              children: [url ? Dom.element("img", {
                src: url,
                alt: ""
              }) : Dom.element("span", {
                "aria-hidden": "true",
                children: m.emoji
              }), Dom.element("small", {
                children: language === 'fa' ? m.fa : m.en
              })]
            }, m.id);
          })
        }), !builderArtId(builderOwner, builderMood) && Dom.element("p", {
          className: "builder-missing",
          children: tr('این استیکر روی این گوشی نیست؛ فعلاً ایموجی دیده می‌شود.', 'This sticker is not on this phone; an emoji shows for now.')
        })]
      }), Dom.element("div", {
        className: "builder-step",
        children: [Dom.element("strong", {
          children: ["\u06F3 \xB7 ", tr('متن زیر استیکر', 'Text under the sticker')]
        }), Dom.element("div", {
          className: "builder-texts",
          children: [BUILDER_TEXTS.map(t => Dom.element("button", {
            type: "button",
            className: builderText === (language === 'fa' ? t.fa : t.en) ? 'active' : '',
            onClick: () => setBuilderText(language === 'fa' ? t.fa : t.en),
            children: language === 'fa' ? t.fa : t.en
          }, t.fa)), ((_data$savedCardTexts = data.savedCardTexts) !== null && _data$savedCardTexts !== void 0 ? _data$savedCardTexts : []).slice(0, 8).map(t => Dom.element("button", {
            type: "button",
            className: 'saved' + (builderText === t.text ? ' active' : ''),
            onClick: () => setBuilderText(t.text),
            children: ["\uD83D\uDCBE ", t.text]
          }, t.id))]
        }), Dom.element("textarea", {
          className: "builder-text-input",
          value: builderText,
          maxLength: 180,
          rows: 2,
          onChange: e => setBuilderText(e.target.value),
          placeholder: tr('یا متن دلخواهت را اینجا بنویس…', 'Or write your own text here…'),
          "aria-label": tr('متن دلخواه زیر استیکر', 'Your text under the sticker')
        }), Dom.element("button", {
          type: "button",
          className: "builder-save-text",
          disabled: !builderCaption,
          onClick: saveBuilderText,
          children: ["\uD83D\uDCBE ", tr('ذخیره‌ی این متن برای بعد', 'Save this text for later')]
        })]
      }), Dom.element("div", {
        className: "builder-step",
        children: [Dom.element("strong", {
          children: ["\u06F4 \xB7 ", tr('رنگ کارت', 'Card color')]
        }), Dom.element("div", {
          className: "builder-backgrounds",
          role: "group",
          "aria-label": tr('رنگ پس‌زمینه‌ی کارت', 'Card background color'),
          children: backgroundsFor(builderOwner).map(bg => Dom.element("button", {
            type: "button",
            "aria-pressed": builderBackground === bg.id,
            className: builderBackground === bg.id ? 'active' : '',
            style: {
              background: bg.css
            },
            onClick: () => setBuilderBackground(bg.id),
            children: Dom.element("span", {
              children: language === 'fa' ? bg.fa : bg.en
            })
          }, bg.id))
        })]
      }), Dom.element("div", {
        className: "builder-step",
        children: [Dom.element("strong", {
          children: ["\u06F5 \xB7 ", tr('پیش‌نمایش و ارسال', 'Preview & send')]
        }), Dom.element("figure", {
          className: "builder-preview",
          style: {
            background: cardBackground(builderBackground).css
          },
          children: [(_BUILDER_MOODS$find => {
            const artId = builderArtId(builderOwner, builderMood);
            const url = artId ? vaultUrls[artId] : undefined;
            return url ? Dom.element("img", {
              src: url,
              alt: ""
            }) : Dom.element("span", {
              className: "builder-preview-emoji",
              "aria-hidden": "true",
              children: (_BUILDER_MOODS$find = BUILDER_MOODS.find(m => m.id === builderMood)) === null || _BUILDER_MOODS$find === void 0 ? void 0 : _BUILDER_MOODS$find.emoji
            });
          })(), Dom.element("figcaption", {
            children: builderCaption || tr('متنت اینجا، زیر استیکر، دیده می‌شود…', 'Your text will appear here, under the sticker…')
          })]
        }), Dom.element("div", {
          className: "builder-actions",
          children: [Dom.element("button", {
            type: "button",
            className: "builder-send",
            disabled: !builderCaption,
            onClick: () => saveBuilderCard(true),
            children: ["\uD83D\uDC97 ", tr('ارسال برای ' + (profile === 'Kimia' ? (globalThis.Couple?.man??'مرد') : (globalThis.Couple?.woman??'زن')), 'Send to ' + (profile === 'Kimia' ? (globalThis.Couple?.man??'Man') : (globalThis.Couple?.woman??'Woman')))]
          }), Dom.element("button", {
            type: "button",
            disabled: !builderCaption,
            onClick: () => saveBuilderCard(false),
            children: ["\u2B50 ", tr('ذخیره در علاقه‌مندی‌ها', 'Save to favorites')]
          }), Dom.element("button", {
            type: "button",
            onClick: resetBuilder,
            children: ["\u2728 ", tr('ساخت کارت تازه', 'Make a new card')]
          })]
        })]
      })]
    })]
  });
}

Object.assign(exports, { default: Screen })
})
