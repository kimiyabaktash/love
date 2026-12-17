Kimia.define("tabs/mood/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
var _helpers = get("app/helpers");
var _periodCare = get("tabs/calendar/period-care");
var _stateNormalize = get("lib/state-normalize");
function useModel(props) {
  var _data$careShare, _periodStats$latest;
  const {
    setSection,
    profile,
    language,
    tr,
    data,
    setData,
    moodTab,
    setMoodTab,
    setCalendarTab,
    periodCycles
  } = props;
  const moodRecords = (0, _react.useMemo)(() => (0, _stateNormalize.normalizeMoods)(data.moods), [data.moods]);
  const [moodLabels, setMoodLabels] = (0, _react.useState)({
    Kimia: ['دلم پر از عشق توئه'],
    Ramin: ['خوبم']
  });
  const [moodNotes, setMoodNotes] = (0, _react.useState)({
    Kimia: '',
    Ramin: ''
  });
  const [moodSavedNotice, setMoodSavedNotice] = (0, _react.useState)('');
  const [relationshipView, setRelationshipView] = (0, _react.useState)('day');
  const [selectedMoodIds, setSelectedMoodIds] = (0, _react.useState)([]);
  const [showAllMoodHistory, setShowAllMoodHistory] = (0, _react.useState)(false);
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
  const latestCycle = (_periodStats$latest = periodStats.latest) !== null && _periodStats$latest !== void 0 ? _periodStats$latest : undefined;
  const forecastStart = periodStats.forecastStart;
  const forecastEnd = periodStats.forecastEnd;
  const isKimia = profile === 'Kimia';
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
  const addMood = (owner, labels) => {
    if (!labels.length) return;
    const createdAt = new Date().toISOString();
    const selected = _stateNormalize.MOOD_OPTIONS.filter(m => labels.includes(m.label));
    const entry = {
      id: crypto.randomUUID(),
      owner,
      creator: owner,
      userId: owner,
      emoji: selected.map(m => m.emoji).join('') || '💗',
      label: selected.map(m => m.label).join('، '),
      labels: selected.map(m => m.label),
      note: moodNotes[owner] || '',
      createdAt
    };
    // Optimistically prepend the entry to React state: the current mood,
    // today's status, and the history all update in the same render.
    setData(current => ({
      ...current,
      moods: [entry, ...current.moods]
    }));
    setMoodNotes(old => ({
      ...old,
      [owner]: ''
    }));
    setSelectedMoodIds([]);
    setShowAllMoodHistory(false);
    setMoodSavedNotice(owner);
  };
  const deleteMood = id => {
    const target = data.moods.find(item => item.id === id);
    if (!target) return;
    const author = target.owner === 'Ramin' ? 'رامین' : target.owner === 'Kimia' ? 'کیمیا' : 'کاربر دیگر';
    if (!window.confirm(tr('ثبت حالِ ' + author + ' از تاریخچه مشترک حذف شود؟ این حذف به گوشی دیگر هم همگام می‌شود.', 'Delete this ' + author + ' mood entry from shared history? The deletion will sync to the other phone.'))) return;
    setData(current => ({
      ...current,
      moods: current.moods.filter(item => item.id !== id)
    }));
    setSelectedMoodIds(current => current.filter(item => item !== id));
  };
  const deleteSelectedMoods = () => {
    const ownIds = selectedMoodIds.filter(id => data.moods.some(item => item.id === id && item.owner === profile));
    if (!ownIds.length) return;
    const ids = new Set(ownIds);
    setData(current => ({
      ...current,
      moods: current.moods.filter(item => item.owner !== profile || !ids.has(item.id))
    }));
    setSelectedMoodIds(current => current.filter(id => !ids.has(id)));
  };
  const deleteOwnMoodHistory = () => {
    const count = data.moods.filter(item => item.owner === profile).length;
    if (!count || !window.confirm(tr('تمام تاریخچه حال شخصی شما (' + count + ' مورد) برای همیشه حذف شود؟ این کار قابل بازگشت نیست.', 'Permanently delete all ' + count + ' of your personal mood entries? This cannot be undone.'))) return;
    setData(current => ({
      ...current,
      moods: current.moods.filter(item => item.owner !== profile)
    }));
    setSelectedMoodIds(current => current.filter(id => !data.moods.some(item => item.id === id && item.owner === profile)));
  };
  return {
    setSection,
    language,
    profile,
    tr,
    moodRecords,
    moodLabels,
    setMoodLabels,
    moodNotes,
    setMoodNotes,
    moodSavedNotice,
    relationshipView,
    setRelationshipView,
    moodTab,
    setMoodTab,
    selectedMoodIds,
    setSelectedMoodIds,
    showAllMoodHistory,
    setShowAllMoodHistory,
    setCalendarTab,
    isKimia,
    carePhaseInfo,
    careShare,
    careDaySeed,
    addMood,
    deleteMood,
    deleteSelectedMoods,
    deleteOwnMoodHistory
  };
}

})
