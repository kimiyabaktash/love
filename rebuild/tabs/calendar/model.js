Kimia.define("tabs/calendar/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _lucideReact = get("icons");
var _react = get("react");
var _DualDatePicker = _interopRequireDefault(get("components/DualDatePicker"));
var _OverflowMenu = _interopRequireDefault(get("components/OverflowMenu"));
var _helpers = get("app/helpers");
var _periodCare = get("tabs/calendar/period-care");
var _workRecurrence = get("tabs/calendar/work-recurrence");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function useModel(props) {
  var _data$events, _data$careShare, _periodStats$averageB, _periodStats$latest, _latestCycle$pmsDays;
  const {
    profile,
    language,
    tr,
    data,
    setData,
    calendarTab,
    setCalendarTab,
    periodCycles,
    setPeriodCycles
  } = props;
  const calendarTouchStart = (0, _react.useRef)(null);
  const calendarSwipeSuppressUntil = (0, _react.useRef)(0);
  const [calendarAnchor, setCalendarAnchor] = (0, _react.useState)(() => new Date());
  const [calendarMode, setCalendarMode] = (0, _react.useState)(() => {
    const saved = session.getItem(`us-calendar-mode-${profile.toLowerCase()}`);
    return saved === 'persian' || saved === 'gregorian' ? saved : profile === 'Kimia' ? 'persian' : 'gregorian';
  });
  const changeCalendarMode = mode => {
    setCalendarMode(mode);
    session.setItem(`us-calendar-mode-${profile.toLowerCase()}`, mode);
  };
  const workOwner = profile;
  const [workStart, setWorkStart] = (0, _react.useState)('09:00');
  const [workEnd, setWorkEnd] = (0, _react.useState)('10:00');
  const [workNote, setWorkNote] = (0, _react.useState)('');
  const [workRepeat, setWorkRepeat] = (0, _react.useState)(false);
  const [workWeekdays, setWorkWeekdays] = (0, _react.useState)([]);
  const [workUntil, setWorkUntil] = (0, _react.useState)('');
  const [workEndMode, setWorkEndMode] = (0, _react.useState)('none');
  const [workEditing, setWorkEditing] = (0, _react.useState)(null);
  const [workMenuAction, setWorkMenuAction] = (0, _react.useState)(null);
  const [workEntryZone, setWorkEntryZoneState] = (0, _react.useState)(() => session.getItem(`us-entry-zone-${profile.toLowerCase()}`) || (profile === 'Kimia' ? _helpers.TEHRAN_TZ : _helpers.REGINA_TZ));
  const setWorkEntryZone = tz => {
    setWorkEntryZoneState(tz);
    session.setItem(`us-entry-zone-${profile.toLowerCase()}`, tz);
  };
  const [zoneSearch, setZoneSearch] = (0, _react.useState)('');
  const [cityMenuOpen, setCityMenuOpen] = (0, _react.useState)(false);
  const [nowTick, setNowTick] = (0, _react.useState)(() => Date.now());
  (0, _react.useEffect)(() => {
    const t = setInterval(() => setNowTick(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  const [selectedCalendarDate, setSelectedCalendarDate] = (0, _react.useState)(() => (0, _helpers.localDateKey)(new Date()));
  const [eventTitle, setEventTitle] = (0, _react.useState)('');
  const [eventNote, setEventNote] = (0, _react.useState)('');
  const [periodStartInput, setPeriodStartInput] = (0, _react.useState)('');
  const [periodEndInput, setPeriodEndInput] = (0, _react.useState)('');
  const [pmsDaysInput, setPmsDaysInput] = (0, _react.useState)('5');
  const [preparedPeriodMessage, setPreparedPeriodMessage] = (0, _react.useState)('');
  const [actualStartInput, setActualStartInput] = (0, _react.useState)('');
  const [showFeelingSuggestions, setShowFeelingSuggestions] = (0, _react.useState)(false);
  const [showHelpSuggestions, setShowHelpSuggestions] = (0, _react.useState)(false);
  const [periodEntryTab, setPeriodEntryTab] = (0, _react.useState)('actual');
  const [periodEntryFeedback, setPeriodEntryFeedback] = (0, _react.useState)(null);
  const [historyVisibleCount, setHistoryVisibleCount] = (0, _react.useState)(5);
  const [editingCycleId, setEditingCycleId] = (0, _react.useState)(null);
  const [editCycleStart, setEditCycleStart] = (0, _react.useState)('');
  const [editCycleEnd, setEditCycleEnd] = (0, _react.useState)('');
  const [editCyclePmsDays, setEditCyclePmsDays] = (0, _react.useState)('5');
  const [historyFeedback, setHistoryFeedback] = (0, _react.useState)(null);
  const [careLogLocal, setCareLogLocal] = (0, _react.useState)(() => {
    try {
      const v = JSON.parse(session.getItem('us-care-log-private') || 'null');
      if (v && typeof v === 'object') return {
        date: String(v.date || ''),
        feelings: Array.isArray(v.feelings) ? v.feelings : [],
        customFeeling: String(v.customFeeling || ''),
        energy: String(v.energy || ''),
        helps: Array.isArray(v.helps) ? v.helps : [],
        customHelp: String(v.customHelp || ''),
        wish: String(v.wish || ''),
        updatedAt: String(v.updatedAt || '')
      };
    } catch {}
    return {
      date: '',
      feelings: [],
      customFeeling: '',
      energy: '',
      helps: [],
      customHelp: '',
      wish: '',
      updatedAt: ''
    };
  });
  const [careNotice, setCareNotice] = (0, _react.useState)('');
  (0, _react.useEffect)(() => {
    const saved = session.getItem(`us-calendar-mode-${profile.toLowerCase()}`);
    setCalendarMode(saved === 'persian' || saved === 'gregorian' ? saved : profile === 'Kimia' ? 'persian' : 'gregorian');
  }, [profile]);
  const monthStart = (0, _react.useMemo)(() => calendarMode === 'persian' ? (0, _helpers.getPersianMonthStart)(calendarAnchor) : new Date(calendarAnchor.getFullYear(), calendarAnchor.getMonth(), 1), [calendarAnchor, calendarMode]);
  const monthCells = (0, _react.useMemo)(() => {
    const days = [];
    const cursor = new Date(monthStart);
    const calendar = calendarMode === 'persian' ? 'persian' : 'gregory';
    const first = (0, _helpers.calendarParts)(monthStart, calendar);
    while (true) {
      const current = (0, _helpers.calendarParts)(cursor, calendar);
      if (current.month !== first.month || current.year !== first.year) break;
      days.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return {
      days,
      offset: calendarMode === 'persian' ? (monthStart.getDay() + 1) % 7 : (monthStart.getDay() + 6) % 7
    };
  }, [monthStart, calendarMode]);
  const selectedEvents = ((_data$events = data.events) !== null && _data$events !== void 0 ? _data$events : []).filter(event => (0, _helpers.eventLocalDate)(event) === selectedCalendarDate).sort((a, b) => {
    var _ref, _a$startAt, _ref2, _b$startAt;
    return String((_ref = (_a$startAt = a.startAt) !== null && _a$startAt !== void 0 ? _a$startAt : a.createdAt) !== null && _ref !== void 0 ? _ref : '').localeCompare(String((_ref2 = (_b$startAt = b.startAt) !== null && _b$startAt !== void 0 ? _b$startAt : b.createdAt) !== null && _ref2 !== void 0 ? _ref2 : ''));
  });
  const selectedWorkEvents = (0, _workRecurrence.workOccurrencesOn)(data.workEvents, selectedCalendarDate);
  const selectedDateObj = (0, _helpers.dateFromKey)(selectedCalendarDate);
  const hijriParts = (0, _helpers.calendarParts)(selectedDateObj, 'islamic-umalqura');
  const selectedOccasions = (() => {
    const p = (0, _helpers.calendarParts)(selectedDateObj, 'persian'),
      g = (0, _helpers.calendarParts)(selectedDateObj, 'gregory'),
      h = hijriParts;
    const solar = {
      '1-1': 'نوروز',
      '1-2': 'تعطیلات نوروز',
      '1-3': 'تعطیلات نوروز',
      '1-4': 'تعطیلات نوروز',
      '1-13': 'روز طبیعت',
      '2-1': 'روز بزرگداشت سعدی',
      '2-25': 'روز بزرگداشت فردوسی',
      '2-10': 'روز ملی خلیج فارس',
      '7-20': 'روز بزرگداشت حافظ',
      '9-30': 'شب یلدا',
      '11-22': 'پیروزی انقلاب اسلامی',
      '12-29': 'روز ملی شدن صنعت نفت'
    };
    const global = {
      '1-1': 'آغاز سال نو میلادی',
      '2-14': 'روز ولنتاین',
      '3-8': 'روز جهانی زنان',
      '3-20': 'روز جهانی شادی',
      '4-22': 'روز زمین',
      '5-1': 'روز جهانی کارگر',
      '6-5': 'روز جهانی محیط زیست',
      '6-21': 'روز جهانی موسیقی',
      '9-21': 'روز جهانی صلح',
      '10-31': 'هالووین',
      '11-20': 'روز جهانی کودک',
      '12-25': 'کریسمس',
      '12-31': 'شب سال نو میلادی'
    };
    const lunar = {
      '1-1': 'آغاز سال قمری',
      '1-10': 'عاشورا',
      '3-12': 'میلاد پیامبر (روایت مشهور)',
      '7-1': 'آغاز ماه رجب',
      '7-27': 'مبعث',
      '8-15': 'نیمه شعبان',
      '9-1': 'آغاز ماه رمضان',
      '10-1': 'عید فطر',
      '12-10': 'عید قربان',
      '12-18': 'عید غدیر'
    };
    const labels = [solar[p.month + '-' + p.day], global[g.month + '-' + g.day], lunar[h.month + '-' + h.day]].filter(Boolean);
    const en = {
      'نوروز': 'Nowruz',
      'تعطیلات نوروز': 'Nowruz holidays',
      'روز طبیعت': 'Nature Day',
      'روز بزرگداشت سعدی': 'Saadi Day',
      'روز بزرگداشت فردوسی': 'Ferdowsi Day',
      'روز ملی خلیج فارس': 'Persian Gulf National Day',
      'روز بزرگداشت حافظ': 'Hafez Day',
      'شب یلدا': 'Yalda Night',
      'پیروزی انقلاب اسلامی': 'Islamic Revolution Day',
      'روز ملی شدن صنعت نفت': 'Oil Nationalization Day',
      'آغاز سال نو میلادی': 'New Year’s Day',
      'روز ولنتاین': 'Valentine’s Day',
      'روز جهانی زنان': 'International Women’s Day',
      'روز جهانی شادی': 'International Day of Happiness',
      'روز زمین': 'Earth Day',
      'روز جهانی کارگر': 'International Workers’ Day',
      'روز جهانی محیط زیست': 'World Environment Day',
      'روز جهانی موسیقی': 'World Music Day',
      'روز جهانی صلح': 'International Day of Peace',
      'هالووین': 'Halloween',
      'روز جهانی کودک': 'World Children’s Day',
      'کریسمس': 'Christmas',
      'شب سال نو میلادی': 'New Year’s Eve',
      'آغاز سال قمری': 'Islamic New Year',
      'عاشورا': 'Ashura',
      'میلاد پیامبر (روایت مشهور)': 'Mawlid',
      'آغاز ماه رجب': 'Start of Rajab',
      'مبعث': 'Isra and Mi’raj',
      'نیمه شعبان': 'Mid-Sha’ban',
      'آغاز ماه رمضان': 'Start of Ramadan',
      'عید فطر': 'Eid al-Fitr',
      'عید قربان': 'Eid al-Adha',
      'عید غدیر': 'Eid al-Ghadir'
    };
    return language === 'fa' ? labels : labels.map(label => {
      var _en$label;
      return (_en$label = en[label]) !== null && _en$label !== void 0 ? _en$label : label;
    });
  })();
  const sortedPeriodCycles = [...periodCycles].sort((a, b) => {
    var _a$startDate, _b$startDate;
    return String((_a$startDate = a.startDate) !== null && _a$startDate !== void 0 ? _a$startDate : '').localeCompare(String((_b$startDate = b.startDate) !== null && _b$startDate !== void 0 ? _b$startDate : ''));
  });
  const sharedHistoryCycles = ((_data$careShare = data.careShare) !== null && _data$careShare !== void 0 && _data$careShare.shareHistory && Array.isArray(data.careShare.history) ? data.careShare.history : []).map((h, i) => ({
    id: 'shared-' + i,
    startDate: h.startDate,
    endDate: h.endDate,
    pmsDays: h.pmsDays,
    createdAt: ''
  })).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const displayPeriodCycles = profile === 'Kimia' ? sortedPeriodCycles : sharedHistoryCycles;
  const periodStats = (0, _periodCare.cycleStats)(displayPeriodCycles);
  const averageCycleLength = periodStats.averageCycleLength;
  const averageBleedLength = (_periodStats$averageB = periodStats.averageBleedLength) !== null && _periodStats$averageB !== void 0 ? _periodStats$averageB : 5;
  const latestCycle = (_periodStats$latest = periodStats.latest) !== null && _periodStats$latest !== void 0 ? _periodStats$latest : undefined;
  const forecastStart = periodStats.forecastStart;
  const forecastEnd = periodStats.forecastEnd;
  const periodErrorText = error => error === 'missing-date' ? tr('تاریخ شروع و پایان را کامل انتخاب کن 🌸', 'Choose both the start and end dates 🌸') : error === 'invalid-date' ? tr('این تاریخ معتبر نیست؛ یک بار دیگر انتخابش کن.', 'That date is not valid; please choose it again.') : error === 'end-before-start' ? tr('تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.', 'The end date cannot be before the start date.') : error === 'too-long' ? tr('مدت این دوره بیشتر از ۱۵ روز شده؛ تاریخ‌ها را بررسی کن تا اشتباهی ثبت نشود.', 'This period is longer than 15 days; please check the dates.') : error === 'future-date' ? tr('برای ثبت دوره‌ی گذشته، تاریخ آینده انتخاب نکن؛ شروع امروز را از تب «شروع واقعی این دوره» ثبت کن 🌸', 'For a past period, do not choose a future date; use the actual-start tab for today 🌸') : error === 'duplicate-start' ? tr('دوره‌ای با همین تاریخ شروع قبلاً ثبت شده است؛ چیزی تغییر نکرد.', 'A period with this start date is already saved; nothing changed.') : tr('این بازه با یک دوره‌ی ثبت‌شده هم‌پوشانی دارد؛ چیزی تغییر نکرد تا تاریخچه‌ات خراب نشود.', 'This range overlaps a saved period; nothing changed so your history stays safe.');
  const selectedIsPeriod = displayPeriodCycles.some(cycle => (0, _helpers.dayBetween)(selectedCalendarDate, cycle.startDate, cycle.endDate));
  const selectedIsPms = displayPeriodCycles.some(cycle => (0, _helpers.dayBetween)(selectedCalendarDate, (0, _helpers.addDateDays)(cycle.startDate, -cycle.pmsDays), (0, _helpers.addDateDays)(cycle.startDate, -1)));
  const selectedForecastPeriod = !!forecastStart && !!forecastEnd && (0, _helpers.dayBetween)(selectedCalendarDate, forecastStart, forecastEnd);
  const selectedForecastPms = !!forecastStart && !!latestCycle && (0, _helpers.dayBetween)(selectedCalendarDate, (0, _helpers.addDateDays)(forecastStart, -latestCycle.pmsDays), (0, _helpers.addDateDays)(forecastStart, -1));
  const selectedCyclePhase = selectedIsPeriod || selectedIsPms || selectedForecastPeriod || selectedForecastPms;
  const periodPhaseSegments = (0, _periodCare.cyclePhaseSegments)(periodStats, (_latestCycle$pmsDays = latestCycle === null || latestCycle === void 0 ? void 0 : latestCycle.pmsDays) !== null && _latestCycle$pmsDays !== void 0 ? _latestCycle$pmsDays : 5);
  const periodMarkerPercent = (0, _periodCare.selectedCycleMarkerPercent)(selectedCalendarDate, periodStats);
  const savePeriodCycle = () => {
    const result = (0, _periodCare.upsertPeriodCycle)(periodCycles, {
      id: crypto.randomUUID(),
      startDate: periodStartInput,
      endDate: periodEndInput,
      pmsDays: Number(pmsDaysInput) || 0,
      createdAt: new Date().toISOString()
    }, {
      today: (0, _helpers.localDateKey)(new Date())
    });
    if (!result.ok) {
      setPeriodEntryFeedback({
        kind: 'error',
        text: periodErrorText(result.error)
      });
      return;
    }
    setPeriodCycles(result.cycles);
    setPeriodStartInput('');
    setPeriodEndInput('');
    setPmsDaysInput('5');
    setPreparedPeriodMessage('');
    setPeriodEntryFeedback({
      kind: 'success',
      text: tr('دوره‌ی گذشته با مهربانی به تاریخچه اضافه شد 💗', 'The past period was added to your history 💗')
    });
  };
  const deletePeriodCycle = id => {
    setPeriodCycles(current => current.filter(cycle => cycle.id !== id));
    if (editingCycleId === id) setEditingCycleId(null);
    setHistoryFeedback({
      kind: 'success',
      text: tr('آن دوره از تاریخچه حذف شد.', 'That period was removed from history.')
    });
  };
  const startEditPeriodCycle = cycle => {
    setEditingCycleId(cycle.id);
    setEditCycleStart(cycle.startDate);
    setEditCycleEnd(cycle.endDate);
    setEditCyclePmsDays(String(cycle.pmsDays));
    setHistoryFeedback(null);
  };
  const saveEditedPeriodCycle = () => {
    const existing = periodCycles.find(cycle => cycle.id === editingCycleId);
    if (!existing) return;
    const result = (0, _periodCare.upsertPeriodCycle)(periodCycles, {
      ...existing,
      startDate: editCycleStart,
      endDate: editCycleEnd,
      pmsDays: Number(editCyclePmsDays) || 0
    }, {
      today: (0, _helpers.localDateKey)(new Date()),
      allowFuture: editCycleEnd > (0, _helpers.localDateKey)(new Date()) && existing.endDate > (0, _helpers.localDateKey)(new Date())
    });
    if (!result.ok) {
      setHistoryFeedback({
        kind: 'error',
        text: periodErrorText(result.error)
      });
      return;
    }
    setPeriodCycles(result.cycles);
    setEditingCycleId(null);
    setHistoryFeedback({
      kind: 'success',
      text: tr('تاریخ‌های این دوره اصلاح شد 💗', 'This period’s dates were updated 💗')
    });
  };
  const preparePeriodMessage = () => {
    var _navigator$clipboard;
    const message = selectedIsPeriod ? tr('رامین جان، در این روزها در بازه پریودم هستم و ممکنه کمی خسته‌تر یا حساس‌تر باشم. اگر با مهربونی و صبوری کنارم باشی خیلی بهم آرامش می‌ده. ❤️', "Ramin, I'm on my period around this date and may feel a little more tired or sensitive. Your gentleness and patience would mean a lot. ❤️") : selectedIsPms ? tr('رامین جان، در این روزها در بازه PMS هستم و ممکنه کمی حساس‌تر یا کم‌انرژی‌تر باشم. کمی محبت و همراهی‌ات خیلی بهم آرامش می‌ده. 💗', "Ramin, I'm in my PMS days around this date and may feel more sensitive or low on energy. A little extra care would mean a lot. 💗") : selectedForecastPeriod ? tr('رامین جان، طبق پیش‌بینی تقویم ممکنه در این تاریخ شروع پریودم باشه؛ هنوز قطعی نیست، ولی مهربونی و همراهی‌ات برام دلگرم‌کننده‌ست. 💗', "Ramin, my tracker estimates my period may start around this date; it isn't confirmed, but your kindness would mean a lot. 💗") : tr('رامین جان، طبق پیش‌بینی ممکنه در این تاریخ در بازه PMS باشم. اگر کمی بیشتر هوام رو داشته باشی خوشحال می‌شم. 🌷', "Ramin, my tracker estimates I may be in the days before my period. A little extra care would mean a lot. 🌷");
    setPreparedPeriodMessage(message);
    if ((_navigator$clipboard = navigator.clipboard) !== null && _navigator$clipboard !== void 0 && _navigator$clipboard.writeText) void navigator.clipboard.writeText(message).catch(() => undefined);
  };
  const isKimia = profile === 'Kimia';
  const prepareSupportiveMessage = () => {
    const message = selectedIsPeriod ? tr('کیمیا جان، می‌دونم ممکنه این روزها خسته‌تر باشی. لازم نیست چیزی رو به‌تنهایی مدیریت کنی؛ من کنارتم. ❤️', "Kimia, I know these days may feel tiring. You don't have to manage everything alone; I'm here with you. ❤️") : selectedIsPms ? tr('کیمیا جان، اگر این روزها PMS رو تجربه می‌کنی، با خیال راحت به خودت استراحت بده. من با صبوری و مهربونی کنارت هستم. 💗', "Kimia, if you're experiencing PMS these days, give yourself permission to rest. I'll be here with patience and care. 💗") : tr('کیمیا جان، امروز چطور می‌تونم روزت رو کمی راحت‌تر و قشنگ‌تر کنم؟ اگر چیزی لازم داری بهم بگو؛ با دل و جون کنارتم. 🌷', "Kimia, how can I make your day a little easier and brighter? Tell me what you need; I'm here for you. 🌷");
    setPreparedPeriodMessage(message);
  };
  const careToday = (0, _helpers.localDateKey)(new Date());
  const carePhaseInfo = (() => {
    if (sortedPeriodCycles.some(c => (0, _helpers.dayBetween)(careToday, c.startDate, c.endDate))) return {
      phase: 'period',
      predicted: false
    };
    if (forecastStart && forecastEnd && (0, _helpers.dayBetween)(careToday, forecastStart, forecastEnd)) return {
      phase: 'period',
      predicted: true
    };
    if (sortedPeriodCycles.some(c => (0, _helpers.dayBetween)(careToday, (0, _helpers.addDateDays)(c.startDate, -c.pmsDays), (0, _helpers.addDateDays)(c.startDate, -1)))) return {
      phase: 'pms',
      predicted: false
    };
    if (forecastStart && latestCycle && (0, _helpers.dayBetween)(careToday, (0, _helpers.addDateDays)(forecastStart, -latestCycle.pmsDays), (0, _helpers.addDateDays)(forecastStart, -1))) return {
      phase: 'pms',
      predicted: true
    };
    if (forecastStart && latestCycle && (0, _helpers.dayBetween)(careToday, (0, _helpers.addDateDays)(forecastStart, -latestCycle.pmsDays - 3), (0, _helpers.addDateDays)(forecastStart, -latestCycle.pmsDays - 1))) return {
      phase: 'approaching-pms',
      predicted: true
    };
    return {
      phase: 'none',
      predicted: false
    };
  })();
  const careShare = data.careShare;
  const careDaySeed = (0, _helpers.dayNumber)(careToday);
  const publishCare = patch => setData(old => {
    var _old$careShare;
    const base = (_old$careShare = old.careShare) !== null && _old$careShare !== void 0 ? _old$careShare : {
      shareCycle: false,
      shareMood: false,
      shareHistory: false,
      phase: 'none',
      updatedAt: new Date().toISOString()
    };
    const next = {
      ...base,
      ...patch,
      updatedAt: new Date().toISOString()
    };
    if (!next.shareCycle) {
      next.phase = 'none';
      next.predicted = false;
    }
    delete next.predictedStart;
    delete next.phaseDate;
    if (!next.shareMood) next.log = undefined;
    if (!next.shareHistory) next.history = undefined;
    return {
      ...old,
      careShare: next
    };
  });
  (0, _react.useEffect)(() => {
    if (!isKimia || !(careShare !== null && careShare !== void 0 && careShare.shareCycle)) return;
    if (careShare.phase === carePhaseInfo.phase && !!careShare.predicted === carePhaseInfo.predicted) return;
    publishCare({
      phase: carePhaseInfo.phase,
      predicted: carePhaseInfo.predicted
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isKimia, careShare === null || careShare === void 0 ? void 0 : careShare.shareCycle, carePhaseInfo.phase, carePhaseInfo.predicted, careToday, forecastStart]);
  (0, _react.useEffect)(() => {
    var _careShare$history;
    if (!isKimia || !(careShare !== null && careShare !== void 0 && careShare.shareHistory)) return;
    const history = sortedPeriodCycles.map(c => ({
      startDate: c.startDate,
      endDate: c.endDate,
      pmsDays: c.pmsDays
    }));
    if (JSON.stringify((_careShare$history = careShare.history) !== null && _careShare$history !== void 0 ? _careShare$history : []) === JSON.stringify(history)) return;
    publishCare({
      history
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isKimia, careShare === null || careShare === void 0 ? void 0 : careShare.shareHistory, periodCycles]);
  const saveCareLog = () => {
    var _careLogLocal$customF, _careLogLocal$customH;
    const log = {
      ...careLogLocal,
      customFeeling: ((_careLogLocal$customF = careLogLocal.customFeeling) === null || _careLogLocal$customF === void 0 ? void 0 : _careLogLocal$customF.trim().slice(0, 120)) || '',
      customHelp: ((_careLogLocal$customH = careLogLocal.customHelp) === null || _careLogLocal$customH === void 0 ? void 0 : _careLogLocal$customH.trim().slice(0, 120)) || '',
      date: careToday,
      updatedAt: new Date().toISOString()
    };
    setCareLogLocal(log);
    session.setItem('us-care-log-private', JSON.stringify(log));
    if (careShare !== null && careShare !== void 0 && careShare.shareMood) publishCare({
      log
    });
    setCareNotice(careShare !== null && careShare !== void 0 && careShare.shareMood ? tr('ثبت شد و با اجازه‌ی خودت برای رامین هم نمایش داده می‌شود 💗', 'Saved and, with your permission, shown to Ramin 💗') : tr('فقط روی گوشی خودت ثبت شد و برای رامین نمایش داده نمی‌شود 🌸', 'Saved only on your phone; not shown to Ramin 🌸'));
  };
  const correctActualStart = start => {
    const result = (0, _periodCare.correctActualPeriodStart)(periodCycles, start, {
      today: careToday,
      fallbackBleedDays: averageBleedLength,
      newId: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    });
    if (!result.ok) {
      setPeriodEntryFeedback({
        kind: 'error',
        text: periodErrorText(result.error)
      });
      return;
    }
    setPeriodCycles(result.cycles);
    setActualStartInput('');
    const text = result.changed ? tr('شروع واقعی ثبت شد؛ پیش‌بینی‌ها با همین تاریخ تازه حساب می‌شوند 💗', 'Actual start saved; predictions now use this date 💗') : tr('همین تاریخ قبلاً به‌عنوان شروع دوره ثبت شده بود 🌸', 'This date was already saved as the period start 🌸');
    setPeriodEntryFeedback({
      kind: 'success',
      text
    });
    setCareNotice(text);
  };
  const enableCareNotifications = async () => {
    if (!('Notification' in window)) {
      setCareNotice(tr('این مرورگر اعلان را پشتیبانی نمی‌کند؛ بنر داخل اپ را می‌بینی 💗', 'This browser does not support notifications; you will see the in-app banner 💗'));
      return;
    }
    const result = await Notification.requestPermission().catch(() => 'denied');
    setCareNotice(result === 'granted' ? tr('اعلان فعال شد؛ وقتی اپ باز است یا تازه همگام می‌شود، پیام «کنارتم» می‌رسد 💗', 'Notifications on; the care message arrives when the app is open or freshly synced 💗') : tr('اجازه‌ی اعلان داده نشد؛ بنر داخل اپ همچنان نمایش داده می‌شود 🌸', 'Notification permission not granted; the in-app banner still shows 🌸'));
  };
  const periodDateText = key => language === 'fa' ? (0, _helpers.jalaliDateLabel)(key) : (0, _helpers.dateLabel)(key, 'en');
  const periodNumberText = value => value.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-CA');
  const renderPeriodHistory = editable => {
    const rows = (0, _periodCare.periodHistoryRows)(displayPeriodCycles, careToday);
    const visibleRows = rows.slice(0, historyVisibleCount);
    return (0, _jsxRuntime.jsxs)("details", {
      className: "cycle-history cycle-history-accordion period-history-panel",
      children: [(0, _jsxRuntime.jsxs)("summary", {
        children: [(0, _jsxRuntime.jsx)("b", {
          children: tr('تاریخچه دوره‌ها 🌸', 'Period history 🌸')
        }), (0, _jsxRuntime.jsxs)("span", {
          className: "cycle-history-count",
          children: [periodNumberText(rows.length), " ", tr('دوره', 'cycles')]
        }), (0, _jsxRuntime.jsx)("span", {
          className: "cycle-history-chevron",
          "aria-hidden": "true",
          children: "\u2304"
        })]
      }), (0, _jsxRuntime.jsx)("div", {
        className: "cycle-history-body",
        children: rows.length ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
          children: [editable && historyFeedback && (0, _jsxRuntime.jsx)("p", {
            className: 'period-feedback ' + historyFeedback.kind,
            role: "status",
            children: historyFeedback.text
          }), (0, _jsxRuntime.jsx)("div", {
            className: "cycle-history-rows",
            children: visibleRows.map(row => (0, _jsxRuntime.jsxs)("article", {
              className: 'cycle-history-card' + (row.isCurrent ? ' is-current' : ''),
              children: [(0, _jsxRuntime.jsxs)("div", {
                className: "cycle-history-main",
                children: [(0, _jsxRuntime.jsxs)("div", {
                  className: "cycle-history-title",
                  children: [(0, _jsxRuntime.jsxs)("strong", {
                    children: [periodDateText(row.cycle.startDate), " \u2013 ", periodDateText(row.cycle.endDate)]
                  }), row.isCurrent ? (0, _jsxRuntime.jsx)("span", {
                    className: "cycle-history-badge current",
                    children: tr('دوره‌ی جاری', 'Current period')
                  }) : row.isLatest ? (0, _jsxRuntime.jsx)("span", {
                    className: "cycle-history-badge",
                    children: tr('آخرین دوره', 'Latest period')
                  }) : null]
                }), (0, _jsxRuntime.jsxs)("div", {
                  className: "cycle-history-meta",
                  children: [(0, _jsxRuntime.jsxs)("span", {
                    children: [tr('مدت پریود', 'Period length'), ": ", (0, _jsxRuntime.jsxs)("b", {
                      children: [periodNumberText(row.duration), " ", tr('روز', 'days')]
                    })]
                  }), (0, _jsxRuntime.jsxs)("span", {
                    children: ["PMS: ", (0, _jsxRuntime.jsxs)("b", {
                      children: [periodNumberText(row.cycle.pmsDays), " ", tr('روز', 'days')]
                    })]
                  }), row.cycleLengthToNext ? (0, _jsxRuntime.jsxs)("span", {
                    children: [tr('طول چرخه', 'Cycle length'), ": ", (0, _jsxRuntime.jsxs)("b", {
                      children: [periodNumberText(row.cycleLengthToNext), " ", tr('روز', 'days')]
                    })]
                  }) : null]
                }), editable && editingCycleId === row.cycle.id && (0, _jsxRuntime.jsxs)("div", {
                  className: "cycle-history-edit",
                  children: [(0, _jsxRuntime.jsxs)("div", {
                    className: "cycle-date-fields",
                    children: [(0, _jsxRuntime.jsx)(_DualDatePicker.default, {
                      label: tr('تاریخ شروع', 'Start date'),
                      value: editCycleStart,
                      onChange: setEditCycleStart,
                      profile: profile,
                      language: language,
                      max: editCycleEnd || undefined,
                      accent: "period"
                    }), (0, _jsxRuntime.jsx)(_DualDatePicker.default, {
                      label: tr('تاریخ پایان', 'End date'),
                      value: editCycleEnd,
                      onChange: setEditCycleEnd,
                      profile: profile,
                      language: language,
                      min: editCycleStart || undefined,
                      accent: "period"
                    }), (0, _jsxRuntime.jsxs)("label", {
                      children: [tr('مدت PMS (روز)', 'PMS days'), (0, _jsxRuntime.jsx)("input", {
                        type: "number",
                        min: "0",
                        max: "14",
                        value: editCyclePmsDays,
                        onChange: event => setEditCyclePmsDays(event.target.value)
                      })]
                    })]
                  }), (0, _jsxRuntime.jsxs)("div", {
                    className: "care-actions",
                    children: [(0, _jsxRuntime.jsx)("button", {
                      type: "button",
                      className: "primary-button",
                      onClick: saveEditedPeriodCycle,
                      children: tr('ذخیره‌ی اصلاح', 'Save changes')
                    }), (0, _jsxRuntime.jsx)("button", {
                      type: "button",
                      className: "soft-button",
                      onClick: () => setEditingCycleId(null),
                      children: tr('انصراف', 'Cancel')
                    })]
                  })]
                })]
              }), editable && (0, _jsxRuntime.jsx)(_OverflowMenu.default, {
                id: 'cycle-' + row.cycle.id,
                label: tr('گزینه‌های این دوره', 'Options for this period'),
                wrapClassName: "cycle-history-menu-wrap",
                buttonClassName: "cycle-history-menu-button",
                iconSize: 19,
                children: close => (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                  children: [(0, _jsxRuntime.jsxs)("button", {
                    type: "button",
                    role: "menuitem",
                    onClick: () => {
                      close();
                      startEditPeriodCycle(row.cycle);
                    },
                    children: [(0, _jsxRuntime.jsx)(_lucideReact.Pencil, {
                      size: 15
                    }), tr('ویرایش دوره', 'Edit period')]
                  }), (0, _jsxRuntime.jsxs)("button", {
                    type: "button",
                    role: "menuitem",
                    className: "danger",
                    onClick: () => {
                      close();
                      if (window.confirm(tr('این دوره از تاریخچه حذف شود؟ این کار فقط همین دوره را حذف می‌کند.', 'Remove this period from history? Only this period will be removed.'))) deletePeriodCycle(row.cycle.id);
                    },
                    children: [(0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                      size: 15
                    }), tr('حذف دوره', 'Delete period')]
                  })]
                })
              })]
            }, row.cycle.id))
          }), rows.length > 5 && (0, _jsxRuntime.jsx)("div", {
            className: "cycle-history-more",
            children: historyVisibleCount < rows.length ? (0, _jsxRuntime.jsxs)("button", {
              type: "button",
              className: "soft-button",
              onClick: () => setHistoryVisibleCount(count => Math.min(rows.length, count + 5)),
              children: [tr('نمایش دوره‌های قدیمی‌تر', 'Show older periods'), " (", periodNumberText(rows.length - historyVisibleCount), ")"]
            }) : (0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "soft-button",
              onClick: () => setHistoryVisibleCount(5),
              children: tr('نمایش کمتر', 'Show less')
            })
          })]
        }) : (0, _jsxRuntime.jsx)("p", {
          className: "muted",
          children: tr('هنوز دوره‌ای ثبت نشده است.', 'No periods recorded yet.')
        })
      })]
    });
  };
  const addCalendarEvent = () => {
    if (!eventTitle.trim()) return;
    const startAt = (0, _helpers.localDateTimeToUtc)(selectedCalendarDate, '12:00');
    setData(current => {
      var _current$events;
      return {
        ...current,
        events: [...((_current$events = current.events) !== null && _current$events !== void 0 ? _current$events : []), {
          id: crypto.randomUUID(),
          title: eventTitle.trim(),
          note: eventNote.trim(),
          date: selectedCalendarDate,
          startAt,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          createdAt: new Date().toISOString()
        }]
      };
    });
    setEventTitle('');
    setEventNote('');
  };
  const deleteCalendarEvent = id => setData(current => {
    var _current$events2, _current$deletedEvent;
    return {
      ...current,
      events: ((_current$events2 = current.events) !== null && _current$events2 !== void 0 ? _current$events2 : []).filter(event => event.id !== id),
      deletedEventIds: [...new Set([...((_current$deletedEvent = current.deletedEventIds) !== null && _current$deletedEvent !== void 0 ? _current$deletedEvent : []), id])]
    };
  });
  const resetWorkForm = () => {
    setWorkNote('');
    setWorkRepeat(false);
    setWorkWeekdays([]);
    setWorkUntil('');
    setWorkEndMode('none');
    setWorkEditing(null);
    setWorkMenuAction(null);
  };
  const addWorkEvent = () => {
    if (!workNote.trim() || workEnd <= workStart) return;
    const timeZone = workEntryZone;
    const note = workNote.trim();
    const until = workEndMode === 'date' ? workUntil || undefined : undefined;
    if (workEndMode === 'date' && !until) return;
    if (workEditing) {
      var _data$workEvents;
      const {
        id,
        occurrenceDate,
        scope
      } = workEditing;
      if (scope === 'all' && !workWeekdays.length && ((_data$workEvents = data.workEvents) !== null && _data$workEvents !== void 0 ? _data$workEvents : []).some(event => event.id === id && event.recurrence)) return;
      setData(current => ({
        ...current,
        workEvents: (0, _workRecurrence.editWorkEvent)(current.workEvents, id, occurrenceDate, scope, {
          startTime: workStart,
          endTime: workEnd,
          note,
          weekdays: workWeekdays,
          until
        }).map(event => event.id === id && scope === 'all' ? {
          ...event,
          timeZone,
          startAt: (0, _helpers.localDateTimeToUtc)(event.date, workStart, timeZone),
          endAt: (0, _helpers.localDateTimeToUtc)(event.date, workEnd, timeZone)
        } : event)
      }));
      resetWorkForm();
      return;
    }
    if (workRepeat && !workWeekdays.length) return;
    const item = {
      id: crypto.randomUUID(),
      date: selectedCalendarDate,
      owner: workOwner,
      startTime: workStart,
      endTime: workEnd,
      startAt: (0, _helpers.localDateTimeToUtc)(selectedCalendarDate, workStart, timeZone),
      endAt: (0, _helpers.localDateTimeToUtc)(selectedCalendarDate, workEnd, timeZone),
      timeZone,
      note,
      createdAt: new Date().toISOString(),
      ...(workRepeat ? {
        recurrence: {
          weekdays: [...workWeekdays].sort(),
          until,
          exceptions: {}
        }
      } : {})
    };
    setData(current => {
      var _current$workEvents;
      return {
        ...current,
        workEvents: [...((_current$workEvents = current.workEvents) !== null && _current$workEvents !== void 0 ? _current$workEvents : []), item]
      };
    });
    resetWorkForm();
  };
  const deleteWorkEvent = (item, scope) => {
    var _item$occurrenceDate;
    const occurrenceDate = (_item$occurrenceDate = item.occurrenceDate) !== null && _item$occurrenceDate !== void 0 ? _item$occurrenceDate : item.date;
    const message = !item.recurrence ? tr('این جلسه‌ی کاری حذف شود؟', 'Delete this work meeting?') : scope === 'one' ? tr('فقط همین جلسه حذف شود؟ بقیه‌ی تکرارهای هفتگی می‌مانند.', 'Delete only this meeting? The other weekly repeats will remain.') : tr('همه‌ی تکرارهای این برنامه‌ی هفتگی حذف شوند؟ این کار همه‌ی هفته‌ها را پاک می‌کند.', 'Delete all repeats of this weekly schedule? This removes every week.');
    if (!window.confirm(message)) return;
    setData(current => ({
      ...current,
      workEvents: (0, _workRecurrence.deleteWorkEvent)(current.workEvents, item.id, occurrenceDate, scope)
    }));
    setWorkMenuAction(null);
    if ((workEditing === null || workEditing === void 0 ? void 0 : workEditing.id) === item.id) resetWorkForm();
  };
  const startEditWork = (item, scope) => {
    var _data$workEvents2, _item$occurrenceDate2, _series$recurrence$we, _series$recurrence, _series$recurrence$un, _series$recurrence2, _series$recurrence3;
    const series = ((_data$workEvents2 = data.workEvents) !== null && _data$workEvents2 !== void 0 ? _data$workEvents2 : []).find(event => event.id === item.id);
    if (!series) return;
    const occurrenceDate = (_item$occurrenceDate2 = item.occurrenceDate) !== null && _item$occurrenceDate2 !== void 0 ? _item$occurrenceDate2 : item.date;
    setWorkEditing({
      id: item.id,
      occurrenceDate,
      scope
    });
    setWorkNote(scope === 'one' ? item.note : series.note);
    setWorkStart(scope === 'one' ? item.startTime : series.startTime);
    setWorkEnd(scope === 'one' ? item.endTime : series.endTime);
    setWorkRepeat(Boolean(series.recurrence));
    setWorkWeekdays((_series$recurrence$we = (_series$recurrence = series.recurrence) === null || _series$recurrence === void 0 ? void 0 : _series$recurrence.weekdays) !== null && _series$recurrence$we !== void 0 ? _series$recurrence$we : []);
    setWorkUntil((_series$recurrence$un = (_series$recurrence2 = series.recurrence) === null || _series$recurrence2 === void 0 ? void 0 : _series$recurrence2.until) !== null && _series$recurrence$un !== void 0 ? _series$recurrence$un : '');
    setWorkEndMode((_series$recurrence3 = series.recurrence) !== null && _series$recurrence3 !== void 0 && _series$recurrence3.until ? 'date' : 'none');
    if (series.timeZone) setWorkEntryZone(series.timeZone);
    setSelectedCalendarDate(occurrenceDate);
    setWorkMenuAction(null);
    // The form sits above the day list; without scrolling to it, tapping
    // Edit looked like nothing happened (Kimia's report). Bring the
    // prefilled form into view and focus the note field.
    window.setTimeout(() => {
      var _document$getElementB, _document$getElementB2;
      (_document$getElementB = document.getElementById('work-event-form')) === null || _document$getElementB === void 0 || _document$getElementB.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      (_document$getElementB2 = document.getElementById('work-note-input')) === null || _document$getElementB2 === void 0 || _document$getElementB2.focus({
        preventScroll: true
      });
    }, 80);
  };
  const moveCalendarMonth = direction => {
    // Land in the neighbouring displayed month (Persian or Gregorian) and
    // keep the same day number selected, capped at that month's length, so
    // the date box at the top always matches the grid below it.
    const calendar = calendarMode === 'persian' ? 'persian' : 'gregory';
    const probe = new Date(monthStart);
    probe.setDate(probe.getDate() + (direction > 0 ? 40 : -1));
    const targetStart = calendarMode === 'persian' ? (0, _helpers.getPersianMonthStart)(probe) : new Date(probe.getFullYear(), probe.getMonth(), 1);
    const first = (0, _helpers.calendarParts)(targetStart, calendar);
    let monthLength = 0;
    const cursor = new Date(targetStart);
    while ((0, _helpers.calendarParts)(cursor, calendar).month === first.month && (0, _helpers.calendarParts)(cursor, calendar).year === first.year) {
      monthLength += 1;
      cursor.setDate(cursor.getDate() + 1);
    }
    const desiredDay = Math.min((0, _helpers.calendarParts)(selectedDateObj, calendar).day, monthLength);
    const next = new Date(targetStart);
    next.setDate(next.getDate() + desiredDay - 1);
    setCalendarAnchor(next);
    setSelectedCalendarDate((0, _helpers.localDateKey)(next));
  };
  const calendarSwipeStart = event => {
    const touch = event.touches[0];
    if (touch) calendarTouchStart.current = {
      x: touch.clientX,
      y: touch.clientY
    };
  };
  const calendarSwipeEnd = event => {
    const start = calendarTouchStart.current;
    calendarTouchStart.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x,
      dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      calendarSwipeSuppressUntil.current = Date.now() + 450;
      moveCalendarMonth(dx < 0 ? 1 : -1);
    }
  };
  const calendarSwipeCancel = () => {
    calendarTouchStart.current = null;
  };
  const calendarSwipeClickGuard = event => {
    if (Date.now() < calendarSwipeSuppressUntil.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  };
  const calendarSwipeHandlers = {
    onTouchStart: calendarSwipeStart,
    onTouchEnd: calendarSwipeEnd,
    onTouchCancel: calendarSwipeCancel,
    onClickCapture: calendarSwipeClickGuard
  };
  const todayCalendarKey = (0, _helpers.localDateKey)(new Date(nowTick));
  const jumpToToday = () => {
    const now = new Date();
    setCalendarAnchor(now);
    setSelectedCalendarDate((0, _helpers.localDateKey)(now));
    setNowTick(now.getTime());
  };
  return {
    language,
    profile,
    tr,
    data,
    setCalendarAnchor,
    calendarTab,
    setCalendarTab,
    calendarMode,
    changeCalendarMode,
    workOwner,
    workStart,
    setWorkStart,
    workEnd,
    setWorkEnd,
    workNote,
    setWorkNote,
    workRepeat,
    setWorkRepeat,
    workWeekdays,
    setWorkWeekdays,
    workUntil,
    setWorkUntil,
    workEndMode,
    setWorkEndMode,
    workEditing,
    workMenuAction,
    setWorkMenuAction,
    workEntryZone,
    setWorkEntryZone,
    zoneSearch,
    setZoneSearch,
    cityMenuOpen,
    setCityMenuOpen,
    selectedCalendarDate,
    setSelectedCalendarDate,
    eventTitle,
    setEventTitle,
    eventNote,
    setEventNote,
    periodStartInput,
    setPeriodStartInput,
    periodEndInput,
    setPeriodEndInput,
    pmsDaysInput,
    setPmsDaysInput,
    preparedPeriodMessage,
    setPreparedPeriodMessage,
    actualStartInput,
    setActualStartInput,
    showFeelingSuggestions,
    setShowFeelingSuggestions,
    showHelpSuggestions,
    setShowHelpSuggestions,
    periodEntryTab,
    setPeriodEntryTab,
    periodEntryFeedback,
    setPeriodEntryFeedback,
    careLogLocal,
    setCareLogLocal,
    careNotice,
    monthCells,
    selectedEvents,
    selectedWorkEvents,
    selectedDateObj,
    selectedOccasions,
    sortedPeriodCycles,
    displayPeriodCycles,
    periodStats,
    averageCycleLength,
    latestCycle,
    forecastStart,
    forecastEnd,
    selectedIsPeriod,
    selectedIsPms,
    selectedForecastPeriod,
    selectedForecastPms,
    selectedCyclePhase,
    periodPhaseSegments,
    periodMarkerPercent,
    savePeriodCycle,
    preparePeriodMessage,
    isKimia,
    prepareSupportiveMessage,
    careToday,
    carePhaseInfo,
    careShare,
    careDaySeed,
    publishCare,
    saveCareLog,
    correctActualStart,
    enableCareNotifications,
    periodDateText,
    periodNumberText,
    renderPeriodHistory,
    addCalendarEvent,
    deleteCalendarEvent,
    resetWorkForm,
    addWorkEvent,
    deleteWorkEvent,
    startEditWork,
    moveCalendarMonth,
    calendarSwipeHandlers,
    todayCalendarKey,
    jumpToToday
  };
}

})
