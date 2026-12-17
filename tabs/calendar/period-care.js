Kimia.define("tabs/calendar/period-care", (exports, get, session) => {
"use strict";
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const isDateKey = value => {
  if (!DATE_KEY.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};
const periodDayNumber = key => {
  const [year, month, day] = key.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
};
const addPeriodDays = (key, days) => {
  const date = new Date(periodDayNumber(key) * 86400000);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};
const sortPeriodCycles = cycles => [...cycles].sort((a, b) => a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate) || a.id.localeCompare(b.id));
const periodDuration = cycle => periodDayNumber(cycle.endDate) - periodDayNumber(cycle.startDate) + 1;
const rangesOverlap = (a, b) => a.startDate <= b.endDate && b.startDate <= a.endDate;
function validatePeriodCandidate(cycles, candidate, options = {}) {
  if (!candidate.startDate || !candidate.endDate) return 'missing-date';
  if (!isDateKey(candidate.startDate) || !isDateKey(candidate.endDate)) return 'invalid-date';
  if (candidate.endDate < candidate.startDate) return 'end-before-start';
  if (periodDuration(candidate) > 15) return 'too-long';
  if (!options.allowFuture && options.today && candidate.endDate > options.today) return 'future-date';
  const others = cycles.filter(cycle => cycle.id !== options.excludeId);
  if (others.some(cycle => cycle.startDate === candidate.startDate)) return 'duplicate-start';
  if (others.some(cycle => rangesOverlap(cycle, candidate))) return 'overlap';
  return null;
}
function upsertPeriodCycle(cycles, candidate, options = {}) {
  const existing = cycles.find(cycle => cycle.id === candidate.id);
  const error = validatePeriodCandidate(cycles, candidate, {
    excludeId: candidate.id,
    ...options
  });
  if (error) return {
    ok: false,
    cycles: sortPeriodCycles(cycles),
    error
  };
  const nextCycle = {
    ...existing,
    ...candidate,
    pmsDays: Math.min(14, Math.max(0, Math.round(candidate.pmsDays || 0))),
    createdAt: (existing === null || existing === void 0 ? void 0 : existing.createdAt) || candidate.createdAt
  };
  const changed = !existing || JSON.stringify(existing) !== JSON.stringify(nextCycle);
  return {
    ok: true,
    cycles: sortPeriodCycles([...cycles.filter(cycle => cycle.id !== candidate.id), nextCycle]),
    cycle: nextCycle,
    changed
  };
}
function correctActualPeriodStart(cycles, startDate, options) {
  var _sorted$map$filter$so, _near$id, _near$pmsDays, _near$createdAt;
  if (!startDate) return {
    ok: false,
    cycles: sortPeriodCycles(cycles),
    error: 'missing-date'
  };
  if (!isDateKey(startDate)) return {
    ok: false,
    cycles: sortPeriodCycles(cycles),
    error: 'invalid-date'
  };
  if (startDate > options.today) return {
    ok: false,
    cycles: sortPeriodCycles(cycles),
    error: 'future-date'
  };
  const sorted = sortPeriodCycles(cycles);
  const exact = sorted.find(cycle => cycle.startDate === startDate);
  if (exact) return {
    ok: true,
    cycles: sorted,
    cycle: exact,
    changed: false
  };
  const near = (_sorted$map$filter$so = sorted.map(cycle => ({
    cycle,
    distance: Math.abs(periodDayNumber(cycle.startDate) - periodDayNumber(startDate))
  })).filter(item => item.distance <= 10).sort((a, b) => a.distance - b.distance)[0]) === null || _sorted$map$filter$so === void 0 ? void 0 : _sorted$map$filter$so.cycle;
  const bleedDays = near ? Math.min(15, Math.max(1, periodDuration(near))) : Math.min(15, Math.max(1, Math.round(options.fallbackBleedDays || 5)));
  const candidate = {
    id: (_near$id = near === null || near === void 0 ? void 0 : near.id) !== null && _near$id !== void 0 ? _near$id : options.newId,
    startDate,
    endDate: addPeriodDays(startDate, bleedDays - 1),
    pmsDays: (_near$pmsDays = near === null || near === void 0 ? void 0 : near.pmsDays) !== null && _near$pmsDays !== void 0 ? _near$pmsDays : 5,
    createdAt: (_near$createdAt = near === null || near === void 0 ? void 0 : near.createdAt) !== null && _near$createdAt !== void 0 ? _near$createdAt : options.createdAt
  };
  // An actual start may still be ongoing, so its estimated end can be after today.
  return upsertPeriodCycle(sorted, candidate, {
    today: options.today,
    allowFuture: true
  });
}
const average = values => values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;
function cycleStats(cycles) {
  var _sorted;
  const sorted = sortPeriodCycles(cycles.filter(cycle => isDateKey(cycle.startDate) && isDateKey(cycle.endDate)));
  const intervals = sorted.slice(1).map((cycle, index) => periodDayNumber(cycle.startDate) - periodDayNumber(sorted[index].startDate)).filter(days => days >= 15 && days <= 60);
  const bleedLengths = sorted.map(periodDuration).filter(days => days > 0 && days <= 15);
  const averageCycleLength = average(intervals);
  const averageBleedLength = average(bleedLengths);
  const latest = (_sorted = sorted[sorted.length - 1]) !== null && _sorted !== void 0 ? _sorted : null;
  const forecastStart = latest && averageCycleLength ? addPeriodDays(latest.startDate, averageCycleLength) : null;
  const forecastEnd = forecastStart ? addPeriodDays(forecastStart, (averageBleedLength !== null && averageBleedLength !== void 0 ? averageBleedLength : 5) - 1) : null;
  const usualCycleRange = intervals.length >= 2 ? {
    min: Math.min(...intervals),
    max: Math.max(...intervals)
  } : null;
  const likelyStartWindow = latest && usualCycleRange ? {
    start: addPeriodDays(latest.startDate, usualCycleRange.min),
    end: addPeriodDays(latest.startDate, usualCycleRange.max)
  } : forecastStart ? {
    start: forecastStart,
    end: forecastStart
  } : null;
  return {
    count: sorted.length,
    intervals,
    averageCycleLength,
    usualCycleRange,
    bleedLengths,
    averageBleedLength,
    forecastStart,
    forecastEnd,
    likelyStartWindow,
    latest
  };
}
function periodHistoryRows(cycles, today) {
  const sorted = sortPeriodCycles(cycles);
  return sorted.map((cycle, index) => ({
    cycle,
    duration: periodDuration(cycle),
    cycleLengthToNext: sorted[index + 1] ? periodDayNumber(sorted[index + 1].startDate) - periodDayNumber(cycle.startDate) : null,
    isLatest: index === sorted.length - 1,
    isCurrent: cycle.startDate <= today && today <= cycle.endDate
  })).reverse();
}
const toggleSuggestion = (selected, suggestion) => selected.includes(suggestion) ? selected.filter(item => item !== suggestion) : [...selected, suggestion];
// Estimated ovulation: about 14 days before the predicted next start.
// The shown window is the estimated day with two days before and one day
// after it (4 days), and is always labelled as an estimate in the UI.
function ovulationWindowForNextStart(nextStart) {
  if (!nextStart || !isDateKey(nextStart)) return null;
  const day = addPeriodDays(nextStart, -14);
  return {
    day,
    start: addPeriodDays(day, -2),
    end: addPeriodDays(day, 1)
  };
}
function ovulationWindows(cycles, forecastStart) {
  const sorted = sortPeriodCycles(cycles);
  const windows = [];
  sorted.forEach((_cycle, index) => {
    var _sorted$startDate, _sorted2;
    const nextStart = (_sorted$startDate = (_sorted2 = sorted[index + 1]) === null || _sorted2 === void 0 ? void 0 : _sorted2.startDate) !== null && _sorted$startDate !== void 0 ? _sorted$startDate : forecastStart;
    const window = ovulationWindowForNextStart(nextStart);
    if (window) windows.push(window);
  });
  return windows;
}
const OVULATION_WINDOW_DAYS = 4;
function cyclePhaseSegments(stats, pmsDays, showOvulation = true) {
  var _stats$averageCycleLe, _stats$averageBleedLe;
  const total = Math.max(15, (_stats$averageCycleLe = stats.averageCycleLength) !== null && _stats$averageCycleLe !== void 0 ? _stats$averageCycleLe : 28);
  const period = Math.min(total - 1, Math.max(1, (_stats$averageBleedLe = stats.averageBleedLength) !== null && _stats$averageBleedLe !== void 0 ? _stats$averageBleedLe : 5));
  const pms = Math.min(Math.max(0, Math.round(pmsDays || 0)), Math.max(0, total - period - 1));
  const calm = Math.max(1, total - period - pms);
  const adjustedTotal = period + calm + pms;
  const segment = (id, key, days) => ({
    id,
    key,
    days,
    percent: days / adjustedTotal * 100
  });
  if (!showOvulation || calm <= OVULATION_WINDOW_DAYS + 1) {
    return [segment('period', 'period', period), segment('calm', 'calm', calm), segment('pms', 'pms', pms)];
  }
  // Ovulation sits inside the calm stretch at its estimated place
  // (about 14 days before the next start), splitting calm into two parts
  // whose days still add up to the calm total.
  const ovulationOffset = Math.min(Math.max(total - 14 - 2, period), period + calm - OVULATION_WINDOW_DAYS);
  const calmBefore = Math.max(0, ovulationOffset - period);
  const calmAfter = Math.max(0, calm - OVULATION_WINDOW_DAYS - calmBefore);
  return [segment('period', 'period', period), ...(calmBefore > 0 ? [segment('calm-before', 'calm', calmBefore)] : []), segment('ovulation', 'ovulation', OVULATION_WINDOW_DAYS), ...(calmAfter > 0 ? [segment('calm-after', 'calm', calmAfter)] : []), segment('pms', 'pms', pms)];
}
function selectedCycleMarkerPercent(selectedDate, stats) {
  if (!isDateKey(selectedDate) || !stats.latest || !stats.averageCycleLength) return null;
  const starts = [stats.latest.startDate, ...(stats.forecastStart ? [stats.forecastStart] : [])];
  for (const start of starts) {
    const offset = periodDayNumber(selectedDate) - periodDayNumber(start);
    if (offset >= 0 && offset < stats.averageCycleLength) {
      return Math.min(98, Math.max(2, (offset + 0.5) / stats.averageCycleLength * 100));
    }
  }
  return null;
}
// Repair path for an accidental "period started today" tap that already
// happened. If a separate recent cycle exists, today's start is an extra
// record and can be removed safely. If not, today's start may be the real
// cycle that was moved, so it must be edited back — never deleted.
function accidentalStartRepair(cycles, today) {
  const sorted = sortPeriodCycles(cycles);
  const todayCycle = sorted.find(cycle => cycle.startDate === today);
  if (!todayCycle) return null;
  const previous = [...sorted].reverse().find(cycle => cycle.startDate < today);
  if (previous && periodDayNumber(today) - periodDayNumber(previous.startDate) <= 20) {
    return {
      kind: 'remove',
      cycle: todayCycle
    };
  }
  return {
    kind: 'edit',
    cycle: todayCycle
  };
}

Object.assign(exports, { isDateKey, periodDayNumber, addPeriodDays, sortPeriodCycles, periodDuration, rangesOverlap, validatePeriodCandidate, upsertPeriodCycle, correctActualPeriodStart, cycleStats, periodHistoryRows, toggleSuggestion, ovulationWindowForNextStart, ovulationWindows, OVULATION_WINDOW_DAYS, cyclePhaseSegments, selectedCycleMarkerPercent, accidentalStartRepair })
})
