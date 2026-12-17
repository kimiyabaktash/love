Kimia.define("app/helpers", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.IOS_INSTALL_DISMISSED_KEY = exports.DOWNLOAD_INTERVAL = exports.DB_NAME = exports.CITY_PRESETS = exports.CITY_FA = exports.ALBUM_SEASONS = exports.ALBUM_MODELS = void 0;
exports.IosInstallGuide = IosInstallGuide;
exports.MoodTrendChart = MoodTrendChart;
exports.SectionBoundary = exports.STORE = exports.REGINA_TZ = void 0;
exports.SectionContent = SectionContent;
exports.SyncArrowsIcon = SyncArrowsIcon;
exports.TEHRAN_TZ = void 0;
exports.Time24Select = Time24Select;
exports.getPersianMonthStart = exports.formatSyncStamp = exports.formatLocalTime = exports.faDigits = exports.eventLocalDate = exports.errorDetail = exports.dayShiftLabel = exports.dayNumber = exports.dayBetween = exports.dateTimeLabel = exports.dateLabel = exports.dateFromKey = exports.cityTimeRange = exports.cityLabel = exports.calendarParts = exports.allTimeZones = exports.albumSeasonOf = exports.albumNoteText = exports.addDateDays = exports.WheelGraphic = exports.WEEKDAY_ORDER = exports.WEEKDAY_FA = exports.WEEKDAY_EN = exports.UPLOAD_INTERVAL = void 0;
exports.hashState = hashState;
exports.initial = void 0;
exports.isIosSafariNotInstalled = isIosSafariNotInstalled;
exports.wheelPoint = exports.wheelColor = exports.tzDateKey = exports.toFaDigits = exports.relativeActivityTime = exports.persianDate = exports.normalizeState = exports.moodDisplayLabel = exports.localTimeKey = exports.localDateTimeToUtc = exports.localDateKey = exports.letterUnlockLabel = exports.letterIsLocked = exports.letterClosedParts = exports.jalaliDateLabel = void 0;
var _react = get("react");
var _stateNormalize = get("lib/state-normalize");
var _jsxRuntime = get("jsx");
const localDateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
exports.localDateKey = localDateKey;
const persianDate = (date, options = {}) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', options).format(date);
exports.persianDate = persianDate;
const calendarParts = (date, calendar) => {
  var _parts$find, _parts$find2, _parts$find3;
  const parts = new Intl.DateTimeFormat('en-US-u-ca-' + calendar, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
  }).formatToParts(date);
  return {
    year: Number((_parts$find = parts.find(part => part.type === 'year')) === null || _parts$find === void 0 ? void 0 : _parts$find.value),
    month: Number((_parts$find2 = parts.find(part => part.type === 'month')) === null || _parts$find2 === void 0 ? void 0 : _parts$find2.value),
    day: Number((_parts$find3 = parts.find(part => part.type === 'day')) === null || _parts$find3 === void 0 ? void 0 : _parts$find3.value)
  };
};
exports.calendarParts = calendarParts;
const getPersianMonthStart = anchor => {
  const date = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  const month = calendarParts(date, 'persian').month;
  const year = calendarParts(date, 'persian').year;
  while (calendarParts(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1), 'persian').month === month && calendarParts(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1), 'persian').year === year) date.setDate(date.getDate() - 1);
  return date;
};
exports.getPersianMonthStart = getPersianMonthStart;
const localDateTimeToUtc = (dateKey, time, timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC') => {
  const [year, month, day] = dateKey.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const target = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
  let guess = target;
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(new Date(guess));
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    const represented = Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day), Number(values.hour), Number(values.minute));
    guess += target - represented;
  }
  return new Date(guess).toISOString();
};
exports.localDateTimeToUtc = localDateTimeToUtc;
const eventLocalDate = event => event.startAt ? localDateKey(new Date(event.startAt)) : event.date;
exports.eventLocalDate = eventLocalDate;
// Weekly work series live in work-recurrence.ts: one stored record expands
// into every later month unless the user explicitly chooses an end date.
const WEEKDAY_ORDER = exports.WEEKDAY_ORDER = [6, 0, 1, 2, 3, 4, 5];
// Saturday-first, JS getDay() values
const WEEKDAY_FA = exports.WEEKDAY_FA = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
const WEEKDAY_EN = exports.WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const formatLocalTime = (instant, fallback, timeZone, locale) => instant ? new Intl.DateTimeFormat(locale || undefined, {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  ...(timeZone ? {
    timeZone
  } : {})
}).format(new Date(instant)) : fallback;
exports.formatLocalTime = formatLocalTime;
const TEHRAN_TZ = exports.TEHRAN_TZ = 'Asia/Tehran',
  REGINA_TZ = exports.REGINA_TZ = 'America/Regina';
