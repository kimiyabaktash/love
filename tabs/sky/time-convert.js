import { tzOffsetMinutes, cityDateKey } from './logic.js';

// 1.0.345.0 — «تبدیل ساعت اصفهان و رجاینا» (first in تقویم ما).
// 1.0.350.0 — moved into «آسمان عشق» (moon tab, under «آسمان امشب ما») and
// redesigned like Kimiya's World Clock screenshot: big analog face for
// اصفهان, digital time with seconds, highlighted رجاینا card, and a
// 00–24 scrubber previewing any اصفهان time of day. All conversions go
// through Intl time zones, so daylight saving is handled by the platform:
// Regina stays on CST year-round, Tehran has no DST since 2023, and if
// either rule ever changes the offset maths follows automatically.
export const ISFAHAN_TZ = 'Asia/Tehran';
export const REGINA_TZ = 'America/Regina';

// Wall-clock time in a zone -> the UTC instant it refers to.
export function zonedTimeToUtc(dateKey, time, timeZone) {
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
    const v = Object.fromEntries(parts.map(p => [p.type, p.value]));
    const represented = Date.UTC(Number(v.year), Number(v.month) - 1, Number(v.day), Number(v.hour), Number(v.minute));
    guess += target - represented;
  }
  return new Date(guess);
}

// Signed day shift of `instant` in `timeZone` versus the source date key.
export function dayShift(instant, timeZone, sourceDateKey) {
  const key = cityDateKey(timeZone, instant);
  return Math.round((Date.parse(key) - Date.parse(sourceDateKey)) / 86400000);
}

// Hours Isfahan is ahead of Regina at an instant (fractional-safe).
export const hoursAhead = at => (tzOffsetMinutes(ISFAHAN_TZ, at) - tzOffsetMinutes(REGINA_TZ, at)) / 60;

// Scrubber preview: the instant of `minutes` past midnight اصفهان time on
// `dateKey` (minutes may be 1440 = end of day, i.e. 00:00 next day).
export function previewInstant(dateKey, minutes) {
  const clamped = Math.max(0, Math.min(1440, Math.round(minutes)));
  const hh = String(Math.floor(clamped / 60) % 24).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  const base = zonedTimeToUtc(dateKey, `${hh}:${mm}`, ISFAHAN_TZ);
  return clamped === 1440 ? new Date(base.getTime() + 86400000) : base;
}

