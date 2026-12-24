Kimia.define("lib/date-calendar", (exports, get, session) => {
"use strict";

exports.addIsoDays = exports.JALAALI_MONTHS_FA = exports.JALAALI_MONTHS_EN = exports.GREGORIAN_MONTHS_FA = exports.GREGORIAN_MONTHS_EN = void 0;
exports.calendarMonthCells = calendarMonthCells;
exports.partsFromIso = exports.jalaaliToIso = exports.jalaaliMonthLength = exports.isoToJalaali = exports.isoFromParts = exports.isJalaaliLeapYear = exports.isIsoDateKey = exports.isGregorianLeapYear = exports.gregorianMonthLength = exports.formatJalaaliDate = exports.formatGregorianDate = exports.formatDualDate = exports.defaultCalendarForProfile = exports.datePickerStorageKey = exports.clampIsoDate = void 0;
exports.shiftCalendarMonth = shiftCalendarMonth;
exports.weekdayOfIso = exports.storedCalendarForProfile = void 0;
const div = (a, b) => Math.trunc(a / b);
const mod = (a, b) => a - div(a, b) * b;
const pad = value => String(value).padStart(2, '0');
const isIsoDateKey = value => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  return month >= 1 && month <= 12 && day >= 1 && day <= gregorianMonthLength(year, month);
};
exports.isIsoDateKey = isIsoDateKey;
const isoFromParts = ({
  year,
  month,
  day
}) => `${year}-${pad(month)}-${pad(day)}`;
exports.isoFromParts = isoFromParts;
const partsFromIso = iso => {
  const [year, month, day] = iso.split('-').map(Number);
  return {
    year,
    month,
    day
  };
};
exports.partsFromIso = partsFromIso;
const gregorianMonthLength = (year, month) => [31, isGregorianLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
exports.gregorianMonthLength = gregorianMonthLength;
const isGregorianLeapYear = year => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

// Arithmetic Jalaali calendar conversion (33-year cycle breaks), using only
// calendar day numbers. No Date/timezone conversion is involved, so the ISO
// date stored by the app can never shift by one day.
exports.isGregorianLeapYear = isGregorianLeapYear;
const JALAALI_BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
function jalaaliYearInfo(jalaaliYear) {
  const breaks = JALAALI_BREAKS;
  const gregorianYear = jalaaliYear + 621;
  let leapJalaali = -14;
  let previousBreak = breaks[0];
  let jump = 0;
  for (let i = 1; i < breaks.length; i++) {
    const nextBreak = breaks[i];
    jump = nextBreak - previousBreak;
    if (jalaaliYear < nextBreak) break;
    leapJalaali += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    previousBreak = nextBreak;
  }
  let yearsSinceBreak = jalaaliYear - previousBreak;
  leapJalaali += div(yearsSinceBreak, 33) * 8 + div(mod(yearsSinceBreak, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - yearsSinceBreak === 4) leapJalaali += 1;
  const leapGregorian = div(gregorianYear, 4) - div((div(gregorianYear, 100) + 1) * 3, 4) - 150;
  const marchDay = 20 + leapJalaali - leapGregorian;
  if (jump - yearsSinceBreak < 6) {
    yearsSinceBreak = yearsSinceBreak - jump + div(jump + 4, 33) * 33;
  }
  let leap = mod(mod(yearsSinceBreak + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return {
    leap,
    gregorianYear,
    marchDay
  };
}
const isJalaaliLeapYear = year => jalaaliYearInfo(year).leap === 0;
exports.isJalaaliLeapYear = isJalaaliLeapYear;
const jalaaliMonthLength = (year, month) => month <= 6 ? 31 : month <= 11 ? 30 : isJalaaliLeapYear(year) ? 30 : 29;
exports.jalaaliMonthLength = jalaaliMonthLength;
function gregorianToDayNumber(year, month, day) {
  const a = div(14 - month, 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + div(153 * m + 2, 5) + 365 * y + div(y, 4) - div(y, 100) + div(y, 400) - 32045;
}
function dayNumberToGregorian(dayNumber) {
  const a = dayNumber + 32044;
  const b = div(4 * a + 3, 146097);
  const c = a - div(146097 * b, 4);
  const d = div(4 * c + 3, 1461);
  const e = c - div(1461 * d, 4);
  const m = div(5 * e + 2, 153);
  const day = e - div(153 * m + 2, 5) + 1;
  const month = m + 3 - 12 * div(m, 10);
  const year = 100 * b + d - 4800 + div(m, 10);
  return {
    year,
    month,
    day
  };
}
function jalaaliToDayNumber(year, month, day) {
  const info = jalaaliYearInfo(year);
  return gregorianToDayNumber(info.gregorianYear, 3, info.marchDay) + (month - 1) * 31 - div(month, 7) * (month - 7) + day - 1;
}
function dayNumberToJalaali(dayNumber) {
  const gregorianYear = dayNumberToGregorian(dayNumber).year;
  let year = gregorianYear - 621;
  const info = jalaaliYearInfo(year);
  const firstFarvardin = gregorianToDayNumber(gregorianYear, 3, info.marchDay);
  let dayOfYear = dayNumber - firstFarvardin;
  if (dayOfYear >= 0) {
    if (dayOfYear <= 185) {
      return {
        year,
        month: 1 + div(dayOfYear, 31),
        day: mod(dayOfYear, 31) + 1
      };
    }
    dayOfYear -= 186;
  } else {
    year -= 1;
    dayOfYear += 179;
    if (info.leap === 1) dayOfYear += 1;
  }
  return {
    year,
    month: 7 + div(dayOfYear, 30),
    day: mod(dayOfYear, 30) + 1
  };
}
const isoToJalaali = iso => {
  const {
    year,
    month,
    day
  } = partsFromIso(iso);
  return dayNumberToJalaali(gregorianToDayNumber(year, month, day));
};
exports.isoToJalaali = isoToJalaali;
const jalaaliToIso = parts => isoFromParts(dayNumberToGregorian(jalaaliToDayNumber(parts.year, parts.month, parts.day)));
exports.jalaaliToIso = jalaaliToIso;
const addIsoDays = (iso, days) => {
  const {
    year,
    month,
    day
  } = partsFromIso(iso);
  return isoFromParts(dayNumberToGregorian(gregorianToDayNumber(year, month, day) + days));
};
exports.addIsoDays = addIsoDays;
const weekdayOfIso = iso => {
  const {
    year,
    month,
    day
  } = partsFromIso(iso);
  // Julian day number + 1, modulo 7, is Sunday=0 without using local time.
  return mod(gregorianToDayNumber(year, month, day) + 1, 7);
};
exports.weekdayOfIso = weekdayOfIso;
const defaultCalendarForProfile = profile => profile === 'Kimia' ? 'jalaali' : 'gregorian';
exports.defaultCalendarForProfile = defaultCalendarForProfile;
// A missing profile must never throw: the picker is rendered inside
// other screens, and one throw aborts the whole DOM draw mid-panel.
const datePickerStorageKey = profile => `us-date-picker-calendar-${String(profile || 'shared').toLowerCase()}`;
exports.datePickerStorageKey = datePickerStorageKey;
const storedCalendarForProfile = (profile, storage = session) => {
  const stored = storage === null || storage === void 0 ? void 0 : storage.getItem(datePickerStorageKey(profile));
  return stored === 'jalaali' || stored === 'gregorian' ? stored : defaultCalendarForProfile(profile);
};
exports.storedCalendarForProfile = storedCalendarForProfile;
const JALAALI_MONTHS_FA = exports.JALAALI_MONTHS_FA = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const JALAALI_MONTHS_EN = exports.JALAALI_MONTHS_EN = ['Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand'];
const GREGORIAN_MONTHS_FA = exports.GREGORIAN_MONTHS_FA = ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'];
const GREGORIAN_MONTHS_EN = exports.GREGORIAN_MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const faNumber = value => value.toLocaleString('fa-IR', {
  useGrouping: false
});
const formatJalaaliDate = (iso, language = 'fa') => {
  if (!isIsoDateKey(iso)) return iso;
  const parts = isoToJalaali(iso);
  return language === 'fa' ? `${faNumber(parts.day)} ${JALAALI_MONTHS_FA[parts.month - 1]} ${faNumber(parts.year)}` : `${parts.day} ${JALAALI_MONTHS_EN[parts.month - 1]} ${parts.year}`;
};
exports.formatJalaaliDate = formatJalaaliDate;
const formatGregorianDate = (iso, language = 'fa') => {
  if (!isIsoDateKey(iso)) return iso;
  const parts = partsFromIso(iso);
  return language === 'fa' ? `${faNumber(parts.day)} ${GREGORIAN_MONTHS_FA[parts.month - 1]} ${faNumber(parts.year)}` : `${parts.day} ${GREGORIAN_MONTHS_EN[parts.month - 1]} ${parts.year}`;
};
exports.formatGregorianDate = formatGregorianDate;
const formatDualDate = (iso, mode, language = 'fa') => ({
  primary: mode === 'jalaali' ? formatJalaaliDate(iso, language) : formatGregorianDate(iso, language),
  secondary: mode === 'jalaali' ? formatGregorianDate(iso, language) : formatJalaaliDate(iso, language)
});
exports.formatDualDate = formatDualDate;
function calendarMonthCells(mode, year, month) {
  const length = mode === 'jalaali' ? jalaaliMonthLength(year, month) : gregorianMonthLength(year, month);
  return Array.from({
    length
  }, (_, index) => {
    const day = index + 1;
    const iso = mode === 'jalaali' ? jalaaliToIso({
      year,
      month,
      day
    }) : isoFromParts({
      year,
      month,
      day
    });
    return {
      iso,
      day,
      weekday: weekdayOfIso(iso)
    };
  });
}
function shiftCalendarMonth(year, month, delta) {
  const total = year * 12 + (month - 1) + delta;
  return {
    year: Math.floor(total / 12),
    month: mod(total, 12) + 1
  };
}
const clampIsoDate = (iso, min, max) => min && iso < min ? min : max && iso > max ? max : iso;
exports.clampIsoDate = clampIsoDate;

})