const CITY_PRESETS = exports.CITY_PRESETS = [{
  tz: TEHRAN_TZ,
  fa: 'اصفهان / تهران',
  en: 'Isfahan / Tehran'
}, {
  tz: REGINA_TZ,
  fa: 'رجاینا',
  en: 'Regina'
}, {
  tz: 'America/Toronto',
  fa: 'تورنتو',
  en: 'Toronto'
}, {
  tz: 'America/Vancouver',
  fa: 'ونکوور',
  en: 'Vancouver'
}, {
  tz: 'America/Montreal',
  fa: 'مونترال',
  en: 'Montreal'
}, {
  tz: 'America/Edmonton',
  fa: 'ادمونتون / کلگری',
  en: 'Edmonton / Calgary'
}, {
  tz: 'America/Winnipeg',
  fa: 'وینیپگ',
  en: 'Winnipeg'
}, {
  tz: 'America/Halifax',
  fa: 'هلیفکس',
  en: 'Halifax'
}];
const CITY_FA = exports.CITY_FA = {
  'Asia/Tehran': 'اصفهان / تهران',
  'America/Regina': 'رجاینا',
  'America/Toronto': 'تورنتو',
  'America/Vancouver': 'ونکوور',
  'America/Montreal': 'مونترال',
  'America/Edmonton': 'ادمونتون / کلگری',
  'America/Winnipeg': 'وینیپگ',
  'America/Halifax': 'هلیفکس',
  'America/New_York': 'نیویورک',
  'America/Chicago': 'شیکاگو',
  'America/Denver': 'دنور',
  'America/Los_Angeles': 'لس‌آنجلس',
  'Europe/London': 'لندن',
  'Europe/Paris': 'پاریس',
  'Europe/Berlin': 'برلین',
  'Asia/Dubai': 'دبی',
  'Asia/Istanbul': 'استانبول',
  'Asia/Kabul': 'کابل',
  'Asia/Karachi': 'کراچی',
  'Asia/Kolkata': 'دهلی',
  'Asia/Shanghai': 'شانگهای',
  'Asia/Tokyo': 'توکیو',
  'Australia/Sydney': 'سیدنی'
};
const cityLabel = (tz, language) => {
  var _tz$split$pop, _tz$split$pop2;
  return language === 'fa' ? CITY_FA[tz] || ((_tz$split$pop = tz.split('/').pop()) === null || _tz$split$pop === void 0 ? void 0 : _tz$split$pop.replace(/_/g, ' ')) || tz : ((_tz$split$pop2 = tz.split('/').pop()) === null || _tz$split$pop2 === void 0 ? void 0 : _tz$split$pop2.replace(/_/g, ' ')) || tz;
};
exports.cityLabel = cityLabel;
const allTimeZones = () => {
  try {
    return Intl.supportedValuesOf('timeZone');
  } catch {
    return CITY_PRESETS.map(c => c.tz);
  }
};
exports.allTimeZones = allTimeZones;
const tzDateKey = (instant, timeZone) => {
  const v = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date(instant)).map(x => [x.type, x.value]));
  return `${v.year}-${v.month}-${v.day}`;
};
exports.tzDateKey = tzDateKey;
const cityTimeRange = (startAt, endAt, timeZone, locale) => `${formatLocalTime(startAt, '', timeZone, locale)} – ${formatLocalTime(endAt, '', timeZone, locale)}`;
exports.cityTimeRange = cityTimeRange;
const dayShiftLabel = (instant, timeZone, baseDate, language) => {
  const k = tzDateKey(instant, timeZone);
  if (k === baseDate) return '';
  const diff = Math.round((Date.parse(k) - Date.parse(baseDate)) / 86400000);
  return language === 'fa' ? diff < 0 ? ' (روز قبل)' : ' (روز بعد)' : diff < 0 ? ' (previous day)' : ' (next day)';
};
exports.dayShiftLabel = dayShiftLabel;
const dateFromKey = key => new Date(key + 'T12:00:00');
exports.dateFromKey = dateFromKey;
const relativeActivityTime = (instant, language) => {
  if (!Number.isFinite(new Date(instant).getTime())) return language === 'fa' ? 'بدون تاریخ' : 'No date';
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(instant).getTime()) / 60000));
  if (minutes < 1) return language === 'fa' ? 'همین حالا' : 'Just now';
  if (minutes < 60) return language === 'fa' ? `${minutes} دقیقه پیش` : `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return language === 'fa' ? `${hours} ساعت پیش` : `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return language === 'fa' ? 'دیروز' : 'Yesterday';
  if (days < 7) return language === 'fa' ? `${days} روز پیش` : `${days} days ago`;
  return new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', {
    dateStyle: 'medium'
  }).format(new Date(instant));
};
exports.relativeActivityTime = relativeActivityTime;
const normalizeState = value => (0, _stateNormalize.normalizeState)(value, initial.wheelItems);
exports.normalizeState = normalizeState;
// iPhone install guide: iOS Safari has no install prompt, so the identity
// screen (the first thing Ramin sees) carries three short steps. Shown only
// on iOS Safari when the app is not already installed; "بعداً" hides it for
// two weeks. It never blocks choosing a profile.
const IOS_INSTALL_DISMISSED_KEY = exports.IOS_INSTALL_DISMISSED_KEY = 'love-ios-install-dismissed-at';
function isIosSafariNotInstalled() {
  try {
    const ua = navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/.test(ua) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    if (!isIos) return false;
    if (/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)) return false;
    const standalone = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    if (standalone) return false;
    const dismissedAt = Number(session.getItem(IOS_INSTALL_DISMISSED_KEY) || 0);
    if (dismissedAt && Date.now() - dismissedAt < 14 * 24 * 60 * 60 * 1000) return false;
    return true;
  } catch {
    return false;
  }
}
function IosInstallGuide({
  tr
}) {
  const [visible, setVisible] = (0, _react.useState)(() => isIosSafariNotInstalled());
  if (!visible) return null;
  const dismiss = () => {
    try {
      session.setItem(IOS_INSTALL_DISMISSED_KEY, String(Date.now()));
    } catch {}
    setVisible(false);
  };
  return (0, _jsxRuntime.jsxs)("div", {
    className: "ios-install-guide",
    dir: "rtl",
    children: [(0, _jsxRuntime.jsx)("p", {
      className: "ios-install-title",
      children: tr('📱 نصب روی آیفون', '📱 Install on iPhone')
    }), (0, _jsxRuntime.jsx)("p", {
      className: "ios-install-text",
      children: tr('برای اینکه «عشق بی‌نهایت» مثل یک اپ روی گوشی‌ات باشد:', 'To keep Infinite Love on your phone like an app:')
    }), (0, _jsxRuntime.jsxs)("ol", {
      className: "ios-install-steps",
      children: [(0, _jsxRuntime.jsxs)("li", {
        children: [tr('دکمه‌ی اشتراک‌گذاری', 'Tap the Share button'), " ", (0, _jsxRuntime.jsx)("span", {
          dir: "ltr",
          className: "ios-install-key",
          children: "Share \u2B06\uFE0F"
        })]
      }), (0, _jsxRuntime.jsxs)("li", {
        children: [tr('گزینه‌ی', 'Choose'), " ", (0, _jsxRuntime.jsx)("span", {
          dir: "ltr",
          className: "ios-install-key",
          children: "Add to Home Screen"
        })]
      }), (0, _jsxRuntime.jsxs)("li", {
        children: [tr('در پایان', 'Then tap'), " ", (0, _jsxRuntime.jsx)("span", {
          dir: "ltr",
          className: "ios-install-key",
          children: "Add"
        })]
      })]
    }), (0, _jsxRuntime.jsx)("button", {
      type: "button",
      className: "ios-install-later",
      onClick: dismiss,
      children: tr('بعداً', 'Later')
    })]
  });
}
const errorDetail = error => {
  const e = error;
  const name = (0, _stateNormalize.safeText)(e === null || e === void 0 ? void 0 : e.name, 'Error');
  const message = (0, _stateNormalize.safeText)(e === null || e === void 0 ? void 0 : e.message).replace(/\s+/g, ' ').slice(0, 140);
  return message ? name + ': ' + message : name;
};
exports.errorDetail = errorDetail;
// Section JSX is built inline in App's render, so a plain boundary around it
// cannot catch errors thrown while that JSX is being evaluated (IIFEs, maps).
// Taking a render function and calling it inside a child component puts the
// evaluation under the boundary, so one section can never blank the whole app.
function SectionContent({
  render
}) {
  return (0, _jsxRuntime.jsx)(_jsxRuntime.Fragment, {
    children: render()
  });
}
class SectionBoundary extends _react.Component {
  constructor(...args) {
    super(...args);
    this.state = {
      failed: false,
      detail: ''
    };
  }
  static getDerivedStateFromError(error) {
    return {
      failed: true,
      detail: errorDetail(error)
    };
  }
  componentDidCatch(error) {
    console.error('Section render failed', error);
  }
  render() {
    if (!this.state.failed) return (0, _jsxRuntime.jsx)(SectionContent, {
      render: this.props.children
    });
    const fa = this.props.language === 'fa';
    return (0, _jsxRuntime.jsxs)("section", {
      className: "content-card section-error",
      role: "alert",
      children: [(0, _jsxRuntime.jsx)("h3", {
        children: fa ? 'این بخش موقتاً باز نشد 💗' : 'This section could not open 💗'
      }), (0, _jsxRuntime.jsx)("p", {
        className: "muted",
        children: fa ? 'اطلاعاتتان پاک نشده است. دوباره تلاش کنید یا به خانه برگردید؛ بقیه‌ی بخش‌های اپ سالم‌اند.' : 'Your data is safe. Try again or go home; the other sections still work.'
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "section-error-actions",
        children: [(0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "primary-button",
          onClick: () => this.setState({
            failed: false,
            detail: ''
          }),
          children: fa ? 'تلاش دوباره' : 'Try again'
        }), (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "soft-button",
          onClick: this.props.onHome,
          children: fa ? 'رفتن به خانه' : 'Go home'
        })]
      }), this.state.detail && (0, _jsxRuntime.jsxs)("p", {
        className: "muted",
        dir: "ltr",
        style: {
          fontSize: 11,
          wordBreak: 'break-word'
        },
        children: ["\u06A9\u062F \u062E\u0637\u0627: ", this.state.detail]
      })]
    });
  }
}
exports.SectionBoundary = SectionBoundary;
function MoodTrendChart({
  records,
  view,
  language
}) {
  const points = (0, _stateNormalize.buildMoodTrend)(records, view);
  const x = i => points.length < 2 ? 160 : 26 + i * (268 / (points.length - 1));
  const y = score => 118 - score * 0.92;
  // Soft wave: Catmull-Rom spline through each run of recorded days.
  const waveFor = key => {
    let path = '';
    let run = [];
    const flush = () => {
      if (!run.length) return;
      if (run.length === 1) {
        path += ' M ' + run[0].x + ' ' + run[0].y;
        run = [];
        return;
      }
      path += ' M ' + run[0].x + ' ' + run[0].y;
      for (let i = 0; i < run.length - 1; i++) {
        const p0 = run[Math.max(0, i - 1)],
          p1 = run[i],
          p2 = run[i + 1],
          p3 = run[Math.min(run.length - 1, i + 2)];
        const c1x = p1.x + (p2.x - p0.x) / 6,
          c1y = p1.y + (p2.y - p0.y) / 6,
          c2x = p2.x - (p3.x - p1.x) / 6,
          c2y = p2.y - (p3.y - p1.y) / 6;
        path += ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + p2.x + ' ' + p2.y;
      }
      run = [];
    };
    points.forEach((point, i) => {
      const value = point[key];
      if (value === null) {
        flush();
        return;
      }
      run.push({
        x: x(i),
        y: y(value)
      });
    });
    flush();
    return path;
  };
  if (!points.length) return (0, _jsxRuntime.jsx)("div", {
    className: "mood-trend-empty",
    children: language === 'fa' ? 'برای رسم نمودار هنوز داده‌ای در این بازه ثبت نشده است.' : 'No check-ins are available to chart in this period yet.'
  });
  const labelStep = Math.max(1, Math.ceil(points.length / 7));
  return (0, _jsxRuntime.jsxs)("div", {
    className: "mood-trend-wrap",
    children: [(0, _jsxRuntime.jsxs)("div", {
      className: "mood-trend-legend",
      children: [(0, _jsxRuntime.jsxs)("span", {
        children: [(0, _jsxRuntime.jsx)("i", {
          className: "kimia-line"
        }), " ", language === 'fa' ? 'کیمیا' : 'Kimia']
      }), (0, _jsxRuntime.jsxs)("span", {
        children: [(0, _jsxRuntime.jsx)("i", {
          className: "ramin-line"
        }), " ", language === 'fa' ? 'رامین' : 'Ramin']
      }), (0, _jsxRuntime.jsx)("small", {
        children: language === 'fa' ? 'مقیاس حال: ۰ تا ۱۰۰' : 'Mood scale: 0–100'
      })]
    }), (0, _jsxRuntime.jsxs)("svg", {
      className: "mood-trend-svg",
      style: {
        direction: "ltr"
      },
      viewBox: "0 0 320 150",
      role: "img",
      "aria-label": language === 'fa' ? 'نمودار روند حال کیمیا و رامین' : 'Kimia and Ramin mood trend chart',
      children: [[100, 75, 50, 25, 0].map(v => (0, _jsxRuntime.jsxs)("g", {
        children: [(0, _jsxRuntime.jsx)("line", {
          x1: "26",
          x2: "294",
          y1: y(v),
          y2: y(v),
          stroke: "#F3C9D8",
          strokeDasharray: "3 4"
        }), (0, _jsxRuntime.jsx)("text", {
          x: "21",
          y: y(v) + 3,
          textAnchor: "end",
          fontSize: "8",
          fill: "#8A6474",
          children: v
        })]
      }, v)), (0, _jsxRuntime.jsx)("path", {
        d: waveFor('kimia'),
        fill: "none",
        stroke: "#EC4899",
        strokeWidth: "3",
        strokeLinecap: "round"
      }), (0, _jsxRuntime.jsx)("path", {
        d: waveFor('ramin'),
        fill: "none",
        stroke: "#0284C7",
        strokeWidth: "3",
        strokeLinecap: "round"
      }), points.map((p, i) => (0, _jsxRuntime.jsxs)("g", {
        children: [p.kimia !== null && (0, _jsxRuntime.jsx)("text", {
          x: x(i),
          y: y(p.kimia) + 3.5,
          textAnchor: "middle",
          fontSize: "10",
          fill: "#EC4899",
          stroke: "#fff",
          strokeWidth: "0.6",
          children: "\u2665"
        }), p.ramin !== null && (0, _jsxRuntime.jsx)("text", {
          x: x(i),
          y: y(p.ramin) + 3.5,
          textAnchor: "middle",
          fontSize: "10",
          fill: "#0284C7",
          stroke: "#fff",
          strokeWidth: "0.6",
          children: "\u2665"
        }), (i % labelStep === 0 || i === points.length - 1) && (0, _jsxRuntime.jsx)("text", {
          x: x(i),
          y: "140",
          textAnchor: "middle",
          fontSize: "8.5",
          fill: "#8A6474",
          children: p.label
        })]
      }, p.label + '-' + i))]
    })]
  });
}
const addDateDays = (key, days) => {
  const date = dateFromKey(key);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
};
exports.addDateDays = addDateDays;
const dayNumber = key => {
  const [year, month, day] = key.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
};
exports.dayNumber = dayNumber;
const dayBetween = (key, start, end) => dayNumber(key) >= dayNumber(start) && dayNumber(key) <= dayNumber(end);
exports.dayBetween = dayBetween;
const jalaliDateLabel = key => {
  const d = dateFromKey(key);
  return Number.isFinite(d.getTime()) ? persianDate(d, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }) : key;
};
exports.jalaliDateLabel = jalaliDateLabel;
const dateLabel = (key, language = 'fa') => {
  const d = dateFromKey(key);
  if (!Number.isFinite(d.getTime())) return key;
  const locale = language === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-CA-u-ca-gregory';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(d);
};
exports.dateLabel = dateLabel;
const dateTimeLabel = (iso, language = 'fa') => {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return iso;
  const locale = language === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-CA-u-ca-gregory';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(d);
};
exports.dateTimeLabel = dateTimeLabel;
const formatSyncStamp = iso => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).format(d);
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
};
exports.formatSyncStamp = formatSyncStamp;
const letterIsLocked = item => item.unlockAt ? Date.parse(item.unlockAt) > Date.now() : !!item.unlockDate && item.unlockDate > localDateKey(new Date());
exports.letterIsLocked = letterIsLocked;
const letterClosedParts = (item, language) => {
  var _item$writtenAt;
  const iso = (_item$writtenAt = item.writtenAt) !== null && _item$writtenAt !== void 0 ? _item$writtenAt : item.createdAt.slice(0, 10) === item.date ? item.createdAt : undefined;
  const d = iso ? new Date(iso) : dateFromKey(item.date);
  if (!Number.isFinite(d.getTime())) return {
    date: '',
    time: ''
  };
  const parts = locale => {
    const map = {};
    new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric'
    }).formatToParts(d).forEach(part => {
      map[part.type] = part.value;
    });
    return `${map.year}/${map.month}/${map.day}`;
  };
  const jalali = parts('fa-IR-u-ca-persian');
  const gregorian = parts('en-GB-u-ca-gregory-nu-latn');
  const time = iso ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(d) : '';
  return {
    date: language === 'fa' ? jalali + ' · ' + gregorian : gregorian + ' · ' + jalali,
    time: time ? language === 'fa' ? 'ساعت ' + time : time : ''
  };
};
exports.letterClosedParts = letterClosedParts;
const letterUnlockLabel = (item, language) => item.unlockAt ? dateTimeLabel(item.unlockAt, language) : item.unlockDate ? dateLabel(item.unlockDate, language) : '';
exports.letterUnlockLabel = letterUnlockLabel;
const localTimeKey = date => `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
exports.localTimeKey = localTimeKey;
const wheelColor = (index, count) => {
  // Evenly distribute hues across the full color wheel so no two slices reuse a palette entry.
  const hue = Math.round((index * 360 / Math.max(count, 1) + 8) % 360);
  const lightness = index % 2 === 0 ? 70 : 75;
  return {
    fill: 'hsl(' + hue + ', 86%, ' + lightness + '%)',
    text: '#321743'
  };
};
exports.wheelColor = wheelColor;
const wheelPoint = (cx, cy, radius, angle) => {
  const radians = angle * Math.PI / 180;
  return {
    x: cx + radius * Math.cos(radians),
    y: cy + radius * Math.sin(radians)
  };
};
exports.wheelPoint = wheelPoint;
const WheelGraphic = ({
  items,
  spinning,
  rotation
}) => {
  const count = items.length,
    cx = 120,
    cy = 120,
    radius = 112;
  return (0, _jsxRuntime.jsx)("div", {
    className: spinning ? 'lucky-wheel spinning' : 'lucky-wheel',
    style: {
      transform: 'rotate(' + rotation + 'deg)'
    },
    children: (0, _jsxRuntime.jsxs)("svg", {
      viewBox: "0 0 240 240",
      role: "img",
      "aria-label": "Lucky wheel",
      children: [count ? items.map((item, index) => {
        const step = 360 / count,
          start = -90 + index * step,
          end = start + step,
          mid = start + step / 2;
        const p1 = wheelPoint(cx, cy, radius, start),
          p2 = wheelPoint(cx, cy, radius, end),
          lp = wheelPoint(cx, cy, Math.min(75, radius * .67), mid);
        const max = count > 9 ? 11 : 17,
          short = item.text.length > max ? item.text.slice(0, max - 1).trimEnd() + '…' : item.text;
        const flip = mid > 90 && mid < 270,
          labelRotation = mid + (flip ? 180 : 0),
          color = wheelColor(index, count);
        return (0, _jsxRuntime.jsxs)("g", {
          children: [(0, _jsxRuntime.jsx)("path", {
            d: 'M ' + cx + ' ' + cy + ' L ' + p1.x + ' ' + p1.y + ' A ' + radius + ' ' + radius + ' 0 ' + (step > 180 ? 1 : 0) + ' 1 ' + p2.x + ' ' + p2.y + ' Z',
            fill: color.fill,
            stroke: "#FFFFFF",
            strokeWidth: "1.8"
          }), (0, _jsxRuntime.jsx)("text", {
            x: lp.x,
            y: lp.y,
            transform: 'rotate(' + labelRotation + ' ' + lp.x + ' ' + lp.y + ')',
            textAnchor: "middle",
            dominantBaseline: "middle",
            fill: color.text,
            fontSize: count > 9 ? 7.5 : count > 6 ? 8.5 : 10,
            fontWeight: "800",
            paintOrder: "stroke",
            stroke: "rgba(25,12,45,.22)",
            strokeWidth: ".7",
            children: short
          })]
        }, item.id);
      }) : (0, _jsxRuntime.jsx)("circle", {
        cx: cx,
        cy: cy,
        r: radius,
        fill: "#eee7f7"
      }), (0, _jsxRuntime.jsx)("circle", {
        cx: cx,
        cy: cy,
        r: "18",
        fill: "#FFFFFF",
        stroke: "#E9DDF4",
        strokeWidth: "2"
      }), (0, _jsxRuntime.jsx)("text", {
        x: cx,
        y: cy + 1,
        textAnchor: "middle",
        dominantBaseline: "middle",
        fill: "#D34F91",
        fontSize: "19",
        fontWeight: "800",
        children: "\u2661"
      })]
    })
  });
};
exports.WheelGraphic = WheelGraphic;
const DB_NAME = exports.DB_NAME = 'us-couple-local';
const STORE = exports.STORE = 'workspace';
const initial = exports.initial = {
  moods: [],
  dreams: [],
  memories: [],
  music: [],
  deletedDreamIds: [],
  wheelItems: [{
    id: 'surprise-1',
    category: 'surprise',
    text: 'برام یه ویس عاشقانه بفرست 💌'
  }, {
    id: 'surprise-2',
    category: 'surprise',
    text: 'انتخاب فیلم با من 🎬'
  }, {
    id: 'surprise-3',
    category: 'surprise',
    text: 'یه سورپرایز کوچولو برام بگیر 🎁'
  }, {
    id: 'surprise-4',
    category: 'surprise',
    text: 'یه آهنگ برای هم بفرستید 🎵'
  }, {
    id: 'decision-1',
    category: 'decision',
    text: 'این بار کیمیا انتخاب کند'
  }, {
    id: 'decision-2',
    category: 'decision',
    text: 'این بار رامین انتخاب کند'
  }, {
    id: 'decision-3',
    category: 'decision',
    text: 'نوبتی انتخاب کنید؛ هر نفر یک پیشنهاد'
  }, {
    id: 'surprise-5',
    category: 'surprise',
    text: 'قرار مجازی با خوراکی موردعلاقه‌هامون 🍿'
  }, {
    id: 'surprise-6',
    category: 'surprise',
    text: 'هرکدوم یک خاطره خنده‌دار تعریف کنیم 😂'
  }, {
    id: 'surprise-7',
    category: 'surprise',
    text: 'یک عکس بامزه همین الان بفرست 📸'
  }, {
    id: 'surprise-8',
    category: 'surprise',
    text: 'ده دقیقه فقط از آرزوهامون حرف بزنیم ✨'
  }, {
    id: 'surprise-9',
    category: 'surprise',
    text: 'برای هم اسم مستعار تازه بسازیم 💞'
  }, {
    id: 'surprise-10',
    category: 'surprise',
    text: 'یک آهنگ انتخاب کنیم و هم‌زمان گوش بدیم 🎧'
  }, {
    id: 'decision-5',
    category: 'decision',
    text: 'هر دو یک گزینه سوم پیشنهاد بدهید 🌱'
  }, {
    id: 'decision-6',
    category: 'decision',
    text: 'با شیر یا خط شروع کنید؛ بعد باهم تأیید کنید 🪙'
  }, {
    id: 'decision-7',
    category: 'decision',
    text: 'اولویت مهم‌تر را انتخاب کنید، نه برنده را 🤝'
  }, {
    id: 'decision-8',
    category: 'decision',
    text: 'هر نفر یک امتیاز بدهد؛ امتیازها را مقایسه کنید ⭐'
  }, {
    id: 'decision-9',
    category: 'decision',
    text: 'یک استراحت کوتاه و بعد تصمیم دوباره ☕'
  }, {
    id: 'decision-10',
    category: 'decision',
    text: 'این بار راه‌حل ترکیبی را امتحان کنید 💡'
  }, {
    id: 'decision-4',
    category: 'decision',
    text: 'هر کدام یک دلیل بگویید و باهم تصمیم بگیرید'
  }]
};
const UPLOAD_INTERVAL = exports.UPLOAD_INTERVAL = 7 * 60 * 1000;
const DOWNLOAD_INTERVAL = exports.DOWNLOAD_INTERVAL = 5 * 60 * 1000;
function hashState(value) {
  const text = JSON.stringify(value);
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = (hash << 5) + hash + text.charCodeAt(i) | 0;
  return `${text.length}:${hash}`;
}
function SyncArrowsIcon({
  size = 22,
  busy = false,
  state
}) {
  const heart = 'M12 21s-6.7-4.3-9.3-8.1C.9 10 2.5 6.5 5.8 6.5c2 0 3.4 1.1 4.2 2.4.8-1.3 2.2-2.4 4.2-2.4 3.3 0 4.9 3.5 3.1 6.4C18.7 16.7 12 21 12 21z';
  const badge = state === 'download' ? '↓' : state === 'upload' ? '↑' : state === 'done' ? '✓' : state === 'error' ? '!' : state === 'pending' ? '•' : '';
  const badgeColor = state === 'done' ? '#22C55E' : state === 'error' ? '#F43F5E' : state === 'pending' ? '#F59E0B' : '#0EA5E9';
  return (0, _jsxRuntime.jsxs)("svg", {
    className: 'love-sync-icon' + (busy ? ' is-syncing' : '') + (state ? ' sync-state-' + state : ''),
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    width: size,
    height: size,
    "aria-hidden": "true",
    children: [(0, _jsxRuntime.jsxs)("g", {
      className: "love-sync-orbit",
      fill: "none",
      strokeLinecap: "round",
      children: [(0, _jsxRuntime.jsx)("path", {
        d: "M4.1 8.7A8.8 8.8 0 0 1 17.8 4.2",
        stroke: "#F472B6",
        strokeWidth: "1.7"
      }), (0, _jsxRuntime.jsx)("path", {
        d: "M19.9 15.3A8.8 8.8 0 0 1 6.2 19.8",
        stroke: "#38BDF8",
        strokeWidth: "1.7"
      }), (0, _jsxRuntime.jsx)("circle", {
        cx: "18.6",
        cy: "4.7",
        r: "1.25",
        fill: "#F9A8D4",
        stroke: "none"
      }), (0, _jsxRuntime.jsx)("circle", {
        cx: "5.4",
        cy: "19.3",
        r: "1.25",
        fill: "#7DD3FC",
        stroke: "none"
      })]
    }), (0, _jsxRuntime.jsx)("path", {
      d: heart,
      transform: "translate(1.1 3.4) scale(.62)",
      fill: "#EC4899"
    }), (0, _jsxRuntime.jsx)("path", {
      d: heart,
      transform: "translate(8.1 1.5) scale(.58)",
      fill: "#38BDF8",
      opacity: ".94"
    }), badge && (0, _jsxRuntime.jsxs)("g", {
      className: "love-sync-badge",
      children: [(0, _jsxRuntime.jsx)("circle", {
        cx: "19",
        cy: "19",
        r: "4.4",
        fill: badgeColor,
        stroke: "#fff",
        strokeWidth: "1.4"
      }), (0, _jsxRuntime.jsx)("text", {
        x: "19",
        y: "19.2",
        textAnchor: "middle",
        dominantBaseline: "central",
        fontSize: state === 'pending' ? '9' : '7.5',
        fontWeight: "900",
        fill: "#fff",
        children: badge
      })]
    })]
  });
}
const moodDisplayLabel = (record, language) => (0, _stateNormalize.moodLabelsOf)(record).map(label => {
  var _MOOD_OPTIONS$find$en, _MOOD_OPTIONS$find;
  return language === 'fa' ? label : (_MOOD_OPTIONS$find$en = (_MOOD_OPTIONS$find = _stateNormalize.MOOD_OPTIONS.find(m => m.label === label)) === null || _MOOD_OPTIONS$find === void 0 ? void 0 : _MOOD_OPTIONS$find.en) !== null && _MOOD_OPTIONS$find$en !== void 0 ? _MOOD_OPTIONS$find$en : label;
}).join(language === 'fa' ? '، ' : ', ');
exports.moodDisplayLabel = moodDisplayLabel;
const faDigits = (n, language) => n.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-CA', {
  minimumIntegerDigits: 2,
  useGrouping: false
});
exports.faDigits = faDigits;
function Time24Select({
  value,
  onChange,
  language,
  label
}) {
  const [h = '09', m = '00'] = value.split(':');
  const hour = String(Math.min(23, Math.max(0, Number(h) || 0))).padStart(2, '0');
  const minute = String(Math.min(59, Math.max(0, Number(m) || 0))).padStart(2, '0');
  const minutes = [...new Set([...Array.from({
    length: 12
  }, (_, i) => String(i * 5).padStart(2, '0')), minute])].sort();
  return (0, _jsxRuntime.jsxs)("span", {
    className: "time24-select",
    dir: "ltr",
    role: "group",
    "aria-label": label,
    children: [(0, _jsxRuntime.jsx)("select", {
      "aria-label": label + ' ' + (language === 'fa' ? 'ساعت' : 'hour'),
      value: hour,
      onChange: e => onChange(e.target.value + ':' + minute),
      children: Array.from({
        length: 24
      }, (_, i) => {
        const v = String(i).padStart(2, '0');
        return (0, _jsxRuntime.jsx)("option", {
          value: v,
          children: faDigits(i, language)
        }, v);
      })
    }), (0, _jsxRuntime.jsx)("b", {
      "aria-hidden": "true",
      children: ":"
    }), (0, _jsxRuntime.jsx)("select", {
      "aria-label": label + ' ' + (language === 'fa' ? 'دقیقه' : 'minute'),
      value: minute,
      onChange: e => onChange(hour + ':' + e.target.value),
      children: minutes.map(v => (0, _jsxRuntime.jsx)("option", {
        value: v,
        children: faDigits(Number(v), language)
      }, v))
    })]
  });
}
const ALBUM_SEASONS = exports.ALBUM_SEASONS = [{
  id: 'spring',
  fa: 'بهار ما',
  en: 'Our Spring',
  icon: '🌸',
  decor: '🌸 🌷 🦋 🌼 🐝'
}, {
  id: 'summer',
  fa: 'تابستان ما',
  en: 'Our Summer',
  icon: '🌊',
  decor: '🌿 🍉 🦋 ☀️ 🌻'
}, {
  id: 'autumn',
  fa: 'پاییز ما',
  en: 'Our Autumn',
  icon: '🍂',
  decor: '🍂 🍁 🫖 🌰 🍎'
}, {
  id: 'winter',
  fa: 'زمستان ما',
  en: 'Our Winter',
  icon: '❄️',
  decor: '❄️ ☃️ ✨ 🧣 ☕'
}];
const ALBUM_MODELS = exports.ALBUM_MODELS = [{
  id: 'combined',
  fa: 'تلفیقی باغ و کتاب',
  icon: '🌸📖'
}, {
  id: 'polaroid',
  fa: '۱ · پولاروید',
  icon: '📸'
}, {
  id: 'timeline',
  fa: '۲ · خط زمان عشق',
  icon: '💗'
}, {
  id: 'golomorgh',
  fa: '۳ · گل و مرغ',
  icon: '🌹🐦'
}, {
  id: 'masonry',
  fa: '۴ · شبکه‌ی عکس',
  icon: '🖼️'
}, {
  id: 'cinematic',
  fa: '۵ · سینمایی شب',
  icon: '🎬🌙'
}, {
  id: 'garden',
  fa: '۶ · باغ شیراز',
  icon: '🌷'
}, {
  id: 'storybook',
  fa: '۷ · کتاب داستان',
  icon: '📖'
}];
const albumSeasonOf = iso => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'spring';
  const m = Number(new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', {
    month: 'numeric'
  }).format(d));
  return m <= 3 ? 'spring' : m <= 6 ? 'summer' : m <= 9 ? 'autumn' : 'winter';
};
exports.albumSeasonOf = albumSeasonOf;
const toFaDigits = value => String(value).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
exports.toFaDigits = toFaDigits;
const albumNoteText = note => {
  const clean = (note !== null && note !== void 0 ? note : '').trim();
  const dateOnly = /^(شنبه|یکشنبه|دوشنبه|سه‌شنبه|چهارشنبه|پنجشنبه|جمعه)?\s*[0-9۰-۹]{1,2}\s+(فروردین|اردیبهشت|خرداد|تیر|مرداد|شهریور|مهر|آبان|آذر|دی|بهمن|اسفند)\s+[0-9۰-۹]{4}$/.test(clean);
  return dateOnly ? '' : toFaDigits(clean);
};
exports.albumNoteText = albumNoteText;

})
