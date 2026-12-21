Kimia.define("tabs/home/model", (exports, get, session) => {
"use strict";
const { dailyHafezIndex, tehranDateKey } = get("poems")
const { dedupeFalRecords, makeFalRecord } = get("tabs/home/fal-records")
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
  const { workDayView, setWorkDayView } = props;
  // No per-second clock here: it was unused, yet re-rendered the whole
  // home screen every second and made scrolling jank.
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
