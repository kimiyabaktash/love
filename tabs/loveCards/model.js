Kimia.define("tabs/loveCards/model", (exports, get, session) => {
"use strict";
const { STICKERS, stickerById } = get("tabs/loveCards/sticker-manifest")
const { getStickerImage, markStickerUploadPending } = get("tabs/loveCards/sticker-vault")
const { availableKimiaArtSets, availableRaminArtSets, availableRaminArtStyles, isPrivateStickerArtId, normalizeKimiaArtPreference, normalizeRaminArtPreference, resolveBothArtId, resolveKimiaArtId, resolveRaminArtId, resolveStickerCardArtId } = get("tabs/loveCards/sticker-card-art")
const { READY_CARDS, customCardDef, makeCustomLoveCard } = get("tabs/loveCards/love-cards")
const { applyStickerText, defaultStickerSection, latestStickerText, makeStickerTextReset, makeStickerTextVersion } = get("tabs/loveCards/sticker-text")
function useModel(props) {
  var _data$giftOptions;
  const {
    language,
    tr,
    loveTab,
    setLoveTab,
    data,
    setData,
    profile,
    driveUrl,
    driveKey,
    handleVaultImport,
    handleVaultExport,
    handleVaultDelete,
    setSection
  } = props;
  const [builderOpen, setBuilderOpen] = ViewState.state(false);
  const [builderOwner, setBuilderOwner] = ViewState.state(() => defaultStickerSection(profile));
  const [builderMood, setBuilderMood] = ViewState.state('hello');
  const [builderText, setBuilderText] = ViewState.state('');
  const [builderBackground, setBuilderBackground] = ViewState.state('both-love');
  const [selectedStickerId, setSelectedStickerId] = ViewState.state(null);
  const [stickerCaption, setStickerCaption] = ViewState.state('');
  const [giftStickerId, setGiftStickerId] = ViewState.state('both-video-date');
  const [giftRevealed, setGiftRevealed] = ViewState.state(false);
  const [giftEditMode, setGiftEditMode] = ViewState.state(false);
  const [giftForm, setGiftForm] = ViewState.state(null);
  const [stickerFavorites, setStickerFavorites] = ViewState.state(() => {
    try {
      const v = JSON.parse(session.getItem(`us-sticker-favorites-${profile.toLowerCase()}`) || '[]');
      return Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  ViewState.watch(() => {
    try {
      const v = JSON.parse(session.getItem(`us-sticker-favorites-${profile.toLowerCase()}`) || '[]');
      setStickerFavorites(Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
    } catch {
      setStickerFavorites([]);
    }
  }, [profile]);
  ViewState.watch(() => {
    session.setItem(`us-sticker-favorites-${profile.toLowerCase()}`, JSON.stringify(stickerFavorites));
  }, [profile, stickerFavorites]);
  const { vaultUrls, setVaultUrls } = props;
  const [kimiaArtPreference, setKimiaArtPreference] = ViewState.state(() => {
    try {
      return normalizeKimiaArtPreference(JSON.parse(session.getItem('us-kimia-sticker-art-preference') || 'null'));
    } catch {
      return normalizeKimiaArtPreference(null);
    }
  });
  ViewState.watch(() => {
    try {
      session.setItem('us-kimia-sticker-art-preference', JSON.stringify(kimiaArtPreference));
    } catch {/* private mode */}
  }, [kimiaArtPreference]);
  const [raminArtPreference, setRaminArtPreference] = ViewState.state(() => {
    try {
      return normalizeRaminArtPreference(JSON.parse(session.getItem('us-ramin-sticker-art-preference') || 'null'));
    } catch {
      return normalizeRaminArtPreference(null);
    }
  });
  ViewState.watch(() => {
    try {
      session.setItem('us-ramin-sticker-art-preference', JSON.stringify(raminArtPreference));
    } catch {/* private mode */}
  }, [raminArtPreference]);
  const [stickerSection, setStickerSection] = ViewState.state(() => defaultStickerSection(profile));
  ViewState.watch(() => {
    setStickerSection(defaultStickerSection(profile));
    setBuilderOwner(defaultStickerSection(profile));
  }, [profile]);
  const [stickerTextEdit, setStickerTextEdit] = ViewState.state(null);
  const [pendingStickerHashes, setPendingStickerHashes] = ViewState.state([]);
  ViewState.watch(()=>{if(props.driveSession&&!props.needsSync)setPendingStickerHashes([])},[props.driveSession,props.needsSync]);
  const { vaultHashUrls, setVaultHashUrls } = props;

  const { customStickers, setCustomStickers } = props;
  const [vaultNotice, setVaultNotice] = ViewState.state('');
  const [vaultBusy, setVaultBusy] = ViewState.state(false);
  const [stickerRecent, setStickerRecent] = ViewState.state(() => {
    try {
      const v = JSON.parse(session.getItem(`us-sticker-recent-${profile.toLowerCase()}`) || '[]');
      return Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });
  ViewState.watch(() => {
    try {
      setStickerRecent(JSON.parse(session.getItem(`us-sticker-recent-${profile.toLowerCase()}`) || '[]'));
    } catch {
      setStickerRecent([]);
    }
  }, [profile]);
  const allStickers = ViewState.memo(() => {
    var _data$customLoveCards;
    return [...READY_CARDS, ...((_data$customLoveCards = data.customLoveCards) !== null && _data$customLoveCards !== void 0 ? _data$customLoveCards : []).map(customCardDef), ...STICKERS, ...customStickers.filter(c => !STICKERS.some(st => st.id === c.id) && !isPrivateStickerArtId(c.id))].map(st => applyStickerText(st, data.stickerTexts));
  }, [customStickers, data.stickerTexts, data.customLoveCards]);
  const stickerDef = id => {
    var _allStickers$find;
    const found = (_allStickers$find = allStickers.find(st => st.id === id)) !== null && _allStickers$find !== void 0 ? _allStickers$find : stickerById(id);
    return found ? applyStickerText(found, data.stickerTexts) : undefined;
  };
  const giftOptionOverrides = (_data$giftOptions = data.giftOptions) !== null && _data$giftOptions !== void 0 ? _data$giftOptions : [];
  const giftOptionsList = ViewState.memo(() => {
    const overrides = new Map(giftOptionOverrides.map(o => [o.id, o]));
    const defaults = STICKERS.filter(st => st.category === 'date').map(st => {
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
    const customs = giftOptionOverrides.filter(o => o.custom && !STICKERS.some(st => st.id === o.id)).map(o => ({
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
    return [...defaults, ...customs].filter(o => !o.hidden).map(o => applyStickerText(o, data.stickerTexts));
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
        custom: existing ? !!existing.custom : !STICKERS.some(st => st.id === id)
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
  const kimiaArtSets = ViewState.memo(() => availableKimiaArtSets(Object.keys(vaultUrls)), [vaultUrls]);
  const activeKimiaArtPreference = ViewState.memo(() => normalizeKimiaArtPreference(kimiaArtPreference, kimiaArtSets), [kimiaArtPreference, kimiaArtSets]);
  const hasKimiaArt = kimiaArtSets.length > 0;
  const raminArtSets = ViewState.memo(() => availableRaminArtSets(Object.keys(vaultUrls)), [vaultUrls]);
  const raminArtStyles = ViewState.memo(() => availableRaminArtStyles(Object.keys(vaultUrls)), [vaultUrls]);
  const activeRaminArtPreference = ViewState.memo(() => normalizeRaminArtPreference(raminArtPreference, raminArtSets), [raminArtPreference, raminArtSets]);
  const hasRaminArt = raminArtSets.length > 0;
  const sectionSender = section => section === 'both' ? profile : section;
  const stickerArtIdFor = (st, sender = profile) => resolveStickerCardArtId(st, sender, Object.keys(vaultUrls), activeKimiaArtPreference, activeRaminArtPreference);
  const stickerArtUrlFor = (st, sender = profile) => {
    const artId = stickerArtIdFor(st, sender);
    return artId ? vaultUrls[artId] : undefined;
  };
  const renderKimiaArtPicker = () => hasKimiaArt ? Dom.element("div", {
    className: "sticker-art-picker",
    "aria-label": tr(("انتخاب ست و سبک استیکرهای "+(globalThis.Couple?.woman??'زن')), ("Choose "+(globalThis.Couple?.woman??'Woman')+" sticker set and style")),
    children: [Dom.element("div", {
      className: "sticker-art-picker-head",
      children: [Dom.element("strong", {
        children: tr(("استیکرهای "+(globalThis.Couple?.woman??'زن')+" روی کارت‌ها"), ((globalThis.Couple?.woman??'Woman')+" stickers on the cards"))
      }), Dom.element("span", {
        children: tr('خصوصی روی این گوشی', 'Private on this phone')
      })]
    }), Dom.element("div", {
      className: "sticker-art-picker-row",
      children: [Dom.element("small", {
        children: tr('ست عکس', 'Photo set')
      }), kimiaArtSets.map(set => Dom.element("button", {
        type: "button",
        className: 'sticker-art-choice' + (activeKimiaArtPreference.set === set ? ' active' : ''),
        "aria-pressed": activeKimiaArtPreference.set === set,
        onClick: () => setKimiaArtPreference(old => ({
          ...old,
          set
        })),
        children: [tr('ست ', 'Set '), language === 'fa' ? set.toLocaleString('fa-IR') : set]
      }, set))]
    }), Dom.element("div", {
      className: "sticker-art-picker-row",
      children: [Dom.element("small", {
        children: tr('سبک', 'Style')
      }), [['faithful', tr('کارتونی شبیه‌تر', 'Faithful cartoon')], ['chibi', tr('چیبی کوچولو', 'Chibi')]].map(([style, label]) => Dom.element("button", {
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
  const renderRaminArtPicker = () => raminArtSets.length > 1 || raminArtStyles.length > 1 ? Dom.element("div", {
    className: "sticker-art-picker sticker-art-picker-ramin",
    "aria-label": tr(("انتخاب ست و سبک استیکرهای "+(globalThis.Couple?.man??'مرد')), ("Choose "+(globalThis.Couple?.man??'Man')+" sticker set and style")),
    children: [Dom.element("div", {
      className: "sticker-art-picker-head",
      children: [Dom.element("strong", {
        children: tr(("استیکرهای "+(globalThis.Couple?.man??'مرد')+" روی کارت‌ها"), ((globalThis.Couple?.man??'Man')+" stickers on the cards"))
      }), Dom.element("span", {
        children: tr('خصوصی روی این گوشی', 'Private on this phone')
      })]
    }), raminArtSets.length > 1 && Dom.element("div", {
      className: "sticker-art-picker-row",
      children: [Dom.element("small", {
        children: tr('ست عکس', 'Photo set')
      }), raminArtSets.map(set => Dom.element("button", {
        type: "button",
        className: 'sticker-art-choice' + (activeRaminArtPreference.set === set ? ' active' : ''),
        "aria-pressed": activeRaminArtPreference.set === set,
        onClick: () => setRaminArtPreference(old => ({
          ...old,
          set
        })),
        children: [tr('ست ', 'Set '), language === 'fa' ? set.toLocaleString('fa-IR') : set]
      }, set))]
    }), raminArtStyles.length > 1 && Dom.element("div", {
      className: "sticker-art-picker-row",
      children: [Dom.element("small", {
        children: tr('سبک', 'Style')
      }), raminArtStyles.map(style => Dom.element("button", {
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
  const openStickerTextEditor = st => setStickerTextEdit({
    cardId: st.id,
    value: language === 'fa' ? st.captionFa : st.captionEn
  });
  const saveStickerText = () => {
    if (!stickerTextEdit || !stickerTextEdit.value.trim()) return;
    const version = makeStickerTextVersion(stickerTextEdit.cardId, stickerTextEdit.value, language, profile);
    setData(old => {
      var _old$stickerTexts;
      return {
        ...old,
        stickerTexts: [...((_old$stickerTexts = old.stickerTexts) !== null && _old$stickerTexts !== void 0 ? _old$stickerTexts : []), version]
      };
    });
    setStickerTextEdit(null);
    setSyncNotice(tr('✏️ متن زیر استیکر ذخیره شد.', '✏️ Card text saved.'));
  };
  const resetStickerText = cardId => {
    const version = makeStickerTextReset(cardId, profile);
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
    const custom = !!latestStickerText(data.stickerTexts, stickerTextEdit.cardId) && !((_latestStickerText = latestStickerText(data.stickerTexts, stickerTextEdit.cardId)) !== null && _latestStickerText !== void 0 && _latestStickerText.reset);
    return Dom.element("div", {
      className: "sticker-text-editor",
      role: "dialog",
      "aria-label": tr('ویرایش متن زیر استیکر', 'Edit text under the sticker'),
      children: [Dom.element("strong", {
        children: ["\u270F\uFE0F ", tr('متن زیر استیکر', 'Text under the sticker'), st ? ' · ' + (language === 'fa' ? st.labelFa : st.labelEn) : '']
      }), Dom.element("textarea", {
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
      }), !stickerTextEdit.value.trim() && Dom.element("small", {
        className: "sticker-text-editor-hint",
        children: tr('متن نمی‌تواند خالی باشد؛ یا متن بنویس یا «بازگرداندن متن اصلی» را بزن.', 'Text cannot be empty; write something or restore the original text.')
      }), Dom.element("div", {
        className: "sticker-text-editor-actions",
        children: [Dom.element("button", {
          type: "button",
          className: "sticker-text-save",
          disabled: !stickerTextEdit.value.trim(),
          onClick: saveStickerText,
          children: tr('ذخیره‌ی متن', 'Save text')
        }), Dom.element("button", {
          type: "button",
          onClick: () => setStickerTextEdit(null),
          children: tr('لغو', 'Cancel')
        }), custom && Dom.element("button", {
          type: "button",
          onClick: () => resetStickerText(stickerTextEdit.cardId),
          children: tr('بازگرداندن متن اصلی', 'Restore original text')
        })]
      })]
    });
  };
  const sendSticker = (stickerId, caption, gift = false, snapshot) => {
    return (async (_snapshot$owner, _snapshot$artId, _stickerArtIdFor, _ref) => {
      const st = stickerDef(stickerId);
      const owner = (_snapshot$owner = snapshot === null || snapshot === void 0 ? void 0 : snapshot.owner) !== null && _snapshot$owner !== void 0 ? _snapshot$owner : st === null || st === void 0 ? void 0 : st.owner;
      const artId = (_snapshot$artId = snapshot === null || snapshot === void 0 ? void 0 : snapshot.artId) !== null && _snapshot$artId !== void 0 ? _snapshot$artId : st ? (_stickerArtIdFor = stickerArtIdFor(st, owner === 'both' || !owner ? profile : owner)) !== null && _stickerArtIdFor !== void 0 ? _stickerArtIdFor : undefined : undefined;
      const image = (_ref = artId ? await getStickerImage(artId).catch(() => null) : null) !== null && _ref !== void 0 ? _ref : await getStickerImage(stickerId).catch(() => null);
      const send = {
        id: crypto.randomUUID(),
        stickerId,
        caption,
        author: profile,
        gift,
        ...(artId ? {
          artId
        } : {}),
        ...(owner ? {
          owner
        } : {}),
        ...(snapshot !== null && snapshot !== void 0 && snapshot.background ? {
          background: snapshot.background
        } : {}),
        ...(image ? {
          imageHash: image.hash,
          imageMime: image.mime,
          imageSize: image.size
        } : {}),
        ...(st ? {
          stickerDef: {
            id: st.id,
            owner: st.owner,
            category: st.category,
            emoji: st.emoji,
            labelFa: st.labelFa,
            labelEn: st.labelEn,
            captionFa: st.captionFa,
            captionEn: st.captionEn
          }
        } : {}),
        createdAt: new Date().toISOString()
      };
      setData(old => {
        var _old$stickerSends;
        return {
          ...old,
          stickerSends: [send, ...((_old$stickerSends = old.stickerSends) !== null && _old$stickerSends !== void 0 ? _old$stickerSends : [])]
        };
      });
      setStickerRecent(old => {
        const next = [stickerId, ...old.filter(id => id !== stickerId)].slice(0, 12);
        session.setItem(`us-sticker-recent-${profile.toLowerCase()}`, JSON.stringify(next));
        return next;
      });
      if (image && !image.uploaded) {
        await markStickerUploadPending(image.hash).catch(() => undefined);
        setPendingStickerHashes(old => old.includes(image.hash) ? old : [...old, image.hash]);
      }
      setSyncNotice(tr('کارت ثبت شد؛ برای ارسال به گوشی دیگر همگام‌سازی کن.', 'Card saved; sync to send it to the other phone.'))
    })();
  };
  const sendArtUrl = send => {
    var _ref2;
    if (send.imageHash && vaultHashUrls[send.imageHash]) return vaultHashUrls[send.imageHash];
    if (send.artId && vaultUrls[send.artId]) return vaultUrls[send.artId];
    const st = stickerDef(send.stickerId);
    return (_ref2 = st ? stickerArtUrlFor(st, send.author) : undefined) !== null && _ref2 !== void 0 ? _ref2 : vaultUrls[send.stickerId];
  };
  const builderArtId = (owner, mood) => {
    var _resolveBothArtId;
    const ids = Object.keys(vaultUrls);
    if (owner === 'both') return (_resolveBothArtId = resolveBothArtId(mood, ids)) !== null && _resolveBothArtId !== void 0 ? _resolveBothArtId : profile === 'Kimia' ? resolveKimiaArtId(mood, ids, activeKimiaArtPreference) : resolveRaminArtId(mood, ids, activeRaminArtPreference);
    return owner === 'Kimia' ? resolveKimiaArtId(mood, ids, activeKimiaArtPreference) : resolveRaminArtId(mood, ids, activeRaminArtPreference);
  };
  const builderCaption = builderText.trim();
  const saveBuilderCard = send => {
    var _builderArtId;
    if (!builderCaption) return;
    const artId = (_builderArtId = builderArtId(builderOwner, builderMood)) !== null && _builderArtId !== void 0 ? _builderArtId : undefined;
    const card = makeCustomLoveCard({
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
    } else setSyncNotice(tr('⭐ کارت ساخته‌ات در علاقه‌مندی‌ها ذخیره شد.', '⭐ Your handmade card is saved in favorites.'));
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
  const { setSyncNotice } = props;
  return {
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
  };
}

Object.assign(exports, { useModel })
})
