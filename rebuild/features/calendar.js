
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

Kimia.define("tabs/calendar/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = CalendarTab;
var _lucideReact = get("icons");
var _DualDatePicker = _interopRequireDefault(get("components/DualDatePicker"));
var _OverflowMenu = _interopRequireDefault(get("components/OverflowMenu"));
var _SectionArt = _interopRequireDefault(get("components/SectionArt"));
var _model = get("tabs/calendar/model");
var _helpers = get("app/helpers");
var _careSupport = get("tabs/calendar/care-support");
var _dateCalendar = get("lib/date-calendar");
var _periodCare = get("tabs/calendar/period-care");
var _workRecurrence = get("tabs/calendar/work-recurrence");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function CalendarTab(props) {
  var _data$events2, _data$events3;
  const {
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
  } = (0, _model.useModel)(props);
  return (0, _jsxRuntime.jsxs)("section", {
    className: `content-card calendar-card calendar-palette-${calendarTab}`,
    children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
      kind: "calendar"
    }), (0, _jsxRuntime.jsxs)("div", {
      className: `calendar-head calendar-head-${calendarTab}`,
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "calendar-title-row",
        children: [(0, _jsxRuntime.jsx)("h3", {
          children: tr('تقویم ما', 'Our Calendar')
        }), (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: 'calendar-today-button' + (selectedCalendarDate === todayCalendarKey ? ' is-today' : ''),
          onClick: jumpToToday,
          "aria-label": tr('پرش به امروز', 'Jump to today'),
          title: tr('پرش به امروز', 'Jump to today'),
          children: ["\uD83D\uDCCD ", tr('امروز', 'Today')]
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "calendar-mode-switch",
          role: "group",
          "aria-label": tr('مبنای تقویم', 'Calendar system'),
          children: [(0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: calendarMode === 'persian' ? 'active' : '',
            "aria-pressed": calendarMode === 'persian',
            onClick: () => changeCalendarMode('persian'),
            children: "\u0634\u0645\u0633\u06CC"
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: calendarMode === 'gregorian' ? 'active' : '',
            "aria-pressed": calendarMode === 'gregorian',
            onClick: () => changeCalendarMode('gregorian'),
            children: "\u0645\u06CC\u0644\u0627\u062F\u06CC"
          })]
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "calendar-date-top",
        children: [(0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "calendar-month-arrow",
          "aria-label": tr('ماه قبل', 'Previous month'),
          onClick: () => moveCalendarMonth(-1),
          children: (0, _jsxRuntime.jsx)(_lucideReact.ChevronRight, {
            size: 19,
            "aria-hidden": "true"
          })
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "calendar-selected-date calendar-selected-date-top",
          children: [(0, _jsxRuntime.jsxs)("div", {
            className: "calendar-selected-head",
            children: [(0, _jsxRuntime.jsx)("span", {
              className: "calendar-weekday-chip",
              children: calendarTab === 'work' && workOwner === 'Ramin' ? new Intl.DateTimeFormat('en-CA', {
                weekday: 'long',
                timeZone: 'America/Regina'
              }).format(selectedDateObj) : calendarMode === 'gregorian' ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-gregory-nu-latn' : 'en-CA-u-ca-gregory', {
                weekday: 'long'
              }).format(selectedDateObj) : (0, _helpers.persianDate)(selectedDateObj, {
                weekday: 'long'
              })
            }), (0, _jsxRuntime.jsx)("strong", {
              children: calendarTab === 'work' && workOwner === 'Ramin' ? new Intl.DateTimeFormat('en-CA-u-ca-gregory', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                timeZone: 'America/Regina'
              }).format(selectedDateObj) : calendarMode === 'gregorian' ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-gregory-nu-latn' : 'en-CA-u-ca-gregory', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              }).format(selectedDateObj) : (0, _helpers.persianDate)(selectedDateObj, {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })
            })]
          }), (0, _jsxRuntime.jsx)("div", {
            className: "calendar-date-references",
            children: calendarTab === 'work' && workOwner === 'Ramin' || calendarMode === 'gregorian' ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
              children: [(0, _jsxRuntime.jsxs)("span", {
                children: [(0, _jsxRuntime.jsx)("b", {
                  children: tr('شمسی', 'Solar Hijri')
                }), (0, _helpers.persianDate)(selectedDateObj, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })]
              }), (0, _jsxRuntime.jsxs)("span", {
                children: [(0, _jsxRuntime.jsx)("b", {
                  children: tr('قمری', 'Lunar')
                }), new Intl.DateTimeFormat('fa-IR-u-ca-islamic-umalqura', {
                  dateStyle: 'full'
                }).format(selectedDateObj)]
              })]
            }) : (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
              children: [(0, _jsxRuntime.jsxs)("span", {
                children: [(0, _jsxRuntime.jsx)("b", {
                  children: tr('قمری', 'Lunar')
                }), new Intl.DateTimeFormat('fa-IR-u-ca-islamic-umalqura', {
                  dateStyle: 'full'
                }).format(selectedDateObj)]
              }), (0, _jsxRuntime.jsxs)("span", {
                children: [(0, _jsxRuntime.jsx)("b", {
                  children: tr('میلادی', 'Gregorian')
                }), new Intl.DateTimeFormat('en-US-u-ca-gregory', {
                  dateStyle: 'full',
                  timeZone: calendarTab === 'work' && workOwner === 'Kimia' ? 'Asia/Tehran' : 'Asia/Tehran'
                }).format(selectedDateObj)]
              })]
            })
          })]
        }), (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "calendar-month-arrow",
          "aria-label": tr('ماه بعد', 'Next month'),
          onClick: () => moveCalendarMonth(1),
          children: (0, _jsxRuntime.jsx)(_lucideReact.ChevronLeft, {
            size: 19,
            "aria-hidden": "true"
          })
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "calendar-tabs calendar-tabs-top",
        role: "tablist",
        "aria-label": tr('انتخاب تقویم', 'Choose calendar'),
        children: [(0, _jsxRuntime.jsxs)("button", {
          type: "button",
          role: "tab",
          "aria-selected": calendarTab === 'events',
          className: calendarTab === 'events' ? 'active' : '',
          onClick: () => setCalendarTab('events'),
          children: [(0, _jsxRuntime.jsx)(_lucideReact.CalendarDays, {
            size: 17
          }), (0, _jsxRuntime.jsx)("span", {
            children: tr('رویداد دونفره', 'Couple events')
          })]
        }), (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          role: "tab",
          "aria-selected": calendarTab === 'period',
          className: calendarTab === 'period' ? 'active' : '',
          onClick: () => setCalendarTab('period'),
          children: [(0, _jsxRuntime.jsx)(_lucideReact.HeartPulse, {
            size: 17
          }), (0, _jsxRuntime.jsx)("span", {
            children: tr('پریود و PMS', 'Period & PMS')
          })]
        }), (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          role: "tab",
          "aria-selected": calendarTab === 'work',
          className: calendarTab === 'work' ? 'active' : '',
          onClick: () => setCalendarTab('work'),
          children: [(0, _jsxRuntime.jsx)(_lucideReact.BriefcaseBusiness, {
            size: 17
          }), (0, _jsxRuntime.jsx)("span", {
            children: tr('کار و جلسه', 'Work & meetings')
          })]
        })]
      })]
    }), (0, _jsxRuntime.jsx)("div", {
      className: "calendar-weekdays",
      dir: calendarMode === 'persian' ? 'rtl' : 'ltr',
      ...calendarSwipeHandlers,
      children: (calendarMode === 'persian' ? ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']).map((day, index) => (0, _jsxRuntime.jsx)("span", {
        children: day
      }, index))
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "calendar-grid",
      dir: calendarMode === 'persian' ? 'rtl' : 'ltr',
      ...calendarSwipeHandlers,
      children: [Array.from({
        length: monthCells.offset
      }, (_, index) => (0, _jsxRuntime.jsx)("span", {
        className: "calendar-blank"
      }, 'blank-' + index)), monthCells.days.map(day => {
        var _data$events, _data$workEvents;
        const iso = (0, _helpers.localDateKey)(day),
          selected = iso === selectedCalendarDate,
          isToday = iso === todayCalendarKey,
          hasEvents = calendarTab === 'events' && ((_data$events = data.events) !== null && _data$events !== void 0 ? _data$events : []).some(event => (0, _helpers.eventLocalDate)(event) === iso),
          hasWork = calendarTab === 'work' && ((_data$workEvents = data.workEvents) !== null && _data$workEvents !== void 0 ? _data$workEvents : []).some(event => !!(0, _workRecurrence.workOccurrence)(event, iso));
        const isPeriod = calendarTab === 'period' && displayPeriodCycles.some(cycle => (0, _helpers.dayBetween)(iso, cycle.startDate, cycle.endDate));
        const isPms = calendarTab === 'period' && !isPeriod && displayPeriodCycles.some(cycle => (0, _helpers.dayBetween)(iso, (0, _helpers.addDateDays)(cycle.startDate, -cycle.pmsDays), (0, _helpers.addDateDays)(cycle.startDate, -1)));
        const isForecast = calendarTab === 'period' && !isPeriod && !!forecastStart && !!forecastEnd && (0, _helpers.dayBetween)(iso, forecastStart, forecastEnd);
        const isForecastPms = calendarTab === 'period' && !isPeriod && !isPms && !!forecastStart && !!latestCycle && (0, _helpers.dayBetween)(iso, (0, _helpers.addDateDays)(forecastStart, -latestCycle.pmsDays), (0, _helpers.addDateDays)(forecastStart, -1));
        const classes = ['calendar-day', selected ? 'selected' : '', isToday ? 'is-today' : '', hasWork ? 'has-work' : '', isPeriod || isForecast ? 'cycle-period-day' : '', isPms || isForecastPms ? 'cycle-pms-day' : ''].filter(Boolean).join(' ');
        return (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: classes,
          onClick: () => setSelectedCalendarDate(iso),
          "aria-current": isToday ? 'date' : undefined,
          "aria-label": new Intl.DateTimeFormat(calendarMode === 'persian' ? 'fa-IR-u-ca-persian' : language === 'fa' ? 'fa-IR-u-ca-gregory-nu-latn' : 'en-US-u-ca-gregory', {
            dateStyle: 'full'
          }).format(day),
          children: [(0, _jsxRuntime.jsx)("strong", {
            children: calendarMode === 'persian' ? (0, _helpers.persianDate)(day, {
              day: 'numeric'
            }) : new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-gregory-nu-latn' : 'en-US-u-ca-gregory', {
              day: 'numeric'
            }).format(day)
          }), (0, _jsxRuntime.jsx)("span", {
            className: "calendar-secondary-date",
            children: calendarMode === 'persian' ? new Intl.DateTimeFormat('en-US-u-ca-gregory', {
              day: 'numeric'
            }).format(day) : (0, _helpers.persianDate)(day, {
              day: 'numeric'
            })
          }), (0, _jsxRuntime.jsxs)("span", {
            className: "calendar-day-dots",
            children: [(isPeriod || isForecast) && (0, _jsxRuntime.jsx)("i", {
              className: "dot-period"
            }), (isPms || isForecastPms) && (0, _jsxRuntime.jsx)("i", {
              className: "dot-pms"
            }), hasEvents && (0, _jsxRuntime.jsx)("i", {
              className: "dot-event"
            }), hasWork && (0, _jsxRuntime.jsx)("i", {
              className: "dot-work"
            })]
          })]
        }, iso);
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "calendar-legend",
      children: [(0, _jsxRuntime.jsxs)("span", {
        className: "legend-today",
        children: [(0, _jsxRuntime.jsx)("i", {
          className: "dot-today"
        }), " ", tr('امروز', 'Today')]
      }), calendarTab === 'events' ? (0, _jsxRuntime.jsxs)("span", {
        children: [(0, _jsxRuntime.jsx)("i", {
          className: "dot-event"
        }), " ", tr('رویداد', 'Event')]
      }) : calendarTab === 'work' ? (0, _jsxRuntime.jsxs)("span", {
        children: [(0, _jsxRuntime.jsx)("i", {
          className: "dot-work"
        }), " ", tr('کار/جلسه', 'Work')]
      }) : displayPeriodCycles.length ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
        children: [(0, _jsxRuntime.jsxs)("span", {
          children: [(0, _jsxRuntime.jsx)("i", {
            className: "dot-period"
          }), " ", tr('پریود', 'Period')]
        }), (0, _jsxRuntime.jsxs)("span", {
          children: [(0, _jsxRuntime.jsx)("i", {
            className: "dot-pms"
          }), " PMS"]
        })]
      }) : null]
    }), calendarTab === 'events' && (0, _jsxRuntime.jsxs)("div", {
      className: "calendar-tab-panel",
      role: "tabpanel",
      children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
        kind: "special",
        className: "section-art-special"
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "calendar-occasions",
        children: [(0, _jsxRuntime.jsx)("b", {
          children: tr('روزهای خاص ما', 'Our Special Days')
        }), selectedOccasions.length ? selectedOccasions.map((occasion, index) => (0, _jsxRuntime.jsxs)("span", {
          children: ["\u2727 ", occasion]
        }, index)) : (0, _jsxRuntime.jsx)("small", {
          children: tr('روز خاصی در فهرست داخلی برای این روز ثبت نشده.', 'No special day listed for this date.')
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "calendar-event-form",
        children: [(0, _jsxRuntime.jsx)("h4", {
          children: tr('ثبت رویداد تازه', 'Add an event')
        }), (0, _jsxRuntime.jsx)(_DualDatePicker.default, {
          label: tr('تاریخ رویداد', 'Event date'),
          value: selectedCalendarDate,
          onChange: iso => {
            setSelectedCalendarDate(iso);
            setCalendarAnchor((0, _helpers.dateFromKey)(iso));
          },
          profile: profile,
          language: language,
          accent: "calendar"
        }), (0, _jsxRuntime.jsx)("input", {
          value: eventTitle,
          onChange: event => setEventTitle(event.target.value),
          onKeyDown: event => {
            if (event.key === 'Enter') addCalendarEvent();
          },
          placeholder: tr('عنوان؛ تولد، سالگرد، قرار دونفره…', 'Title: birthday, anniversary, date…')
        }), (0, _jsxRuntime.jsx)("textarea", {
          value: eventNote,
          onChange: event => setEventNote(event.target.value),
          placeholder: tr('توضیحات کوتاه (اختیاری)', 'Short note (optional)')
        }), (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: "primary-button",
          onClick: addCalendarEvent,
          disabled: !eventTitle.trim(),
          children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
            size: 16
          }), tr('ثبت رویداد', 'Save event')]
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "calendar-events",
        children: [(0, _jsxRuntime.jsxs)("h4", {
          children: [tr('رویدادهای این روز', 'Events on this day'), " ", (0, _jsxRuntime.jsx)("span", {
            children: selectedEvents.length
          })]
        }), selectedEvents.length ? selectedEvents.map(event => (0, _jsxRuntime.jsxs)("article", {
          className: "calendar-event",
          children: [(0, _jsxRuntime.jsx)("span", {
            className: "event-dot",
            children: "\u2661"
          }), (0, _jsxRuntime.jsxs)("div", {
            children: [(0, _jsxRuntime.jsx)("strong", {
              children: event.title
            }), event.note && (0, _jsxRuntime.jsx)("small", {
              children: event.note
            })]
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            onClick: () => {
              if (window.confirm(tr('این رویداد حذف شود؟', 'Delete this event?'))) deleteCalendarEvent(event.id);
            },
            "aria-label": tr('حذف رویداد', 'Delete event'),
            children: (0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
              size: 16
            })
          })]
        }, event.id)) : (0, _jsxRuntime.jsx)("p", {
          className: "muted",
          children: tr('برای این روز هنوز رویدادی ثبت نشده.', 'No events saved for this day yet.')
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "calendar-all-events",
        children: [(0, _jsxRuntime.jsx)("h4", {
          children: tr('همهٔ رویدادها', 'All events')
        }), ((_data$events2 = data.events) !== null && _data$events2 !== void 0 ? _data$events2 : []).length ? [...((_data$events3 = data.events) !== null && _data$events3 !== void 0 ? _data$events3 : [])].sort((a, b) => a.date.localeCompare(b.date)).map(event => (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          onClick: () => {
            const day = (0, _helpers.eventLocalDate)(event);
            setSelectedCalendarDate(day);
            setCalendarAnchor((0, _helpers.dateFromKey)(day));
          },
          children: [(0, _jsxRuntime.jsx)("strong", {
            children: event.title
          }), (0, _jsxRuntime.jsx)("span", {
            children: calendarMode === 'persian' ? (0, _helpers.persianDate)((0, _helpers.dateFromKey)((0, _helpers.eventLocalDate)(event)), {
              dateStyle: 'medium'
            }) : new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-gregory-nu-latn' : 'en-CA-u-ca-gregory', {
              dateStyle: 'medium'
            }).format((0, _helpers.dateFromKey)((0, _helpers.eventLocalDate)(event)))
          })]
        }, event.id)) : (0, _jsxRuntime.jsx)("p", {
          className: "muted",
          children: tr('رویدادی ثبت نشده است.', 'No events yet.')
        })]
      })]
    }), calendarTab === 'period' && (0, _jsxRuntime.jsx)("div", {
      className: "calendar-tab-panel",
      role: "tabpanel",
      children: (0, _jsxRuntime.jsxs)("section", {
        className: "cycle-tracker",
        "aria-label": tr('ردیاب قاعدگی و PMS', 'Period and PMS tracker'),
        children: [(0, _jsxRuntime.jsx)("div", {
          className: "cycle-heading",
          children: (0, _jsxRuntime.jsxs)("div", {
            children: [(0, _jsxRuntime.jsx)("span", {
              className: "cycle-icon",
              children: (0, _jsxRuntime.jsx)(_lucideReact.HeartPulse, {
                size: 20
              })
            }), (0, _jsxRuntime.jsxs)("div", {
              children: [(0, _jsxRuntime.jsx)("h3", {
                children: tr('چرخه قاعدگی و PMS', 'Period & PMS tracker')
              }), (0, _jsxRuntime.jsx)("p", {
                children: isKimia ? tr('فقط روی گوشی تو', 'Only on your phone') : tr('نمایش فقط‌خواندنی', 'Read-only view')
              })]
            })]
          })
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "care-card care-summary-card",
          children: [(0, _jsxRuntime.jsx)("h4", {
            children: tr('کنارتم 💗', 'I’m here for you 💗')
          }), isKimia ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
            children: [(0, _jsxRuntime.jsx)("p", {
              children: carePhaseInfo.phase === 'none' ? tr('امروز خارج از بازه‌ی PMS و پریودی 🌸', 'Today you are outside your PMS and period window 🌸') : (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                children: [(0, _jsxRuntime.jsxs)("b", {
                  children: [(0, _careSupport.carePhaseLabel)(carePhaseInfo.phase, language), carePhaseInfo.predicted ? tr(' (پیش‌بینی)', ' (estimated)') : '']
                }), " \u2014 ", (0, _careSupport.careMessageForKimia)(carePhaseInfo.phase, language, careDaySeed)]
              })
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "care-summary-grid",
              children: [(0, _jsxRuntime.jsxs)("div", {
                children: [(0, _jsxRuntime.jsx)("small", {
                  children: tr('وضعیت امروز', 'Today')
                }), (0, _jsxRuntime.jsxs)("strong", {
                  children: [(0, _careSupport.carePhaseLabel)(carePhaseInfo.phase, language), carePhaseInfo.predicted ? tr(' · پیش‌بینی', ' · estimated') : '']
                })]
              }), (0, _jsxRuntime.jsxs)("div", {
                children: [(0, _jsxRuntime.jsx)("small", {
                  children: tr('شروع احتمالی بعدی', 'Next estimated start')
                }), (0, _jsxRuntime.jsx)("strong", {
                  children: forecastStart ? language === 'fa' ? (0, _helpers.jalaliDateLabel)(forecastStart) : (0, _helpers.dateLabel)(forecastStart, 'en') : tr('پس از ثبت ۲ دوره', 'After 2 periods')
                }), forecastStart && forecastEnd && (0, _jsxRuntime.jsxs)("span", {
                  children: [tr('تا ', 'to '), language === 'fa' ? (0, _helpers.jalaliDateLabel)(forecastEnd) : (0, _helpers.dateLabel)(forecastEnd, 'en')]
                })]
              }), (0, _jsxRuntime.jsxs)("div", {
                children: [(0, _jsxRuntime.jsx)("small", {
                  children: tr('میانگین طول چرخه', 'Average cycle')
                }), (0, _jsxRuntime.jsx)("strong", {
                  children: averageCycleLength ? averageCycleLength.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-CA') + ' ' + tr('روز', 'days') : tr('پس از ۲ شروع', 'After 2 starts')
                })]
              })]
            })]
          }) : (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
            children: [careShare !== null && careShare !== void 0 && careShare.shareCycle && careShare.phase !== 'none' ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
              children: [(0, _jsxRuntime.jsx)("p", {
                children: (0, _jsxRuntime.jsxs)("b", {
                  children: [(0, _careSupport.carePhaseLabel)(careShare.phase, language), careShare.predicted ? tr(' (پیش‌بینی)', ' (estimated)') : '']
                })
              }), (0, _jsxRuntime.jsx)("p", {
                children: (0, _careSupport.careMessage)(careShare.phase, language, careDaySeed)
              })]
            }) : (0, _jsxRuntime.jsx)("p", {
              children: tr('هنوز اجازه‌ی نمایش وضعیت داده نشده؛ یک احوال‌پرسی عاشقانه همیشه قشنگ است 💗', 'Cycle sharing is not enabled yet; a loving check-in is always beautiful 💗')
            }), (careShare === null || careShare === void 0 ? void 0 : careShare.shareMood) && careShare.log && (0, _jsxRuntime.jsxs)("div", {
              className: "care-log-summary",
              children: [(0, _jsxRuntime.jsx)("b", {
                children: tr('حال امروز کیمیا 🩷', 'Kimia today 🩷')
              }), (0, _careSupport.careLogFeelings)(careShare.log).length > 0 && (0, _jsxRuntime.jsx)("div", {
                children: (0, _careSupport.careLogFeelings)(careShare.log).join('، ')
              }), careShare.log.energy && (0, _jsxRuntime.jsxs)("div", {
                children: [tr('انرژی: ', 'Energy: '), careShare.log.energy]
              }), (0, _careSupport.careLogHelps)(careShare.log).length > 0 && (0, _jsxRuntime.jsxs)("div", {
                children: [tr('به او انرژی می‌دهد: ', 'Energizes her: '), (0, _careSupport.careLogHelps)(careShare.log).join('، ')]
              }), careShare.log.wish && (0, _jsxRuntime.jsxs)("div", {
                children: [tr('دوست دارد: ', 'She would love: '), careShare.log.wish]
              })]
            }), (0, _jsxRuntime.jsxs)("details", {
              className: "care-accordion",
              children: [(0, _jsxRuntime.jsxs)("summary", {
                children: [(0, _jsxRuntime.jsx)("b", {
                  children: tr('ایده‌های مهربانانه، اگر دلت خواست 🌷', 'Gentle ideas, if you would like 🌷')
                }), (0, _jsxRuntime.jsx)("span", {
                  className: "care-accordion-chevron",
                  "aria-hidden": "true",
                  children: "\u2304"
                })]
              }), (0, _jsxRuntime.jsx)("ul", {
                className: "care-invitations",
                children: _careSupport.CARE_INVITATIONS.map(x => (0, _jsxRuntime.jsx)("li", {
                  children: x
                }, x))
              })]
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "care-actions",
              children: [(0, _jsxRuntime.jsx)("button", {
                type: "button",
                className: "primary-button",
                onClick: () => {
                  var _navigator$clipboard;
                  const msg = tr('کیمیا جان، کنارتم 💗 ', 'Kimia, I’m here for you 💗 ') + (0, _careSupport.careMessage)(careShare !== null && careShare !== void 0 && careShare.shareCycle ? careShare.phase : 'none', language, careDaySeed);
                  setPreparedPeriodMessage(msg);
                  void ((_navigator$clipboard = navigator.clipboard) === null || _navigator$clipboard === void 0 ? void 0 : _navigator$clipboard.writeText(msg).catch(() => undefined));
                },
                children: tr('کپی پیام برای کیمیا', 'Copy message for Kimia')
              }), (0, _jsxRuntime.jsx)("button", {
                type: "button",
                className: "soft-button",
                onClick: () => void enableCareNotifications(),
                children: tr('فعال کردن اعلان کنارتم 🔔', 'Enable care notifications 🔔')
              })]
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "cycle-gentle-message ramin-support-action",
              children: [(0, _jsxRuntime.jsx)("span", {
                children: "\uD83D\uDC97"
              }), (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                onClick: prepareSupportiveMessage,
                children: [(0, _jsxRuntime.jsx)(_lucideReact.MessageCircle, {
                  size: 16
                }), tr('آماده کردن پیام حمایتی برای کیمیا', 'Prepare a supportive message for Kimia')]
              })]
            }), preparedPeriodMessage && (0, _jsxRuntime.jsxs)("div", {
              className: "period-message-preview",
              children: [(0, _jsxRuntime.jsx)("p", {
                children: preparedPeriodMessage
              }), (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                onClick: () => {
                  var _navigator$clipboard2;
                  return void ((_navigator$clipboard2 = navigator.clipboard) === null || _navigator$clipboard2 === void 0 ? void 0 : _navigator$clipboard2.writeText(preparedPeriodMessage));
                },
                children: [(0, _jsxRuntime.jsx)(_lucideReact.Copy, {
                  size: 15
                }), tr('کپی پیام', 'Copy message')]
              })]
            }), (0, _jsxRuntime.jsx)("p", {
              className: "care-note",
              children: tr('اعلان با اپ بسته هنوز فعال نیست؛ بنر داخل اپ نمایش داده می‌شود.', 'Notifications while the app is closed are not active yet; the in-app banner still shows.')
            })]
          }), careNotice && (0, _jsxRuntime.jsx)("p", {
            role: "status",
            children: careNotice
          })]
        }), !isKimia && (careShare === null || careShare === void 0 ? void 0 : careShare.shareHistory) && renderPeriodHistory(false), isKimia && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
          children: [(0, _jsxRuntime.jsxs)("section", {
            className: "care-card care-log-card",
            "aria-label": tr('ثبت حال امروز', 'Save today’s feelings'),
            children: [(0, _jsxRuntime.jsx)("h4", {
              children: tr('ثبت حال امروز 💗', 'Today’s feelings 💗')
            }), (0, _jsxRuntime.jsx)("b", {
              children: tr('امروز چه حسی داری؟', 'How do you feel today?')
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "care-manual-row",
              children: [(0, _jsxRuntime.jsx)("label", {
                className: "care-manual-field",
                children: (0, _jsxRuntime.jsx)("input", {
                  type: "text",
                  "aria-label": tr('حس امروز', 'Today’s feeling'),
                  value: careLogLocal.customFeeling || '',
                  maxLength: 120,
                  onChange: e => setCareLogLocal(old => ({
                    ...old,
                    customFeeling: e.target.value.slice(0, 120)
                  })),
                  placeholder: tr('حست را بنویس…', 'Write your feeling…')
                })
              }), (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                className: 'care-suggestions-toggle' + (showFeelingSuggestions ? ' open' : ''),
                "aria-expanded": showFeelingSuggestions,
                "aria-controls": "care-feeling-suggestions",
                onClick: () => setShowFeelingSuggestions(open => !open),
                children: ["\u2728 ", tr('پیشنهادها', 'Suggestions'), careLogLocal.feelings.length > 0 && (0, _jsxRuntime.jsx)("span", {
                  className: "care-suggestions-count",
                  children: periodNumberText(careLogLocal.feelings.length)
                }), (0, _jsxRuntime.jsx)("span", {
                  "aria-hidden": "true",
                  children: showFeelingSuggestions ? '⌃' : '⌄'
                })]
              })]
            }), careLogLocal.feelings.length > 0 && (0, _jsxRuntime.jsx)("div", {
              className: "care-selected-chips",
              "aria-label": tr('حس‌های انتخاب‌شده', 'Selected feelings'),
              children: careLogLocal.feelings.map(f => (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                className: "care-selected-chip",
                "aria-label": tr('حذف ', 'Remove ') + f,
                onClick: () => setCareLogLocal(old => ({
                  ...old,
                  feelings: (0, _periodCare.toggleSuggestion)(old.feelings, f)
                })),
                children: [f, (0, _jsxRuntime.jsx)(_lucideReact.X, {
                  size: 13
                })]
              }, f))
            }), showFeelingSuggestions && (0, _jsxRuntime.jsxs)("div", {
              className: "care-suggestions-panel",
              id: "care-feeling-suggestions",
              children: [(0, _jsxRuntime.jsx)("div", {
                className: "care-suggestions-head",
                children: (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  onClick: () => setShowFeelingSuggestions(false),
                  children: [tr('بستن', 'Close'), " ", (0, _jsxRuntime.jsx)(_lucideReact.X, {
                    size: 14
                  })]
                })
              }), (0, _jsxRuntime.jsx)("div", {
                className: "care-chips",
                children: _careSupport.CARE_FEELINGS.map(f => (0, _jsxRuntime.jsx)("button", {
                  type: "button",
                  "aria-pressed": careLogLocal.feelings.includes(f),
                  className: 'care-chip' + (careLogLocal.feelings.includes(f) ? ' selected' : ''),
                  onClick: () => setCareLogLocal(old => ({
                    ...old,
                    feelings: (0, _periodCare.toggleSuggestion)(old.feelings, f)
                  })),
                  children: f
                }, f))
              })]
            }), (0, _jsxRuntime.jsxs)("label", {
              children: [tr('انرژی امروزت چطور است؟', 'Your energy today?'), (0, _jsxRuntime.jsxs)("select", {
                value: careLogLocal.energy,
                onChange: e => setCareLogLocal(old => ({
                  ...old,
                  energy: e.target.value
                })),
                children: [(0, _jsxRuntime.jsx)("option", {
                  value: "",
                  children: tr('انتخاب کن…', 'Choose…')
                }), (0, _jsxRuntime.jsx)("option", {
                  children: tr('خیلی کم', 'Very low')
                }), (0, _jsxRuntime.jsx)("option", {
                  children: tr('کم', 'Low')
                }), (0, _jsxRuntime.jsx)("option", {
                  children: tr('معمولی', 'Okay')
                }), (0, _jsxRuntime.jsx)("option", {
                  children: tr('خوب', 'Good')
                })]
              })]
            }), (0, _jsxRuntime.jsx)("b", {
              children: tr('چه چیزی به تو انرژی می‌دهد؟', 'What energizes you?')
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "care-manual-row",
              children: [(0, _jsxRuntime.jsx)("label", {
                className: "care-manual-field",
                children: (0, _jsxRuntime.jsx)("input", {
                  type: "text",
                  "aria-label": tr('انرژی‌بخش امروز', 'What energizes you today'),
                  value: careLogLocal.customHelp || '',
                  maxLength: 120,
                  onChange: e => setCareLogLocal(old => ({
                    ...old,
                    customHelp: e.target.value.slice(0, 120)
                  })),
                  placeholder: tr('چه چیزی انرژی‌ات می‌دهد؟', 'What energizes you?')
                })
              }), (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                className: 'care-suggestions-toggle' + (showHelpSuggestions ? ' open' : ''),
                "aria-expanded": showHelpSuggestions,
                "aria-controls": "care-help-suggestions",
                onClick: () => setShowHelpSuggestions(open => !open),
                children: ["\u2728 ", tr('پیشنهادها', 'Suggestions'), careLogLocal.helps.length > 0 && (0, _jsxRuntime.jsx)("span", {
                  className: "care-suggestions-count",
                  children: periodNumberText(careLogLocal.helps.length)
                }), (0, _jsxRuntime.jsx)("span", {
                  "aria-hidden": "true",
                  children: showHelpSuggestions ? '⌃' : '⌄'
                })]
              })]
            }), careLogLocal.helps.length > 0 && (0, _jsxRuntime.jsx)("div", {
              className: "care-selected-chips",
              "aria-label": tr('انرژی‌بخش‌های انتخاب‌شده', 'Selected energizers'),
              children: careLogLocal.helps.map(f => (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                className: "care-selected-chip",
                "aria-label": tr('حذف ', 'Remove ') + f,
                onClick: () => setCareLogLocal(old => ({
                  ...old,
                  helps: (0, _periodCare.toggleSuggestion)(old.helps, f)
                })),
                children: [f, (0, _jsxRuntime.jsx)(_lucideReact.X, {
                  size: 13
                })]
              }, f))
            }), showHelpSuggestions && (0, _jsxRuntime.jsxs)("div", {
              className: "care-suggestions-panel",
              id: "care-help-suggestions",
              children: [(0, _jsxRuntime.jsx)("div", {
                className: "care-suggestions-head",
                children: (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  onClick: () => setShowHelpSuggestions(false),
                  children: [tr('بستن', 'Close'), " ", (0, _jsxRuntime.jsx)(_lucideReact.X, {
                    size: 14
                  })]
                })
              }), (0, _jsxRuntime.jsx)("div", {
                className: "care-chips",
                children: _careSupport.CARE_HELPS.map(f => (0, _jsxRuntime.jsx)("button", {
                  type: "button",
                  "aria-pressed": careLogLocal.helps.includes(f),
                  className: 'care-chip' + (careLogLocal.helps.includes(f) ? ' selected' : ''),
                  onClick: () => setCareLogLocal(old => ({
                    ...old,
                    helps: (0, _periodCare.toggleSuggestion)(old.helps, f)
                  })),
                  children: f
                }, f))
              })]
            }), (0, _jsxRuntime.jsxs)("label", {
              children: [tr('دوست داری رامین چطور کنارت باشد؟', 'How would you love Ramin to be there for you?'), (0, _jsxRuntime.jsx)("textarea", {
                value: careLogLocal.wish,
                onChange: e => setCareLogLocal(old => ({
                  ...old,
                  wish: e.target.value.slice(0, 300)
                })),
                placeholder: tr('مثلاً: باهام حرف بزن…', 'e.g. Talk with me…')
              })]
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "care-actions care-log-actions",
              children: [(0, _jsxRuntime.jsx)("button", {
                type: "button",
                className: "primary-button",
                onClick: saveCareLog,
                children: tr('ثبت حال امروز 💗', 'Save today’s feelings 💗')
              }), (0, _jsxRuntime.jsx)("button", {
                type: "button",
                className: "soft-button",
                onClick: () => {
                  var _navigator$clipboard3;
                  const details = [(0, _careSupport.careLogFeelings)(careLogLocal).length ? tr('حس امروزم: ', 'Today I feel: ') + (0, _careSupport.careLogFeelings)(careLogLocal).join('، ') : '', careLogLocal.energy ? tr('انرژی‌ام: ', 'My energy: ') + careLogLocal.energy : '', (0, _careSupport.careLogHelps)(careLogLocal).length ? tr('به من انرژی می‌دهد: ', 'What energizes me: ') + (0, _careSupport.careLogHelps)(careLogLocal).join('، ') : '', careLogLocal.wish ? tr('دوست دارم: ', 'I would love: ') + careLogLocal.wish : ''].filter(Boolean).join('\n');
                  const msg = (0, _careSupport.careMessage)(carePhaseInfo.phase, language, careDaySeed) + (details ? '\n' + details : '');
                  setPreparedPeriodMessage(msg);
                  void ((_navigator$clipboard3 = navigator.clipboard) === null || _navigator$clipboard3 === void 0 ? void 0 : _navigator$clipboard3.writeText(msg).catch(() => undefined));
                },
                children: tr('کپی پیام عاشقانه', 'Copy loving message')
              })]
            })]
          }), (0, _jsxRuntime.jsxs)("details", {
            className: "care-settings",
            children: [(0, _jsxRuntime.jsxs)("summary", {
              children: [(0, _jsxRuntime.jsx)("span", {
                className: "care-settings-icon",
                children: (0, _jsxRuntime.jsx)(_lucideReact.Settings, {
                  size: 18
                })
              }), (0, _jsxRuntime.jsx)("b", {
                children: tr('تنظیمات', 'Settings')
              }), (0, _jsxRuntime.jsxs)("span", {
                className: "care-settings-count",
                children: [[careShare === null || careShare === void 0 ? void 0 : careShare.shareCycle, careShare === null || careShare === void 0 ? void 0 : careShare.shareMood, careShare === null || careShare === void 0 ? void 0 : careShare.shareHistory].filter(Boolean).length.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-CA'), " ", tr('از ۳ اجازه روشن است', 'of 3 permissions on')]
              }), (0, _jsxRuntime.jsx)("span", {
                className: "care-settings-chevron",
                "aria-hidden": "true",
                children: "\u2304"
              })]
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "care-toggles",
              children: [(0, _jsxRuntime.jsxs)("div", {
                className: "care-toggle",
                children: [(0, _jsxRuntime.jsxs)("div", {
                  children: [(0, _jsxRuntime.jsx)("b", {
                    children: tr('نمایش وضعیت چرخه به رامین', 'Share cycle status with Ramin')
                  }), (0, _jsxRuntime.jsx)("small", {
                    children: tr('فقط فاز امروز؛ تاریخ‌ها روی گوشی تو می‌ماند.', 'Only today’s phase; dates stay on your phone.')
                  })]
                }), (0, _jsxRuntime.jsx)("button", {
                  type: "button",
                  role: "switch",
                  "aria-checked": !!(careShare !== null && careShare !== void 0 && careShare.shareCycle),
                  "aria-label": tr('نمایش وضعیت چرخه به رامین', 'Share cycle status'),
                  className: "care-switch",
                  onClick: () => publishCare({
                    shareCycle: !(careShare !== null && careShare !== void 0 && careShare.shareCycle),
                    phase: carePhaseInfo.phase,
                    predicted: carePhaseInfo.predicted
                  })
                })]
              }), (0, _jsxRuntime.jsxs)("div", {
                className: "care-toggle",
                children: [(0, _jsxRuntime.jsxs)("div", {
                  children: [(0, _jsxRuntime.jsx)("b", {
                    children: tr('نمایش حال و چیزهای انرژی‌بخش به رامین', 'Share feelings & energizers with Ramin')
                  }), (0, _jsxRuntime.jsx)("small", {
                    children: tr('فقط ثبت امروز، جدا از اجازه‌ی بالا.', 'Only today’s log, separate from the toggle above.')
                  })]
                }), (0, _jsxRuntime.jsx)("button", {
                  type: "button",
                  role: "switch",
                  "aria-checked": !!(careShare !== null && careShare !== void 0 && careShare.shareMood),
                  "aria-label": tr('نمایش حال به رامین', 'Share feelings'),
                  className: "care-switch",
                  onClick: () => publishCare({
                    shareMood: !(careShare !== null && careShare !== void 0 && careShare.shareMood),
                    log: !(careShare !== null && careShare !== void 0 && careShare.shareMood) && careLogLocal.updatedAt ? careLogLocal : undefined
                  })
                })]
              }), (0, _jsxRuntime.jsxs)("div", {
                className: "care-toggle",
                children: [(0, _jsxRuntime.jsxs)("div", {
                  children: [(0, _jsxRuntime.jsx)("b", {
                    children: tr('نمایش تاریخچه‌ی دوره‌ها به رامین', 'Share period history with Ramin')
                  }), (0, _jsxRuntime.jsx)("small", {
                    children: tr('دوره‌های گذشته در تقویم رامین؛ خاموش‌کردن نسخه‌ی اشتراکی را پاک می‌کند.', 'Past cycles in Ramin’s calendar; turning it off removes the shared copy.')
                  })]
                }), (0, _jsxRuntime.jsx)("button", {
                  type: "button",
                  role: "switch",
                  "aria-checked": !!(careShare !== null && careShare !== void 0 && careShare.shareHistory),
                  "aria-label": tr('نمایش تاریخچه‌ی دوره‌ها به رامین', 'Share period history'),
                  className: "care-switch",
                  onClick: () => publishCare({
                    shareHistory: !(careShare !== null && careShare !== void 0 && careShare.shareHistory),
                    history: !(careShare !== null && careShare !== void 0 && careShare.shareHistory) ? sortedPeriodCycles.map(c => ({
                      startDate: c.startDate,
                      endDate: c.endDate,
                      pmsDays: c.pmsDays
                    })) : undefined
                  })
                })]
              })]
            })]
          }), (0, _jsxRuntime.jsxs)("details", {
            className: "care-accordion period-entry-accordion",
            children: [(0, _jsxRuntime.jsxs)("summary", {
              children: [(0, _jsxRuntime.jsx)("b", {
                children: tr('ثبت و اصلاح دوره 🌸', 'Log & correct a period 🌸')
              }), (0, _jsxRuntime.jsx)("span", {
                className: "care-accordion-chevron",
                "aria-hidden": "true",
                children: "\u2304"
              })]
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "care-accordion-body",
              children: [(0, _jsxRuntime.jsxs)("div", {
                className: "period-entry-tabs",
                role: "tablist",
                "aria-label": tr('نوع ثبت دوره', 'Period entry type'),
                children: [(0, _jsxRuntime.jsx)("button", {
                  type: "button",
                  role: "tab",
                  "aria-selected": periodEntryTab === 'actual',
                  className: periodEntryTab === 'actual' ? 'active' : '',
                  onClick: () => {
                    setPeriodEntryTab('actual');
                    setPeriodEntryFeedback(null);
                  },
                  children: tr('شروع واقعی این دوره', 'Actual start')
                }), (0, _jsxRuntime.jsx)("button", {
                  type: "button",
                  role: "tab",
                  "aria-selected": periodEntryTab === 'past',
                  className: periodEntryTab === 'past' ? 'active' : '',
                  onClick: () => {
                    setPeriodEntryTab('past');
                    setPeriodEntryFeedback(null);
                  },
                  children: tr('ثبت دوره‌ی گذشته', 'Log a past period')
                })]
              }), periodEntryTab === 'actual' ? (0, _jsxRuntime.jsxs)("div", {
                className: "period-entry-panel",
                role: "tabpanel",
                children: [(0, _jsxRuntime.jsx)("div", {
                  className: "care-actions period-entry-actions",
                  children: (0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    className: "primary-button",
                    onClick: () => correctActualStart(careToday),
                    children: tr('امروز پریودم شروع شد 🌸', 'My period started today 🌸')
                  })
                }), (0, _jsxRuntime.jsx)(_DualDatePicker.default, {
                  label: tr('تاریخ واقعی شروع', 'Actual start date'),
                  value: actualStartInput,
                  onChange: setActualStartInput,
                  profile: profile,
                  language: language,
                  max: careToday,
                  allowClear: true,
                  accent: "period",
                  placeholder: tr('تاریخ را انتخاب کن', 'Choose a date')
                }), (0, _jsxRuntime.jsx)("div", {
                  className: "care-actions period-entry-actions",
                  children: (0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    className: "soft-button",
                    disabled: !actualStartInput,
                    onClick: () => correctActualStart(actualStartInput),
                    children: tr('ثبت تاریخ واقعی', 'Save actual date')
                  })
                })]
              }) : (0, _jsxRuntime.jsxs)("div", {
                className: "period-entry-panel cycle-entry",
                role: "tabpanel",
                children: [(0, _jsxRuntime.jsxs)("div", {
                  className: "cycle-date-fields",
                  children: [(0, _jsxRuntime.jsx)(_DualDatePicker.default, {
                    label: tr('تاریخ شروع', 'Start date'),
                    value: periodStartInput,
                    onChange: setPeriodStartInput,
                    profile: profile,
                    language: language,
                    max: careToday,
                    allowClear: true,
                    accent: "period"
                  }), (0, _jsxRuntime.jsx)(_DualDatePicker.default, {
                    label: tr('تاریخ پایان', 'End date'),
                    value: periodEndInput,
                    onChange: setPeriodEndInput,
                    profile: profile,
                    language: language,
                    min: periodStartInput || undefined,
                    max: careToday,
                    allowClear: true,
                    accent: "period"
                  }), (0, _jsxRuntime.jsxs)("label", {
                    children: [tr('مدت PMS پیش از شروع (روز)', 'PMS days before start'), (0, _jsxRuntime.jsx)("input", {
                      type: "number",
                      min: "0",
                      max: "14",
                      value: pmsDaysInput,
                      onChange: event => setPmsDaysInput(event.target.value)
                    })]
                  })]
                }), periodStartInput && periodEndInput && periodEndInput >= periodStartInput && (0, _jsxRuntime.jsxs)("p", {
                  className: "period-duration-preview",
                  children: [tr('مدت این دوره', 'This period lasts'), ": ", (0, _jsxRuntime.jsxs)("b", {
                    children: [periodNumberText((0, _periodCare.periodDuration)({
                      startDate: periodStartInput,
                      endDate: periodEndInput
                    })), " ", tr('روز', 'days')]
                  })]
                }), (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  className: "primary-button period-entry-save",
                  disabled: !periodStartInput || !periodEndInput,
                  onClick: savePeriodCycle,
                  children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
                    size: 16
                  }), tr('ذخیره دوره در تاریخچه', 'Save period to history')]
                })]
              }), periodEntryFeedback && (0, _jsxRuntime.jsx)("p", {
                className: 'period-feedback ' + periodEntryFeedback.kind,
                role: "status",
                children: periodEntryFeedback.text
              })]
            })]
          }), (0, _jsxRuntime.jsxs)("details", {
            className: "care-accordion period-details-accordion",
            children: [(0, _jsxRuntime.jsxs)("summary", {
              children: [(0, _jsxRuntime.jsx)("b", {
                children: tr('جزئیات چرخه و تاریخ انتخاب‌شده 🌷', 'Cycle details & selected date 🌷')
              }), (0, _jsxRuntime.jsx)("span", {
                className: "care-accordion-chevron",
                "aria-hidden": "true",
                children: "\u2304"
              })]
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "care-accordion-body period-details-body",
              children: [(0, _jsxRuntime.jsxs)("div", {
                className: 'period-selected-status ' + (selectedIsPeriod || selectedForecastPeriod ? 'is-period' : selectedIsPms || selectedForecastPms ? 'is-pms' : 'is-calm'),
                children: [(0, _jsxRuntime.jsx)("span", {
                  className: "period-selected-icon",
                  "aria-hidden": "true",
                  children: selectedIsPeriod || selectedForecastPeriod ? '🌸' : selectedIsPms || selectedForecastPms ? '🌷' : '💗'
                }), (0, _jsxRuntime.jsxs)("div", {
                  children: [(0, _jsxRuntime.jsx)("small", {
                    children: periodDateText(selectedCalendarDate)
                  }), (0, _jsxRuntime.jsx)("strong", {
                    children: selectedIsPeriod ? tr('روزهای پریود', 'Period days') : selectedIsPms ? tr('روزهای PMS', 'PMS days') : selectedForecastPeriod ? tr('احتمال شروع پریود', 'Period may start around here') : selectedForecastPms ? tr('احتمال PMS', 'PMS may be around here') : tr('خارج از بازه‌ی ثبت‌شده', 'Outside tracked dates')
                  }), (selectedForecastPeriod || selectedForecastPms) && (0, _jsxRuntime.jsx)("p", {
                    children: tr('تخمینی و قطعی نیست.', 'An estimate, not a certainty.')
                  })]
                })]
              }), (0, _jsxRuntime.jsxs)("div", {
                className: "period-phase-map",
                "aria-label": tr('نقشه‌ی فازهای چرخه', 'Cycle phase map'),
                children: [(0, _jsxRuntime.jsxs)("div", {
                  className: "period-phase-bar",
                  dir: "ltr",
                  children: [periodPhaseSegments.map(segment => (0, _jsxRuntime.jsx)("span", {
                    className: 'period-phase-segment ' + segment.key,
                    style: {
                      width: segment.percent + '%'
                    }
                  }, segment.key)), periodMarkerPercent !== null && (0, _jsxRuntime.jsx)("i", {
                    className: "period-phase-marker",
                    style: {
                      left: periodMarkerPercent + '%'
                    },
                    "aria-hidden": "true"
                  })]
                }), (0, _jsxRuntime.jsxs)("div", {
                  className: "period-phase-legend",
                  children: [(0, _jsxRuntime.jsxs)("span", {
                    children: [(0, _jsxRuntime.jsx)("i", {
                      className: "legend-period"
                    }), tr('پریود', 'Period'), " \xB7 ", periodNumberText(periodPhaseSegments[0].days), " ", tr('روز', 'days')]
                  }), (0, _jsxRuntime.jsxs)("span", {
                    children: [(0, _jsxRuntime.jsx)("i", {
                      className: "legend-calm"
                    }), tr('روزهای عادی', 'Calm days'), " \xB7 ", periodNumberText(periodPhaseSegments[1].days), " ", tr('روز', 'days')]
                  }), (0, _jsxRuntime.jsxs)("span", {
                    children: [(0, _jsxRuntime.jsx)("i", {
                      className: "legend-pms"
                    }), "PMS \xB7 ", periodNumberText(periodPhaseSegments[2].days), " ", tr('روز', 'days')]
                  })]
                })]
              }), (0, _jsxRuntime.jsxs)("div", {
                className: "period-stats-grid",
                children: [(0, _jsxRuntime.jsxs)("div", {
                  children: [(0, _jsxRuntime.jsx)("small", {
                    children: tr('میانگین طول چرخه', 'Average cycle')
                  }), (0, _jsxRuntime.jsx)("strong", {
                    children: averageCycleLength ? periodNumberText(averageCycleLength) + ' ' + tr('روز', 'days') : tr('پس از ۲ شروع', 'After 2 starts')
                  })]
                }), (0, _jsxRuntime.jsxs)("div", {
                  children: [(0, _jsxRuntime.jsx)("small", {
                    children: tr('میانگین مدت پریود', 'Average period')
                  }), (0, _jsxRuntime.jsx)("strong", {
                    children: periodStats.bleedLengths.length >= 2 && periodStats.averageBleedLength ? periodNumberText(periodStats.averageBleedLength) + ' ' + tr('روز', 'days') : tr('با ثبت بیشتر دقیق‌تر می‌شود', 'More records help')
                  })]
                }), (0, _jsxRuntime.jsxs)("div", {
                  children: [(0, _jsxRuntime.jsx)("small", {
                    children: tr('دامنه‌ی معمول چرخه', 'Usual cycle range')
                  }), (0, _jsxRuntime.jsx)("strong", {
                    children: periodStats.usualCycleRange ? periodNumberText(periodStats.usualCycleRange.min) + '–' + periodNumberText(periodStats.usualCycleRange.max) + ' ' + tr('روز', 'days') : tr('هنوز داده کافی نیست', 'Not enough data yet')
                  })]
                }), (0, _jsxRuntime.jsxs)("div", {
                  children: [(0, _jsxRuntime.jsx)("small", {
                    children: tr('شروع احتمالی بعدی', 'Next likely start')
                  }), (0, _jsxRuntime.jsx)("strong", {
                    children: periodStats.likelyStartWindow ? periodStats.likelyStartWindow.start === periodStats.likelyStartWindow.end ? periodDateText(periodStats.likelyStartWindow.start) : periodDateText(periodStats.likelyStartWindow.start) + ' ' + tr('تا', 'to') + ' ' + periodDateText(periodStats.likelyStartWindow.end) : tr('پس از ثبت ۲ دوره', 'After 2 periods')
                  })]
                })]
              }), (0, _jsxRuntime.jsx)("p", {
                className: "period-estimate-note",
                children: tr('عددها تخمینی و بر اساس ثبت‌های توست 🌸', 'Estimates based on your records 🌸')
              }), selectedCyclePhase && (0, _jsxRuntime.jsxs)("div", {
                className: "cycle-gentle-message period-gentle-message",
                children: [(0, _jsxRuntime.jsx)("span", {
                  children: selectedIsPeriod || selectedForecastPeriod ? '🌸' : '🌷'
                }), (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  onClick: preparePeriodMessage,
                  children: [(0, _jsxRuntime.jsx)(_lucideReact.MessageCircle, {
                    size: 16
                  }), tr('آماده کردن پیام برای رامین', 'Prepare a message for Ramin')]
                })]
              }), preparedPeriodMessage && (0, _jsxRuntime.jsxs)("div", {
                className: "period-message-preview",
                children: [(0, _jsxRuntime.jsx)("p", {
                  children: preparedPeriodMessage
                }), (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  onClick: () => {
                    var _navigator$clipboard4;
                    return void ((_navigator$clipboard4 = navigator.clipboard) === null || _navigator$clipboard4 === void 0 ? void 0 : _navigator$clipboard4.writeText(preparedPeriodMessage));
                  },
                  children: [(0, _jsxRuntime.jsx)(_lucideReact.Copy, {
                    size: 15
                  }), tr('کپی پیام', 'Copy message')]
                })]
              })]
            })]
          }), renderPeriodHistory(true)]
        }), !isKimia && (0, _jsxRuntime.jsx)("p", {
          className: "cycle-note",
          children: tr('بدون اجازه‌ی جدا، تاریخچه فقط روی گوشی کیمیا می‌ماند.', 'Without separate permission, history stays only on Kimia’s phone.')
        })]
      })
    }), calendarTab === 'work' && (0, _jsxRuntime.jsxs)("div", {
      className: "calendar-tab-panel",
      role: "tabpanel",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "work-event-form",
        id: "work-event-form",
        "data-owner": workOwner,
        dir: language === 'fa' ? 'rtl' : 'ltr',
        children: [(0, _jsxRuntime.jsx)("h4", {
          children: workEditing ? tr('ویرایش جلسه', 'Edit meeting') : tr('ثبت کار یا جلسه', 'Add work or meeting')
        }), (0, _jsxRuntime.jsx)(_DualDatePicker.default, {
          label: tr('تاریخ کار یا جلسه', 'Work or meeting date'),
          value: selectedCalendarDate,
          onChange: iso => {
            setSelectedCalendarDate(iso);
            setCalendarAnchor((0, _helpers.dateFromKey)(iso));
          },
          profile: profile,
          language: language,
          accent: "work"
        }), (0, _jsxRuntime.jsx)("label", {
          className: "work-zone-label",
          children: tr('ساعت را به وقت کدام شهر وارد می‌کنی؟', 'Which city time are you entering?')
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "work-city-dropdown",
          children: [(0, _jsxRuntime.jsxs)("button", {
            type: "button",
            className: "work-city-toggle",
            "aria-expanded": cityMenuOpen,
            "aria-haspopup": "listbox",
            onClick: () => setCityMenuOpen(v => !v),
            children: [(0, _jsxRuntime.jsxs)("span", {
              children: [workEntryZone === _helpers.TEHRAN_TZ ? '🩷 ' : workEntryZone === _helpers.REGINA_TZ ? '🩵 ' : '📍 ', (0, _helpers.cityLabel)(workEntryZone, language)]
            }), (0, _jsxRuntime.jsx)("span", {
              className: "work-city-chevron",
              "aria-hidden": "true",
              children: cityMenuOpen ? '▴' : '▾'
            })]
          }), cityMenuOpen && (0, _jsxRuntime.jsxs)("div", {
            className: "work-city-panel",
            children: [(0, _jsxRuntime.jsx)("div", {
              className: "work-city-presets",
              role: "listbox",
              "aria-label": tr('شهرهای پرکاربرد', 'Common cities'),
              children: _helpers.CITY_PRESETS.map(c => (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                role: "option",
                "aria-selected": workEntryZone === c.tz,
                className: workEntryZone === c.tz ? 'active' : '',
                onClick: () => {
                  setWorkEntryZone(c.tz);
                  setCityMenuOpen(false);
                },
                children: [c.tz === _helpers.TEHRAN_TZ ? '🩷 ' : c.tz === _helpers.REGINA_TZ ? '🩵 ' : '', language === 'fa' ? c.fa : c.en, workEntryZone === c.tz ? ' ✓' : '']
              }, c.tz))
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "work-zone-search",
              children: [(0, _jsxRuntime.jsx)("input", {
                value: zoneSearch,
                onChange: e => setZoneSearch(e.target.value),
                placeholder: tr('شهر دیگری؟ جست‌وجو کن…', 'Another city? Search…'),
                "aria-label": tr('جست‌وجوی شهر', 'Search city')
              }), zoneSearch.trim() && (0, _jsxRuntime.jsx)("div", {
                className: "work-zone-results",
                children: (0, _helpers.allTimeZones)().filter(tz => (tz + ' ' + (_helpers.CITY_FA[tz] || '')).toLowerCase().includes(zoneSearch.trim().toLowerCase())).slice(0, 8).map(tz => (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  onClick: () => {
                    setWorkEntryZone(tz);
                    setZoneSearch('');
                    setCityMenuOpen(false);
                  },
                  children: [(0, _helpers.cityLabel)(tz, language), " ", (0, _jsxRuntime.jsx)("small", {
                    dir: "ltr",
                    children: tz
                  })]
                }, tz))
              })]
            })]
          })]
        }), (0, _jsxRuntime.jsx)("p", {
          className: "work-zone-hint",
          children: tr('اصفهان و رجاینا خودکار حساب می‌شود.', 'Isfahan & Regina auto-calculated.')
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "work-time-fields",
          children: [(0, _jsxRuntime.jsxs)("label", {
            children: [tr('ساعت شروع', 'Start time'), (0, _jsxRuntime.jsx)(_helpers.Time24Select, {
              value: workStart,
              onChange: setWorkStart,
              language: language,
              label: tr('ساعت شروع', 'Start time')
            })]
          }), (0, _jsxRuntime.jsxs)("label", {
            children: [tr('ساعت پایان', 'End time'), (0, _jsxRuntime.jsx)(_helpers.Time24Select, {
              value: workEnd,
              onChange: setWorkEnd,
              language: language,
              label: tr('ساعت پایان', 'End time')
            })]
          })]
        }), (() => {
          const st = (0, _helpers.localDateTimeToUtc)(selectedCalendarDate, workStart, workEntryZone),
            en = (0, _helpers.localDateTimeToUtc)(selectedCalendarDate, workEnd, workEntryZone),
            loc = language === 'fa' ? 'fa-IR' : 'en-CA';
          return (0, _jsxRuntime.jsxs)("div", {
            className: "work-dual-preview",
            "aria-live": "polite",
            children: [workEntryZone !== _helpers.TEHRAN_TZ && workEntryZone !== _helpers.REGINA_TZ && (0, _jsxRuntime.jsxs)("span", {
              className: "dual-city",
              children: ["\uD83D\uDCCD ", (0, _helpers.cityLabel)(workEntryZone, language), (0, _jsxRuntime.jsx)("b", {
                dir: "ltr",
                children: (0, _helpers.cityTimeRange)(st, en, workEntryZone, loc)
              }), (0, _jsxRuntime.jsx)("small", {
                children: (0, _helpers.dayShiftLabel)(st, workEntryZone, selectedCalendarDate, language)
              })]
            }), (0, _jsxRuntime.jsxs)("span", {
              className: "dual-kimia",
              children: ["\uD83E\uDE77 ", tr('کیمیا · اصفهان', 'Kimia · Isfahan'), (0, _jsxRuntime.jsx)("b", {
                dir: "ltr",
                children: (0, _helpers.cityTimeRange)(st, en, _helpers.TEHRAN_TZ, loc)
              }), (0, _jsxRuntime.jsx)("small", {
                children: (0, _helpers.dayShiftLabel)(st, _helpers.TEHRAN_TZ, selectedCalendarDate, language)
              })]
            }), (0, _jsxRuntime.jsxs)("span", {
              className: "dual-ramin",
              children: ["\uD83E\uDE75 ", tr('رامین · رجاینا', 'Ramin · Regina'), (0, _jsxRuntime.jsx)("b", {
                dir: "ltr",
                children: (0, _helpers.cityTimeRange)(st, en, _helpers.REGINA_TZ, loc)
              }), (0, _jsxRuntime.jsx)("small", {
                children: (0, _helpers.dayShiftLabel)(st, _helpers.REGINA_TZ, selectedCalendarDate, language)
              })]
            })]
          });
        })(), (0, _jsxRuntime.jsxs)("div", {
          className: "work-quick-chips",
          "aria-label": tr('انتخاب سریع نوع برنامه', 'Quick schedule type'),
          children: [(0, _jsxRuntime.jsx)("button", {
            type: "button",
            onClick: () => setWorkNote(tr('جلسه', 'Meeting')),
            children: tr('جلسه', 'Meeting')
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            onClick: () => setWorkNote(tr('کلاس', 'Class')),
            children: tr('کلاس', 'Class')
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            onClick: () => setWorkNote(tr('شیفت کاری', 'Work shift')),
            children: tr('شیفت کاری', 'Work shift')
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            onClick: () => setWorkNote(tr('کار شخصی', 'Personal task')),
            children: tr('کار شخصی', 'Personal task')
          })]
        }), (0, _jsxRuntime.jsxs)("label", {
          children: [tr('توضیح کوتاه', 'Short note'), (0, _jsxRuntime.jsx)("input", {
            id: "work-note-input",
            value: workNote,
            onChange: event => setWorkNote(event.target.value),
            onKeyDown: event => {
              if (event.key === 'Enter') addWorkEvent();
            },
            placeholder: tr('مثلاً جلسه، شیفت کاری، کلاس…', 'e.g. meeting, work shift, class…')
          })]
        }), (workEditing === null || workEditing === void 0 ? void 0 : workEditing.scope) !== 'one' && (0, _jsxRuntime.jsxs)("div", {
          className: "work-repeat-box",
          children: [(0, _jsxRuntime.jsxs)("button", {
            type: "button",
            className: 'work-repeat-toggle' + (workEditing || workRepeat ? ' active' : ''),
            "aria-pressed": !!workEditing || workRepeat,
            disabled: !!workEditing,
            onClick: () => {
              const next = !workRepeat;
              setWorkRepeat(next);
              if (next) {
                setWorkEndMode('none');
                setWorkUntil('');
                if (!workWeekdays.length) setWorkWeekdays([(0, _helpers.dateFromKey)(selectedCalendarDate).getDay()]);
              }
            },
            children: ["\uD83D\uDD01 ", tr('هر هفته تکرار شود', 'Repeat weekly')]
          }), (workEditing || workRepeat) && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
            children: [(0, _jsxRuntime.jsx)("div", {
              className: "work-weekday-chips",
              role: "group",
              "aria-label": tr('روزهای هفته', 'Weekdays'),
              children: _helpers.WEEKDAY_ORDER.map(day => (0, _jsxRuntime.jsx)("button", {
                type: "button",
                "aria-pressed": workWeekdays.includes(day),
                className: workWeekdays.includes(day) ? 'active' : '',
                onClick: () => setWorkWeekdays(current => current.includes(day) ? current.filter(d => d !== day) : [...current, day]),
                children: language === 'fa' ? _helpers.WEEKDAY_FA[day] : _helpers.WEEKDAY_EN[day].slice(0, 3)
              }, day))
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "work-end-mode",
              role: "group",
              "aria-label": tr('پایان تکرار هفتگی', 'Weekly repeat end'),
              children: [(0, _jsxRuntime.jsx)("button", {
                type: "button",
                "aria-pressed": workEndMode === 'none',
                className: workEndMode === 'none' ? 'active' : '',
                onClick: () => {
                  setWorkEndMode('none');
                  setWorkUntil('');
                },
                children: tr('بدون پایان؛ همه‌ی ماه‌ها', 'No end; every month')
              }), (0, _jsxRuntime.jsx)("button", {
                type: "button",
                "aria-pressed": workEndMode === 'date',
                className: workEndMode === 'date' ? 'active' : '',
                onClick: () => setWorkEndMode('date'),
                children: tr('تا تاریخ مشخص', 'Until a date')
              })]
            }), workEndMode === 'date' && (0, _jsxRuntime.jsx)(_DualDatePicker.default, {
              className: "work-until-label",
              label: tr('تاریخ پایان تکرار', 'Repeat end date'),
              value: workUntil,
              onChange: setWorkUntil,
              profile: profile,
              language: language,
              min: selectedCalendarDate,
              allowClear: true,
              accent: "work"
            }), (0, _jsxRuntime.jsx)("p", {
              className: "work-repeat-hint",
              children: workEndMode === 'date' && workUntil ? tr('تا این تاریخ، هر هفته در روزهای انتخابی و در همه‌ی ماه‌های بین راه دیده می‌شود.', 'Shown every week on the selected days, in every month until this date.') : tr('بدون تاریخ پایان، در ماه‌های بعد هم هر هفته دیده می‌شود تا وقتی خودت حذفش کنی.', 'With no end date, it appears every week in later months too, until you delete it.')
            })]
          })]
        }), workEditing && (0, _jsxRuntime.jsx)("p", {
          className: "work-editing-note",
          children: workEditing.scope === 'one' ? tr('در حال ویرایش فقط همین جلسه هستی؛ بقیه‌ی تکرارها عوض نمی‌شوند.', 'Editing only this meeting; the other repeats stay unchanged.') : tr('در حال ویرایش همه‌ی تکرارهای این برنامه‌ی هفتگی هستی.', 'Editing all repeats of this weekly schedule.')
        }), (0, _jsxRuntime.jsxs)("button", {
          type: "button",
          className: "primary-button work-save-button",
          disabled: !workNote.trim() || workEnd <= workStart || (workRepeat || (workEditing === null || workEditing === void 0 ? void 0 : workEditing.scope) === 'all') && !workWeekdays.length || workEndMode === 'date' && !workUntil,
          onClick: addWorkEvent,
          children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
            size: 16
          }), workEditing ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت برنامه', 'Save schedule')]
        }), workEditing && (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "work-cancel-edit",
          onClick: resetWorkForm,
          children: tr('لغو ویرایش', 'Cancel edit')
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "work-events-list",
        children: [(0, _jsxRuntime.jsxs)("h4", {
          children: [tr('برنامه‌های این روز', 'Schedules for this day'), " ", (0, _jsxRuntime.jsx)("span", {
            children: selectedWorkEvents.length
          })]
        }), selectedWorkEvents.length ? selectedWorkEvents.map(item => {
          var _item$occurrenceDate;
          const zone = item.timeZone || (item.owner === 'Kimia' ? _helpers.TEHRAN_TZ : _helpers.REGINA_TZ);
          const st = item.startAt || (0, _helpers.localDateTimeToUtc)(item.date, item.startTime, zone),
            en = item.endAt || (0, _helpers.localDateTimeToUtc)(item.date, item.endTime, zone),
            loc = language === 'fa' ? 'fa-IR' : 'en-CA';
          const menuKey = item.id + '-' + ((_item$occurrenceDate = item.occurrenceDate) !== null && _item$occurrenceDate !== void 0 ? _item$occurrenceDate : item.date);
          return (0, _jsxRuntime.jsxs)("article", {
            className: "work-event-item work-event-item-compact",
            children: [(0, _jsxRuntime.jsxs)("div", {
              className: "work-event-main",
              children: [(0, _jsxRuntime.jsxs)("div", {
                className: "work-event-title-row",
                children: [(0, _jsxRuntime.jsx)("span", {
                  className: "work-event-icon",
                  children: (0, _jsxRuntime.jsx)(_lucideReact.BriefcaseBusiness, {
                    size: 16
                  })
                }), (0, _jsxRuntime.jsxs)("strong", {
                  children: [item.owner === 'Kimia' ? '🩷 ' + tr('کیمیا', 'Kimia') : '🩵 ' + tr('رامین', 'Ramin'), " \xB7 ", item.note]
                })]
              }), item.recurrence && (0, _jsxRuntime.jsxs)("small", {
                className: "work-recurring-badge",
                children: ["\uD83D\uDD01 ", tr('هر هفته', 'Weekly'), ": ", item.recurrence.weekdays.map(day => language === 'fa' ? _helpers.WEEKDAY_FA[day] : _helpers.WEEKDAY_EN[day].slice(0, 3)).join('، '), item.recurrence.until ? ` · ${tr('تا', 'until')} ${(0, _dateCalendar.formatDualDate)(item.recurrence.until, profile === 'Kimia' ? 'jalaali' : 'gregorian', language).primary}` : '']
              }), (0, _jsxRuntime.jsxs)("div", {
                className: "work-event-times",
                children: [(0, _jsxRuntime.jsxs)("div", {
                  className: "work-event-time dual-kimia",
                  children: [(0, _jsxRuntime.jsxs)("span", {
                    children: ["\uD83E\uDE77 ", tr('اصفهان', 'Isfahan')]
                  }), (0, _jsxRuntime.jsx)("b", {
                    dir: "ltr",
                    children: (0, _helpers.cityTimeRange)(st, en, _helpers.TEHRAN_TZ, loc)
                  }), (0, _helpers.dayShiftLabel)(st, _helpers.TEHRAN_TZ, item.date, language) && (0, _jsxRuntime.jsx)("small", {
                    children: (0, _helpers.dayShiftLabel)(st, _helpers.TEHRAN_TZ, item.date, language)
                  })]
                }), (0, _jsxRuntime.jsxs)("div", {
                  className: "work-event-time dual-ramin",
                  children: [(0, _jsxRuntime.jsxs)("span", {
                    children: ["\uD83E\uDE75 ", tr('رجاینا', 'Regina')]
                  }), (0, _jsxRuntime.jsx)("b", {
                    dir: "ltr",
                    children: (0, _helpers.cityTimeRange)(st, en, _helpers.REGINA_TZ, loc)
                  }), (0, _helpers.dayShiftLabel)(st, _helpers.REGINA_TZ, item.date, language) && (0, _jsxRuntime.jsx)("small", {
                    children: (0, _helpers.dayShiftLabel)(st, _helpers.REGINA_TZ, item.date, language)
                  })]
                })]
              }), zone !== _helpers.TEHRAN_TZ && zone !== _helpers.REGINA_TZ && (0, _jsxRuntime.jsxs)("small", {
                className: "work-event-third-zone",
                children: ["\uD83D\uDCCD ", (0, _helpers.cityLabel)(zone, language), ": ", (0, _jsxRuntime.jsx)("b", {
                  dir: "ltr",
                  children: (0, _helpers.cityTimeRange)(st, en, zone, loc)
                }), (0, _helpers.dayShiftLabel)(st, zone, item.date, language)]
              })]
            }), (0, _jsxRuntime.jsx)(_OverflowMenu.default, {
              id: 'work-' + menuKey,
              label: tr('گزینه‌های این جلسه‌ی کاری', 'Options for this work meeting'),
              wrapClassName: "work-event-menu-wrap",
              buttonClassName: "work-event-menu-button",
              onClose: () => setWorkMenuAction(null),
              children: close => (0, _jsxRuntime.jsx)(_jsxRuntime.Fragment, {
                children: !item.recurrence ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                  children: [(0, _jsxRuntime.jsxs)("button", {
                    type: "button",
                    role: "menuitem",
                    onClick: () => {
                      close();
                      setWorkMenuAction(null);
                      startEditWork(item, 'all');
                    },
                    children: [(0, _jsxRuntime.jsx)(_lucideReact.Pencil, {
                      size: 16
                    }), tr('ویرایش', 'Edit')]
                  }), (0, _jsxRuntime.jsxs)("button", {
                    type: "button",
                    role: "menuitem",
                    className: "danger",
                    onClick: () => {
                      close();
                      setWorkMenuAction(null);
                      deleteWorkEvent(item, 'all');
                    },
                    children: [(0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                      size: 16
                    }), tr('حذف', 'Delete')]
                  })]
                }) : !workMenuAction ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                  children: [(0, _jsxRuntime.jsxs)("button", {
                    type: "button",
                    role: "menuitem",
                    onClick: () => setWorkMenuAction('edit'),
                    children: [(0, _jsxRuntime.jsx)(_lucideReact.Pencil, {
                      size: 16
                    }), tr('ویرایش', 'Edit')]
                  }), (0, _jsxRuntime.jsxs)("button", {
                    type: "button",
                    role: "menuitem",
                    className: "danger",
                    onClick: () => setWorkMenuAction('delete'),
                    children: [(0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                      size: 16
                    }), tr('حذف', 'Delete')]
                  })]
                }) : (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                  children: [(0, _jsxRuntime.jsx)("span", {
                    className: "work-menu-scope-title",
                    children: workMenuAction === 'edit' ? tr('ویرایش کدام؟', 'Edit which?') : tr('حذف کدام؟', 'Delete which?')
                  }), (0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    role: "menuitem",
                    className: workMenuAction === 'delete' ? 'danger' : undefined,
                    onClick: () => {
                      const action = workMenuAction;
                      close();
                      setWorkMenuAction(null);
                      if (action === 'edit') startEditWork(item, 'one');else deleteWorkEvent(item, 'one');
                    },
                    children: tr('فقط همین جلسه', 'Only this meeting')
                  }), (0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    role: "menuitem",
                    className: workMenuAction === 'delete' ? 'danger' : undefined,
                    onClick: () => {
                      const action = workMenuAction;
                      close();
                      setWorkMenuAction(null);
                      if (action === 'edit') startEditWork(item, 'all');else deleteWorkEvent(item, 'all');
                    },
                    children: tr('همه‌ی تکرارها', 'All repeats')
                  }), (0, _jsxRuntime.jsx)("button", {
                    type: "button",
                    role: "menuitem",
                    className: "work-menu-back",
                    onClick: () => setWorkMenuAction(null),
                    children: tr('بازگشت', 'Back')
                  })]
                })
              })
            })]
          }, menuKey);
        }) : (0, _jsxRuntime.jsx)("p", {
          className: "muted",
          children: tr('برای این روز برنامه کاری ثبت نشده است.', 'No work or meetings saved for this day.')
        })]
      })]
    })]
  });
}

})

