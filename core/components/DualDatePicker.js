Kimia.define("components/DualDatePicker", (exports, get, session) => {
"use strict";
const { CalendarDays, ChevronLeft, ChevronRight, X } = get("icons")
const { calendarMonthCells, clampIsoDate, datePickerStorageKey, formatDualDate, GREGORIAN_MONTHS_EN, GREGORIAN_MONTHS_FA, isIsoDateKey, isoToJalaali, JALAALI_MONTHS_EN, JALAALI_MONTHS_FA, partsFromIso, shiftCalendarMonth, storedCalendarForProfile } = get("lib/date-calendar")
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
  const [mode, setMode] = ViewState.state(() => storedCalendarForProfile(profile));
  const [open, setOpen] = ViewState.state(false);
  const [draft, setDraft] = ViewState.state('');
  const [view, setView] = ViewState.state({
    year: 1405,
    month: 1
  });
  ViewState.watch(() => {
    setMode(storedCalendarForProfile(profile));
  }, [profile]);
  const viewFor = (iso, calendarMode) => {
    const parts = calendarMode === 'jalaali' ? isoToJalaali(iso) : partsFromIso(iso);
    return {
      year: parts.year,
      month: parts.month
    };
  };
  const openPicker = () => {
    const initial = clampIsoDate(isIsoDateKey(value) ? value : localToday(), min, max);
    setDraft(initial);
    setView(viewFor(initial, mode));
    setOpen(true);
  };
  const switchMode = nextMode => {
    setMode(nextMode);
    try {
      session.setItem(datePickerStorageKey(profile), nextMode);
    } catch {/* private mode */}
    if (isIsoDateKey(draft)) setView(viewFor(draft, nextMode));
  };
  ViewState.watch(() => {
    if (!open) return;
    const escape = event => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open]);
  const cells = ViewState.memo(() => calendarMonthCells(mode, view.year, view.month), [mode, view]);
  const firstWeekday = mode === 'jalaali' ? 6 : 0; // Saturday for Jalaali, Sunday for Gregorian
  const leadingBlanks = cells.length ? (cells[0].weekday - firstWeekday + 7) % 7 : 0;
  const weekdays = mode === 'jalaali' ? language === 'fa' ? ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'] : ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'] : language === 'fa' ? ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = mode === 'jalaali' ? language === 'fa' ? JALAALI_MONTHS_FA : JALAALI_MONTHS_EN : language === 'fa' ? GREGORIAN_MONTHS_FA : GREGORIAN_MONTHS_EN;
  const years = Array.from({
    length: 31
  }, (_, index) => view.year - 15 + index);
  const fieldDate = isIsoDateKey(value) ? formatDualDate(value, mode, language) : null;
  const draftDate = isIsoDateKey(draft) ? formatDualDate(draft, mode, language) : null;
  const today = localToday();
  const numberText = number => language === 'fa' ? number.toLocaleString('fa-IR', {
    useGrouping: false
  }) : String(number);
  const moveMonth = delta => setView(current => shiftCalendarMonth(current.year, current.month, delta));
  // Swipe changes the month: left = next, right = previous (matching the
  // main calendar). Vertical scrolling stays free (touch-action: pan-y in
  // CSS) and the click after a swipe is suppressed so no day is picked.
  const swipeStart = ViewState.ref(null);
  const swipeSuppressUntil = ViewState.ref(0);
  const swipeHandlers = {
    onTouchStart: event => {
      const touch = event.touches[0];
      if (touch) swipeStart.current = {
        x: touch.clientX,
        y: touch.clientY
      };
    },
    onTouchEnd: event => {
      const start = swipeStart.current;
      swipeStart.current = null;
      const touch = event.changedTouches[0];
      if (!start || !touch) return;
      const dx = touch.clientX - start.x,
        dy = touch.clientY - start.y;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        swipeSuppressUntil.current = Date.now() + 450;
        moveMonth(dx < 0 ? 1 : -1);
      }
    },
    onTouchCancel: () => {
      swipeStart.current = null;
    },
    onClickCapture: event => {
      if (Date.now() < swipeSuppressUntil.current) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  };
  const chooseToday = () => {
    const next = clampIsoDate(today, min, max);
    setDraft(next);
    setView(viewFor(next, mode));
  };
  return Dom.element("div", {
    className: `dual-date-field ${accent ? 'dual-date-' + accent : ''} ${className}`.trim(),
    children: [label && Dom.element("span", {
      className: "dual-date-label",
      children: label
    }), Dom.element("button", {
      type: "button",
      className: "dual-date-trigger",
      onClick: openPicker,
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "aria-label": (label ? label + '، ' : '') + tr('انتخاب تاریخ شمسی یا میلادی', 'Choose a Jalaali or Gregorian date'),
      children: [Dom.element(CalendarDays, {
        size: 19,
        "aria-hidden": "true"
      }), Dom.element("span", {
        className: "dual-date-trigger-text",
        children: fieldDate ? Dom.element(Dom.group, {
          children: [Dom.element("strong", {
            children: fieldDate.primary
          }), Dom.element("small", {
            children: fieldDate.secondary
          })]
        }) : Dom.element(Dom.group, {
          children: [Dom.element("strong", {
            children: placeholder !== null && placeholder !== void 0 ? placeholder : tr('تاریخ را انتخاب کن', 'Choose a date')
          }), Dom.element("small", {
            children: mode === 'jalaali' ? tr('شمسی، با معادل میلادی', 'Jalaali, with Gregorian equivalent') : tr('میلادی، با معادل شمسی', 'Gregorian, with Jalaali equivalent')
          })]
        })
      }), Dom.element("span", {
        className: "dual-date-mode-chip",
        children: mode === 'jalaali' ? tr('شمسی', 'Jalaali') : tr('میلادی', 'Gregorian')
      })]
    }), open && Dom.element("div", {
      className: "dual-date-overlay",
      role: "presentation",
      onMouseDown: event => {
        if (event.target === event.currentTarget) setOpen(false);
      },
      children: Dom.element("section", {
        className: "dual-date-modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": label !== null && label !== void 0 ? label : tr('انتخاب تاریخ', 'Choose date'),
        dir: language === 'fa' ? 'rtl' : 'ltr',
        children: [Dom.element("header", {
          className: "dual-date-modal-head",
          children: [Dom.element("div", {
            children: [Dom.element("strong", {
              children: label !== null && label !== void 0 ? label : tr('انتخاب تاریخ', 'Choose date')
            }), Dom.element("small", {
              children: tr('هر دو تاریخ را با هم می‌بینی؛ ذخیره‌سازی داخلی یک تاریخ یکتاست.', 'Both dates are shown together; one ISO date is stored.')
            })]
          }), Dom.element("button", {
            type: "button",
            className: "dual-date-close",
            onClick: () => setOpen(false),
            "aria-label": tr('بستن', 'Close'),
            children: Dom.element(X, {
              size: 19
            })
          })]
        }), Dom.element("div", {
          className: "dual-date-switch",
          role: "group",
          "aria-label": tr('تقویم شمسی یا میلادی', 'Jalaali or Gregorian calendar'),
          children: [Dom.element("button", {
            type: "button",
            className: mode === 'jalaali' ? 'active' : '',
            "aria-pressed": mode === 'jalaali',
            onClick: () => switchMode('jalaali'),
            children: tr('شمسی', 'Jalaali')
          }), Dom.element("button", {
            type: "button",
            className: mode === 'gregorian' ? 'active' : '',
            "aria-pressed": mode === 'gregorian',
            onClick: () => switchMode('gregorian'),
            children: tr('میلادی', 'Gregorian')
          })]
        }), draftDate && Dom.element("div", {
          className: "dual-date-preview",
          "aria-live": "polite",
          children: [Dom.element("strong", {
            children: draftDate.primary
          }), Dom.element("span", {
            children: draftDate.secondary
          })]
        }), Dom.element("div", {
          className: "dual-date-nav",
          children: [Dom.element("button", {
            type: "button",
            onClick: () => moveMonth(-1),
            "aria-label": tr('ماه قبل', 'Previous month'),
            children: Dom.element(ChevronRight, {
              size: 20
            })
          }), Dom.element("label", {
            children: [Dom.element("span", {
              className: "sr-only",
              children: tr('ماه', 'Month')
            }), Dom.element("select", {
              value: view.month,
              onChange: event => setView(current => ({
                ...current,
                month: Number(event.target.value)
              })),
              children: monthNames.map((name, index) => Dom.element("option", {
                value: index + 1,
                children: name
              }, name))
            })]
          }), Dom.element("label", {
            children: [Dom.element("span", {
              className: "sr-only",
              children: tr('سال', 'Year')
            }), Dom.element("select", {
              value: view.year,
              onChange: event => setView(current => ({
                ...current,
                year: Number(event.target.value)
              })),
              children: years.map(year => Dom.element("option", {
                value: year,
                children: numberText(year)
              }, year))
            })]
          }), Dom.element("button", {
            type: "button",
            onClick: () => moveMonth(1),
            "aria-label": tr('ماه بعد', 'Next month'),
            children: Dom.element(ChevronLeft, {
              size: 20
            })
          })]
        }), Dom.element("div", {
          className: "dual-date-weekdays",
          "aria-hidden": "true",
          children: weekdays.map(day => Dom.element("span", {
            children: day
          }, day))
        }), Dom.element("div", {
          className: "dual-date-grid",
          role: "grid",
          ...swipeHandlers,
          "aria-label": `${monthNames[view.month - 1]} ${numberText(view.year)}`,
          children: [Array.from({
            length: leadingBlanks
          }, (_, index) => Dom.element("span", {
            className: "dual-date-blank"
          }, 'blank-' + index)), cells.map(cell => {
            const disabled = !!min && cell.iso < min || !!max && cell.iso > max;
            return Dom.element("button", {
              type: "button",
              role: "gridcell",
              disabled: disabled,
              "aria-selected": draft === cell.iso,
              "aria-label": formatDualDate(cell.iso, mode, language).primary + '، ' + formatDualDate(cell.iso, mode, language).secondary,
              className: (draft === cell.iso ? 'selected ' : '') + (cell.iso === today ? 'today' : ''),
              onClick: () => setDraft(cell.iso),
              children: numberText(cell.day)
            }, cell.iso);
          })]
        }), Dom.element("footer", {
          className: "dual-date-actions",
          children: [allowClear && Dom.element("button", {
            type: "button",
            className: "dual-date-clear",
            onClick: () => {
              onChange('');
              setOpen(false);
            },
            children: tr('پاک‌کردن', 'Clear')
          }), Dom.element("button", {
            type: "button",
            className: "dual-date-today",
            onClick: chooseToday,
            children: tr('امروز', 'Today')
          }), Dom.element("span", {
            className: "dual-date-actions-spacer"
          }), Dom.element("button", {
            type: "button",
            className: "dual-date-cancel",
            onClick: () => setOpen(false),
            children: tr('لغو', 'Cancel')
          }), Dom.element("button", {
            type: "button",
            className: "dual-date-confirm",
            disabled: !isIsoDateKey(draft),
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

Object.assign(exports, { default: DualDatePicker })
})
