Kimia.define("tabs/loveCards/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
var _loveCards = get("tabs/loveCards/love-cards");
var _stickerCardArt = get("tabs/loveCards/sticker-card-art");
var _stickerManifest = get("tabs/loveCards/sticker-manifest");
var _stickerText = get("tabs/loveCards/sticker-text");
var _jsxRuntime = get("jsx");
function useModel(props) {
  var _data$giftOptions;
  const {
    setSection,
    profile,
    language,
    tr,
    data,
    setData,
    loveTab,
    setLoveTab,
    driveKey,
    driveUrl,
    handleVaultExport,
    handleVaultImport,
    handleVaultDelete
  } = props;
  const [builderOpen, setBuilderOpen] = (0, _react.useState)(false);
  const [builderOwner, setBuilderOwner] = (0, _react.useState)(() => (0, _stickerText.defaultStickerSection)(profile));
  const [builderMood, setBuilderMood] = (0, _react.useState)('hello');
  const [builderText, setBuilderText] = (0, _react.useState)('');
  const [builderBackground, setBuilderBackground] = (0, _react.useState)('both-love');
  const [selectedStickerId, setSelectedStickerId] = (0, _react.useState)(null);
  const [stickerCaption, setStickerCaption] = (0, _react.useState)('');
  const [giftStickerId, setGiftStickerId] = (0, _react.useState)('both-video-date');
  const [giftRevealed, setGiftRevealed] = (0, _react.useState)(false);
  const [giftEditMode, setGiftEditMode] = (0, _react.useState)(false);
  const [giftForm, setGiftForm] = (0, _react.useState)(null);
  const [stickerFavorites, setStickerFavorites] = (0, _react.useState)(() => {
    try {
      const v = JSON.parse(session.getItem(`us-sticker-favorites-${profile.toLowerCase()}`) || '[]');
      return Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  (0, _react.useEffect)(() => {
    session.setItem(`us-sticker-favorites-${profile.toLowerCase()}`, JSON.stringify(stickerFavorites));
  }, [profile, stickerFavorites]);
  const [vaultUrls, setVaultUrls] = (0, _react.useState)({});
  const [kimiaArtPreference, setKimiaArtPreference] = (0, _react.useState)(() => {
    try {
      return (0, _stickerCardArt.normalizeKimiaArtPreference)(JSON.parse(session.getItem('us-kimia-sticker-art-preference') || 'null'));
    } catch {
      return (0, _stickerCardArt.normalizeKimiaArtPreference)(null);
    }
  });
  (0, _react.useEffect)(() => {
    try {
      session.setItem('us-kimia-sticker-art-preference', JSON.stringify(kimiaArtPreference));
    } catch {/* private mode */}
  }, [kimiaArtPreference]);
  const [raminArtPreference, setRaminArtPreference] = (0, _react.useState)(() => {
    try {
      return (0, _stickerCardArt.normalizeRaminArtPreference)(JSON.parse(session.getItem('us-ramin-sticker-art-preference') || 'null'));
    } catch {
      return (0, _stickerCardArt.normalizeRaminArtPreference)(null);
    }
  });
  (0, _react.useEffect)(() => {
    try {
      session.setItem('us-ramin-sticker-art-preference', JSON.stringify(raminArtPreference));
    } catch {/* private mode */}
  }, [raminArtPreference]);
  const [stickerSection, setStickerSection] = (0, _react.useState)(() => (0, _stickerText.defaultStickerSection)(profile));
  const [stickerTextEdit, setStickerTextEdit] = (0, _react.useState)(null);
  const [stickerSyncUi, setStickerSyncUi] = (0, _react.useState)({
    phase: 'pending'
  });
  const runStickerSyncRef = (0, _react.useRef)(() => {});
  const [customStickers, setCustomStickers] = (0, _react.useState)([]);
  const [vaultNotice, setVaultNotice] = (0, _react.useState)('');
  const [vaultBusy, setVaultBusy] = (0, _react.useState)(false);
  const [stickerRecent, setStickerRecent] = (0, _react.useState)(() => {
    try {
      const v = JSON.parse(session.getItem(`us-sticker-recent-${profile.toLowerCase()}`) || '[]');
      return Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  (0, _react.useEffect)(() => {
    try {
      setStickerRecent(JSON.parse(session.getItem(`us-sticker-recent-${profile.toLowerCase()}`) || '[]'));
    } catch {
      setStickerRecent([]);
    }
  }, [profile]);
  const allStickers = (0, _react.useMemo)(() => {
    var _data$customLoveCards;
    return [..._loveCards.READY_CARDS, ...((_data$customLoveCards = data.customLoveCards) !== null && _data$customLoveCards !== void 0 ? _data$customLoveCards : []).map(_loveCards.customCardDef), ..._stickerManifest.STICKERS, ...customStickers.filter(c => !_stickerManifest.STICKERS.some(st => st.id === c.id) && !(0, _stickerCardArt.isPrivateStickerArtId)(c.id))].map(st => (0, _stickerText.applyStickerText)(st, data.stickerTexts));
  }, [customStickers, data.stickerTexts, data.customLoveCards]);
  const stickerDef = id => {
    var _allStickers$find;
    const found = (_allStickers$find = allStickers.find(st => st.id === id)) !== null && _allStickers$find !== void 0 ? _allStickers$find : (0, _stickerManifest.stickerById)(id);
    return found ? (0, _stickerText.applyStickerText)(found, data.stickerTexts) : undefined;
  };
  const giftOptionOverrides = (_data$giftOptions = data.giftOptions) !== null && _data$giftOptions !== void 0 ? _data$giftOptions : [];
  const giftOptionsList = (0, _react.useMemo)(() => {
    const overrides = new Map(giftOptionOverrides.map(o => [o.id, o]));
    const defaults = _stickerManifest.STICKERS.filter(st => st.category === 'date').map(st => {
      const o = overrides.get(st.id);
      return o ? {
        ...st,
        emoji: o.emoji || st.emoji,
        labelFa: o.labelFa || st.labelFa,
        labelEn: o.labelEn || st.labelEn,
        captionFa: o.captionFa || st.captionFa,
        captionEn: o.captionEn || st.captionEn,
        hidden: !!o.hidden,
        custom: false
      } : {
        ...st,
        hidden: false,
        custom: false
      };
    });
    const customs = giftOptionOverrides.filter(o => o.custom && !_stickerManifest.STICKERS.some(st => st.id === o.id)).map(o => ({
      id: o.id,
      owner: 'both',
      category: 'date',
      emoji: o.emoji || '🎁💗',
      labelFa: o.labelFa || 'هدیه‌ی ما',
      labelEn: o.labelEn || o.labelFa || 'Our gift',
      captionFa: o.captionFa || o.labelFa || 'یک هدیه‌ی عاشقانه برای تو 🎁💗',
      captionEn: o.captionEn || o.captionFa || o.labelFa || 'A loving gift for you 🎁💗',
      hidden: !!o.hidden,
      custom: true
    }));
    return [...defaults, ...customs].filter(o => !o.hidden).map(o => (0, _stickerText.applyStickerText)(o, data.stickerTexts));
  }, [data.giftOptions, data.stickerTexts]);
  const saveGiftOption = () => {
    var _giftForm$id;
    if (!giftForm || !giftForm.label.trim()) return;
    const label = giftForm.label.trim().slice(0, 60);
    const emoji = giftForm.emoji.trim().slice(0, 12) || '🎁💗';
    const caption = giftForm.caption.trim().slice(0, 180) || label;
    const id = (_giftForm$id = giftForm.id) !== null && _giftForm$id !== void 0 ? _giftForm$id : 'gift-custom-' + crypto.randomUUID();
    setData(old => {
      var _old$giftOptions;
      const list = (_old$giftOptions = old.giftOptions) !== null && _old$giftOptions !== void 0 ? _old$giftOptions : [];
      const existing = list.find(o => o.id === id);
      const record = {
        ...(existing !== null && existing !== void 0 ? existing : {
          id,
          createdAt: new Date().toISOString()
        }),
        emoji,
        labelFa: label,
        labelEn: label,
        captionFa: caption,
        captionEn: caption,
        hidden: false,
        custom: existing ? !!existing.custom : !_stickerManifest.STICKERS.some(st => st.id === id)
      };
      return {
        ...old,
        giftOptions: existing ? list.map(o => o.id === id ? record : o) : [...list, record]
      };
    });
    setGiftStickerId(id);
    setGiftRevealed(false);
    setGiftForm(null);
  };
  const deleteGiftOption = (id, custom) => {
    if (!window.confirm(tr('این گزینه‌ی سورپرایز حذف شود؟', 'Delete this surprise option?'))) return;
    setData(old => {
      var _old$giftOptions2;
      const list = (_old$giftOptions2 = old.giftOptions) !== null && _old$giftOptions2 !== void 0 ? _old$giftOptions2 : [];
      if (custom) return {
        ...old,
        giftOptions: list.filter(o => o.id !== id)
      };
      const existing = list.find(o => o.id === id);
      const record = {
        ...(existing !== null && existing !== void 0 ? existing : {
          id,
          createdAt: new Date().toISOString()
        }),
        hidden: true,
        custom: false
      };
      return {
        ...old,
        giftOptions: existing ? list.map(o => o.id === id ? record : o) : [...list, record]
      };
    });
    if (giftStickerId === id) {
      const next = giftOptionsList.find(o => o.id !== id);
      if (next) setGiftStickerId(next.id);
      setGiftRevealed(false);
    }
  };
  const restoreGiftDefaults = () => {
    setData(old => {
      var _old$giftOptions3;
      return {
        ...old,
        giftOptions: ((_old$giftOptions3 = old.giftOptions) !== null && _old$giftOptions3 !== void 0 ? _old$giftOptions3 : []).filter(o => o.custom)
      };
    });
    setGiftForm(null);
  };
  const vaultCount = Object.keys(vaultUrls).length;
  const kimiaArtSets = (0, _react.useMemo)(() => (0, _stickerCardArt.availableKimiaArtSets)(Object.keys(vaultUrls)), [vaultUrls]);
  const activeKimiaArtPreference = (0, _react.useMemo)(() => (0, _stickerCardArt.normalizeKimiaArtPreference)(kimiaArtPreference, kimiaArtSets), [kimiaArtPreference, kimiaArtSets]);
  const hasKimiaArt = kimiaArtSets.length > 0;
  const raminArtSets = (0, _react.useMemo)(() => (0, _stickerCardArt.availableRaminArtSets)(Object.keys(vaultUrls)), [vaultUrls]);
  const raminArtStyles = (0, _react.useMemo)(() => (0, _stickerCardArt.availableRaminArtStyles)(Object.keys(vaultUrls)), [vaultUrls]);
  const activeRaminArtPreference = (0, _react.useMemo)(() => (0, _stickerCardArt.normalizeRaminArtPreference)(raminArtPreference, raminArtSets), [raminArtPreference, raminArtSets]);
  const hasRaminArt = raminArtSets.length > 0;
  const sectionSender = section => section === 'both' ? profile : section;
  const stickerArtIdFor = (st, sender = profile) => (0, _stickerCardArt.resolveStickerCardArtId)(st, sender, Object.keys(vaultUrls), activeKimiaArtPreference, activeRaminArtPreference);
  const stickerArtUrlFor = (st, sender = profile) => {
    const artId = stickerArtIdFor(st, sender);
    return artId ? vaultUrls[artId] : undefined;
  };
  const renderKimiaArtPicker = () => hasKimiaArt ? (0, _jsxRuntime.jsxs)("div", {
    className: "sticker-art-picker",
    "aria-label": tr('انتخاب ست و سبک استیکرهای کیمیا', 'Choose Kimia sticker set and style'),
    children: [(0, _jsxRuntime.jsxs)("div", {
      className: "sticker-art-picker-head",
      children: [(0, _jsxRuntime.jsx)("strong", {
        children: tr('استیکرهای کیمیا روی کارت‌ها', 'Kimia stickers on the cards')
      }), (0, _jsxRuntime.jsx)("span", {
        children: tr('خصوصی روی این گوشی', 'Private on this phone')
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "sticker-art-picker-row",
      children: [(0, _jsxRuntime.jsx)("small", {
        children: tr('ست عکس', 'Photo set')
      }), kimiaArtSets.map(set => (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: 'sticker-art-choice' + (activeKimiaArtPreference.set === set ? ' active' : ''),
        "aria-pressed": activeKimiaArtPreference.set === set,
        onClick: () => setKimiaArtPreference(old => ({
          ...old,
          set
        })),
        children: [tr('ست ', 'Set '), language === 'fa' ? set.toLocaleString('fa-IR') : set]
      }, set))]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "sticker-art-picker-row",
      children: [(0, _jsxRuntime.jsx)("small", {
        children: tr('سبک', 'Style')
      }), [['faithful', tr('کارتونی شبیه‌تر', 'Faithful cartoon')], ['chibi', tr('چیبی کوچولو', 'Chibi')]].map(([style, label]) => (0, _jsxRuntime.jsx)("button", {
        type: "button",
        className: 'sticker-art-choice' + (activeKimiaArtPreference.style === style ? ' active' : ''),
        "aria-pressed": activeKimiaArtPreference.style === style,
        onClick: () => setKimiaArtPreference(old => ({
          ...old,
          style
        })),
        children: label
      }, style))]
    })]
  }) : null;
  const renderRaminArtPicker = () => raminArtSets.length > 1 || raminArtStyles.length > 1 ? (0, _jsxRuntime.jsxs)("div", {
    className: "sticker-art-picker sticker-art-picker-ramin",
    "aria-label": tr('انتخاب ست و سبک استیکرهای رامین', 'Choose Ramin sticker set and style'),
    children: [(0, _jsxRuntime.jsxs)("div", {
      className: "sticker-art-picker-head",
      children: [(0, _jsxRuntime.jsx)("strong", {
        children: tr('استیکرهای رامین روی کارت‌ها', 'Ramin stickers on the cards')
      }), (0, _jsxRuntime.jsx)("span", {
        children: tr('خصوصی و همگام‌شده', 'Private & synced')
      })]
    }), raminArtSets.length > 1 && (0, _jsxRuntime.jsxs)("div", {
      className: "sticker-art-picker-row",
      children: [(0, _jsxRuntime.jsx)("small", {
        children: tr('ست عکس', 'Photo set')
      }), raminArtSets.map(set => (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: 'sticker-art-choice' + (activeRaminArtPreference.set === set ? ' active' : ''),
        "aria-pressed": activeRaminArtPreference.set === set,
        onClick: () => setRaminArtPreference(old => ({
          ...old,
          set
        })),
        children: [tr('ست ', 'Set '), language === 'fa' ? set.toLocaleString('fa-IR') : set]
      }, set))]
    }), raminArtStyles.length > 1 && (0, _jsxRuntime.jsxs)("div", {
      className: "sticker-art-picker-row",
      children: [(0, _jsxRuntime.jsx)("small", {
        children: tr('سبک', 'Style')
      }), raminArtStyles.map(style => (0, _jsxRuntime.jsx)("button", {
        type: "button",
        className: 'sticker-art-choice' + (activeRaminArtPreference.style === style ? ' active' : ''),
        "aria-pressed": activeRaminArtPreference.style === style,
        onClick: () => setRaminArtPreference(old => ({
          ...old,
          style
        })),
        children: style === 'faithful' ? tr('کارتونی شبیه‌تر', 'Faithful cartoon') : tr('چیبی کوچولو', 'Chibi')
      }, style))]
    })]
  }) : null;
  const stickerSyncText = () => {
    if (!driveUrl.trim() || !driveKey.trim()) return tr('🔒 استیکرها خصوصی روی این گوشی‌اند و در انتظار اتصال خصوصی‌اند؛ بعد از وصل‌شدن فضای مشترک، خودکار برای همسرت همگام می‌شوند و لازم نیست او پک وارد کند.', '🔒 Stickers are private on this phone and waiting for the private connection; once connected they sync to your partner automatically, no pack import needed.');
    if (stickerSyncUi.phase === 'syncing') {
      const pr = stickerSyncUi.progress;
      const count = pr && pr.total ? ` (${language === 'fa' ? pr.done.toLocaleString('fa-IR') : pr.done}/${language === 'fa' ? pr.total.toLocaleString('fa-IR') : pr.total})` : '';
      return ((pr === null || pr === void 0 ? void 0 : pr.phase) === 'downloading' ? tr('💗 استیکرهای خصوصی در حال رسیدن به این گوشی‌اند…', '💗 Private stickers are arriving on this phone…') : (pr === null || pr === void 0 ? void 0 : pr.phase) === 'uploading' ? tr('💗 استیکرهای خصوصی در حال همگام‌شدن برای همسرت‌اند…', '💗 Private stickers are syncing for your partner…') : tr('💗 در حال بررسی همگام‌سازی خصوصی استیکرها…', '💗 Checking private sticker sync…')) + count;
    }
    if (stickerSyncUi.phase === 'done') return tr('✓ استیکرها خصوصی و خودکار بین دو گوشی همگام‌اند؛ هیچ تصویری عمومی نشده است.', '✓ Stickers sync privately and automatically between both phones; nothing was made public.');
    if (stickerSyncUi.phase === 'upgrade') return stickerSyncUi.message || tr('اسکریپت خصوصی باید یک بار به‌روزرسانی شود؛ استیکرها روی گوشی امن و در انتظار همگام‌سازی‌اند.', 'The private script needs a one-time update; stickers are safe on this phone and waiting to sync.');
    if (stickerSyncUi.phase === 'error') return stickerSyncUi.message || tr('همگام‌سازی استیکرها کامل نشد؛ خودکار دوباره تلاش می‌شود و چیزی پاک نشده است.', 'Sticker sync did not finish; it will retry automatically and nothing was deleted.');
    return tr('🔒 همگام‌سازی خصوصی استیکرها به‌زودی خودکار انجام می‌شود.', '🔒 Private sticker sync will run automatically shortly.');
  };
  const renderStickerSyncStatus = () => (0, _jsxRuntime.jsxs)("div", {
    className: 'sticker-sync-status phase-' + stickerSyncUi.phase,
    role: "status",
    children: [(0, _jsxRuntime.jsx)("span", {
      children: stickerSyncText()
    }), !driveUrl.trim() || !driveKey.trim() ? (0, _jsxRuntime.jsx)("button", {
      type: "button",
      onClick: () => setSection('settings'),
      children: tr('اتصال خصوصی', 'Connect privately')
    }) : stickerSyncUi.phase === 'error' || stickerSyncUi.phase === 'upgrade' ? (0, _jsxRuntime.jsx)("button", {
      type: "button",
      onClick: () => runStickerSyncRef.current(),
      children: tr('تلاش دوباره', 'Retry')
    }) : null]
  });
  const renderStickerSyncBadge = () => stickerSyncUi.phase === 'done' && driveUrl.trim() && driveKey.trim() ? null : (0, _jsxRuntime.jsxs)("div", {
    className: "sticker-sync-badge",
    role: "status",
    children: [(0, _jsxRuntime.jsx)("span", {
      children: stickerSyncUi.phase === 'syncing' ? tr('در حال همگام‌سازی…', 'Syncing…') : tr('در انتظار همگام‌سازی', 'Waiting to sync')
    }), (0, _jsxRuntime.jsx)("button", {
      type: "button",
      onClick: () => setLoveTab('vault'),
      children: tr('استیکرها', 'Stickers')
    })]
  });
  const openStickerTextEditor = st => setStickerTextEdit({
    cardId: st.id,
    value: language === 'fa' ? st.captionFa : st.captionEn
  });
  const saveStickerText = () => {
    if (!stickerTextEdit || !stickerTextEdit.value.trim()) return;
    const version = (0, _stickerText.makeStickerTextVersion)(stickerTextEdit.cardId, stickerTextEdit.value, language, profile);
    setData(old => {
      var _old$stickerTexts;
      return {
        ...old,
        stickerTexts: [...((_old$stickerTexts = old.stickerTexts) !== null && _old$stickerTexts !== void 0 ? _old$stickerTexts : []), version]
      };
    });
    setStickerTextEdit(null);
    setSyncNotice(tr('✏️ متن زیر استیکر ذخیره شد و خصوصی برای همسرت همگام می‌شود.', '✏️ Card text saved; it syncs privately to your partner.'));
  };
  const resetStickerText = cardId => {
    const version = (0, _stickerText.makeStickerTextReset)(cardId, profile);
    setData(old => {
      var _old$stickerTexts2;
      return {
        ...old,
        stickerTexts: [...((_old$stickerTexts2 = old.stickerTexts) !== null && _old$stickerTexts2 !== void 0 ? _old$stickerTexts2 : []), version]
      };
    });
    setStickerTextEdit(null);
    setSyncNotice(tr('↩️ متن اصلی کارت برگشت.', '↩️ Original card text restored.'));
  };
  const renderStickerTextEditor = () => {
    var _latestStickerText;
    if (!stickerTextEdit) return null;
    const st = stickerDef(stickerTextEdit.cardId);
    const custom = !!(0, _stickerText.latestStickerText)(data.stickerTexts, stickerTextEdit.cardId) && !((_latestStickerText = (0, _stickerText.latestStickerText)(data.stickerTexts, stickerTextEdit.cardId)) !== null && _latestStickerText !== void 0 && _latestStickerText.reset);
    return (0, _jsxRuntime.jsxs)("div", {
      className: "sticker-text-editor",
      role: "dialog",
      "aria-label": tr('ویرایش متن زیر استیکر', 'Edit text under the sticker'),
      children: [(0, _jsxRuntime.jsxs)("strong", {
        children: ["\u270F\uFE0F ", tr('متن زیر استیکر', 'Text under the sticker'), st ? ' · ' + (language === 'fa' ? st.labelFa : st.labelEn) : '']
      }), (0, _jsxRuntime.jsx)("textarea", {
        value: stickerTextEdit.value,
        maxLength: 180,
        rows: 2,
        autoFocus: true,
        onChange: e => setStickerTextEdit({
          ...stickerTextEdit,
          value: e.target.value
        }),
        "aria-label": tr('متن زیر استیکر', 'Text under the sticker'),
        placeholder: tr('متن تازه‌ی زیر استیکر را بنویس…', 'Write the new text under the sticker…')
      }), !stickerTextEdit.value.trim() && (0, _jsxRuntime.jsx)("small", {
        className: "sticker-text-editor-hint",
        children: tr('متن نمی‌تواند خالی باشد؛ یا متن بنویس یا «بازگرداندن متن اصلی» را بزن.', 'Text cannot be empty; write something or restore the original text.')
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "sticker-text-editor-actions",
        children: [(0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "sticker-text-save",
          disabled: !stickerTextEdit.value.trim(),
          onClick: saveStickerText,
          children: tr('ذخیره‌ی متن', 'Save text')
        }), (0, _jsxRuntime.jsx)("button", {
          type: "button",
          onClick: () => setStickerTextEdit(null),
          children: tr('لغو', 'Cancel')
        }), custom && (0, _jsxRuntime.jsx)("button", {
          type: "button",
          onClick: () => resetStickerText(stickerTextEdit.cardId),
          children: tr('بازگرداندن متن اصلی', 'Restore original text')
        })]
      })]
    });
  };
  const sendSticker = (stickerId, caption, gift = false, snapshot) => {
    setData(old => {
      var _old$stickerSends;
      return {
        ...old,
        stickerSends: [{
          id: crypto.randomUUID(),
          stickerId,
          caption,
          author: profile,
          gift,
          ...(snapshot !== null && snapshot !== void 0 && snapshot.artId ? {
            artId: snapshot.artId
          } : {}),
          ...(snapshot !== null && snapshot !== void 0 && snapshot.owner ? {
            owner: snapshot.owner
          } : {}),
          ...(snapshot !== null && snapshot !== void 0 && snapshot.background ? {
            background: snapshot.background
          } : {}),
          createdAt: new Date().toISOString()
        }, ...((_old$stickerSends = old.stickerSends) !== null && _old$stickerSends !== void 0 ? _old$stickerSends : [])]
      };
    });
    setStickerRecent(old => {
      const next = [stickerId, ...old.filter(id => id !== stickerId)].slice(0, 12);
      session.setItem(`us-sticker-recent-${profile.toLowerCase()}`, JSON.stringify(next));
      return next;
    });
    setSyncNotice(tr('💗 کارت عشق برای ' + (profile === 'Kimia' ? 'رامین' : 'کیمیا') + ' فرستاده شد', '💗 Love card sent to ' + (profile === 'Kimia' ? 'Ramin' : 'Kimia')));
  };
  const builderArtId = (owner, mood) => {
    var _resolveBothArtId;
    const ids = Object.keys(vaultUrls);
    if (owner === 'both') return (_resolveBothArtId = (0, _stickerCardArt.resolveBothArtId)(mood, ids)) !== null && _resolveBothArtId !== void 0 ? _resolveBothArtId : profile === 'Kimia' ? (0, _stickerCardArt.resolveKimiaArtId)(mood, ids, activeKimiaArtPreference) : (0, _stickerCardArt.resolveRaminArtId)(mood, ids, activeRaminArtPreference);
    return owner === 'Kimia' ? (0, _stickerCardArt.resolveKimiaArtId)(mood, ids, activeKimiaArtPreference) : (0, _stickerCardArt.resolveRaminArtId)(mood, ids, activeRaminArtPreference);
  };
  const builderCaption = builderText.trim();
  const saveBuilderCard = send => {
    var _builderArtId;
    if (!builderCaption) return;
    const artId = (_builderArtId = builderArtId(builderOwner, builderMood)) !== null && _builderArtId !== void 0 ? _builderArtId : undefined;
    const card = (0, _loveCards.makeCustomLoveCard)({
      owner: builderOwner,
      mood: builderMood,
      artId,
      caption: builderCaption,
      background: builderBackground,
      author: profile
    });
    setData(old => {
      var _old$customLoveCards;
      return {
        ...old,
        customLoveCards: [card, ...((_old$customLoveCards = old.customLoveCards) !== null && _old$customLoveCards !== void 0 ? _old$customLoveCards : [])]
      };
    });
    setStickerFavorites(old => old.includes(card.id) ? old : [...old, card.id]);
    if (send) {
      sendSticker(card.id, builderCaption, false, {
        artId,
        owner: builderOwner,
        background: builderBackground
      });
      setSection('home');
    } else setSyncNotice(tr('⭐ کارت ساخته‌ات در علاقه‌مندی‌ها ذخیره شد و خصوصی همگام می‌شود.', '⭐ Your handmade card is saved in favorites and syncs privately.'));
  };
  const resetBuilder = () => {
    setBuilderMood('hello');
    setBuilderText('');
    setBuilderBackground(builderOwner === 'Kimia' ? 'kimia-pink' : builderOwner === 'Ramin' ? 'ramin-sky' : 'both-love');
  };
  const saveBuilderText = () => {
    var _data$savedCardTexts;
    const value = builderCaption;
    if (!value) return;
    if (((_data$savedCardTexts = data.savedCardTexts) !== null && _data$savedCardTexts !== void 0 ? _data$savedCardTexts : []).some(t => t.text === value)) return;
    setData(old => {
      var _old$savedCardTexts;
      return {
        ...old,
        savedCardTexts: [{
          id: crypto.randomUUID(),
          text: value,
          author: profile,
          createdAt: new Date().toISOString()
        }, ...((_old$savedCardTexts = old.savedCardTexts) !== null && _old$savedCardTexts !== void 0 ? _old$savedCardTexts : [])]
      };
    });
    setSyncNotice(tr('💾 متن تو ذخیره شد؛ دفعه‌ی بعد با یک لمس انتخابش کن.', '💾 Your text is saved; pick it with one tap next time.'));
  };
  const [syncNotice, setSyncNotice] = (0, _react.useState)('');
  return {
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
  };
}

})