Kimia.define("tabs/calendar/work-recurrence", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.deleteWorkEvent = deleteWorkEvent;
exports.editWorkEvent = editWorkEvent;
exports.normalizeWorkWeekdays = exports.normalizeWorkRecurrence = exports.isWorkDateKey = void 0;
exports.workOccurrence = workOccurrence;
exports.workOccurrencesOn = workOccurrencesOn;
exports.workWeekday = void 0;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const isWorkDateKey = value => typeof value === 'string' && DATE_KEY.test(value) && !Number.isNaN(Date.parse(`${value}T12:00:00Z`));
exports.isWorkDateKey = isWorkDateKey;
const workWeekday = dateKey => new Date(`${dateKey}T12:00:00Z`).getUTCDay();
exports.workWeekday = workWeekday;
const normalizeWorkWeekdays = (weekdays, fallbackDate) => {
  const values = Array.isArray(weekdays) ? [...new Set(weekdays.map(day => Math.round(Number(day))).filter(day => day >= 0 && day <= 6))] : [];
  if (values.length) return values.sort((a, b) => a - b);
  return fallbackDate && isWorkDateKey(fallbackDate) ? [workWeekday(fallbackDate)] : [];
};
exports.normalizeWorkWeekdays = normalizeWorkWeekdays;
const normalizeWorkRecurrence = (recurrence, fallbackDate) => {
  var _recurrence$exception;
  if (!recurrence || typeof recurrence !== 'object') return undefined;
  const weekdays = normalizeWorkWeekdays(recurrence.weekdays, fallbackDate);
  if (!weekdays.length) return undefined;
  const until = isWorkDateKey(recurrence.until) && recurrence.until >= fallbackDate ? recurrence.until : undefined;
  return {
    ...recurrence,
    weekdays,
    until,
    exceptions: (_recurrence$exception = recurrence.exceptions) !== null && _recurrence$exception !== void 0 ? _recurrence$exception : {}
  };
};

/**
 * Expand one stored work record for one calendar date. A weekly series is a
 * single record and deliberately has no month boundary: without an explicit
 * end date it appears in every later month, in both calendar views.
 */
exports.normalizeWorkRecurrence = normalizeWorkRecurrence;
function workOccurrence(event, dateKey) {
  var _recurrence$exception2;
  if (!isWorkDateKey(dateKey) || !isWorkDateKey(event.date)) return null;
  const recurrence = normalizeWorkRecurrence(event.recurrence, event.date);
  if (!recurrence) return event.date === dateKey ? event : null;
  if (dateKey < event.date || recurrence.until && dateKey > recurrence.until) return null;
  if (!recurrence.weekdays.includes(workWeekday(dateKey))) return null;
  const exception = (_recurrence$exception2 = recurrence.exceptions) === null || _recurrence$exception2 === void 0 ? void 0 : _recurrence$exception2[dateKey];
  if (exception !== null && exception !== void 0 && exception.skipped) return null;
  return {
    ...event,
    date: dateKey,
    occurrenceDate: dateKey,
    recurrence,
    startTime: (exception === null || exception === void 0 ? void 0 : exception.startTime) || event.startTime,
    endTime: (exception === null || exception === void 0 ? void 0 : exception.endTime) || event.endTime,
    note: (exception === null || exception === void 0 ? void 0 : exception.note) || event.note,
    startAt: undefined,
    endAt: undefined
  };
}
function workOccurrencesOn(events, dateKey) {
  const seen = new Set();
  return (events !== null && events !== void 0 ? events : []).map(event => workOccurrence(event, dateKey)).filter(event => {
    var _event$occurrenceDate;
    if (!event) return false;
    const key = `${event.id}:${(_event$occurrenceDate = event.occurrenceDate) !== null && _event$occurrenceDate !== void 0 ? _event$occurrenceDate : event.date}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => a.startTime.localeCompare(b.startTime) || a.id.localeCompare(b.id));
}
function editWorkEvent(events, id, occurrenceDate, scope, changes) {
  return (events !== null && events !== void 0 ? events : []).map(event => {
    if (event.id !== id) return event;
    const recurrence = normalizeWorkRecurrence(event.recurrence, event.date);
    if (!recurrence) {
      return {
        ...event,
        startTime: changes.startTime,
        endTime: changes.endTime,
        note: changes.note
      };
    }
    if (scope === 'one') {
      var _recurrence$exception3, _recurrence$exception4, _recurrence$exception5;
      return {
        ...event,
        recurrence: {
          ...recurrence,
          exceptions: {
            ...((_recurrence$exception3 = recurrence.exceptions) !== null && _recurrence$exception3 !== void 0 ? _recurrence$exception3 : {}),
            [occurrenceDate]: {
              ...((_recurrence$exception4 = (_recurrence$exception5 = recurrence.exceptions) === null || _recurrence$exception5 === void 0 ? void 0 : _recurrence$exception5[occurrenceDate]) !== null && _recurrence$exception4 !== void 0 ? _recurrence$exception4 : {}),
              skipped: undefined,
              startTime: changes.startTime,
              endTime: changes.endTime,
              note: changes.note
            }
          }
        }
      };
    }
    const weekdays = normalizeWorkWeekdays(changes.weekdays, event.date);
    const until = isWorkDateKey(changes.until) && changes.until >= event.date ? changes.until : undefined;
    return {
      ...event,
      startTime: changes.startTime,
      endTime: changes.endTime,
      note: changes.note,
      recurrence: {
        ...recurrence,
        weekdays,
        until
      }
    };
  });
}
function deleteWorkEvent(events, id, occurrenceDate, scope) {
  if (scope === 'all') return (events !== null && events !== void 0 ? events : []).filter(event => event.id !== id);
  return (events !== null && events !== void 0 ? events : []).map(event => {
    var _recurrence$exception6, _recurrence$exception7, _recurrence$exception8;
    if (event.id !== id) return event;
    const recurrence = normalizeWorkRecurrence(event.recurrence, event.date);
    if (!recurrence) return event;
    return {
      ...event,
      recurrence: {
        ...recurrence,
        exceptions: {
          ...((_recurrence$exception6 = recurrence.exceptions) !== null && _recurrence$exception6 !== void 0 ? _recurrence$exception6 : {}),
          [occurrenceDate]: {
            ...((_recurrence$exception7 = (_recurrence$exception8 = recurrence.exceptions) === null || _recurrence$exception8 === void 0 ? void 0 : _recurrence$exception8[occurrenceDate]) !== null && _recurrence$exception7 !== void 0 ? _recurrence$exception7 : {}),
            skipped: true
          }
        }
      }
    };
  });
}

})
