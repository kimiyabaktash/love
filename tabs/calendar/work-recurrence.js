Kimia.define("tabs/calendar/work-recurrence", (exports, get, session) => {
"use strict";
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const isWorkDateKey = value => typeof value === 'string' && DATE_KEY.test(value) && !Number.isNaN(Date.parse(`${value}T12:00:00Z`));
const workWeekday = dateKey => new Date(`${dateKey}T12:00:00Z`).getUTCDay();
const DAY_MS = 24 * 60 * 60 * 1000;
const shiftWorkDateKey = (dateKey, deltaDays) => new Date(Date.parse(`${dateKey}T12:00:00Z`) + deltaDays * DAY_MS).toISOString().slice(0, 10);
const diffWorkDays = (from, to) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / DAY_MS);
const normalizeWorkWeekdays = (weekdays, fallbackDate) => {
  const values = Array.isArray(weekdays) ? [...new Set(weekdays.map(day => Math.round(Number(day))).filter(day => day >= 0 && day <= 6))] : [];
  if (values.length) return values.sort((a, b) => a - b);
  return fallbackDate && isWorkDateKey(fallbackDate) ? [workWeekday(fallbackDate)] : [];
};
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
const occurrenceFrom = (event, recurrence, occurrenceDate, dateKey, exception) => {
  const moved = occurrenceDate !== dateKey;
  const changed = Boolean(exception && (exception.startTime && exception.startTime !== event.startTime || exception.endTime && exception.endTime !== event.endTime || exception.note && exception.note !== event.note || exception.timeZone && exception.timeZone !== event.timeZone));
  return {
    ...event,
    date: dateKey,
    occurrenceDate,
    recurrence,
    startTime: (exception === null || exception === void 0 ? void 0 : exception.startTime) || event.startTime,
    endTime: (exception === null || exception === void 0 ? void 0 : exception.endTime) || event.endTime,
    note: (exception === null || exception === void 0 ? void 0 : exception.note) || event.note,
    timeZone: (exception === null || exception === void 0 ? void 0 : exception.timeZone) || event.timeZone,
    startAt: undefined,
    endAt: undefined,
    occurrenceException: moved ? {
      kind: 'moved',
      fromDate: occurrenceDate,
      toDate: dateKey
    } : changed ? {
      kind: 'changed',
      fromDate: occurrenceDate,
      toDate: dateKey
    } : undefined
  };
};

/**
 * Expand one stored work record for one calendar date. A weekly series is a
 * single record and deliberately has no month boundary: without an explicit
 * end date it appears in every later month, in both calendar views.
 *
 * A one-off edit is an exception keyed by the occurrence's original date.
 * It wins over the series on that date — even if the series weekdays or end
 * date later change — and when the exception carries `movedTo`, the meeting
 * leaves its original date and appears on the new date instead, so the
 * calendar grid and the day list both show the moved meeting.
 */
function workOccurrencesForEvent(event, dateKey) {
  var _recurrence$exception2;
  if (!isWorkDateKey(dateKey) || !isWorkDateKey(event.date)) return [];
  const recurrence = normalizeWorkRecurrence(event.recurrence, event.date);
  if (!recurrence) return event.date === dateKey ? [event] : [];
  const exceptions = (_recurrence$exception2 = recurrence.exceptions) !== null && _recurrence$exception2 !== void 0 ? _recurrence$exception2 : {};
  const results = [];
  // Meetings moved onto this date from another occurrence date.
  for (const key of Object.keys(exceptions).sort()) {
    const exception = exceptions[key];
    if (key !== dateKey && exception && !exception.skipped && exception.movedTo === dateKey) {
      results.push(occurrenceFrom(event, recurrence, key, dateKey, exception));
    }
  }
  const exception = exceptions[dateKey];
  if (exception) {
    if (!exception.skipped && (!exception.movedTo || exception.movedTo === dateKey)) {
      results.push(occurrenceFrom(event, recurrence, dateKey, dateKey, exception));
    }
    return results;
  }
  if (dateKey < event.date || recurrence.until && dateKey > recurrence.until) return results;
  if (!recurrence.weekdays.includes(workWeekday(dateKey))) return results;
  results.push(occurrenceFrom(event, recurrence, dateKey, dateKey));
  return results;
}
function workOccurrence(event, dateKey) {
  var _workOccurrencesForEv;
  return (_workOccurrencesForEv = workOccurrencesForEvent(event, dateKey)[0]) !== null && _workOccurrencesForEv !== void 0 ? _workOccurrencesForEv : null;
}
function workOccurrencesOn(events, dateKey) {
  const seen = new Set();
  const expanded = (events !== null && events !== void 0 ? events : []).flatMap(event => workOccurrencesForEvent(event, dateKey)).filter(event => {
    var _event$occurrenceDate;
    const key = `${event.id}:${(_event$occurrenceDate = event.occurrenceDate) !== null && _event$occurrenceDate !== void 0 ? _event$occurrenceDate : event.date}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  // One card per program: an identical one-off copy of a recurring program
  // on the same day (same owner, note and times) is the same session, so it
  // merges into the fixed program's card as this week's exception instead
  // of showing a duplicate card.
  const byProgram = new Map();
  for (const event of expanded) {
    var _event$timeZone, _drop$occurrenceDate;
    const key = [event.owner, event.note.trim(), event.startTime, event.endTime, (_event$timeZone = event.timeZone) !== null && _event$timeZone !== void 0 ? _event$timeZone : ''].join('|');
    const existing = byProgram.get(key);
    if (!existing) {
      byProgram.set(key, event);
      continue;
    }
    const keep = existing.recurrence ? existing : event.recurrence ? event : existing;
    const drop = keep === existing ? event : existing;
    byProgram.set(key, keep.recurrence && !keep.occurrenceException ? {
      ...keep,
      occurrenceException: {
        kind: 'merged',
        fromDate: (_drop$occurrenceDate = drop.occurrenceDate) !== null && _drop$occurrenceDate !== void 0 ? _drop$occurrenceDate : drop.date,
        toDate: dateKey
      }
    } : keep);
  }
  return [...byProgram.values()].sort((a, b) => a.startTime.localeCompare(b.startTime) || a.id.localeCompare(b.id));
}

/**
 * Occurrences whose exception moved them AWAY from this date. These are not
 * that day's programs; the UI shows only a small "moved this week" note so
 * the empty original day is explained.
 */
function workMovedAwayOn(events, dateKey) {
  if (!isWorkDateKey(dateKey)) return [];
  const results = [];
  for (const event of events !== null && events !== void 0 ? events : []) {
    var _recurrence$exception3;
    const recurrence = normalizeWorkRecurrence(event.recurrence, event.date);
    if (!recurrence) continue;
    const exception = (_recurrence$exception3 = recurrence.exceptions) === null || _recurrence$exception3 === void 0 ? void 0 : _recurrence$exception3[dateKey];
    if (exception && !exception.skipped && exception.movedTo && exception.movedTo !== dateKey) {
      results.push({
        ...occurrenceFrom(event, recurrence, dateKey, exception.movedTo, exception),
        date: dateKey,
        occurrenceException: {
          kind: 'moved',
          fromDate: dateKey,
          toDate: exception.movedTo
        }
      });
    }
  }
  return results.sort((a, b) => a.startTime.localeCompare(b.startTime) || a.id.localeCompare(b.id));
}
const sameWeekdays = (a, b) => a.length === b.length && [...a].sort((x, y) => x - y).every((day, index) => day === [...b].sort((x, y) => x - y)[index]);
const shiftExceptions = (exceptions, deltaDays) => Object.fromEntries(Object.entries(exceptions !== null && exceptions !== void 0 ? exceptions : {}).map(([key, exception]) => [isWorkDateKey(key) ? shiftWorkDateKey(key, deltaDays) : key, exception.movedTo && isWorkDateKey(exception.movedTo) ? {
  ...exception,
  movedTo: shiftWorkDateKey(exception.movedTo, deltaDays)
} : exception]));
function editWorkEvent(events, id, occurrenceDate, scope, changes) {
  return (events !== null && events !== void 0 ? events : []).map(event => {
    if (event.id !== id) return event;
    const recurrence = normalizeWorkRecurrence(event.recurrence, event.date);
    if (!recurrence) {
      return {
        ...event,
        date: isWorkDateKey(changes.date) ? changes.date : event.date,
        timeZone: changes.timeZone || event.timeZone,
        startTime: changes.startTime,
        endTime: changes.endTime,
        note: changes.note
      };
    }
    if (scope === 'one') {
      var _recurrence$exception4, _recurrence$exception5;
      const existing = (_recurrence$exception4 = recurrence.exceptions) === null || _recurrence$exception4 === void 0 ? void 0 : _recurrence$exception4[occurrenceDate];
      return {
        ...event,
        recurrence: {
          ...recurrence,
          exceptions: {
            ...((_recurrence$exception5 = recurrence.exceptions) !== null && _recurrence$exception5 !== void 0 ? _recurrence$exception5 : {}),
            [occurrenceDate]: {
              ...(existing !== null && existing !== void 0 ? existing : {}),
              skipped: undefined,
              startTime: changes.startTime,
              endTime: changes.endTime,
              note: changes.note,
              timeZone: changes.timeZone || (existing === null || existing === void 0 ? void 0 : existing.timeZone),
              movedTo: isWorkDateKey(changes.date) && changes.date !== occurrenceDate ? changes.date : undefined
            }
          }
        }
      };
    }
    // Editing all repeats: a date change in the form shifts the whole
    // series (start, end date and every exception) by the same amount.
    // Weekday chips the user did not touch rotate with the shift; chips
    // they changed are respected exactly as shown.
    const dateFrom = isWorkDateKey(changes.dateFrom) ? changes.dateFrom : occurrenceDate;
    const delta = isWorkDateKey(changes.date) && isWorkDateKey(dateFrom) ? diffWorkDays(dateFrom, changes.date) : 0;
    const startDate = delta ? shiftWorkDateKey(event.date, delta) : event.date;
    const weekdays = delta && changes.weekdays && sameWeekdays(changes.weekdays, recurrence.weekdays) ? normalizeWorkWeekdays(recurrence.weekdays.map(day => ((day + delta) % 7 + 7) % 7), startDate) : normalizeWorkWeekdays(changes.weekdays, startDate);
    const until = delta && changes.until === recurrence.until && recurrence.until ? shiftWorkDateKey(recurrence.until, delta) : isWorkDateKey(changes.until) && changes.until >= startDate ? changes.until : undefined;
    return {
      ...event,
      date: startDate,
      timeZone: changes.timeZone || event.timeZone,
      startTime: changes.startTime,
      endTime: changes.endTime,
      note: changes.note,
      recurrence: {
        ...recurrence,
        weekdays,
        until,
        exceptions: delta ? shiftExceptions(recurrence.exceptions, delta) : recurrence.exceptions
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
            skipped: true,
            movedTo: undefined
          }
        }
      }
    };
  });
}

Object.assign(exports, { isWorkDateKey, workWeekday, shiftWorkDateKey, normalizeWorkWeekdays, normalizeWorkRecurrence, workOccurrencesForEvent, workOccurrence, workOccurrencesOn, workMovedAwayOn, editWorkEvent, deleteWorkEvent })
})
