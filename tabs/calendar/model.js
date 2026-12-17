Kimia.define("tabs/calendar/model", (exports, get, session) => {
"use strict";
const { Plus, Trash2, Pencil, RotateCw } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: DualDatePicker } = get("components/DualDatePicker")
const { deleteWorkEvent: deleteWorkRecord, editWorkEvent: editWorkRecord, workMovedAwayOn, workOccurrencesOn } = get("tabs/calendar/work-recurrence")
const { blankCareLog, DEFAULT_CARE_IDEAS, careLogForToday } = get("tabs/calendar/care-support")
const { correctActualPeriodStart, cyclePhaseSegments, cycleStats, accidentalStartRepair, ovulationWindowForNextStart, ovulationWindows, periodHistoryRows, selectedCycleMarkerPercent, upsertPeriodCycle } = get("tabs/calendar/period-care")
const { energyLabelOfLevel, mergeUnifiedFields, unifiedFieldsFromCareLog, unifiedFieldsFromRecord } = get("tabs/mood/mood-unified")
const { localDateKey, getPersianMonthStart, calendarParts, dateFromKey, eventLocalDate, dayBetween, addDateDays, localDateTimeToUtc, jalaliDateLabel, dateLabel, dayNumber, TEHRAN_TZ, REGINA_TZ } = get("app/helpers")
function useModel(props) {
  var _data$events, _data$careShare, _periodStats$averageB, _periodStats$latest, _data$careShare2, _data$careShare3, _data$careShare$ovula, _ovulationWindowList$, _latestCycle$pmsDays;
  const {
    calendarTab,
    tr,
    profile,
    language,
    setCalendarTab,
    data,
    periodCycles,
    setData,
    setPeriodCycles,
    setSection
  } = props;
  const calendarTouchStart = ViewState.ref(null);
  const calendarSwipeSuppressUntil = ViewState.ref(0);
  const [calendarAnchor, setCalendarAnchor] = ViewState.state(() => new Date());
  const { workDayView, setWorkDayView } = props;
  const [dailyTaskCounts, setDailyTaskCounts] = ViewState.state({
    done: 0,
    total: 0
  });
  const [calendarMode, setCalendarMode] = ViewState.state(() => {
    const saved = session.getItem(`us-calendar-mode-${profile.toLowerCase()}`);
    return saved === 'persian' || saved === 'gregorian' ? saved : profile === 'Kimia' ? 'persian' : 'gregorian';
  });
  const changeCalendarMode = mode => {
    setCalendarMode(mode);
    session.setItem(`us-calendar-mode-${profile.toLowerCase()}`, mode);
  };
  const workOwner = profile;
  const [workStart, setWorkStart] = ViewState.state('09:00');
  const [workEnd, setWorkEnd] = ViewState.state('10:00');
  const [workNote, setWorkNote] = ViewState.state('');
  const [workRepeat, setWorkRepeat] = ViewState.state(false);
  const [workWeekdays, setWorkWeekdays] = ViewState.state([]);
  const [workUntil, setWorkUntil] = ViewState.state('');
  const [workEndMode, setWorkEndMode] = ViewState.state('none');
  const [workEditing, setWorkEditing] = ViewState.state(null);
  const [workFormOpen, setWorkFormOpen] = ViewState.state(false);
  const [workMenuAction, setWorkMenuAction] = ViewState.state(null);
  const [workEntryZone, setWorkEntryZoneState] = ViewState.state(() => session.getItem(`us-entry-zone-${profile.toLowerCase()}`) || (profile === 'Kimia' ? TEHRAN_TZ : REGINA_TZ));
  const setWorkEntryZone = tz => {
    setWorkEntryZoneState(tz);
    session.setItem(`us-entry-zone-${profile.toLowerCase()}`, tz);
  };
  ViewState.watch(() => {
    setWorkEntryZoneState(session.getItem(`us-entry-zone-${profile.toLowerCase()}`) || (profile === 'Kimia' ? TEHRAN_TZ : REGINA_TZ));
  }, [profile]);
  const [zoneSearch, setZoneSearch] = ViewState.state('');
  const [cityMenuOpen, setCityMenuOpen] = ViewState.state(false);
  const [nowTick, setNowTick] = ViewState.state(() => Date.now());
  ViewState.watch(() => {
    const t = setInterval(() => setNowTick(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  const [selectedCalendarDate, setSelectedCalendarDate] = ViewState.state(() => localDateKey(new Date()));
  const [eventTitle, setEventTitle] = ViewState.state('');
  const [eventEditingId, setEventEditingId] = ViewState.state(null);
  const [eventNote, setEventNote] = ViewState.state('');
  const [eventFormOpen, setEventFormOpen] = ViewState.state(false);
  const [periodStartInput, setPeriodStartInput] = ViewState.state('');
  const [periodEndInput, setPeriodEndInput] = ViewState.state('');
  const [pmsDaysInput, setPmsDaysInput] = ViewState.state('5');
  const [preparedPeriodMessage, setPreparedPeriodMessage] = ViewState.state('');
  const [actualStartInput, setActualStartInput] = ViewState.state('');
  const [periodEntryTab, setPeriodEntryTab] = ViewState.state('actual');
  const [periodEntryFeedback, setPeriodEntryFeedback] = ViewState.state(null);
  const [historyVisibleCount, setHistoryVisibleCount] = ViewState.state(5);
  const [editingCycleId, setEditingCycleId] = ViewState.state(null);
  const [editCycleStart, setEditCycleStart] = ViewState.state('');
  const [editCycleEnd, setEditCycleEnd] = ViewState.state('');
  const [editCyclePmsDays, setEditCyclePmsDays] = ViewState.state('5');
  const [historyFeedback, setHistoryFeedback] = ViewState.state(null);
  const [careLogLocal, setCareLogLocal] = ViewState.state(() => {
    try {
      const v = JSON.parse(session.getItem('us-care-log-private') || 'null');
      if (v && typeof v === 'object') return careLogForToday({
        date: String(v.date || ''),
        feelings: Array.isArray(v.feelings) ? v.feelings : [],
        customFeeling: String(v.customFeeling || ''),
        energy: String(v.energy || ''),
        helps: Array.isArray(v.helps) ? v.helps : [],
        customHelp: String(v.customHelp || ''),
        wish: String(v.wish || ''),
        needs: Array.isArray(v.needs) ? v.needs : [],
        updatedAt: String(v.updatedAt || '')
      }, localDateKey(new Date()));
    } catch {}
    return blankCareLog(localDateKey(new Date()));
  });
  const [careNotice, setCareNotice] = ViewState.state('');
  const [careIdeaEdit, setCareIdeaEdit] = ViewState.state(null);
  const [showOvulation, setShowOvulation] = ViewState.state(() => {
    try {
      return session.getItem('us-show-ovulation') !== '0';
    } catch {
      return true;
    }
  });
  const [periodUndo, setPeriodUndo] = ViewState.state(null);
  const monthStart = ViewState.memo(() => calendarMode === 'persian' ? getPersianMonthStart(calendarAnchor) : new Date(calendarAnchor.getFullYear(), calendarAnchor.getMonth(), 1), [calendarAnchor, calendarMode]);
  const monthCells = ViewState.memo(() => {
    const days = [];
    const cursor = new Date(monthStart);
    const calendar = calendarMode === 'persian' ? 'persian' : 'gregory';
    const first = calendarParts(monthStart, calendar);
    while (true) {
      const current = calendarParts(cursor, calendar);
      if (current.month !== first.month || current.year !== first.year) break;
      days.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return {
      days,
      offset: calendarMode === 'persian' ? (monthStart.getDay() + 1) % 7 : (monthStart.getDay() + 6) % 7
    };
  }, [monthStart, calendarMode]);
  const selectedEvents = ((_data$events = data.events) !== null && _data$events !== void 0 ? _data$events : []).filter(event => eventLocalDate(event) === selectedCalendarDate).sort((a, b) => {
    var _ref, _a$startAt, _ref2, _b$startAt;
    return String((_ref = (_a$startAt = a.startAt) !== null && _a$startAt !== void 0 ? _a$startAt : a.createdAt) !== null && _ref !== void 0 ? _ref : '').localeCompare(String((_ref2 = (_b$startAt = b.startAt) !== null && _b$startAt !== void 0 ? _b$startAt : b.createdAt) !== null && _ref2 !== void 0 ? _ref2 : ''));
  });
  const selectedWorkEvents = workOccurrencesOn(data.workEvents, selectedCalendarDate);
  const selectedMovedWorkEvents = workMovedAwayOn(data.workEvents, selectedCalendarDate);
  const selectedDateObj = dateFromKey(selectedCalendarDate);
  const hijriParts = calendarParts(selectedDateObj, 'islamic-umalqura');
  const selectedOccasions = (() => {
    const p = calendarParts(selectedDateObj, 'persian'),
      g = calendarParts(selectedDateObj, 'gregory'),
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
  const periodStats = cycleStats(displayPeriodCycles);
  const averageCycleLength = periodStats.averageCycleLength;
  const averageBleedLength = (_periodStats$averageB = periodStats.averageBleedLength) !== null && _periodStats$averageB !== void 0 ? _periodStats$averageB : 5;
  const latestCycle = (_periodStats$latest = periodStats.latest) !== null && _periodStats$latest !== void 0 ? _periodStats$latest : undefined;
  const forecastStart = periodStats.forecastStart;
  const forecastEnd = periodStats.forecastEnd;
  const periodErrorText = error => error === 'missing-date' ? tr('تاریخ شروع و پایان را کامل انتخاب کن 🌸', 'Choose both the start and end dates 🌸') : error === 'invalid-date' ? tr('این تاریخ معتبر نیست؛ یک بار دیگر انتخابش کن.', 'That date is not valid; please choose it again.') : error === 'end-before-start' ? tr('تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.', 'The end date cannot be before the start date.') : error === 'too-long' ? tr('مدت این دوره بیشتر از ۱۵ روز شده؛ تاریخ‌ها را بررسی کن تا اشتباهی ثبت نشود.', 'This period is longer than 15 days; please check the dates.') : error === 'future-date' ? tr('برای ثبت دوره‌ی گذشته، تاریخ آینده انتخاب نکن؛ شروع امروز را از تب «شروع واقعی این دوره» ثبت کن 🌸', 'For a past period, do not choose a future date; use the actual-start tab for today 🌸') : error === 'duplicate-start' ? tr('دوره‌ای با همین تاریخ شروع قبلاً ثبت شده است؛ چیزی تغییر نکرد.', 'A period with this start date is already saved; nothing changed.') : tr('این بازه با یک دوره‌ی ثبت‌شده هم‌پوشانی دارد؛ چیزی تغییر نکرد تا تاریخچه‌ات خراب نشود.', 'This range overlaps a saved period; nothing changed so your history stays safe.');
  const selectedIsPeriod = displayPeriodCycles.some(cycle => dayBetween(selectedCalendarDate, cycle.startDate, cycle.endDate));
  const selectedIsPms = displayPeriodCycles.some(cycle => dayBetween(selectedCalendarDate, addDateDays(cycle.startDate, -cycle.pmsDays), addDateDays(cycle.startDate, -1)));
  const forecastAfterLatest = !!forecastStart && (!latestCycle || forecastStart > latestCycle.endDate);
  const selectedForecastPeriod = forecastAfterLatest && !!forecastEnd && dayBetween(selectedCalendarDate, forecastStart, forecastEnd);
  const selectedForecastPms = forecastAfterLatest && !!latestCycle && dayBetween(selectedCalendarDate, addDateDays(forecastStart, -latestCycle.pmsDays), addDateDays(forecastStart, -1));
  const ovulationVisible = profile === 'Kimia' ? showOvulation : !!((_data$careShare2 = data.careShare) !== null && _data$careShare2 !== void 0 && _data$careShare2.shareOvulation);
  const ovulationWindowList = profile === 'Kimia' ? ovulationWindows(displayPeriodCycles, forecastStart) : (_data$careShare3 = data.careShare) !== null && _data$careShare3 !== void 0 && _data$careShare3.shareOvulation ? ((_data$careShare$ovula = data.careShare.ovulationWindows) !== null && _data$careShare$ovula !== void 0 ? _data$careShare$ovula : []).map(w => ({
    day: w.start,
    start: w.start,
    end: w.end
  })) : [];
  const nextOvulation = profile === 'Kimia' ? ovulationWindowForNextStart(forecastStart) : (_ovulationWindowList$ = ovulationWindowList.filter(w => w.end >= localDateKey(new Date())).sort((a, b) => a.start.localeCompare(b.start))[0]) !== null && _ovulationWindowList$ !== void 0 ? _ovulationWindowList$ : null;
  const selectedIsOvulation = ovulationVisible && ovulationWindowList.some(window => dayBetween(selectedCalendarDate, window.start, window.end));
  const todayIsOvulation = ovulationVisible && ovulationWindowList.some(window => dayBetween(localDateKey(new Date()), window.start, window.end));
  const selectedCyclePhase = selectedIsPeriod || selectedIsPms || selectedForecastPeriod || selectedForecastPms || selectedIsOvulation;
  const periodPhaseSegments = cyclePhaseSegments(periodStats, (_latestCycle$pmsDays = latestCycle === null || latestCycle === void 0 ? void 0 : latestCycle.pmsDays) !== null && _latestCycle$pmsDays !== void 0 ? _latestCycle$pmsDays : 5, ovulationVisible);
  const calmSegmentDays = periodPhaseSegments.filter(segment => segment.key === 'calm').reduce((sum, segment) => sum + segment.days, 0);
  const periodMarkerPercent = selectedCycleMarkerPercent(selectedCalendarDate, periodStats);
  const savePeriodCycle = () => {
    const result = upsertPeriodCycle(periodCycles, {
      id: crypto.randomUUID(),
      startDate: periodStartInput,
      endDate: periodEndInput,
      pmsDays: Number(pmsDaysInput) || 0,
      createdAt: new Date().toISOString()
    }, {
      today: localDateKey(new Date())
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
    window.setTimeout(() => {
      var _document$getElementB;
      return (_document$getElementB = document.getElementById('cycle-edit-' + cycle.id)) === null || _document$getElementB === void 0 ? void 0 : _document$getElementB.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }, 80);
  };
  const saveEditedPeriodCycle = () => {
    const existing = periodCycles.find(cycle => cycle.id === editingCycleId);
    if (!existing) return;
    const result = upsertPeriodCycle(periodCycles, {
      ...existing,
      startDate: editCycleStart,
      endDate: editCycleEnd,
      pmsDays: Number(editCyclePmsDays) || 0
    }, {
      today: localDateKey(new Date()),
      allowFuture: editCycleStart <= localDateKey(new Date())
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
    const message = selectedIsPeriod ? tr(((globalThis.Couple?.man??'مرد')+" جان، در این روزها در بازه پریودم هستم و ممکنه کمی خسته‌تر یا حساس‌تر باشم. اگر با مهربونی و صبوری کنارم باشی خیلی بهم آرامش می‌ده. ❤️"), ((globalThis.Couple?.man??'Man')+", I'm on my period around this date and may feel a little more tired or sensitive. Your gentleness and patience would mean a lot. ❤️")) : selectedIsPms ? tr(((globalThis.Couple?.man??'مرد')+" جان، در این روزها در بازه PMS هستم و ممکنه کمی حساس‌تر یا کم‌انرژی‌تر باشم. کمی محبت و همراهی‌ات خیلی بهم آرامش می‌ده. 💗"), ((globalThis.Couple?.man??'Man')+", I'm in my PMS days around this date and may feel more sensitive or low on energy. A little extra care would mean a lot. 💗")) : selectedForecastPeriod ? tr(((globalThis.Couple?.man??'مرد')+" جان، طبق پیش‌بینی تقویم ممکنه در این تاریخ شروع پریودم باشه؛ هنوز قطعی نیست، ولی مهربونی و همراهی‌ات برام دلگرم‌کننده‌ست. 💗"), ((globalThis.Couple?.man??'Man')+", my tracker estimates my period may start around this date; it isn't confirmed, but your kindness would mean a lot. 💗")) : tr(((globalThis.Couple?.man??'مرد')+" جان، طبق پیش‌بینی ممکنه در این تاریخ در بازه PMS باشم. اگر کمی بیشتر هوام رو داشته باشی خوشحال می‌شم. 🌷"), ((globalThis.Couple?.man??'Man')+", my tracker estimates I may be in the days before my period. A little extra care would mean a lot. 🌷"));
    setPreparedPeriodMessage(message);
    if ((_navigator$clipboard = navigator.clipboard) !== null && _navigator$clipboard !== void 0 && _navigator$clipboard.writeText) void navigator.clipboard.writeText(message).catch(() => undefined);
  };
  const isKimia = profile === 'Kimia';
  const prepareSupportiveMessage = () => {
    const message = selectedIsPeriod ? tr(((globalThis.Couple?.woman??'زن')+" جان، می‌دونم ممکنه این روزها خسته‌تر باشی. لازم نیست چیزی رو به‌تنهایی مدیریت کنی؛ من کنارتم. ❤️"), ((globalThis.Couple?.woman??'Woman')+", I know these days may feel tiring. You don't have to manage everything alone; I'm here with you. ❤️")) : selectedIsPms ? tr(((globalThis.Couple?.woman??'زن')+" جان، اگر این روزها PMS رو تجربه می‌کنی، با خیال راحت به خودت استراحت بده. من با صبوری و مهربونی کنارت هستم. 💗"), ((globalThis.Couple?.woman??'Woman')+", if you're experiencing PMS these days, give yourself permission to rest. I'll be here with patience and care. 💗")) : tr(((globalThis.Couple?.woman??'زن')+" جان، امروز چطور می‌تونم روزت رو کمی راحت‌تر و قشنگ‌تر کنم؟ اگر چیزی لازم داری بهم بگو؛ با دل و جون کنارتم. 🌷"), ((globalThis.Couple?.woman??'Woman')+", how can I make your day a little easier and brighter? Tell me what you need; I'm here for you. 🌷"));
    setPreparedPeriodMessage(message);
  };
  const careToday = localDateKey(new Date());
  const carePhaseInfo = (() => {
    if (sortedPeriodCycles.some(c => dayBetween(careToday, c.startDate, c.endDate))) return {
      phase: 'period',
      predicted: false
    };
    if (forecastStart && forecastEnd && dayBetween(careToday, forecastStart, forecastEnd)) return {
      phase: 'period',
      predicted: true
    };
    if (sortedPeriodCycles.some(c => dayBetween(careToday, addDateDays(c.startDate, -c.pmsDays), addDateDays(c.startDate, -1)))) return {
      phase: 'pms',
      predicted: false
    };
    if (forecastStart && latestCycle && dayBetween(careToday, addDateDays(forecastStart, -latestCycle.pmsDays), addDateDays(forecastStart, -1))) return {
      phase: 'pms',
      predicted: true
    };
    if (forecastStart && latestCycle && dayBetween(careToday, addDateDays(forecastStart, -latestCycle.pmsDays - 3), addDateDays(forecastStart, -latestCycle.pmsDays - 1))) return {
      phase: 'approaching-pms',
      predicted: true
    };
    return {
      phase: 'none',
      predicted: false
    };
  })();
  const careShare = data.careShare;
  const careDaySeed = dayNumber(careToday);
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
    if (!next.shareOvulation) next.ovulationWindows = undefined;
    return {
      ...old,
      careShare: next
    };
  });
  ViewState.watch(() => {
    if (!isKimia || !(careShare !== null && careShare !== void 0 && careShare.shareCycle)) return;
    if (careShare.phase === carePhaseInfo.phase && !!careShare.predicted === carePhaseInfo.predicted) return;
    publishCare({
      phase: carePhaseInfo.phase,
      predicted: carePhaseInfo.predicted
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isKimia, careShare === null || careShare === void 0 ? void 0 : careShare.shareCycle, carePhaseInfo.phase, carePhaseInfo.predicted, careToday, forecastStart]);
  ViewState.watch(() => {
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
  ViewState.watch(() => {
    var _careShare$ovulationW;
    if (!isKimia || !(careShare !== null && careShare !== void 0 && careShare.shareOvulation)) return;
    const windows = ovulationWindows(sortedPeriodCycles, forecastStart).map(w => ({
      start: w.start,
      end: w.end
    }));
    if (JSON.stringify((_careShare$ovulationW = careShare.ovulationWindows) !== null && _careShare$ovulationW !== void 0 ? _careShare$ovulationW : []) === JSON.stringify(windows)) return;
    publishCare({
      ovulationWindows: windows
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isKimia, careShare === null || careShare === void 0 ? void 0 : careShare.shareOvulation, periodCycles, forecastStart]);
  const toggleShareMood = () => {
    const next = !(careShare !== null && careShare !== void 0 && careShare.shareMood);
    const today = data.moods.filter(m => m.owner === 'Kimia' && localDateKey(new Date(m.createdAt)) === careToday).slice().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)))[0];
    if (today) {
      const fields = mergeUnifiedFields(unifiedFieldsFromRecord(today), unifiedFieldsFromCareLog(careLogLocal));
      const patch = next ? {
        energyLevel: fields.energyLevel,
        energy: energyLabelOfLevel(fields.energyLevel) || undefined,
        needs: fields.needs.length ? fields.needs : undefined,
        helps: fields.helps.length ? fields.helps : undefined,
        careFeelings: fields.careFeelings.length ? fields.careFeelings : undefined,
        wish: fields.wish || undefined
      } : {
        energyLevel: undefined,
        energy: undefined,
        needs: undefined,
        helps: undefined,
        careFeelings: undefined,
        wish: undefined
      };
      setData(old => ({
        ...old,
        moods: old.moods.map(m => m.id === today.id ? {
          ...m,
          ...patch,
          updatedAt: new Date().toISOString()
        } : m)
      }));
    }
    publishCare({
      shareMood: next,
      log: next && careLogLocal.updatedAt && careLogLocal.date === careToday ? careLogLocal : undefined
    });
  };
  const correctActualStart = start => {
    // Confirm first: one accidental tap must not move the history.
    if (!window.confirm(tr('شروع پریود در این تاریخ ثبت شود؟ اگر اشتباهی زده‌ای، «لغو» را بزن 🌸', 'Save the period start on this date? If this was an accidental tap, choose Cancel 🌸'))) return;
    const previousCycles = periodCycles;
    const result = correctActualPeriodStart(periodCycles, start, {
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
    if (result.changed) setPeriodUndo(previousCycles);
    const text = result.changed ? tr('شروع واقعی ثبت شد؛ پیش‌بینی‌ها با همین تاریخ تازه حساب می‌شوند 💗', 'Actual start saved; predictions now use this date 💗') : tr('همین تاریخ قبلاً به‌عنوان شروع دوره ثبت شده بود 🌸', 'This date was already saved as the period start 🌸');
    setPeriodEntryFeedback({
      kind: 'success',
      text
    });
    setCareNotice(text);
  };
  const undoActualStart = () => {
    if (!periodUndo) return;
    setPeriodCycles(periodUndo);
    setPeriodUndo(null);
    const text = tr('برگشت؛ تاریخچه دقیقاً مثل قبل از این ثبت شد 🌸', 'Undone; your history is exactly as it was before 🌸');
    setPeriodEntryFeedback({
      kind: 'success',
      text
    });
    setCareNotice(text);
  };
  const repairTodayStart = isKimia ? accidentalStartRepair(periodCycles, careToday) : null;
  const removeAccidentalStart = () => {
    if (!repairTodayStart || repairTodayStart.kind !== 'remove') return;
    if (!window.confirm(tr('شروع اشتباهی امروز حذف شود؟ دوره‌ی واقعی قبلی‌ات سر جایش می‌ماند 🌸', 'Remove today’s accidental start? Your real previous period stays untouched 🌸'))) return;
    setPeriodUndo(periodCycles);
    setPeriodCycles(current => current.filter(cycle => cycle.id !== repairTodayStart.cycle.id));
    const text = tr('شروع اشتباهی امروز حذف شد و تقویم به حالت قبل برگشت 💗', 'Today’s accidental start was removed and the calendar is back to normal 💗');
    setPeriodEntryFeedback({
      kind: 'success',
      text
    });
    setCareNotice(text);
  };
  const toggleOvulationDisplay = () => setShowOvulation(current => {
    const next = !current;
    try {
      session.setItem('us-show-ovulation', next ? '1' : '0');
    } catch {/* private mode */}
    return next;
  });
  const periodDateText = key => language === 'fa' ? jalaliDateLabel(key) : dateLabel(key, 'en');
  const periodNumberText = value => value.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-CA');
  const renderCareIdeas = () => {
    var _data$careIdeas;
    const ideas = (_data$careIdeas = data.careIdeas) !== null && _data$careIdeas !== void 0 ? _data$careIdeas : [];
    const saveCareIdea = () => {
      const text = careIdeaEdit === null || careIdeaEdit === void 0 ? void 0 : careIdeaEdit.text.trim().slice(0, 200);
      if (!careIdeaEdit || !text) return;
      const now = new Date().toISOString();
      setData(old => {
        var _old$careIdeas, _old$careIdeas2;
        return {
          ...old,
          careIdeas: careIdeaEdit.id === 'new' ? [...((_old$careIdeas = old.careIdeas) !== null && _old$careIdeas !== void 0 ? _old$careIdeas : []), {
            id: crypto.randomUUID(),
            text,
            createdAt: now,
            updatedAt: now
          }] : ((_old$careIdeas2 = old.careIdeas) !== null && _old$careIdeas2 !== void 0 ? _old$careIdeas2 : []).map(x => x.id === careIdeaEdit.id ? {
            ...x,
            text,
            updatedAt: now
          } : x)
        };
      });
      setCareIdeaEdit(null);
    };
    return Dom.element("details", {
      className: "care-accordion care-ideas",
      children: [Dom.element("summary", {
        children: [Dom.element("b", {
          children: tr('ایده‌های مهربانانه، اگر دلت خواست 🌷', 'Gentle ideas, if you would like 🌷')
        }), Dom.element("span", {
          className: "care-accordion-chevron",
          "aria-hidden": "true",
          children: "\u2304"
        })]
      }), Dom.element("div", {
        className: "care-ideas-body",
        children: [Dom.element("div", {
          className: "care-ideas-head",
          children: [Dom.element("small", {
            children: [ideas.length.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-CA'), " ", tr('ایده', 'ideas')]
          }), Dom.element(OverflowMenu, {
            id: "care-ideas-menu",
            label: tr('گزینه‌های ایده‌های مهربانانه', 'Gentle ideas options'),
            wrapClassName: "care-idea-menu-wrap",
            buttonClassName: "care-idea-menu-button",
            iconSize: 17,
            children: close => Dom.element(Dom.group, {
              children: [Dom.element("button", {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  close();
                  setCareIdeaEdit({
                    id: 'new',
                    text: ''
                  });
                },
                children: [Dom.element(Plus, {
                  size: 15
                }), tr('افزودن ایده', 'Add an idea')]
              }), Dom.element("button", {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  close();
                  setData(old => {
                    var _old$careIdeas3, _old$careIdeas4;
                    const have = new Set(((_old$careIdeas3 = old.careIdeas) !== null && _old$careIdeas3 !== void 0 ? _old$careIdeas3 : []).map(x => x.id));
                    const missing = DEFAULT_CARE_IDEAS.filter(x => !have.has(x.id)).map(x => ({
                      ...x,
                      updatedAt: new Date().toISOString()
                    }));
                    return missing.length ? {
                      ...old,
                      careIdeas: [...((_old$careIdeas4 = old.careIdeas) !== null && _old$careIdeas4 !== void 0 ? _old$careIdeas4 : []), ...missing]
                    } : old;
                  });
                },
                children: [Dom.element(RotateCw, {
                  size: 15
                }), tr('بازگرداندن ایده‌های پیش‌فرض', 'Restore default ideas')]
              })]
            })
          })]
        }), careIdeaEdit && Dom.element("div", {
          className: "care-idea-form",
          children: [Dom.element("input", {
            value: careIdeaEdit.text,
            autoFocus: true,
            maxLength: 200,
            "aria-label": tr('متن ایده', 'Idea text'),
            placeholder: tr('ایده‌ی مهربانانه‌ات را بنویس…', 'Write your gentle idea…'),
            onChange: e => setCareIdeaEdit({
              id: careIdeaEdit.id,
              text: e.target.value
            }),
            onKeyDown: e => {
              if (e.key === 'Enter') saveCareIdea();
            }
          }), Dom.element("button", {
            type: "button",
            className: "primary-button",
            disabled: !careIdeaEdit.text.trim(),
            onClick: saveCareIdea,
            children: tr('ذخیره', 'Save')
          }), Dom.element("button", {
            type: "button",
            className: "soft-button",
            onClick: () => setCareIdeaEdit(null),
            children: tr('لغو', 'Cancel')
          })]
        }), ideas.length ? Dom.element("ul", {
          className: "care-invitations",
          children: ideas.map(idea => Dom.element("li", {
            children: [Dom.element("span", {
              children: idea.text
            }), Dom.element(OverflowMenu, {
              id: 'care-idea-' + idea.id,
              label: tr('گزینه‌های این ایده', 'Options for this idea'),
              wrapClassName: "care-idea-menu-wrap",
              buttonClassName: "care-idea-menu-button",
              iconSize: 16,
              children: close => Dom.element(Dom.group, {
                children: [Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  onClick: () => {
                    close();
                    setCareIdeaEdit({
                      id: idea.id,
                      text: idea.text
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
                    if (window.confirm(tr('این ایده حذف شود؟', 'Delete this idea?'))) setData(old => {
                      var _old$careIdeas5;
                      return {
                        ...old,
                        careIdeas: ((_old$careIdeas5 = old.careIdeas) !== null && _old$careIdeas5 !== void 0 ? _old$careIdeas5 : []).filter(x => x.id !== idea.id)
                      };
                    });
                  },
                  children: [Dom.element(Trash2, {
                    size: 15
                  }), tr('حذف', 'Delete')]
                })]
              })
            })]
          }, idea.id))
        }) : Dom.element("p", {
          className: "care-ideas-empty",
          children: tr('هنوز ایده‌ای نیست؛ از منوی سه‌نقطه یکی اضافه کن 🌷', 'No ideas yet; add one from the three-dot menu 🌷')
        })]
      })]
    });
  };
  const renderPeriodHistory = editable => {
    const rows = periodHistoryRows(displayPeriodCycles, careToday);
    const visibleRows = rows.slice(0, historyVisibleCount);
    return Dom.element("details", {
      className: "cycle-history cycle-history-accordion period-history-panel",
      open: editable && !!editingCycleId ? true : undefined,
      children: [Dom.element("summary", {
        children: [Dom.element("b", {
          children: tr('تاریخچه دوره‌ها 🌸', 'Period history 🌸')
        }), Dom.element("span", {
          className: "cycle-history-count",
          children: [periodNumberText(rows.length), " ", tr('دوره', 'cycles')]
        }), Dom.element("span", {
          className: "cycle-history-chevron",
          "aria-hidden": "true",
          children: "\u2304"
        })]
      }), Dom.element("div", {
        className: "cycle-history-body",
        children: rows.length ? Dom.element(Dom.group, {
          children: [editable && historyFeedback && Dom.element("p", {
            className: 'period-feedback ' + historyFeedback.kind,
            role: "status",
            children: historyFeedback.text
          }), Dom.element("div", {
            className: "cycle-history-rows",
            children: visibleRows.map(row => Dom.element("article", {
              className: 'cycle-history-card' + (row.isCurrent ? ' is-current' : ''),
              children: [Dom.element("div", {
                className: "cycle-history-main",
                children: [Dom.element("div", {
                  className: "cycle-history-title",
                  children: [Dom.element("strong", {
                    children: [periodDateText(row.cycle.startDate), " \u2013 ", periodDateText(row.cycle.endDate)]
                  }), row.isCurrent ? Dom.element("span", {
                    className: "cycle-history-badge current",
                    children: tr('دوره‌ی جاری', 'Current period')
                  }) : row.isLatest ? Dom.element("span", {
                    className: "cycle-history-badge",
                    children: tr('آخرین دوره', 'Latest period')
                  }) : null]
                }), Dom.element("div", {
                  className: "cycle-history-meta",
                  children: [Dom.element("span", {
                    children: [tr('مدت پریود', 'Period length'), ": ", Dom.element("b", {
                      children: [periodNumberText(row.duration), " ", tr('روز', 'days')]
                    })]
                  }), Dom.element("span", {
                    children: ["PMS: ", Dom.element("b", {
                      children: [periodNumberText(row.cycle.pmsDays), " ", tr('روز', 'days')]
                    })]
                  }), row.cycleLengthToNext ? Dom.element("span", {
                    children: [tr('طول چرخه', 'Cycle length'), ": ", Dom.element("b", {
                      children: [periodNumberText(row.cycleLengthToNext), " ", tr('روز', 'days')]
                    })]
                  }) : null]
                }), editable && editingCycleId === row.cycle.id && Dom.element("div", {
                  className: "cycle-history-edit",
                  id: 'cycle-edit-' + row.cycle.id,
                  children: [Dom.element("div", {
                    className: "cycle-date-fields",
                    children: [Dom.element(DualDatePicker, {
                      label: tr('تاریخ شروع', 'Start date'),
                      value: editCycleStart,
                      onChange: setEditCycleStart,
                      profile: profile,
                      language: language,
                      max: editCycleEnd || undefined,
                      accent: "period"
                    }), Dom.element(DualDatePicker, {
                      label: tr('تاریخ پایان', 'End date'),
                      value: editCycleEnd,
                      onChange: setEditCycleEnd,
                      profile: profile,
                      language: language,
                      min: editCycleStart || undefined,
                      accent: "period"
                    }), Dom.element("label", {
                      children: [tr('مدت PMS (روز)', 'PMS days'), Dom.element("input", {
                        type: "number",
                        min: "0",
                        max: "14",
                        value: editCyclePmsDays,
                        onChange: event => setEditCyclePmsDays(event.target.value)
                      })]
                    })]
                  }), historyFeedback && Dom.element("p", {
                    className: 'period-feedback ' + historyFeedback.kind,
                    role: "status",
                    children: historyFeedback.text
                  }), Dom.element("div", {
                    className: "care-actions",
                    children: [Dom.element("button", {
                      type: "button",
                      className: "primary-button",
                      onClick: saveEditedPeriodCycle,
                      children: tr('ذخیره‌ی اصلاح', 'Save changes')
                    }), Dom.element("button", {
                      type: "button",
                      className: "soft-button",
                      onClick: () => setEditingCycleId(null),
                      children: tr('انصراف', 'Cancel')
                    })]
                  })]
                })]
              }), editable && Dom.element(OverflowMenu, {
                id: 'cycle-' + row.cycle.id,
                label: tr('گزینه‌های این دوره', 'Options for this period'),
                wrapClassName: "cycle-history-menu-wrap",
                buttonClassName: "cycle-history-menu-button",
                iconSize: 19,
                children: close => Dom.element(Dom.group, {
                  children: [Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    onClick: () => {
                      close();
                      startEditPeriodCycle(row.cycle);
                    },
                    children: [Dom.element(Pencil, {
                      size: 15
                    }), tr('ویرایش دوره', 'Edit period')]
                  }), Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    className: "danger",
                    onClick: () => {
                      close();
                      if (window.confirm(tr('این دوره از تاریخچه حذف شود؟ این کار فقط همین دوره را حذف می‌کند.', 'Remove this period from history? Only this period will be removed.'))) deletePeriodCycle(row.cycle.id);
                    },
                    children: [Dom.element(Trash2, {
                      size: 15
                    }), tr('حذف دوره', 'Delete period')]
                  })]
                })
              })]
            }, row.cycle.id))
          }), rows.length > 5 && Dom.element("div", {
            className: "cycle-history-more",
            children: historyVisibleCount < rows.length ? Dom.element("button", {
              type: "button",
              className: "soft-button",
              onClick: () => setHistoryVisibleCount(count => Math.min(rows.length, count + 5)),
              children: [tr('نمایش دوره‌های قدیمی‌تر', 'Show older periods'), " (", periodNumberText(rows.length - historyVisibleCount), ")"]
            }) : Dom.element("button", {
              type: "button",
              className: "soft-button",
              onClick: () => setHistoryVisibleCount(5),
              children: tr('نمایش کمتر', 'Show less')
            })
          })]
        }) : Dom.element("p", {
          className: "muted",
          children: tr('هنوز دوره‌ای ثبت نشده است.', 'No periods recorded yet.')
        })
      })]
    });
  };
  const resetEventForm = () => {
    setEventTitle('');
    setEventNote('');
    setEventEditingId(null);
    setEventFormOpen(false);
  };
  const startEditCalendarEvent = event => {
    var _event$note;
    const day = eventLocalDate(event);
    setEventEditingId(event.id);
    setEventTitle(event.title);
    setEventNote((_event$note = event.note) !== null && _event$note !== void 0 ? _event$note : '');
    setSelectedCalendarDate(day);
    setCalendarAnchor(dateFromKey(day));
    setEventFormOpen(true);
    window.setTimeout(() => {
      var _document$getElementB2;
      return (_document$getElementB2 = document.getElementById('calendar-event-form')) === null || _document$getElementB2 === void 0 ? void 0 : _document$getElementB2.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 80);
  };
  const addCalendarEvent = () => {
    if (!eventTitle.trim()) return;
    const startAt = localDateTimeToUtc(selectedCalendarDate, '12:00');
    if (eventEditingId) {
      const editingId = eventEditingId;
      setData(current => {
        var _current$events;
        return {
          ...current,
          events: ((_current$events = current.events) !== null && _current$events !== void 0 ? _current$events : []).map(event => event.id === editingId ? {
            ...event,
            title: eventTitle.trim(),
            note: eventNote.trim(),
            date: selectedCalendarDate,
            startAt
          } : event)
        };
      });
    } else {
      setData(current => {
        var _current$events2;
        return {
          ...current,
          events: [...((_current$events2 = current.events) !== null && _current$events2 !== void 0 ? _current$events2 : []), {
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
    }
    resetEventForm();
  };
  const deleteCalendarEvent = id => setData(current => {
    var _current$events3, _current$deletedEvent;
    return {
      ...current,
      events: ((_current$events3 = current.events) !== null && _current$events3 !== void 0 ? _current$events3 : []).filter(event => event.id !== id),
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
    setWorkFormOpen(false);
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
        formDate,
        scope
      } = workEditing;
      if (scope === 'all' && !workWeekdays.length && ((_data$workEvents = data.workEvents) !== null && _data$workEvents !== void 0 ? _data$workEvents : []).some(event => event.id === id && event.recurrence)) return;
      setData(current => ({
        ...current,
        workEvents: editWorkRecord(current.workEvents, id, occurrenceDate, scope, {
          startTime: workStart,
          endTime: workEnd,
          note,
          weekdays: workWeekdays,
          until,
          date: selectedCalendarDate,
          dateFrom: formDate,
          timeZone
        }).map(event => event.id === id && scope === 'all' ? {
          ...event,
          timeZone,
          startAt: localDateTimeToUtc(event.date, workStart, timeZone),
          endAt: localDateTimeToUtc(event.date, workEnd, timeZone)
        } : event)
      }));
      resetWorkForm();
      setWorkDayView('programs');
      return;
    }
    if (workRepeat && !workWeekdays.length) return;
    const item = {
      id: crypto.randomUUID(),
      date: selectedCalendarDate,
      owner: workOwner,
      startTime: workStart,
      endTime: workEnd,
      startAt: localDateTimeToUtc(selectedCalendarDate, workStart, timeZone),
      endAt: localDateTimeToUtc(selectedCalendarDate, workEnd, timeZone),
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
    setWorkDayView('programs');
  };
  const deleteWorkEvent = (item, scope) => {
    var _item$occurrenceDate;
    const occurrenceDate = (_item$occurrenceDate = item.occurrenceDate) !== null && _item$occurrenceDate !== void 0 ? _item$occurrenceDate : item.date;
    const message = !item.recurrence ? tr('این جلسه‌ی کاری حذف شود؟', 'Delete this work meeting?') : scope === 'one' ? tr('فقط همین جلسه حذف شود؟ بقیه‌ی تکرارهای هفتگی می‌مانند.', 'Delete only this meeting? The other weekly repeats will remain.') : tr('همه‌ی تکرارهای این برنامه‌ی هفتگی حذف شوند؟ این کار همه‌ی هفته‌ها را پاک می‌کند.', 'Delete all repeats of this weekly schedule? This removes every week.');
    if (!window.confirm(message)) return;
    setData(current => ({
      ...current,
      workEvents: deleteWorkRecord(current.workEvents, item.id, occurrenceDate, scope)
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
      formDate: item.date,
      scope
    });
    setWorkFormOpen(true);
    setWorkNote(scope === 'one' ? item.note : series.note);
    setWorkStart(scope === 'one' ? item.startTime : series.startTime);
    setWorkEnd(scope === 'one' ? item.endTime : series.endTime);
    setWorkRepeat(Boolean(series.recurrence));
    setWorkWeekdays((_series$recurrence$we = (_series$recurrence = series.recurrence) === null || _series$recurrence === void 0 ? void 0 : _series$recurrence.weekdays) !== null && _series$recurrence$we !== void 0 ? _series$recurrence$we : []);
    setWorkUntil((_series$recurrence$un = (_series$recurrence2 = series.recurrence) === null || _series$recurrence2 === void 0 ? void 0 : _series$recurrence2.until) !== null && _series$recurrence$un !== void 0 ? _series$recurrence$un : '');
    setWorkEndMode((_series$recurrence3 = series.recurrence) !== null && _series$recurrence3 !== void 0 && _series$recurrence3.until ? 'date' : 'none');
    if (item.timeZone || series.timeZone) setWorkEntryZone(item.timeZone || series.timeZone);
    setSelectedCalendarDate(item.date);
    setWorkMenuAction(null);
    // The form sits above the day list; without scrolling to it, tapping
    // Edit looked like nothing happened (Kimia's report). Bring the
    // prefilled form into view and focus the note field.
    window.setTimeout(() => {
      var _document$getElementB3, _document$getElementB4;
      (_document$getElementB3 = document.getElementById('work-event-form')) === null || _document$getElementB3 === void 0 || _document$getElementB3.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
      (_document$getElementB4 = document.getElementById('work-note-input')) === null || _document$getElementB4 === void 0 || _document$getElementB4.focus({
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
    const targetStart = calendarMode === 'persian' ? getPersianMonthStart(probe) : new Date(probe.getFullYear(), probe.getMonth(), 1);
    const first = calendarParts(targetStart, calendar);
    let monthLength = 0;
    const cursor = new Date(targetStart);
    while (calendarParts(cursor, calendar).month === first.month && calendarParts(cursor, calendar).year === first.year) {
      monthLength += 1;
      cursor.setDate(cursor.getDate() + 1);
    }
    const desiredDay = Math.min(calendarParts(selectedDateObj, calendar).day, monthLength);
    const next = new Date(targetStart);
    next.setDate(next.getDate() + desiredDay - 1);
    setCalendarAnchor(next);
    setSelectedCalendarDate(localDateKey(next));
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
  const todayCalendarKey = localDateKey(new Date(nowTick));
  const jumpToToday = () => {
    const now = new Date();
    setCalendarAnchor(now);
    setSelectedCalendarDate(localDateKey(now));
    setNowTick(now.getTime());
  };
  return {
    calendarTab,
    tr,
    profile,
    language,
    setCalendarTab,
    data,
    setData,
    setSection,
    setCalendarAnchor,
    workDayView,
    setWorkDayView,
    dailyTaskCounts,
    setDailyTaskCounts,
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
    workFormOpen,
    setWorkFormOpen,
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
    eventEditingId,
    eventNote,
    setEventNote,
    eventFormOpen,
    setEventFormOpen,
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
    periodEntryTab,
    setPeriodEntryTab,
    periodEntryFeedback,
    setPeriodEntryFeedback,
    careNotice,
    showOvulation,
    periodUndo,
    monthCells,
    selectedEvents,
    selectedWorkEvents,
    selectedMovedWorkEvents,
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
    forecastAfterLatest,
    selectedForecastPeriod,
    selectedForecastPms,
    ovulationVisible,
    ovulationWindowList,
    nextOvulation,
    selectedIsOvulation,
    todayIsOvulation,
    selectedCyclePhase,
    periodPhaseSegments,
    calmSegmentDays,
    periodMarkerPercent,
    savePeriodCycle,
    startEditPeriodCycle,
    preparePeriodMessage,
    isKimia,
    prepareSupportiveMessage,
    careToday,
    carePhaseInfo,
    careShare,
    careDaySeed,
    publishCare,
    toggleShareMood,
    correctActualStart,
    undoActualStart,
    repairTodayStart,
    removeAccidentalStart,
    toggleOvulationDisplay,
    periodDateText,
    periodNumberText,
    renderCareIdeas,
    renderPeriodHistory,
    resetEventForm,
    startEditCalendarEvent,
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

Object.assign(exports, { useModel })
})
