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