// Wall-clock parts of an instant in a zone (for the analog hands).
export function wallParts(timeZone, at) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(at);
  const v = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return {
    hour: Number(v.hour) % 24,
    minute: Number(v.minute),
    second: Number(v.second)
  };
}
const faNum = (v, fa) => fa ? String(v).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d]).replace('.', '٫') : String(v);
function AnalogClock({
  at,
  fa
}) {
  const {
    hour,
    minute,
    second
  } = wallParts(ISFAHAN_TZ, at);
  const hourAngle = (hour % 12 + minute / 60) * 30;
  const minuteAngle = (minute + second / 60) * 6;
  const secondAngle = second * 6;
  const ticks = Array.from({
    length: 60
  }, (_, i) => i);
  const numerals = Array.from({
    length: 12
  }, (_, i) => i + 1);
  const hand = (angle, length, width, color, tail = 0) => Dom.element("line", {
    x1: 100,
    y1: 100 + tail,
    x2: 100,
    y2: 100 - length,
    stroke: color,
    strokeWidth: width,
    strokeLinecap: "round",
    transform: `rotate(${angle} 100 100)`
  });
  return Dom.element("svg", {
    className: "world-clock-face",
    viewBox: "0 0 200 200",
    role: "img",
    "aria-label": fa ? 'ساعت عقربه‌ای اصفهان' : 'Isfahan analog clock',
    children: [Dom.element("circle", {
      cx: "100",
      cy: "100",
      r: "96",
      className: "world-clock-rim"
    }), ticks.map(i => {
      const major = i % 5 === 0;
      const a = i * 6 * Math.PI / 180;
      const r1 = major ? 84 : 89;
      return Dom.element("line", {
        x1: 100 + r1 * Math.sin(a),
        y1: 100 - r1 * Math.cos(a),
        x2: 100 + 93 * Math.sin(a),
        y2: 100 - 93 * Math.cos(a),
        className: major ? 'world-clock-tick-major' : 'world-clock-tick'
      }, i);
    }), numerals.map(n => {
      const a = n * 30 * Math.PI / 180;
      return Dom.element("text", {
        x: 100 + 71 * Math.sin(a),
        y: 100 - 71 * Math.cos(a),
        textAnchor: "middle",
        dominantBaseline: "central",
        className: "world-clock-numeral",
        children: faNum(n, fa)
      }, n);
    }), hand(hourAngle, 48, 7, '#4a2545'), hand(minuteAngle, 68, 5, '#7c2d5e'), hand(secondAngle, 78, 2.5, '#ec4899', 16), Dom.element("circle", {
      cx: "100",
      cy: "100",
      r: "6",
      fill: "#ec4899"
    }), Dom.element("circle", {
      cx: "100",
      cy: "100",
      r: "2.6",
      fill: "#fff"
    })]
  });
}
export function TimeConvertCard({
  language
}) {
  const fa = language === 'fa';
  const tr = (a, b) => fa ? a : b;
  const [now, setNow] = ViewState.state(() => new Date());
  ViewState.watch(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  // Scrubber preview in اصفهان minutes-of-day; null = live «الان».
  const [preview, setPreview] = ViewState.state(null);
  const [fromIsfahan, setFromIsfahan] = ViewState.state(true);
  const [date, setDate] = ViewState.state(() => cityDateKey(ISFAHAN_TZ));
  const [time, setTime] = ViewState.state('21:00');
  const isfahanDateKey = cityDateKey(ISFAHAN_TZ, now);
  const shown = preview === null ? now : previewInstant(isfahanDateKey, preview);
  const shownShift = dayShift(shown, REGINA_TZ, isfahanDateKey);
  const liveMinutes = (() => {
    const p = wallParts(ISFAHAN_TZ, now);
    return p.hour * 60 + p.minute;
  })();
  const fromTz = fromIsfahan ? ISFAHAN_TZ : REGINA_TZ;
  const toTz = fromIsfahan ? REGINA_TZ : ISFAHAN_TZ;
  const result = ViewState.memo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
    const instant = zonedTimeToUtc(date, time, fromTz);
    return {
      instant,
      shift: dayShift(instant, toTz, date)
    };
  }, [date, time, fromTz, toTz]);
  const clock = (tz, at, seconds = false) => new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-CA', {
    hour: '2-digit',
    minute: '2-digit',
    ...(seconds ? {
      second: '2-digit'
    } : {}),
    hourCycle: 'h23',
    timeZone: tz
  }).format(at);
  const dateText = (tz, at) => fa ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: tz
  }).format(at) : new Intl.DateTimeFormat('en-CA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: tz
  }).format(at);
  const ahead = hoursAhead(shown);
  const aheadText = Number.isInteger(ahead) ? faNum(ahead, fa) : faNum(ahead.toFixed(1), fa);
  const shiftLabel = shift => shift === 0 ? tr('همان روز', 'same day') : shift < 0 ? tr('روز قبل', 'previous day') : tr('روز بعد', 'next day');
  const swap = () => {
    setFromIsfahan(v => !v);
    setDate(cityDateKey(fromIsfahan ? REGINA_TZ : ISFAHAN_TZ));
  };
  return Dom.element("section", {
    className: "time-convert-card world-clock-card",
    "aria-label": tr('ساعت اصفهان و رجاینا', 'Isfahan and Regina clock'),
    children: [Dom.element("h4", {
      children: ["\uD83D\uDD70\uFE0F ", tr('ساعت اصفهان و رجاینا', 'Isfahan & Regina clock')]
    }), Dom.element(AnalogClock, {
      at: shown,
      fa: fa
    }), Dom.element("p", {
      className: "world-clock-digital",
      dir: "ltr",
      children: clock(ISFAHAN_TZ, shown, true)
    }), Dom.element("p", {
      className: "world-clock-date",
      children: ["\uD83E\uDE77 ", tr('اصفهان', 'Isfahan'), " \xB7 ", dateText(ISFAHAN_TZ, shown), preview !== null && Dom.element(Dom.group, {
        children: [" \xB7 ", tr('پیش‌نمایش', 'preview')]
      })]
    }), Dom.element("div", {
      className: "world-clock-scrubber",
      children: [Dom.element("span", {
        "aria-hidden": "true",
        children: faNum('00', fa)
      }), Dom.element("input", {
        type: "range",
        min: 0,
        max: 1440,
        step: 5,
        value: preview !== null && preview !== void 0 ? preview : liveMinutes,
        "aria-label": tr('انتخاب ساعت اصفهان در شبانه‌روز', 'Pick an Isfahan time of day'),
        onChange: e => setPreview(Number(e.target.value))
      }), Dom.element("span", {
        "aria-hidden": "true",
        children: faNum('24', fa)
      })]
    }), Dom.element("button", {
      type: "button",
      className: "world-clock-now-button",
      disabled: preview === null,
      onClick: () => setPreview(null),
      children: preview === null ? tr('الان · زنده', 'Now · live') : tr('برگرد به الان', 'Back to now')
    }), Dom.element("div", {
      className: "world-clock-cities",
      children: [Dom.element("div", {
        className: "world-clock-city is-kimia",
        children: [Dom.element("small", {
          children: ["\uD83E\uDE77 ", tr('اصفهان', 'Isfahan')]
        }), Dom.element("strong", {
          dir: "ltr",
          children: clock(ISFAHAN_TZ, shown)
        }), Dom.element("span", {
          children: dateText(ISFAHAN_TZ, shown)
        })]
      }), Dom.element("div", {
        className: "world-clock-city is-ramin is-highlighted",
        children: [Dom.element("small", {
          children: ["\uD83E\uDE75 ", tr('رجاینا', 'Regina'), " \xB7 ", tr('ساسکاچوان', 'Saskatchewan')]
        }), Dom.element("strong", {
          dir: "ltr",
          children: clock(REGINA_TZ, shown)
        }), Dom.element("span", {
          children: [dateText(REGINA_TZ, shown), " (", shiftLabel(shownShift), ")"]
        }), Dom.element("b", {
          children: [aheadText, " ", tr('ساعت عقب‌تر از اصفهان', 'hours behind Isfahan')]
        })]
      })]
    }), Dom.element("details", {
      className: "time-convert-form",
      children: [Dom.element("summary", {
        children: tr('تبدیل ساعت دلخواه', 'Convert a chosen time')
      }), Dom.element("div", {
        className: "time-convert-direction",
        role: "group",
        "aria-label": tr('جهت تبدیل', 'Conversion direction'),
        children: [Dom.element("button", {
          type: "button",
          className: fromIsfahan ? 'active' : '',
          "aria-pressed": fromIsfahan,
          onClick: () => {
            if (!fromIsfahan) swap();
          },
          children: tr('از اصفهان', 'From Isfahan')
        }), Dom.element("button", {
          type: "button",
          className: !fromIsfahan ? 'active' : '',
          "aria-pressed": !fromIsfahan,
          onClick: () => {
            if (fromIsfahan) swap();
          },
          children: tr('از رجاینا', 'From Regina')
        })]
      }), Dom.element("div", {
        className: "time-convert-inputs",
        children: [Dom.element("label", {
          children: [tr('تاریخ', 'Date'), Dom.element("input", {
            type: "date",
            value: date,
            onChange: e => setDate(e.target.value)
          })]
        }), Dom.element("label", {
          children: [tr('ساعت', 'Time'), Dom.element("input", {
            type: "time",
            value: time,
            onChange: e => setTime(e.target.value)
          })]
        })]
      }), result ? Dom.element("p", {
        className: "time-convert-result",
        role: "status",
        children: [fromIsfahan ? '🩷 ' + tr('اصفهان', 'Isfahan') : '🩵 ' + tr('رجاینا', 'Regina'), " ", faNum(time, fa), ' = ', Dom.element("b", {
          children: [fromIsfahan ? '🩵 ' + tr('رجاینا', 'Regina') : '🩷 ' + tr('اصفهان', 'Isfahan'), " ", clock(toTz, result.instant)]
        }), ' · ', dateText(toTz, result.instant), " (", shiftLabel(result.shift), ")"]
      }) : Dom.element("p", {
        className: "time-convert-result",
        role: "status",
        children: tr('تاریخ و ساعت را کامل انتخاب کن 🌸', 'Pick a full date and time 🌸')
      })]
    })]
  });
}
