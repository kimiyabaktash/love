Kimia.define("components/DualDatePicker", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = DualDatePicker;
var _react = get("react");
var _lucideReact = get("icons");
var _dateCalendar = get("lib/date-calendar");
var _jsxRuntime = get("jsx");
const localToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
function DualDatePicker({
  label,
  value,
  onChange,
  profile,
  language,
  min,
  max,
  allowClear = false,
  placeholder,
  className = '',
  accent
}) {
  const tr = (fa, en) => language === 'fa' ? fa : en;
  const [mode, setMode] = (0, _react.useState)(() => (0, _dateCalendar.storedCalendarForProfile)(profile));
  const [open, setOpen] = (0, _react.useState)(false);
  const [draft, setDraft] = (0, _react.useState)('');
  const [view, setView] = (0, _react.useState)({
    year: 1405,
    month: 1
  });
  (0, _react.useEffect)(() => {
    setMode((0, _dateCalendar.storedCalendarForProfile)(profile));
  }, [profile]);
  const viewFor = (iso, calendarMode) => {
    const parts = calendarMode === 'jalaali' ? (0, _dateCalendar.isoToJalaali)(iso) : (0, _dateCalendar.partsFromIso)(iso);
    return {
      year: parts.year,
      month: parts.month
    };
  };
  const openPicker = () => {
    const initial = (0, _dateCalendar.clampIsoDate)((0, _dateCalendar.isIsoDateKey)(value) ? value : localToday(), min, max);
    setDraft(initial);
    setView(viewFor(initial, mode));
    setOpen(true);
  };
  const switchMode = nextMode => {
    setMode(nextMode);
    try {
      session.setItem((0, _dateCalendar.datePickerStorageKey)(profile), nextMode);
    } catch {/* private mode */}
    if ((0, _dateCalendar.isIsoDateKey)(draft)) setView(viewFor(draft, nextMode));
  };
  (0, _react.useEffect)(() => {
    if (!open) return;
    const escape = event => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open]);
  const cells = (0, _react.useMemo)(() => (0, _dateCalendar.calendarMonthCells)(mode, view.year, view.month), [mode, view]);
  const firstWeekday = mode === 'jalaali' ? 6 : 0; // Saturday for Jalaali, Sunday for Gregorian
  const leadingBlanks = cells.length ? (cells[0].weekday - firstWeekday + 7) % 7 : 0;
  const weekdays = mode === 'jalaali' ? language === 'fa' ? ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'] : ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'] : language === 'fa' ? ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = mode === 'jalaali' ? language === 'fa' ? _dateCalendar.JALAALI_MONTHS_FA : _dateCalendar.JALAALI_MONTHS_EN : language === 'fa' ? _dateCalendar.GREGORIAN_MONTHS_FA : _dateCalendar.GREGORIAN_MONTHS_EN;
  const years = Array.from({
    length: 31
  }, (_, index) => view.year - 15 + index);
  const fieldDate = (0, _dateCalendar.isIsoDateKey)(value) ? (0, _dateCalendar.formatDualDate)(value, mode, language) : null;
  const draftDate = (0, _dateCalendar.isIsoDateKey)(draft) ? (0, _dateCalendar.formatDualDate)(draft, mode, language) : null;
  const today = localToday();
  const numberText = number => language === 'fa' ? number.toLocaleString('fa-IR', {
    useGrouping: false
  }) : String(number);
  const moveMonth = delta => setView(current => (0, _dateCalendar.shiftCalendarMonth)(current.year, current.month, delta));
  const chooseToday = () => {
    const next = (0, _dateCalendar.clampIsoDate)(today, min, max);
    setDraft(next);
    setView(viewFor(next, mode));
  };
  return (0, _jsxRuntime.jsxs)("div", {
    className: `dual-date-field ${accent ? 'dual-date-' + accent : ''} ${className}`.trim(),
    children: [label && (0, _jsxRuntime.jsx)("span", {
      className: "dual-date-label",
      children: label
    }), (0, _jsxRuntime.jsxs)("button", {
      type: "button",
      className: "dual-date-trigger",
      onClick: openPicker,
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "aria-label": (label ? label + '، ' : '') + tr('انتخاب تاریخ شمسی یا میلادی', 'Choose a Jalaali or Gregorian date'),
      children: [(0, _jsxRuntime.jsx)(_lucideReact.CalendarDays, {
        size: 19,
        "aria-hidden": "true"
      }), (0, _jsxRuntime.jsx)("span", {
        className: "dual-date-trigger-text",
        children: fieldDate ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
          children: [(0, _jsxRuntime.jsx)("strong", {
            children: fieldDate.primary
          }), (0, _jsxRuntime.jsx)("small", {
            children: fieldDate.secondary
          })]
        }) : (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
          children: [(0, _jsxRuntime.jsx)("strong", {
            children: placeholder !== null && placeholder !== void 0 ? placeholder : tr('تاریخ را انتخاب کن', 'Choose a date')
          }), (0, _jsxRuntime.jsx)("small", {
            children: mode === 'jalaali' ? tr('شمسی، با معادل میلادی', 'Jalaali, with Gregorian equivalent') : tr('میلادی، با معادل شمسی', 'Gregorian, with Jalaali equivalent')
          })]
        })
      }), (0, _jsxRuntime.jsx)("span", {
        className: "dual-date-mode-chip",
        children: mode === 'jalaali' ? tr('شمسی', 'Jalaali') : tr('میلادی', 'Gregorian')
      })]
    }), open && (0, _jsxRuntime.jsx)("div", {
      className: "dual-date-overlay",
      role: "presentation",
      onMouseDown: event => {
        if (event.target === event.currentTarget) setOpen(false);
      },
      children: (0, _jsxRuntime.jsxs)("section", {
        className: "dual-date-modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": label !== null && label !== void 0 ? label : tr('انتخاب تاریخ', 'Choose date'),
        dir: language === 'fa' ? 'rtl' : 'ltr',
        children: [(0, _jsxRuntime.jsxs)("header", {
          className: "dual-date-modal-head",
          children: [(0, _jsxRuntime.jsxs)("div", {
            children: [(0, _jsxRuntime.jsx)("strong", {
              children: label !== null && label !== void 0 ? label : tr('انتخاب تاریخ', 'Choose date')
            }), (0, _jsxRuntime.jsx)("small", {
              children: tr('هر دو تاریخ را با هم می‌بینی؛ ذخیره‌سازی داخلی یک تاریخ یکتاست.', 'Both dates are shown together; one ISO date is stored.')
            })]
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: "dual-date-close",
            onClick: () => setOpen(false),
            "aria-label": tr('بستن', 'Close'),
            children: (0, _jsxRuntime.jsx)(_lucideReact.X, {
              size: 19
            })
          })]
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "dual-date-switch",
          role: "group",
          "aria-label": tr('تقویم شمسی یا میلادی', 'Jalaali or Gregorian calendar'),
          children: [(0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: mode === 'jalaali' ? 'active' : '',
            "aria-pressed": mode === 'jalaali',
            onClick: () => switchMode('jalaali'),
            children: tr('شمسی', 'Jalaali')
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: mode === 'gregorian' ? 'active' : '',
            "aria-pressed": mode === 'gregorian',
            onClick: () => switchMode('gregorian'),
            children: tr('میلادی', 'Gregorian')
          })]
        }), draftDate && (0, _jsxRuntime.jsxs)("div", {
          className: "dual-date-preview",
          "aria-live": "polite",
          children: [(0, _jsxRuntime.jsx)("strong", {
            children: draftDate.primary
          }), (0, _jsxRuntime.jsx)("span", {
            children: draftDate.secondary
          })]
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "dual-date-nav",
          children: [(0, _jsxRuntime.jsx)("button", {
            type: "button",
            onClick: () => moveMonth(-1),
            "aria-label": tr('ماه قبل', 'Previous month'),
            children: (0, _jsxRuntime.jsx)(_lucideReact.ChevronRight, {
              size: 20
            })
          }), (0, _jsxRuntime.jsxs)("label", {
            children: [(0, _jsxRuntime.jsx)("span", {
              className: "sr-only",
              children: tr('ماه', 'Month')
            }), (0, _jsxRuntime.jsx)("select", {
              value: view.month,
              onChange: event => setView(current => ({
                ...current,
                month: Number(event.target.value)
              })),
              children: monthNames.map((name, index) => (0, _jsxRuntime.jsx)("option", {
                value: index + 1,
                children: name
              }, name))
            })]
          }), (0, _jsxRuntime.jsxs)("label", {
            children: [(0, _jsxRuntime.jsx)("span", {
              className: "sr-only",
              children: tr('سال', 'Year')
            }), (0, _jsxRuntime.jsx)("select", {
              value: view.year,
              onChange: event => setView(current => ({
                ...current,
                year: Number(event.target.value)
              })),
              children: years.map(year => (0, _jsxRuntime.jsx)("option", {
                value: year,
                children: numberText(year)
              }, year))
            })]
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            onClick: () => moveMonth(1),
            "aria-label": tr('ماه بعد', 'Next month'),
            children: (0, _jsxRuntime.jsx)(_lucideReact.ChevronLeft, {
              size: 20
            })
          })]
        }), (0, _jsxRuntime.jsx)("div", {
          className: "dual-date-weekdays",
          "aria-hidden": "true",
          children: weekdays.map(day => (0, _jsxRuntime.jsx)("span", {
            children: day
          }, day))
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "dual-date-grid",
          role: "grid",
          "aria-label": `${monthNames[view.month - 1]} ${numberText(view.year)}`,
          children: [Array.from({
            length: leadingBlanks
          }, (_, index) => (0, _jsxRuntime.jsx)("span", {
            className: "dual-date-blank"
          }, 'blank-' + index)), cells.map(cell => {
            const disabled = !!min && cell.iso < min || !!max && cell.iso > max;
            return (0, _jsxRuntime.jsx)("button", {
              type: "button",
              role: "gridcell",
              disabled: disabled,
              "aria-selected": draft === cell.iso,
              "aria-label": (0, _dateCalendar.formatDualDate)(cell.iso, mode, language).primary + '، ' + (0, _dateCalendar.formatDualDate)(cell.iso, mode, language).secondary,
              className: (draft === cell.iso ? 'selected ' : '') + (cell.iso === today ? 'today' : ''),
              onClick: () => setDraft(cell.iso),
              children: numberText(cell.day)
            }, cell.iso);
          })]
        }), (0, _jsxRuntime.jsxs)("footer", {
          className: "dual-date-actions",
          children: [allowClear && (0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: "dual-date-clear",
            onClick: () => {
              onChange('');
              setOpen(false);
            },
            children: tr('پاک‌کردن', 'Clear')
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: "dual-date-today",
            onClick: chooseToday,
            children: tr('امروز', 'Today')
          }), (0, _jsxRuntime.jsx)("span", {
            className: "dual-date-actions-spacer"
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: "dual-date-cancel",
            onClick: () => setOpen(false),
            children: tr('لغو', 'Cancel')
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: "dual-date-confirm",
            disabled: !(0, _dateCalendar.isIsoDateKey)(draft),
            onClick: () => {
              onChange(draft);
              setOpen(false);
            },
            children: tr('تأیید', 'Confirm')
          })]
        })]
      })
    })]
  });
}

})
