
Kimia.define("tabs/loveCards/love-cards", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.READY_CARDS = exports.CARD_BACKGROUNDS = exports.BUILDER_TEXTS = exports.BUILDER_MOODS = void 0;
exports.backgroundsFor = backgroundsFor;
exports.cardBackground = cardBackground;
exports.customCardDef = customCardDef;
exports.makeCustomLoveCard = makeCustomLoveCard;
exports.readyCardsInSection = readyCardsInSection;
/* Simple, useful love cards (Kimia's redesign, 2026-12-14).
 * The old long list of near-duplicate default cards no longer fills the
 * screen: ready cards are a small curated set, and the card builder is
 * the main way to make a card. Old card data, favorites and send
 * history are preserved in state; they just are not the main view. */

const ready = (id, owner, mood, emoji, labelFa, labelEn, captionFa, captionEn) => ({
  id,
  owner,
  mood,
  emoji,
  labelFa,
  labelEn,
  captionFa,
  captionEn,
  category: 'romantic'
});
const READY_CARDS = exports.READY_CARDS = [
// Kimia 🩷 — eight useful cards, one mood each, no duplicates.
ready('ready-kimia-hello', 'Kimia', 'hello', '👋🩷', 'سلام', 'Hello', 'سلام عشق دلم 🩷', 'Hello my love 🩷'), ready('ready-kimia-missing', 'Kimia', 'missing', '🥺🩷', 'دلتنگتم', 'I miss you', 'دلم برات تنگ شده 🩷', 'I miss you 🩷'), ready('ready-kimia-kiss', 'Kimia', 'kiss', '😘🩷', 'بوس', 'Kiss', 'یه بوس از دور 😘', 'A kiss from afar 😘'), ready('ready-kimia-hug', 'Kimia', 'hug', '🫂🩷', 'بغل', 'Hug', 'بغلت می‌کنم 🫂', 'Hugging you 🫂'), ready('ready-kimia-heart', 'Kimia', 'heart', '💖', 'قلبم برای تو', 'My heart for you', 'قلبم برای توست 💖', 'My heart is yours 💖'), ready('ready-kimia-laugh', 'Kimia', 'laugh', '🤭🩷', 'خنده‌ات قشنگه', 'Your laugh', 'خنده‌ات قشنگه 🤭', 'Your laugh is lovely 🤭'), ready('ready-kimia-morning', 'Kimia', 'smile', '🌅🩷', 'صبح بخیر', 'Good morning', 'صبح بخیر عشقم 🌅', 'Good morning my love 🌅'), ready('ready-kimia-night', 'Kimia', 'sleepy', '🌙🩷', 'شب بخیر', 'Good night', 'شب بخیر از دو شهر 🌙', 'Good night from two cities 🌙'),
// Ramin 🩵
ready('ready-ramin-hello', 'Ramin', 'hello', '👋🩵', 'سلام', 'Hello', 'سلام عشق دلم 🩵', 'Hello my love 🩵'), ready('ready-ramin-missing', 'Ramin', 'missing', '🥺🩵', 'دلتنگتم', 'I miss you', 'دلم برات تنگ شده 🩵', 'I miss you 🩵'), ready('ready-ramin-kiss', 'Ramin', 'kiss', '😘🩵', 'بوس', 'Kiss', 'یه بوس از دور 😘', 'A kiss from afar 😘'), ready('ready-ramin-hug', 'Ramin', 'hug', '🫂🩵', 'بغل', 'Hug', 'بغلت می‌کنم 🫂', 'Hugging you 🫂'), ready('ready-ramin-heart', 'Ramin', 'heart', '🩵', 'قلبم برای تو', 'My heart for you', 'قلبم برای توست 🩵', 'My heart is yours 🩵'), ready('ready-ramin-laugh', 'Ramin', 'laugh', '😂🩵', 'خنده‌ات قشنگه', 'Your laugh', 'خنده‌ات قشنگه 😂', 'Your laugh is lovely 😂'), ready('ready-ramin-morning', 'Ramin', 'smile', '🌅🩵', 'صبح بخیر', 'Good morning', 'صبح بخیر عشقم 🌅', 'Good morning my love 🌅'), ready('ready-ramin-night', 'Ramin', 'sleepy', '🌙🩵', 'شب بخیر', 'Good night', 'شب بخیر از دو شهر 🌙', 'Good night from two cities 🌙'),
// Shared 💗 — six practical long-distance cards.
ready('ready-both-video', 'both', 'hello', '📹💗', 'تماس تصویری بگیریم؟', 'Video call?', 'امشب تماس تصویری؟ 📹', 'Video call tonight? 📹'), ready('ready-both-tea', 'both', 'smile', '🍵💗', 'چای دونفره', 'Tea together', 'چای دونفره؟ 🍵', 'Tea together? 🍵'), ready('ready-both-song', 'both', 'heart', '🎵💗', 'آهنگ مشترک', 'Our song', 'یه آهنگ مشترک گوش بدیم؟ 🎵', 'Shall we listen to our song? 🎵'), ready('ready-both-film', 'both', 'laugh', '🎬💗', 'فیلم هم‌زمان', 'Film together', 'فیلم رو هم‌زمان ببینیم؟ 🎬', 'Film at the same time? 🎬'), ready('ready-both-date', 'both', 'kiss', '💗', 'قرار امشب', 'Tonight’s date', 'قرار امشبمون سر جاشه 💗', 'Our date tonight is on 💗'), ready('ready-both-meeting', 'both', 'missing', '✈️💗', 'دیدار بعدی', 'Next meeting', 'برای دیدار بعدی برنامه بچینیم؟ ✈️', 'Shall we plan our next meeting? ✈️')];
function readyCardsInSection(section) {
  return READY_CARDS.filter(card => card.owner === section);
}
const BUILDER_MOODS = exports.BUILDER_MOODS = [{
  id: 'smile',
  fa: 'لبخند',
  en: 'Smile',
  emoji: '😊'
}, {
  id: 'hello',
  fa: 'سلام',
  en: 'Hello',
  emoji: '👋'
}, {
  id: 'kiss',
  fa: 'بوس',
  en: 'Kiss',
  emoji: '😘'
}, {
  id: 'hug',
  fa: 'بغل',
  en: 'Hug',
  emoji: '🫂'
}, {
  id: 'heart',
  fa: 'قلب',
  en: 'Heart',
  emoji: '💖'
}, {
  id: 'laugh',
  fa: 'خنده',
  en: 'Laugh',
  emoji: '😂'
}, {
  id: 'missing',
  fa: 'دلتنگی',
  en: 'Missing you',
  emoji: '🥺'
}, {
  id: 'sleepy',
  fa: 'خواب‌آلود',
  en: 'Sleepy',
  emoji: '🌙'
}];
const BUILDER_TEXTS = exports.BUILDER_TEXTS = [{
  fa: 'سلام عشق دلم',
  en: 'Hello my love'
}, {
  fa: 'دلم برات تنگ شده',
  en: 'I miss you'
}, {
  fa: 'یه بوس از دور',
  en: 'A kiss from afar'
}, {
  fa: 'بغلت می‌کنم',
  en: 'Hugging you'
}, {
  fa: 'کنارتم',
  en: 'I am right here with you'
}, {
  fa: 'امشب تماس تصویری؟',
  en: 'Video call tonight?'
}, {
  fa: 'چای دونفره؟',
  en: 'Tea together?'
}, {
  fa: 'شب بخیر از دو شهر',
  en: 'Good night from two cities'
}];
const CARD_BACKGROUNDS = exports.CARD_BACKGROUNDS = [{
  id: 'kimia-pink',
  fa: 'صورتی کیمیا',
  en: 'Kimia pink',
  owner: 'Kimia',
  css: 'linear-gradient(150deg,#FFF0F7,#FFD6E8 55%,#FBCFE8)'
}, {
  id: 'kimia-peach',
  fa: 'هلویی لطیف',
  en: 'Soft peach',
  owner: 'Kimia',
  css: 'linear-gradient(150deg,#FFF7ED,#FFE4E6 55%,#FDE68A)'
}, {
  id: 'ramin-sky',
  fa: 'آبی آسمانی رامین',
  en: 'Ramin sky blue',
  owner: 'Ramin',
  css: 'linear-gradient(150deg,#EFF9FF,#DBF1FE 55%,#BAE6FD)'
}, {
  id: 'ramin-mint',
  fa: 'سبزآبی آرام',
  en: 'Calm teal',
  owner: 'Ramin',
  css: 'linear-gradient(150deg,#ECFDF5,#E0F2FE 55%,#A5F3FC)'
}, {
  id: 'both-love',
  fa: 'صورتی و آبی ما',
  en: 'Our pink & blue',
  owner: 'both',
  css: 'linear-gradient(130deg,#FFF0F7,#F3E8FF 52%,#E0F2FE)'
}, {
  id: 'both-sunset',
  fa: 'غروب دونفره',
  en: 'Our sunset',
  owner: 'both',
  css: 'linear-gradient(150deg,#FFF7ED,#FCE7F3 52%,#E0E7FF)'
}];
function cardBackground(id) {
  var _CARD_BACKGROUNDS$fin;
  return (_CARD_BACKGROUNDS$fin = CARD_BACKGROUNDS.find(bg => bg.id === id)) !== null && _CARD_BACKGROUNDS$fin !== void 0 ? _CARD_BACKGROUNDS$fin : CARD_BACKGROUNDS[4];
}
function backgroundsFor(owner) {
  return CARD_BACKGROUNDS.filter(bg => bg.owner === owner || bg.owner === 'both');
}
function makeCustomLoveCard(input) {
  var _input$now, _input$now2;
  const at = ((_input$now = input.now) !== null && _input$now !== void 0 ? _input$now : new Date()).toISOString();
  const caption = input.caption.trim().slice(0, 180);
  return {
    id: `custom-card-${((_input$now2 = input.now) !== null && _input$now2 !== void 0 ? _input$now2 : new Date()).getTime()}-${Math.random().toString(36).slice(2, 9)}`,
    owner: input.owner,
    mood: input.mood,
    ...(input.artId ? {
      artId: input.artId
    } : {}),
    captionFa: caption,
    captionEn: caption,
    background: input.background,
    author: input.author,
    createdAt: at,
    updatedAt: at
  };
}
function customCardDef(card) {
  return {
    id: card.id,
    owner: card.owner,
    mood: card.mood || 'heart',
    category: 'romantic',
    emoji: '💗',
    labelFa: 'کارت ساخته‌ی ما',
    labelEn: 'Our handmade card',
    captionFa: card.captionFa,
    captionEn: card.captionEn || card.captionFa
  };
}

})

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

