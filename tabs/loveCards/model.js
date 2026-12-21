Kimia.define("tabs/loveCards/model", (exports, get, session) => {
"use strict";

// 1.1.0.46 — love cards after the old sticker library was removed
// (Kimiya): the card picker feeds only from the shared sticker album,
// and the surprise card keeps its own gift options (same ids as
// before, so saved edits/deletes in giftOptions still apply). Old
// sent cards keep rendering with a heart fallback in the views.
const GIFT_DEFAULTS = [
  { id: "both-coffee", emoji: "🍵💗", labelFa: "چای دونفره از راه دور", labelEn: "Tea together from afar", captionFa: "هرکدوم چای‌مون رو بریزیم و با تماس تصویری چای دونفره بخوریم؟ 🍵💗", captionEn: "Shall we each pour a tea and drink it together on a video call? 🍵💗" },
  { id: "both-dinner", emoji: "🍕", labelFa: "شام دونفره با تماس تصویری", labelEn: "Dinner together on video call", captionFa: "هرکدام غذای خودش را آماده کند و با تماس تصویری، سر یک سفره‌ی مجازی شام بخوریم 🍕💗", captionEn: "Each of us prepares our own food and we eat dinner together on a video call 🍕💗" },
  { id: "both-video-call", emoji: "📹💗", labelFa: "تماس تصویری؟", labelEn: "Video call?", captionFa: "امشب تماس تصویری؟ دلم برای صدایت تنگ شده 📹💗", captionEn: "Video call tonight? I miss your voice 📹💗" },
  { id: "ramin-barbecue", emoji: "🍳📹", labelFa: "آشپزی دونفره آنلاین", labelEn: "Cooking together online", captionFa: "یک غذای یکسان انتخاب کنیم و هرکدام در آشپزخانه‌ی خودش، با تماس تصویری با هم بپزیم 🍳💗", captionEn: "Let’s choose the same dish and cook it together on a video call, each in our own kitchen 🍳💗" },
  { id: "ramin-coffee-lake", emoji: "🍵🩵", labelFa: "چای و حرف‌های قشنگ", labelEn: "Tea & sweet talk", captionFa: "با یک استکان چای و تماس تصویری، حرف‌های قشنگ بزنیم؟ 🍵💗", captionEn: "A glass of tea, a video call, and sweet talk? 🍵💗" },
  { id: "both-video-date", emoji: "📹💗", labelFa: "قرار تصویری امشب", labelEn: "Video date tonight", captionFa: "امشب قرار تصویری داریم؛ مثل یک قرار واقعی آماده شو 📹💗", captionEn: "Video date tonight; get ready like a real date 📹💗" },
  { id: "both-film-together", emoji: "🎬💗", labelFa: "فیلم هم‌زمان", labelEn: "Film together", captionFa: "یک فیلم انتخاب کنیم و هم‌زمان با تماس تصویری ببینیم؟ 🎬💗", captionEn: "Shall we pick a film and watch it at the same time on a call? 🎬💗" },
  { id: "both-online-game", emoji: "🎲💗", labelFa: "بازی آنلاین دونفره", labelEn: "Online game together", captionFa: "یک بازی آنلاین دونفره بزنیم و کلی بخندیم؟ 🎲💗", captionEn: "Shall we play an online game together and laugh a lot? 🎲💗" },
  { id: "both-song-together", emoji: "🎵💗", labelFa: "آهنگ مشترک", labelEn: "Our song together", captionFa: "یک آهنگ رو هم‌زمان گوش بدیم و به هم فکر کنیم؟ 🎵💗", captionEn: "Shall we listen to one song at the same time and think of each other? 🎵💗" },
  { id: "both-poem-aloud", emoji: "📖💗", labelFa: "شعرخوانی در تماس", labelEn: "Poem aloud on call", captionFa: "در تماس امشب یک شعر عاشقانه برای هم بخوانیم؟ 📖💗", captionEn: "Shall we read a love poem to each other on tonight’s call? 📖💗" },
  { id: "both-plan-trip", emoji: "✈️💗", labelFa: "برنامه‌ی دیدار بعدی", labelEn: "Plan our next meeting", captionFa: "بیا برای دیدار بعدیمون با هم برنامه بچینیم ✈️💗", captionEn: "Let’s plan our next meeting together ✈️💗" },
  { id: "both-tea-sweets", emoji: "🍵🍰", labelFa: "چای و شیرینی دونفره", labelEn: "Tea & sweets together", captionFa: "چای بریز و شیرینی موردعلاقه‌ات رو بیار؛ با تماس تصویری چای و شیرینی دونفره بخوریم 🍵🍰💗", captionEn: "Pour some tea and bring your favourite sweets; tea and sweets together on a video call 🍵🍰💗" },
  { id: "both-payvar-music", emoji: "🎵🩵", labelFa: "موسیقی سنتی و پایور", labelEn: "Traditional music & Payvar", captionFa: "یک قطعه از مکتب استاد پایور با هم گوش بدیم و درباره‌اش حرف بزنیم؟ 🎵💗", captionEn: "Shall we listen to a piece from Master Payvar’s school and talk about it? 🎵💗" },
  { id: "both-poetry-calligraphy", emoji: "✒️💗", labelFa: "شعر و خوشنویسی", labelEn: "Poetry & calligraphy", captionFa: "یک شعر انتخاب کنیم؛ تو بخوان و من با خوشنویسی برات بنویسمش ✒️💗", captionEn: "Let’s choose a poem; you read it and I will write it for you in calligraphy ✒️💗" },
  { id: "both-abgoosht", emoji: "🍲💗", labelFa: "آبگوشت پختن با تماس تصویری", labelEn: "Cooking abgoosht on video call", captionFa: "هرکدام آبگوشت خودش را بپزد و با تماس تصویری حرف بزنیم و با هم بخوریم؛ مثل سر یک سفره 🍲💗", captionEn: "Each of us cooks our own abgoosht and we talk and eat together on a video call 🍲💗" },
  { id: "both-kawasaki-dream", emoji: "🏍️🩵", labelFa: "برنامه‌ریزی سفر موتورسواری آینده", labelEn: "Plan a future motorcycle trip", captionFa: "برای آینده برنامه بچینیم: یک روز با موتور سبزآبی‌ات، جاده و باد و ما دو نفر 🏍️💗", captionEn: "Let’s plan for the future: one day, your green-blue motorcycle, the road, the wind, and us 🏍️💗" }
];

function useModel(props) {
  const { language, tr, loveTab, setLoveTab, data, setData, profile, setSection, setSyncNotice } = props;
  const sheets = data.stickerSheets || [];
  const [pickedSheetId, setPickedSheetId] = ViewState.state(null);
  const [pickedCell, setPickedCell] = ViewState.state(null);
  const [stickerCaption, setStickerCaption] = ViewState.state('');
  const [giftStickerId, setGiftStickerId] = ViewState.state('both-video-date');
  const [giftRevealed, setGiftRevealed] = ViewState.state(false);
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
    const defaults = GIFT_DEFAULTS.map(st => {
      const o = overrides.get(st.id);
      if (o && o.hidden) return null;
      return {
        ...st,
        emoji: (o && o.emoji) || st.emoji,
        labelFa: (o && o.labelFa) || st.labelFa,
        labelEn: (o && o.labelEn) || st.labelEn,
        captionFa: (o && o.captionFa) || st.captionFa,
        captionEn: (o && o.captionEn) || st.captionEn,
        custom: false
      };
    }).filter(Boolean);
    const customs = giftOptionOverrides
      .filter(o => o.custom && !o.hidden && !GIFT_DEFAULTS.some(st => st.id === o.id))
      .map(o => ({
        id: o.id, emoji: o.emoji || '🎁💗',
        labelFa: o.labelFa || '', labelEn: o.labelEn || o.labelFa || '',
        captionFa: o.captionFa || o.labelFa || '', captionEn: o.captionEn || o.captionFa || o.labelFa || '',
        custom: true
      }));
    return [...defaults, ...customs];
  }, [data.giftOptions]);

  const saveGiftOption = () => {
    if (!giftForm || !giftForm.label.trim()) return;
    const label = giftForm.label.trim().slice(0, 60);
    const record = {
      id: giftForm.id || 'gift-custom-' + crypto.randomUUID(),
      emoji: giftForm.emoji.trim().slice(0, 12) || '🎁💗',
      labelFa: label, labelEn: label,
      captionFa: giftForm.caption.trim().slice(0, 180) || label,
      captionEn: giftForm.caption.trim().slice(0, 180) || label,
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
    if (giftStickerId === id) {
      const next = giftOptionsList.find(o => o.id !== id);
      if (next) setGiftStickerId(next.id);
    }
  };
  const restoreGiftDefaults = () => {
    setData(old => ({ ...old, giftOptions: (old.giftOptions || []).filter(o => o.custom) }));
  };

  const sendSheetCard = () => {
    if (!pickedSheet || pickedCell === null || !stickerCaption.trim()) return;
    const send = {
      id: crypto.randomUUID(),
      stickerId: 'sheet:' + pickedSheet.id + ':' + pickedCell,
      caption: stickerCaption.trim(), author: profile, gift: false,
      owner: pickedSheet.owner, sheetId: pickedSheet.id, cell: pickedCell,
      createdAt: new Date().toISOString()
    };
    setData(old => ({ ...old, stickerSends: [send, ...(old.stickerSends || [])] }));
    setPickedCell(null); setStickerCaption('');
    setSyncNotice(tr('کارت ثبت شد؛ برای ارسال به گوشی دیگر همگام‌سازی کن.', 'Card saved; sync to send it to the other phone.'));
    setSection('home');
  };
  const sendGift = gift => {
    const send = {
      id: crypto.randomUUID(), stickerId: gift.id,
      caption: language === 'fa' ? gift.captionFa : gift.captionEn,
      author: profile, gift: true,
      stickerDef: { id: gift.id, owner: 'both', category: 'date', emoji: gift.emoji, labelFa: gift.labelFa, labelEn: gift.labelEn, captionFa: gift.captionFa, captionEn: gift.captionEn },
      createdAt: new Date().toISOString()
    };
    setData(old => ({ ...old, stickerSends: [send, ...(old.stickerSends || [])] }));
    setSyncNotice(tr('کارت ثبت شد؛ برای ارسال به گوشی دیگر همگام‌سازی کن.', 'Card saved; sync to send it to the other phone.'));
  };

  return {
    language, tr, loveTab, setLoveTab, data, setData, profile, setSection, setSyncNotice,
    cardSheets, pickedSheet, setPickedSheetId, pickedCell, setPickedCell,
    stickerCaption, setStickerCaption, sendSheetCard,
    giftStickerId, setGiftStickerId, giftRevealed, setGiftRevealed,
    giftEditMode, setGiftEditMode, giftForm, setGiftForm,
    giftOptionsList, saveGiftOption, deleteGiftOption, restoreGiftDefaults, sendGift
  };
}

Object.assign(exports, { useModel, GIFT_DEFAULTS })
})
