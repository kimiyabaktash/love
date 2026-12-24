Kimia.define("tabs/loveCards/model", (exports, get, session) => {
"use strict";

// 1.1.0.51 — «کارت عشق ما + فانوس دلتنگی» (Kimiya): cards and the old
// surprise card are one flow. Pick a sticker from the shared album,
// write a sentence, optionally hide it as a surprise and/or attach a
// date/gift from the same gift options as before (same ids, so saved
// edits/deletes in giftOptions still apply). The card arrives sealed
// on the partner's home as the watercolor lantern; opening it stamps
// seenAt and syncs back so the sender's lantern lights up.
// 1.1.0.54 — gift options have no emoji icons and romantic texts
// (lib/love-cards).
// 1.1.0.59 — two subtabs like the calendar: «کارت عشق ما» (cards,
// default) and «ساختن هدیه تازه» (create form only); sending a
// gift returns to the cards subtab so the new card is seen there.
const { markCardSeen, GIFT_DEFAULTS, giftOptionText, stripGiftIcons } = get("lib/love-cards")
const { withBuiltinSheets } = get("lib/sticker-sheets")

function useModel(props) {
  const { language, tr, loveTab, setLoveTab, data, setData, profile, setSection, setSyncNotice } = props;
  const sheets = withBuiltinSheets(data.stickerSheets);
  const [pickedSheetId, setPickedSheetId] = ViewState.state(null);
  const [pickedCell, setPickedCell] = ViewState.state(null);
  const [stickerCaption, setStickerCaption] = ViewState.state('');
  const [giftStickerId, setGiftStickerId] = ViewState.state(null);
  const [hiddenSurprise, setHiddenSurprise] = ViewState.state(false);
  const [giftEditMode, setGiftEditMode] = ViewState.state(false);
  const [giftForm, setGiftForm] = ViewState.state(null);

  // Romantic sets first (they are made for cards), then feeling sets.
  const cardSheets = [...sheets].sort((a, b) =>
    (a.kind === b.kind ? 0 : a.kind === 'romantic' ? -1 : 1) ||
    String(a.createdAt).localeCompare(String(b.createdAt)));
  const pickedSheet = cardSheets.find(sheet => sheet.id === pickedSheetId) || cardSheets[0] || null;

  const giftOptionOverrides = data.giftOptions || [];
  const giftOptionsList = ViewState.memo(() => {
    const overrides = new Map(giftOptionOverrides.map(o => [o.id, o]));
    const withText = (def, custom) => {
      const fa = giftOptionText(def, 'fa');
      const en = giftOptionText(def, 'en');
      return {
        id: def.id, custom,
        labelFa: fa.label, labelEn: en.label,
        captionFa: fa.caption, captionEn: en.caption
      };
    };
    const defaults = GIFT_DEFAULTS.map(st => {
      const o = overrides.get(st.id);
      if (o && o.hidden) return null;
      return withText(o ? { ...st, ...o } : st, false);
    }).filter(Boolean);
    const customs = giftOptionOverrides
      .filter(o => o.custom && !o.hidden && !GIFT_DEFAULTS.some(st => st.id === o.id))
      .map(o => withText(o, true));
    return [...defaults, ...customs];
  }, [data.giftOptions]);

  const saveGiftOption = () => {
    if (!giftForm || !giftForm.label.trim()) return;
    const label = stripGiftIcons(giftForm.label).slice(0, 60);
    const record = {
      id: giftForm.id || 'gift-custom-' + crypto.randomUUID(),
      labelFa: label, labelEn: label,
      captionFa: stripGiftIcons(giftForm.caption).slice(0, 180) || label,
      captionEn: stripGiftIcons(giftForm.caption).slice(0, 180) || label,
      custom: !GIFT_DEFAULTS.some(st => st.id === giftForm.id),
      hidden: false,
      createdAt: new Date().toISOString()
    };
    setData(old => ({
      ...old,
      giftOptions: [...(old.giftOptions || []).filter(o => o.id !== record.id), record]
    }));
    setGiftForm(null);
  };
  const deleteGiftOption = (id, custom) => {
    setData(old => {
      const list = old.giftOptions || [];
      if (custom) return { ...old, giftOptions: list.filter(o => o.id !== id) };
      const existing = list.find(o => o.id === id);
      const record = { ...(existing || { id }), hidden: true, createdAt: (existing && existing.createdAt) || new Date().toISOString() };
      return { ...old, giftOptions: [...list.filter(o => o.id !== id), record] };
    });
    if (giftStickerId === id) setGiftStickerId(null);
  };
  const restoreGiftDefaults = () => {
    setData(old => ({ ...old, giftOptions: (old.giftOptions || []).filter(o => o.custom) }));
  };

  const giftChoice = giftOptionsList.find(o => o.id === giftStickerId) || null;
  const canSend = !!pickedSheet && pickedCell !== null &&
    (!!stickerCaption.trim() || !!giftChoice);
  const sendCard = () => {
    if (!canSend) return;
    const send = {
      id: crypto.randomUUID(),
      stickerId: 'sheet:' + pickedSheet.id + ':' + pickedCell,
      caption: stripGiftIcons(stickerCaption), author: profile,
      gift: !!giftChoice,
      owner: pickedSheet.owner, sheetId: pickedSheet.id, cell: pickedCell,
      lantern: true, hidden: hiddenSurprise || undefined,
      stickerDef: giftChoice ? {
        id: giftChoice.id, owner: 'both', category: 'date',
        labelFa: giftChoice.labelFa, labelEn: giftChoice.labelEn,
        captionFa: giftChoice.captionFa, captionEn: giftChoice.captionEn
      } : undefined,
      createdAt: new Date().toISOString()
    };
    setData(old => ({ ...old, stickerSends: [send, ...(old.stickerSends || [])] }));
    setPickedCell(null); setStickerCaption(''); setGiftStickerId(null); setHiddenSurprise(false);
    setSyncNotice(tr('فانوس دلتنگی ثبت شد؛ برای رسیدن به گوشی ' + (profile === 'Kimia' ? 'رامین' : 'کیمیا') + ' همگام‌سازی کن', 'Lantern card saved; sync to deliver it'));
    setLoveTab('cards');
  };
  const openCard = id => {
    setData(old => {
      const next = markCardSeen(old.stickerSends || [], id, profile, new Date().toISOString());
      return next === (old.stickerSends || []) ? old : { ...old, stickerSends: next };
    });
  };
  const deleteCard = id => {
    setData(old => ({ ...old, stickerSends: (old.stickerSends || []).filter(item => item.id !== id) }));
  };

  return {
    language, tr, loveTab, setLoveTab, data, setData, profile, setSection, setSyncNotice,
    sheets, cardSheets, pickedSheet, setPickedSheetId, pickedCell, setPickedCell,
    stickerCaption, setStickerCaption, canSend, sendCard, openCard, deleteCard,
    giftStickerId, setGiftStickerId, giftChoice,
    hiddenSurprise, setHiddenSurprise,
    giftEditMode, setGiftEditMode, giftForm, setGiftForm,
    giftOptionsList, saveGiftOption, deleteGiftOption, restoreGiftDefaults
  };
}

Object.assign(exports, { useModel, GIFT_DEFAULTS })
})