Kimia.define("tabs/loveCards/sticker-card-art", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.DEFAULT_RAMIN_ART_PREFERENCE = exports.DEFAULT_KIMIA_ART_PREFERENCE = void 0;
exports.availableKimiaArtSets = availableKimiaArtSets;
exports.availableRaminArtSets = availableRaminArtSets;
exports.availableRaminArtStyles = availableRaminArtStyles;
exports.isBothArtId = isBothArtId;
exports.isKimiaArtId = isKimiaArtId;
exports.isPrivateStickerArtId = isPrivateStickerArtId;
exports.isRaminArtId = isRaminArtId;
exports.kimiaArtDescriptors = kimiaArtDescriptors;
exports.normalizeKimiaArtPreference = normalizeKimiaArtPreference;
exports.normalizeRaminArtPreference = normalizeRaminArtPreference;
exports.ownerToArtPerson = ownerToArtPerson;
exports.parseBothArtId = parseBothArtId;
exports.parseKimiaArtId = parseKimiaArtId;
exports.parseRaminArtId = parseRaminArtId;
exports.resolveBothArtId = resolveBothArtId;
exports.resolveKimiaArtId = resolveKimiaArtId;
exports.resolveRaminArtId = resolveRaminArtId;
exports.resolveStickerCardArtId = resolveStickerCardArtId;
exports.stickerCardArtPerson = stickerCardArtPerson;
exports.stickerCardMood = stickerCardMood;
/* Private cartoon artwork resolution for love cards.
 *
 * The images themselves are never bundled in this public repository.
 * This module only understands the stable ids of artwork that a phone
 * has imported into its private vault (for example
 * kimia-p3-03-hello-faithful) and chooses the matching mood for a card.
 * Emoji remains the fallback until that private artwork is imported. */

const DEFAULT_KIMIA_ART_PREFERENCE = exports.DEFAULT_KIMIA_ART_PREFERENCE = {
  set: 3,
  style: 'faithful'
};
const MOODS = new Set(['smile', 'hello', 'kiss', 'hug', 'heart', 'laugh', 'missing', 'sleepy', 'sulk']);

/* Set 1 was prepared before the faithful/chibi suffix became explicit:
 * 00 is the faithful smile, 01-05 are the chibi hello/smile/kiss/hug/heart,
 * 06-09 are the faithful laugh/missing/sulk/sleepy, and 10-16 complete
 * the remaining faithful/chibi pairs. Set 2 starts with a faithful smile
 * (00-cartoon) and a chibi smile (01-chibi); the rest carry their style. */
function inferredStyle(set, index, mood) {
  if (set === 1) {
    if (index === 0) return 'faithful';
    if (index >= 1 && index <= 5) return 'chibi';
    if (index >= 6 && index <= 9) return 'faithful';
  }
  if (set === 2 && index === 0) return 'faithful';
  if (set === 2 && index === 1) return 'chibi';
  return mood === 'sulk' ? 'faithful' : 'faithful';
}
function parseKimiaArtId(id) {
  const match = id.toLowerCase().match(/^kimia-p([1-9]\d*)-(\d{2})-(.+)$/);
  if (!match) return null;
  const set = Number(match[1]);
  const index = Number(match[2]);
  let rest = match[3];
  let style = null;
  if (rest.endsWith('-faithful')) {
    style = 'faithful';
    rest = rest.slice(0, -'-faithful'.length);
  }
  if (rest.endsWith('-chibi')) {
    style = 'chibi';
    rest = rest.slice(0, -'-chibi'.length);
  }
  const moodName = rest === 'cartoon' || rest === 'chibi' ? 'smile' : rest === 'heart-hands' ? 'heart' : rest;
  if (!MOODS.has(moodName)) return null;
  const mood = moodName;
  return {
    id,
    set,
    mood,
    style: style !== null && style !== void 0 ? style : inferredStyle(set, index, mood)
  };
}
function isKimiaArtId(id) {
  return parseKimiaArtId(id) !== null;
}

/** Artwork records are not standalone cards; they decorate existing cards. */
function isPrivateStickerArtId(id) {
  return isKimiaArtId(id) || /^ramin-p[1-9]\d*-\d{2}-/.test(id.toLowerCase()) || /^both-p[1-9]\d*-\d{2}-/.test(id.toLowerCase());
}
function kimiaArtDescriptors(ids) {
  const byId = new Map();
  for (const id of ids) {
    const descriptor = parseKimiaArtId(id);
    if (descriptor) byId.set(id, descriptor);
  }
  return [...byId.values()];
}
function availableKimiaArtSets(ids) {
  return [...new Set(kimiaArtDescriptors(ids).map(art => art.set))].sort((a, b) => a - b);
}
function normalizeKimiaArtPreference(value, availableSets = []) {
  var _availableSets$;
  const style = (value === null || value === void 0 ? void 0 : value.style) === 'chibi' ? 'chibi' : 'faithful';
  const requestedSet = Number(value === null || value === void 0 ? void 0 : value.set);
  if (Number.isInteger(requestedSet) && requestedSet > 0 && (!availableSets.length || availableSets.includes(requestedSet))) {
    return {
      set: requestedSet,
      style
    };
  }
  if (availableSets.includes(DEFAULT_KIMIA_ART_PREFERENCE.set)) {
    return {
      set: DEFAULT_KIMIA_ART_PREFERENCE.set,
      style
    };
  }
  return {
    set: (_availableSets$ = availableSets[0]) !== null && _availableSets$ !== void 0 ? _availableSets$ : DEFAULT_KIMIA_ART_PREFERENCE.set,
    style
  };
}
const CARD_MOODS = {
  'ramin-hello-hearts': 'hello',
  'kimia-salam': 'hello',
  'ramin-deltang': 'missing',
  'kimia-deltang': 'missing',
  'ramin-heart': 'heart',
  'kimia-heart': 'heart',
  'both-infinity': 'heart',
  'ramin-laughing': 'laugh',
  'kimia-khande': 'laugh',
  'ramin-thumbs-up': 'smile',
  'ramin-peace': 'hug',
  'kimia-support': 'hug',
  'both-proud': 'smile',
  'both-coffee': 'smile',
  'both-dinner': 'smile',
  'both-video-call': 'hello',
  'ramin-arms-crossed': 'sulk',
  'ramin-thinking': 'missing',
  'ramin-thinking-yellow': 'missing',
  'ramin-thinking-red': 'missing',
  'ramin-barbecue': 'smile',
  'ramin-video-call': 'hello',
  'ramin-coffee-lake': 'smile',
  'ramin-laughing-2': 'laugh',
  'both-video-date': 'hello',
  'both-film-together': 'smile',
  'both-sleep-call': 'sleepy',
  'both-online-game': 'laugh',
  'both-song-together': 'heart',
  'both-memories-share': 'smile',
  'both-virtual-kiss': 'kiss',
  'both-countdown-call': 'missing',
  'both-good-morning': 'hello',
  'both-good-night': 'sleepy',
  'both-voice-note': 'kiss',
  'both-poem-aloud': 'smile',
  'both-plan-trip': 'hello',
  'both-tea-sweets': 'smile',
  'ramin-santur': 'smile',
  'both-chaharmezrab-kimia': 'heart',
  'both-payvar-music': 'smile',
  'both-poetry-calligraphy': 'smile',
  'both-abgoosht': 'smile',
  'both-future-coop': 'heart',
  'both-kawasaki-dream': 'hello',
  'both-dance-video': 'laugh',
  'kimia-qanun': 'heart',
  'kimia-tombak': 'laugh',
  'both-qanun-santur': 'heart',
  'both-tombak-santur': 'laugh',
  'both-dance-traditional': 'laugh',
  'both-play-together': 'smile',
  'both-teach-rhythm': 'laugh'
};
function stickerCardMood(card) {
  if (card.mood && MOODS.has(card.mood)) return card.mood;
  const mapped = CARD_MOODS[card.id];
  if (mapped) return mapped;
  if (card.category === 'greeting') return 'hello';
  if (card.category === 'fun') return 'laugh';
  if (card.category === 'support') return 'hug';
  if (card.category === 'music') return 'laugh';
  if (card.category === 'date') return 'smile';
  return 'heart';
}

/* Pink cards depict Kimia and blue cards depict Ramin. A shared (both)
 * card follows the sender, so Kimia's own artwork appears on shared cards
 * she sends and Ramin's artwork appears on shared cards he sends. */
function stickerCardArtPerson(card, sender) {
  if (card.owner === 'Kimia') return 'Kimia';
  if (card.owner === 'Ramin') return 'Ramin';
  return sender;
}
const MOOD_FALLBACKS = {
  smile: ['smile', 'hello', 'heart'],
  hello: ['hello', 'smile', 'heart'],
  kiss: ['kiss', 'heart', 'smile'],
  hug: ['hug', 'heart', 'smile'],
  heart: ['heart', 'kiss', 'smile'],
  laugh: ['laugh', 'smile', 'hello'],
  missing: ['missing', 'heart', 'hug', 'smile'],
  sleepy: ['sleepy', 'smile', 'heart'],
  sulk: ['sulk', 'missing', 'smile']
};
function resolveKimiaArtId(mood, ids, preference = DEFAULT_KIMIA_ART_PREFERENCE) {
  const art = kimiaArtDescriptors(ids);
  if (!art.length) return null;
  const normalized = normalizeKimiaArtPreference(preference, availableKimiaArtSets(art.map(item => item.id)));
  const otherStyle = normalized.style === 'faithful' ? 'chibi' : 'faithful';
  const setOrder = [normalized.set, ...availableKimiaArtSets(art.map(item => item.id)).filter(set => set !== normalized.set)];
  for (const wantedMood of MOOD_FALLBACKS[mood]) {
    for (const set of setOrder) {
      const exact = art.find(item => item.set === set && item.mood === wantedMood && item.style === normalized.style);
      if (exact) return exact.id;
      const other = art.find(item => item.set === set && item.mood === wantedMood && item.style === otherStyle);
      if (other) return other.id;
    }
  }
  return null;
}
const RAMIN_MOOD_ART = {
  smile: ['ramin-hello-hearts', 'ramin-thumbs-up', 'ramin-heart'],
  hello: ['ramin-hello-hearts', 'ramin-video-call', 'ramin-thumbs-up'],
  kiss: ['ramin-heart', 'ramin-hello-hearts'],
  hug: ['ramin-peace', 'ramin-heart'],
  heart: ['ramin-heart', 'ramin-hello-hearts'],
  laugh: ['ramin-laughing', 'ramin-laughing-2', 'ramin-hello-hearts'],
  missing: ['ramin-heart', 'ramin-thinking', 'ramin-thinking-red', 'ramin-thinking-yellow'],
  sleepy: ['ramin-peace', 'ramin-heart'],
  sulk: ['ramin-arms-crossed', 'ramin-heart']
};
function resolveStickerCardArtId(card, sender, ids, preference = DEFAULT_KIMIA_ART_PREFERENCE, raminPreference = DEFAULT_RAMIN_ART_PREFERENCE) {
  const available = new Set(ids);
  const person = stickerCardArtPerson(card, sender);
  const mood = stickerCardMood(card);
  // Shared cards prefer future couple artwork when it exists; until
  // Kimia and Ramin create it, they fall through to the sender's art.
  if (card.owner === 'both') {
    const coupleArt = resolveBothArtId(mood, available);
    if (coupleArt) return coupleArt;
  }
  if (person === 'Kimia') {
    var _resolveKimiaArtId;
    return (_resolveKimiaArtId = resolveKimiaArtId(mood, available, preference)) !== null && _resolveKimiaArtId !== void 0 ? _resolveKimiaArtId : available.has(card.id) ? card.id : null;
  }
  if (available.has(card.id)) return card.id;
  return resolveRaminArtId(mood, available, raminPreference);
}
function ownerToArtPerson(owner, sender) {
  return stickerCardArtPerson({
    owner
  }, sender);
}

/* Ramin artwork sets: the prepared legacy pack is set 1 / faithful.
 * Future packs named ramin-p<set>-<nn>-<mood>-<style> get their own
 * set/style choice, mirroring Kimia's picker. */

const DEFAULT_RAMIN_ART_PREFERENCE = exports.DEFAULT_RAMIN_ART_PREFERENCE = {
  set: 1,
  style: 'faithful'
};
function parseRaminArtId(id) {
  const match = id.toLowerCase().match(/^ramin-p([1-9]\d*)-(\d{2})-(.+)$/);
  if (!match) return null;
  let rest = match[3];
  let style = 'faithful';
  if (rest.endsWith('-faithful')) rest = rest.slice(0, -'-faithful'.length);else if (rest.endsWith('-chibi')) {
    style = 'chibi';
    rest = rest.slice(0, -'-chibi'.length);
  }
  const moodName = rest === 'heart-hands' ? 'heart' : rest;
  if (!MOODS.has(moodName)) return null;
  return {
    id,
    set: Number(match[1]),
    mood: moodName,
    style
  };
}
function isRaminArtId(id) {
  return parseRaminArtId(id) !== null;
}
function availableRaminArtSets(ids) {
  const sets = new Set();
  for (const id of ids) {
    const parsed = parseRaminArtId(id);
    if (parsed) sets.add(parsed.set);else if (id.startsWith('ramin-')) sets.add(1);
  }
  return [...sets].sort((a, b) => a - b);
}
function availableRaminArtStyles(ids) {
  const styles = new Set();
  for (const id of ids) {
    const parsed = parseRaminArtId(id);
    if (parsed) styles.add(parsed.style);else if (id.startsWith('ramin-')) styles.add('faithful');
  }
  return [...styles];
}
function normalizeRaminArtPreference(value, availableSets = []) {
  var _availableSets$2;
  const style = (value === null || value === void 0 ? void 0 : value.style) === 'chibi' ? 'chibi' : 'faithful';
  const requestedSet = Number(value === null || value === void 0 ? void 0 : value.set);
  if (Number.isInteger(requestedSet) && requestedSet > 0 && (!availableSets.length || availableSets.includes(requestedSet))) {
    return {
      set: requestedSet,
      style
    };
  }
  return {
    set: (_availableSets$2 = availableSets[0]) !== null && _availableSets$2 !== void 0 ? _availableSets$2 : DEFAULT_RAMIN_ART_PREFERENCE.set,
    style
  };
}
function resolveRaminArtId(mood, ids, preference = DEFAULT_RAMIN_ART_PREFERENCE) {
  const available = new Set(ids);
  const parsed = [...available].map(parseRaminArtId).filter(item => Boolean(item));
  if (parsed.length) {
    const sets = availableRaminArtSets(available);
    const normalized = normalizeRaminArtPreference(preference, sets);
    const otherStyle = normalized.style === 'faithful' ? 'chibi' : 'faithful';
    const setOrder = [normalized.set, ...sets.filter(set => set !== normalized.set)];
    for (const wantedMood of MOOD_FALLBACKS[mood]) {
      for (const set of setOrder) {
        const exact = parsed.find(item => item.set === set && item.mood === wantedMood && item.style === normalized.style);
        if (exact) return exact.id;
        const other = parsed.find(item => item.set === set && item.mood === wantedMood && item.style === otherStyle);
        if (other) return other.id;
      }
    }
  }
  for (const candidate of RAMIN_MOOD_ART[mood]) {
    if (available.has(candidate)) return candidate;
  }
  return null;
}

/* Future couple artwork for shared cards (Kimia + Ramin together).
 * Kimia asked to create these later, so no such image exists yet and
 * none is generated now. The mapping is ready: a future private pack
 * named both-p<set>-<nn>-<mood>-<style> will automatically take over
 * shared cards; until then shared cards use the sender's artwork. */

function parseBothArtId(id) {
  const match = id.toLowerCase().match(/^both-p([1-9]\d*)-(\d{2})-(.+)$/);
  if (!match) return null;
  let rest = match[3];
  let style = 'faithful';
  if (rest.endsWith('-faithful')) rest = rest.slice(0, -'-faithful'.length);else if (rest.endsWith('-chibi')) {
    style = 'chibi';
    rest = rest.slice(0, -'-chibi'.length);
  }
  const moodName = rest === 'heart-hands' ? 'heart' : rest;
  if (!MOODS.has(moodName)) return null;
  return {
    id,
    set: Number(match[1]),
    mood: moodName,
    style
  };
}
function isBothArtId(id) {
  return parseBothArtId(id) !== null;
}
function resolveBothArtId(mood, ids) {
  const parsed = [...ids].map(parseBothArtId).filter(item => Boolean(item));
  for (const wantedMood of MOOD_FALLBACKS[mood]) {
    const exact = parsed.find(item => item.mood === wantedMood);
    if (exact) return exact.id;
  }
  return null;
}

})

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
