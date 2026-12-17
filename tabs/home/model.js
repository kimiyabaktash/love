Kimia.define("tabs/home/model", (exports, get, session) => {
"use strict";
const { dailyHafezIndex, tehranDateKey } = get("poems")
const { dedupeFalRecords, makeFalRecord } = get("tabs/home/fal-records")
const { STICKERS, stickerById } = get("tabs/loveCards/sticker-manifest")
const { availableKimiaArtSets, availableRaminArtSets, isPrivateStickerArtId, normalizeKimiaArtPreference, normalizeRaminArtPreference, resolveStickerCardArtId } = get("tabs/loveCards/sticker-card-art")
const { READY_CARDS, customCardDef } = get("tabs/loveCards/love-cards")
const { applyStickerText } = get("tabs/loveCards/sticker-text")
const { Home, Smile, Images, Music2, Sparkles, CalendarDays, Wallet, Settings, BookHeart, Gift, Dices, SunMoon } = get("icons")
const { normalizeMoods } = get("lib/state-normalize")
function useModel(props) {
  var _data$falRecords;
  const {
    tr,
    language,
    data,
    profile,
    setData,
    section,
    setSection,
    setLoveTab,
    unreadActivityCount,
    allActivities,
    openActivity,
    setCalendarTab,
    isUnreadActivity
  } = props;
  const moodRecords = ViewState.memo(() => normalizeMoods(data.moods), [data.moods]);
  const [quoteIndex, setQuoteIndex] = ViewState.state(() => dailyHafezIndex(new Date()));
  ViewState.watch(() => {
    // Daily poem is derived only from the Tehran calendar date, never device-local storage.
    setQuoteIndex(dailyHafezIndex(new Date()));
  }, []);
  const { vaultUrls, setVaultUrls } = props;
  const [kimiaArtPreference, setKimiaArtPreference] = ViewState.state(() => {
    try {
      return normalizeKimiaArtPreference(JSON.parse(session.getItem('us-kimia-sticker-art-preference') || 'null'));
    } catch {
      return normalizeKimiaArtPreference(null);
    }
  });
  const [raminArtPreference, setRaminArtPreference] = ViewState.state(() => {
    try {
      return normalizeRaminArtPreference(JSON.parse(session.getItem('us-ramin-sticker-art-preference') || 'null'));
    } catch {
      return normalizeRaminArtPreference(null);
    }
  });
  const { vaultHashUrls, setVaultHashUrls } = props;
  const { customStickers, setCustomStickers } = props;
  const allStickers = ViewState.memo(() => {
    var _data$customLoveCards;
    return [...READY_CARDS, ...((_data$customLoveCards = data.customLoveCards) !== null && _data$customLoveCards !== void 0 ? _data$customLoveCards : []).map(customCardDef), ...STICKERS, ...customStickers.filter(c => !STICKERS.some(st => st.id === c.id) && !isPrivateStickerArtId(c.id))].map(st => applyStickerText(st, data.stickerTexts));
  }, [customStickers, data.stickerTexts, data.customLoveCards]);
  const stickerDef = id => {
    var _allStickers$find;
    const found = (_allStickers$find = allStickers.find(st => st.id === id)) !== null && _allStickers$find !== void 0 ? _allStickers$find : stickerById(id);
    return found ? applyStickerText(found, data.stickerTexts) : undefined;
  };
  const kimiaArtSets = ViewState.memo(() => availableKimiaArtSets(Object.keys(vaultUrls)), [vaultUrls]);
  const activeKimiaArtPreference = ViewState.memo(() => normalizeKimiaArtPreference(kimiaArtPreference, kimiaArtSets), [kimiaArtPreference, kimiaArtSets]);
  const raminArtSets = ViewState.memo(() => availableRaminArtSets(Object.keys(vaultUrls)), [vaultUrls]);
  const activeRaminArtPreference = ViewState.memo(() => normalizeRaminArtPreference(raminArtPreference, raminArtSets), [raminArtPreference, raminArtSets]);
  const stickerArtIdFor = (st, sender = profile) => resolveStickerCardArtId(st, sender, Object.keys(vaultUrls), activeKimiaArtPreference, activeRaminArtPreference);
  const stickerArtUrlFor = (st, sender = profile) => {
    const artId = stickerArtIdFor(st, sender);
    return artId ? vaultUrls[artId] : undefined;
  };
  const sendArtUrl = send => {
    var _ref;
    if (send.imageHash && vaultHashUrls[send.imageHash]) return vaultHashUrls[send.imageHash];
    if (send.artId && vaultUrls[send.artId]) return vaultUrls[send.artId];
    const st = stickerDef(send.stickerId);
    return (_ref = st ? stickerArtUrlFor(st, send.author) : undefined) !== null && _ref !== void 0 ? _ref : vaultUrls[send.stickerId];
  };
  const { workDayView, setWorkDayView } = props;
  const [clock, setClock] = ViewState.state(Date.now());
  ViewState.watch(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const nav = [{
    id: 'home',
    label: tr('خانه‌ی عشق', 'Love Home'),
    icon: Home
  }, {
    id: 'sky',
    label: tr('آسمان عشق', 'Sky of Love'),
    icon: SunMoon
  }, {
    id: 'dates',
    label: tr('تقویم ما', 'Our Calendar'),
    icon: CalendarDays
  }, {
    id: 'mood',
    label: tr('حال دل ما', 'Our Hearts'),
    icon: Smile
  }, {
    id: 'shared',
    label: tr('نامه و دلنوشته', 'Letters & Notes'),
    icon: BookHeart
  }, {
    id: 'love',
    label: tr('هدیه‌های عاشقانه', 'Love Gifts'),
    icon: Gift
  }, {
    id: 'memories',
    label: tr('خاطرات ما', 'Our Memories'),
    icon: Images
  }, {
    id: 'music',
    label: tr('کتابخانه‌ی عشق', 'Love Library'),
    icon: Music2
  }, {
    id: 'dreams',
    label: tr('رؤیاهای ما', 'Our Dreams'),
    icon: Sparkles
  }, {
    id: 'fun',
    label: tr('بازی و سرگرمی', 'Games & Fun'),
    icon: Dices
  }, {
    id: 'money',
    label: tr('حساب مشترک ما', 'Our Shared Account'),
    icon: Wallet
  }, {
    id: 'settings',
    label: tr('تنظیمات', 'Settings'),
    icon: Settings
  }];
  const otherProfile = profile === 'Kimia' ? 'Ramin' : 'Kimia';
  const recentActivities = allActivities.filter(item => item.author === otherProfile).slice(0, 3);
  const activityKindLabel = kind => kind === 'dream' ? tr('رؤیا', 'Dream') : kind === 'memory' ? tr('خاطره', 'Memory') : kind === 'letter' ? tr('نامه', 'Letter') : kind === 'sticker' ? tr('کارت عشق', 'Love card') : kind === 'gift' ? tr('هدیه', 'Gift') : kind === 'event' ? tr('رویداد تقویم', 'Calendar event') : kind === 'music' ? tr('آهنگ', 'Song') : kind === 'media' ? tr('کتابخانه', 'Library') : kind === 'dispute' ? tr('آشتی و گفت‌وگو', 'Peace & Talk') : kind === 'expense' ? tr('هزینه‌ی مشترک', 'Shared expense') : kind === 'shopping' ? tr('سبد خرید', 'Shopping') : kind === 'trip' ? tr('سفر', 'Trip') : tr('فعالیت', 'Activity');
  const activityKindIcon = kind => kind === 'dream' ? '✨' : kind === 'memory' ? '📷' : kind === 'letter' ? '💌' : kind === 'gift' ? '🎁' : kind === 'sticker' ? '💗' : kind === 'event' ? '📅' : kind === 'music' ? '🎵' : kind === 'media' ? '🎬' : kind === 'dispute' ? '🕊️' : kind === 'expense' ? '🧾' : kind === 'shopping' ? '🛍️' : kind === 'trip' ? '🧳' : '🔔';
  const falTodayKey = tehranDateKey(new Date());
  const falRecords = dedupeFalRecords((_data$falRecords = data.falRecords) !== null && _data$falRecords !== void 0 ? _data$falRecords : []);
  const falTodayRecord = falRecords.find(r => r.date === falTodayKey);
  const recordTodayFal = () => {
    if (falTodayRecord) return;
    const record = makeFalRecord(falTodayKey, quoteIndex, profile, new Date().toISOString());
    setData(old => {
      var _old$falRecords;
      return {
        ...old,
        falRecords: dedupeFalRecords([record, ...((_old$falRecords = old.falRecords) !== null && _old$falRecords !== void 0 ? _old$falRecords : [])])
      };
    });
  };
  return {
    tr,
    language,
    data,
    profile,
    setData,
    section,
    setSection,
    setLoveTab,
    unreadActivityCount,
    openActivity,
    setCalendarTab,
    isUnreadActivity,
    moodRecords,
    quoteIndex,
    stickerDef,
    sendArtUrl,
    setWorkDayView,
    nav,
    recentActivities,
    activityKindLabel,
    activityKindIcon,
    falTodayRecord,
    recordTodayFal
  };
}

Object.assign(exports, { useModel })
})
