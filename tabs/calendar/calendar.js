Kimia.define("tabs/calendar/screen", (exports, get, session) => {
"use strict";
const { CalendarDays, Settings, HeartPulse, Copy, MessageCircle, Plus, Trash2, Pencil, ChevronLeft, ChevronRight, BriefcaseBusiness } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: SectionArt } = get("components/SectionArt")
const { default: DualDatePicker } = get("components/DualDatePicker")
const { default: DailyTasksCard } = get("tabs/calendar/daily-tasks")
const { formatDualDate } = get("lib/date-calendar")
const { workOccurrence } = get("tabs/calendar/work-recurrence")
const { careLogFeelings, careLogHelps, careMessage, careMessageForKimia, carePhaseLabel } = get("tabs/calendar/care-support")
const { ovulationWindows, periodDuration } = get("tabs/calendar/period-care")
const { localDateKey, dateFromKey, persianDate, eventLocalDate, dayBetween, addDateDays, localDateTimeToUtc, jalaliDateLabel, dateLabel, TEHRAN_TZ, REGINA_TZ, cityLabel, CITY_PRESETS, allTimeZones, CITY_FA, Time24Select, cityTimeRange, dayShiftLabel, WEEKDAY_ORDER, WEEKDAY_FA, WEEKDAY_EN } = get("app/helpers")
const { useModel } = get("tabs/calendar/model")
const { OvulationHeart } = get("tabs/calendar/ovulation")
function Screen(props) {
  var _data$events2, _data$events3, _careShare$log$needs, _careShare$log$needs2;
  const {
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
  } = useModel(props);
  return Dom.element("section", {
    className: `content-card calendar-card calendar-palette-${calendarTab}`,
    children: [Dom.element(SectionArt, {
      kind: "calendar"
    }), Dom.element("div", {
      className: `calendar-head calendar-head-${calendarTab}`,
      children: [Dom.element("div", {
        className: "calendar-title-row",
        children: [Dom.element("h3", {
          children: tr('تقویم ما', 'Our Calendar')
        }), Dom.element("button", {
          type: "button",
          className: 'calendar-today-button' + (selectedCalendarDate === todayCalendarKey ? ' is-today' : ''),
          onClick: jumpToToday,
          "aria-label": tr('پرش به امروز', 'Jump to today'),
          title: tr('پرش به امروز', 'Jump to today'),
          children: ["\uD83D\uDCCD ", tr('امروز', 'Today')]
        }), Dom.element("div", {
          className: "calendar-mode-switch",
          role: "group",
          "aria-label": tr('مبنای تقویم', 'Calendar system'),
          children: [Dom.element("button", {
            type: "button",
            className: calendarMode === 'persian' ? 'active' : '',
            "aria-pressed": calendarMode === 'persian',
            onClick: () => changeCalendarMode('persian'),
            children: "\u0634\u0645\u0633\u06CC"
          }), Dom.element("button", {
            type: "button",
            className: calendarMode === 'gregorian' ? 'active' : '',
            "aria-pressed": calendarMode === 'gregorian',
            onClick: () => changeCalendarMode('gregorian'),
            children: "\u0645\u06CC\u0644\u0627\u062F\u06CC"
          })]
        })]
      }), Dom.element("div", {
        className: "calendar-date-top",
        children: [Dom.element("button", {
          type: "button",
          className: "calendar-month-arrow",
          "aria-label": tr('ماه قبل', 'Previous month'),
          onClick: () => moveCalendarMonth(-1),
          children: Dom.element(ChevronRight, {
            size: 19,
            "aria-hidden": "true"
          })
        }), Dom.element("div", {
          className: "calendar-selected-date calendar-selected-date-top",
          children: [Dom.element("div", {
            className: "calendar-selected-head",
            children: [Dom.element("span", {
              className: "calendar-weekday-chip",
              children: calendarTab === 'work' && workOwner === 'Ramin' ? new Intl.DateTimeFormat('en-CA', {
                weekday: 'long',
                timeZone: 'America/Regina'
              }).format(selectedDateObj) : calendarMode === 'gregorian' ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-gregory-nu-latn' : 'en-CA-u-ca-gregory', {
                weekday: 'long'
              }).format(selectedDateObj) : persianDate(selectedDateObj, {
                weekday: 'long'
              })
            }), Dom.element("strong", {
              children: calendarTab === 'work' && workOwner === 'Ramin' ? new Intl.DateTimeFormat('en-CA-u-ca-gregory', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                timeZone: 'America/Regina'
              }).format(selectedDateObj) : calendarMode === 'gregorian' ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-gregory-nu-latn' : 'en-CA-u-ca-gregory', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              }).format(selectedDateObj) : persianDate(selectedDateObj, {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })
            })]
          }), Dom.element("div", {
            className: "calendar-date-references",
            children: calendarTab === 'work' && workOwner === 'Ramin' || calendarMode === 'gregorian' ? Dom.element(Dom.group, {
              children: [Dom.element("span", {
                children: [Dom.element("b", {
                  children: tr('شمسی', 'Solar Hijri')
                }), persianDate(selectedDateObj, {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })]
              }), Dom.element("span", {
                children: [Dom.element("b", {
                  children: tr('قمری', 'Lunar')
                }), new Intl.DateTimeFormat('fa-IR-u-ca-islamic-umalqura', {
                  dateStyle: 'full'
                }).format(selectedDateObj)]
              })]
            }) : Dom.element(Dom.group, {
              children: [Dom.element("span", {
                children: [Dom.element("b", {
                  children: tr('قمری', 'Lunar')
                }), new Intl.DateTimeFormat('fa-IR-u-ca-islamic-umalqura', {
                  dateStyle: 'full'
                }).format(selectedDateObj)]
              }), Dom.element("span", {
                children: [Dom.element("b", {
                  children: tr('میلادی', 'Gregorian')
                }), new Intl.DateTimeFormat('en-US-u-ca-gregory', {
                  dateStyle: 'full',
                  timeZone: calendarTab === 'work' && workOwner === 'Kimia' ? 'Asia/Tehran' : 'Asia/Tehran'
                }).format(selectedDateObj)]
              })]
            })
          })]
        }), Dom.element("button", {
          type: "button",
          className: "calendar-month-arrow",
          "aria-label": tr('ماه بعد', 'Next month'),
          onClick: () => moveCalendarMonth(1),
          children: Dom.element(ChevronLeft, {
            size: 19,
            "aria-hidden": "true"
          })
        })]
      }), Dom.element("div", {
        className: "calendar-tabs calendar-tabs-top",
        role: "tablist",
        "aria-label": tr('انتخاب تقویم', 'Choose calendar'),
        children: [Dom.element("button", {
          type: "button",
          role: "tab",
          "aria-selected": calendarTab === 'events',
          className: calendarTab === 'events' ? 'active' : '',
          onClick: () => setCalendarTab('events'),
          children: [Dom.element(CalendarDays, {
            size: 17
          }), Dom.element("span", {
            children: tr('رویداد دونفره', 'Couple events')
          })]
        }), Dom.element("button", {
          type: "button",
          role: "tab",
          "aria-selected": calendarTab === 'period',
          className: calendarTab === 'period' ? 'active' : '',
          onClick: () => setCalendarTab('period'),
          children: [Dom.element(HeartPulse, {
            size: 17
          }), Dom.element("span", {
            children: tr('پریود و PMS', 'Period & PMS')
          })]
        }), Dom.element("button", {
          type: "button",
          role: "tab",
          "aria-selected": calendarTab === 'work',
          className: calendarTab === 'work' ? 'active' : '',
          onClick: () => setCalendarTab('work'),
          children: [Dom.element(BriefcaseBusiness, {
            size: 17
          }), Dom.element("span", {
            children: tr('کار و جلسه', 'Work & meetings')
          })]
        })]
      })]
    }), Dom.element("div", {
      className: "calendar-weekdays",
      dir: calendarMode === 'persian' ? 'rtl' : 'ltr',
      ...calendarSwipeHandlers,
      children: (calendarMode === 'persian' ? ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']).map((day, index) => Dom.element("span", {
        children: day
      }, index))
    }), Dom.element("div", {
      className: "calendar-grid",
      dir: calendarMode === 'persian' ? 'rtl' : 'ltr',
      ...calendarSwipeHandlers,
      children: [Array.from({
        length: monthCells.offset
      }, (_, index) => Dom.element("span", {
        className: "calendar-blank"
      }, 'blank-' + index)), monthCells.days.map(day => {
        var _data$events, _data$workEvents;
        const iso = localDateKey(day),
          selected = iso === selectedCalendarDate,
          isToday = iso === todayCalendarKey,
          hasEvents = calendarTab === 'events' && ((_data$events = data.events) !== null && _data$events !== void 0 ? _data$events : []).some(event => eventLocalDate(event) === iso),
          hasWork = calendarTab === 'work' && ((_data$workEvents = data.workEvents) !== null && _data$workEvents !== void 0 ? _data$workEvents : []).some(event => !!workOccurrence(event, iso));
        const isPeriod = calendarTab === 'period' && displayPeriodCycles.some(cycle => dayBetween(iso, cycle.startDate, cycle.endDate));
        const isPms = calendarTab === 'period' && !isPeriod && displayPeriodCycles.some(cycle => dayBetween(iso, addDateDays(cycle.startDate, -cycle.pmsDays), addDateDays(cycle.startDate, -1)));
        const isForecast = calendarTab === 'period' && !isPeriod && forecastAfterLatest && !!forecastEnd && dayBetween(iso, forecastStart, forecastEnd);
        const isForecastPms = calendarTab === 'period' && !isPeriod && !isPms && forecastAfterLatest && !!latestCycle && dayBetween(iso, addDateDays(forecastStart, -latestCycle.pmsDays), addDateDays(forecastStart, -1));
        const isOvulation = calendarTab === 'period' && ovulationVisible && !isPeriod && !isPms && !isForecast && !isForecastPms && ovulationWindowList.some(window => dayBetween(iso, window.start, window.end));
        const classes = ['calendar-day', selected ? 'selected' : '', isToday ? 'is-today' : '', hasWork ? 'has-work' : '', isPeriod || isForecast ? 'cycle-period-day' : '', isPms || isForecastPms ? 'cycle-pms-day' : '', isOvulation ? 'cycle-ovulation-day' : ''].filter(Boolean).join(' ');
        return Dom.element("button", {
          type: "button",
          className: classes,
          onClick: () => setSelectedCalendarDate(iso),
          "aria-current": isToday ? 'date' : undefined,
          "aria-label": new Intl.DateTimeFormat(calendarMode === 'persian' ? 'fa-IR-u-ca-persian' : language === 'fa' ? 'fa-IR-u-ca-gregory-nu-latn' : 'en-US-u-ca-gregory', {
            dateStyle: 'full'
          }).format(day),
          children: [Dom.element("strong", {
            children: calendarMode === 'persian' ? persianDate(day, {
              day: 'numeric'
            }) : new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-gregory-nu-latn' : 'en-US-u-ca-gregory', {
              day: 'numeric'
            }).format(day)
          }), Dom.element("span", {
            className: "calendar-secondary-date",
            children: calendarMode === 'persian' ? new Intl.DateTimeFormat('en-US-u-ca-gregory', {
              day: 'numeric'
            }).format(day) : persianDate(day, {
              day: 'numeric'
            })
          }), Dom.element("span", {
            className: "calendar-day-dots",
            children: [(isPeriod || isForecast) && Dom.element("i", {
              className: "dot-period"
            }), (isPms || isForecastPms) && Dom.element("i", {
              className: "dot-pms"
            }), isOvulation && Dom.element(OvulationHeart, {}), hasEvents && Dom.element("i", {
              className: "dot-event"
            }), hasWork && Dom.element("i", {
              className: "dot-work"
            })]
          })]
        }, iso);
      })]
    }), Dom.element("div", {
      className: "calendar-legend",
      children: [Dom.element("span", {
        className: "legend-today",
        children: [Dom.element("i", {
          className: "dot-today"
        }), " ", tr('امروز', 'Today')]
      }), calendarTab === 'events' ? Dom.element("span", {
        children: [Dom.element("i", {
          className: "dot-event"
        }), " ", tr('رویداد', 'Event')]
      }) : calendarTab === 'work' ? Dom.element("span", {
        children: [Dom.element("i", {
          className: "dot-work"
        }), " ", tr('کار/جلسه', 'Work')]
      }) : displayPeriodCycles.length ? Dom.element(Dom.group, {
        children: [Dom.element("span", {
          children: [Dom.element("i", {
            className: "dot-period"
          }), " ", tr('پریود', 'Period')]
        }), ovulationVisible && Dom.element("span", {
          children: [Dom.element(OvulationHeart, {}), " ", tr('تخمک‌گذاری', 'Ovulation')]
        }), Dom.element("span", {
          children: [Dom.element("i", {
            className: "dot-pms"
          }), " PMS"]
        })]
      }) : ovulationVisible ? Dom.element("span", {
        children: [Dom.element(OvulationHeart, {}), " ", tr('تخمک‌گذاری', 'Ovulation')]
      }) : null]
    }), calendarTab === 'period' && displayPeriodCycles.length > 0 && Dom.element("div", {
      className: "period-phase-map period-phase-under-calendar",
      "aria-label": tr('نقشه‌ی فازهای چرخه', 'Cycle phase map'),
      children: [Dom.element("div", {
        className: "period-phase-bar",
        dir: "ltr",
        children: [periodPhaseSegments.map(segment => Dom.element("span", {
          className: 'period-phase-segment ' + segment.key,
          style: {
            width: segment.percent + '%'
          }
        }, segment.id)), periodMarkerPercent !== null && Dom.element("i", {
          className: "period-phase-marker",
          style: {
            left: periodMarkerPercent + '%'
          },
          "aria-hidden": "true"
        })]
      }), Dom.element("div", {
        className: "period-phase-legend",
        children: [Dom.element("span", {
          children: [Dom.element("i", {
            className: "legend-period"
          }), tr('پریود', 'Period'), " \xB7 ", periodNumberText(periodPhaseSegments[0].days), " ", tr('روز', 'days')]
        }), ovulationVisible && Dom.element("span", {
          children: [Dom.element(OvulationHeart, {}), tr('تخمک‌گذاری', 'Ovulation'), " \xB7 ", tr('تخمینی', 'estimated')]
        }), Dom.element("span", {
          children: [Dom.element("i", {
            className: "legend-calm"
          }), tr('روزهای عادی', 'Calm days'), " \xB7 ", periodNumberText(calmSegmentDays), " ", tr('روز', 'days')]
        }), Dom.element("span", {
          children: [Dom.element("i", {
            className: "legend-pms"
          }), "PMS \xB7 ", periodNumberText(periodPhaseSegments[periodPhaseSegments.length - 1].days), " ", tr('روز', 'days')]
        })]
      })]
    }), calendarTab === 'events' && Dom.element("div", {
      className: "calendar-tab-panel",
      role: "tabpanel",
      children: [Dom.element(SectionArt, {
        kind: "special",
        className: "section-art-special"
      }), Dom.element("div", {
        className: "calendar-occasions",
        children: [Dom.element("b", {
          children: tr('روزهای خاص ما', 'Our Special Days')
        }), selectedOccasions.length ? selectedOccasions.map((occasion, index) => Dom.element("span", {
          children: ["\u2727 ", occasion]
        }, index)) : Dom.element("small", {
          children: tr('روز خاصی در فهرست داخلی برای این روز ثبت نشده.', 'No special day listed for this date.')
        })]
      }), Dom.element("button", {
        type: "button",
        className: 'collapsible-form-button event-form-open-button' + (eventFormOpen ? ' is-open' : ''),
        "aria-expanded": eventFormOpen,
        "aria-controls": "calendar-event-form",
        onClick: () => setEventFormOpen(v => !v),
        children: [Dom.element(Plus, {
          size: 17
        }), eventEditingId ? tr('ویرایش رویداد', 'Edit event') : tr('ثبت رویداد تازه', 'Add a new event'), Dom.element("span", {
          className: "collapsible-form-chevron",
          "aria-hidden": "true",
          children: eventFormOpen ? '▴' : '▾'
        })]
      }), Dom.element("div", {
        className: 'collapsible-form' + (eventFormOpen ? ' is-open' : ''),
        "aria-hidden": !eventFormOpen,
        children: Dom.element("div", {
          className: "collapsible-form-inner",
          children: Dom.element("div", {
            className: "calendar-event-form",
            id: "calendar-event-form",
            dir: language === 'fa' ? 'rtl' : 'ltr',
            children: [Dom.element("h4", {
              children: eventEditingId ? tr('ویرایش رویداد', 'Edit event') : tr('ثبت رویداد تازه', 'Add a new event')
            }), Dom.element(DualDatePicker, {
              label: tr('تاریخ رویداد', 'Event date'),
              value: selectedCalendarDate,
              onChange: iso => {
                setSelectedCalendarDate(iso);
                setCalendarAnchor(dateFromKey(iso));
              },
              profile: profile,
              language: language,
              accent: "calendar"
            }), Dom.element("label", {
              children: [tr('عنوان رویداد', 'Event title'), Dom.element("input", {
                value: eventTitle,
                onChange: event => setEventTitle(event.target.value),
                onKeyDown: event => {
                  if (event.key === 'Enter') addCalendarEvent();
                },
                placeholder: tr('عنوان؛ تولد، سالگرد، قرار دونفره…', 'Title: birthday, anniversary, date…')
              })]
            }), Dom.element("label", {
              children: [tr('توضیحات (اختیاری)', 'Note (optional)'), Dom.element("textarea", {
                value: eventNote,
                onChange: event => setEventNote(event.target.value),
                placeholder: tr('توضیحات کوتاه (اختیاری)', 'Short note (optional)')
              })]
            }), Dom.element("button", {
              type: "button",
              className: "primary-button event-save-button",
              onClick: addCalendarEvent,
              disabled: !eventTitle.trim(),
              children: [Dom.element(Plus, {
                size: 16
              }), eventEditingId ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت رویداد', 'Save event')]
            }), eventEditingId && Dom.element("button", {
              type: "button",
              className: "event-cancel-form",
              onClick: resetEventForm,
              children: tr('لغو ویرایش', 'Cancel edit')
            })]
          })
        })
      }), Dom.element("div", {
        className: "calendar-events",
        children: [Dom.element("h4", {
          children: [tr('رویدادهای این روز', 'Events on this day'), " ", Dom.element("span", {
            children: selectedEvents.length
          })]
        }), selectedEvents.length ? selectedEvents.map(event => Dom.element("article", {
          className: "calendar-event",
          children: [Dom.element("span", {
            className: "event-dot",
            children: "\u2661"
          }), Dom.element("div", {
            children: [Dom.element("strong", {
              children: event.title
            }), event.note && Dom.element("small", {
              children: event.note
            })]
          }), Dom.element(OverflowMenu, {
            id: 'event-menu-' + event.id,
            label: tr('گزینه‌های رویداد', 'Event options'),
            wrapClassName: "event-menu-wrap",
            buttonClassName: "event-menu-button",
            iconSize: 17,
            children: close => Dom.element(Dom.group, {
              children: [Dom.element("button", {
                type: "button",
                role: "menuitem",
                onClick: () => {
                  close();
                  startEditCalendarEvent(event);
                },
                children: [Dom.element(Pencil, {
                  size: 14
                }), tr('ویرایش', 'Edit')]
              }), Dom.element("button", {
                type: "button",
                role: "menuitem",
                className: "menu-danger",
                onClick: () => {
                  close();
                  if (window.confirm(tr('این رویداد حذف شود؟', 'Delete this event?'))) deleteCalendarEvent(event.id);
                },
                children: [Dom.element(Trash2, {
                  size: 14
                }), tr('حذف', 'Delete')]
              })]
            })
          })]
        }, event.id)) : Dom.element("p", {
          className: "muted",
          children: tr('برای این روز هنوز رویدادی ثبت نشده.', 'No events saved for this day yet.')
        })]
      }), Dom.element("div", {
        className: "calendar-all-events",
        children: [Dom.element("h4", {
          children: tr('همهٔ رویدادها', 'All events')
        }), ((_data$events2 = data.events) !== null && _data$events2 !== void 0 ? _data$events2 : []).length ? [...((_data$events3 = data.events) !== null && _data$events3 !== void 0 ? _data$events3 : [])].sort((a, b) => a.date.localeCompare(b.date)).map(event => Dom.element("button", {
          type: "button",
          onClick: () => {
            const day = eventLocalDate(event);
            setSelectedCalendarDate(day);
            setCalendarAnchor(dateFromKey(day));
          },
          children: [Dom.element("strong", {
            children: event.title
          }), Dom.element("span", {
            children: calendarMode === 'persian' ? persianDate(dateFromKey(eventLocalDate(event)), {
              dateStyle: 'medium'
            }) : new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR-u-ca-gregory-nu-latn' : 'en-CA-u-ca-gregory', {
              dateStyle: 'medium'
            }).format(dateFromKey(eventLocalDate(event)))
          })]
        }, event.id)) : Dom.element("p", {
          className: "muted",
          children: tr('رویدادی ثبت نشده است.', 'No events yet.')
        })]
      })]
    }), calendarTab === 'period' && Dom.element("div", {
      className: "calendar-tab-panel",
      role: "tabpanel",
      children: Dom.element("section", {
        className: "cycle-tracker",
        "aria-label": tr('ردیاب قاعدگی و PMS', 'Period and PMS tracker'),
        children: [Dom.element("div", {
          className: "cycle-heading",
          children: Dom.element("div", {
            children: [Dom.element("span", {
              className: "cycle-icon",
              children: Dom.element(HeartPulse, {
                size: 20
              })
            }), Dom.element("div", {
              children: [Dom.element("h3", {
                children: tr('چرخه قاعدگی و PMS', 'Period & PMS tracker')
              }), Dom.element("p", {
                children: isKimia ? tr('فقط روی گوشی تو', 'Only on your phone') : tr('نمایش فقط‌خواندنی', 'Read-only view')
              })]
            })]
          })
        }), isKimia && repairTodayStart && Dom.element("div", {
          className: "period-repair-card",
          role: "alert",
          children: [Dom.element("b", {
            children: tr('شروع پریود امروز ثبت شده؛ اگر اشتباهی زده‌ای، همین‌جا درستش کن 🌸', 'A period start is saved for today; if that was an accidental tap, fix it right here 🌸')
          }), repairTodayStart.kind === 'remove' ? Dom.element("button", {
            type: "button",
            className: "primary-button",
            onClick: removeAccidentalStart,
            children: tr('حذف شروع اشتباهی امروز', 'Remove today’s accidental start')
          }) : Dom.element("button", {
            type: "button",
            className: "primary-button",
            onClick: () => startEditPeriodCycle(repairTodayStart.cycle),
            children: tr('اصلاح تاریخ‌های این دوره', 'Fix this period’s dates')
          })]
        }), isKimia && Dom.element("div", {
          className: "period-status-cards",
          children: [Dom.element("div", {
            className: "period-status-card is-phase",
            children: [Dom.element("span", {
              "aria-hidden": "true",
              children: "\uD83C\uDF38"
            }), Dom.element("div", {
              children: [Dom.element("small", {
                children: tr('وضعیت امروز', 'Today')
              }), Dom.element("strong", {
                children: [todayIsOvulation && carePhaseInfo.phase === 'none' ? tr('بازه‌ی تخمک‌گذاری', 'Ovulation window') : carePhaseLabel(carePhaseInfo.phase, language), carePhaseInfo.predicted ? tr(' · پیش‌بینی', ' · estimated') : '']
              })]
            })]
          }), Dom.element("div", {
            className: "period-status-card is-ovulation",
            children: [Dom.element("span", {
              "aria-hidden": "true",
              children: Dom.element(OvulationHeart, {
                size: 22
              })
            }), Dom.element("div", {
              children: [Dom.element("small", {
                children: tr('تخمک‌گذاری تخمینی', 'Estimated ovulation')
              }), Dom.element("strong", {
                children: !showOvulation ? tr('نمایش خاموش است', 'Display is off') : nextOvulation ? periodDateText(nextOvulation.start) + ' ' + tr('تا', 'to') + ' ' + periodDateText(nextOvulation.end) : tr('پس از ثبت ۲ دوره', 'After 2 periods')
              })]
            })]
          })]
        }), isKimia && Dom.element("button", {
          type: "button",
          className: "soft-button period-quick-start",
          onClick: () => correctActualStart(careToday),
          children: tr('امروز پریودم شروع شد 🌸', 'My period started today 🌸')
        }), isKimia && periodUndo && Dom.element("div", {
          className: "period-undo-bar",
          role: "status",
          children: [Dom.element("span", {
            children: tr('اگر اشتباهی ثبت شد، همین‌جا برگردان 🌸', 'If that was a mistake, undo it here 🌸')
          }), Dom.element("button", {
            type: "button",
            onClick: undoActualStart,
            children: tr('برگرداندن ثبت', 'Undo')
          })]
        }), Dom.element("div", {
          className: "care-card care-summary-card",
          children: [Dom.element("h4", {
            children: tr('کنارتم 💗', 'I’m here for you 💗')
          }), isKimia ? Dom.element(Dom.group, {
            children: [Dom.element("p", {
              children: carePhaseInfo.phase === 'none' ? tr('امروز خارج از بازه‌ی PMS و پریودی 🌸', 'Today you are outside your PMS and period window 🌸') : Dom.element(Dom.group, {
                children: [Dom.element("b", {
                  children: [carePhaseLabel(carePhaseInfo.phase, language), carePhaseInfo.predicted ? tr(' (پیش‌بینی)', ' (estimated)') : '']
                }), " \u2014 ", careMessageForKimia(carePhaseInfo.phase, language, careDaySeed)]
              })
            }), Dom.element("div", {
              className: "care-summary-grid",
              children: [Dom.element("div", {
                children: [Dom.element("small", {
                  children: tr('وضعیت امروز', 'Today')
                }), Dom.element("strong", {
                  children: [carePhaseLabel(carePhaseInfo.phase, language), carePhaseInfo.predicted ? tr(' · پیش‌بینی', ' · estimated') : '']
                })]
              }), Dom.element("div", {
                children: [Dom.element("small", {
                  children: tr('شروع احتمالی بعدی', 'Next estimated start')
                }), Dom.element("strong", {
                  children: forecastStart ? language === 'fa' ? jalaliDateLabel(forecastStart) : dateLabel(forecastStart, 'en') : tr('پس از ثبت ۲ دوره', 'After 2 periods')
                }), forecastStart && forecastEnd && Dom.element("span", {
                  children: [tr('تا ', 'to '), language === 'fa' ? jalaliDateLabel(forecastEnd) : dateLabel(forecastEnd, 'en')]
                })]
              }), Dom.element("div", {
                children: [Dom.element("small", {
                  children: tr('میانگین طول چرخه', 'Average cycle')
                }), Dom.element("strong", {
                  children: averageCycleLength ? averageCycleLength.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-CA') + ' ' + tr('روز', 'days') : tr('پس از ۲ شروع', 'After 2 starts')
                })]
              })]
            }), renderCareIdeas()]
          }) : Dom.element(Dom.group, {
            children: [careShare !== null && careShare !== void 0 && careShare.shareCycle && careShare.phase !== 'none' ? Dom.element(Dom.group, {
              children: [Dom.element("p", {
                children: Dom.element("b", {
                  children: [carePhaseLabel(careShare.phase, language), careShare.predicted ? tr(' (پیش‌بینی)', ' (estimated)') : '']
                })
              }), Dom.element("p", {
                children: careMessage(careShare.phase, language, careDaySeed)
              })]
            }) : Dom.element("p", {
              children: tr('هنوز اجازه‌ی نمایش وضعیت داده نشده؛ یک احوال‌پرسی عاشقانه همیشه قشنگ است 💗', 'Cycle sharing is not enabled yet; a loving check-in is always beautiful 💗')
            }), (careShare === null || careShare === void 0 ? void 0 : careShare.shareMood) && careShare.log && careShare.log.date === careToday && Dom.element("div", {
              className: "care-log-summary",
              children: [Dom.element("b", {
                children: tr(("حال امروز "+(globalThis.Couple?.woman??'زن')+" 🩷"), ((globalThis.Couple?.woman??'Woman')+" today 🩷"))
              }), careLogFeelings(careShare.log).length > 0 && Dom.element("div", {
                children: careLogFeelings(careShare.log).join('، ')
              }), careShare.log.energy && Dom.element("div", {
                children: [tr('انرژی: ', 'Energy: '), careShare.log.energy]
              }), careLogHelps(careShare.log).length > 0 && Dom.element("div", {
                children: [tr('به او انرژی می‌دهد: ', 'Energizes her: '), careLogHelps(careShare.log).join('، ')]
              }), (((_careShare$log$needs = careShare.log.needs) === null || _careShare$log$needs === void 0 ? void 0 : _careShare$log$needs.length) || careShare.log.wish) && Dom.element("div", {
                children: [tr('امروز لازم دارد: ', 'Today she needs: '), [...((_careShare$log$needs2 = careShare.log.needs) !== null && _careShare$log$needs2 !== void 0 ? _careShare$log$needs2 : []), careShare.log.wish].filter(Boolean).join('، ')]
              })]
            }), renderCareIdeas(), Dom.element("div", {
              className: "care-actions",
              children: Dom.element("button", {
                type: "button",
                className: "primary-button",
                onClick: () => {
                  var _navigator$clipboard;
                  const msg = tr(((globalThis.Couple?.woman??'زن')+" جان، کنارتم 💗 "), ((globalThis.Couple?.woman??'Woman')+", I’m here for you 💗 ")) + careMessage(careShare !== null && careShare !== void 0 && careShare.shareCycle ? careShare.phase : 'none', language, careDaySeed);
                  setPreparedPeriodMessage(msg);
                  void ((_navigator$clipboard = navigator.clipboard) === null || _navigator$clipboard === void 0 ? void 0 : _navigator$clipboard.writeText(msg).catch(() => undefined));
                },
                children: tr(("کپی پیام برای "+(globalThis.Couple?.woman??'زن')), ("Copy message for "+(globalThis.Couple?.woman??'Woman')))
              })
            }), Dom.element("div", {
              className: "cycle-gentle-message ramin-support-action",
              children: [Dom.element("span", {
                children: "\uD83D\uDC97"
              }), Dom.element("button", {
                type: "button",
                onClick: prepareSupportiveMessage,
                children: [Dom.element(MessageCircle, {
                  size: 16
                }), tr(("آماده کردن پیام حمایتی برای "+(globalThis.Couple?.woman??'زن')), ("Prepare a supportive message for "+(globalThis.Couple?.woman??'Woman')))]
              })]
            }), preparedPeriodMessage && Dom.element("div", {
              className: "period-message-preview",
              children: [Dom.element("p", {
                children: preparedPeriodMessage
              }), Dom.element("button", {
                type: "button",
                onClick: () => {
                  var _navigator$clipboard2;
                  return void ((_navigator$clipboard2 = navigator.clipboard) === null || _navigator$clipboard2 === void 0 ? void 0 : _navigator$clipboard2.writeText(preparedPeriodMessage));
                },
                children: [Dom.element(Copy, {
                  size: 15
                }), tr('کپی پیام', 'Copy message')]
              })]
            })]
          }), careNotice && Dom.element("p", {
            role: "status",
            children: careNotice
          })]
        }), !isKimia && ovulationVisible && Dom.element("div", {
          className: "period-status-cards",
          children: Dom.element("div", {
            className: "period-status-card is-ovulation",
            children: [Dom.element("span", {
              "aria-hidden": "true",
              children: Dom.element(OvulationHeart, {
                size: 22
              })
            }), Dom.element("div", {
              children: [Dom.element("small", {
                children: tr(("تخمک‌گذاری تخمینی "+(globalThis.Couple?.woman??'زن')), ((globalThis.Couple?.woman??'Woman')+"’s estimated ovulation"))
              }), Dom.element("strong", {
                children: todayIsOvulation ? tr('امروز در بازه‌ی تخمینی است', 'Today is in the estimated window') : nextOvulation ? periodDateText(nextOvulation.start) + ' ' + tr('تا', 'to') + ' ' + periodDateText(nextOvulation.end) : tr('بازه‌ی تازه‌ای ثبت نشده', 'No upcoming window yet')
              })]
            })]
          })
        }), !isKimia && (careShare === null || careShare === void 0 ? void 0 : careShare.shareHistory) && renderPeriodHistory(false), isKimia && Dom.element(Dom.group, {
          children: [Dom.element("div", {
            className: "care-card care-log-link-card",
            children: [Dom.element("h4", {
              children: tr('ثبت حال امروز 💗', 'Today’s feelings 💗')
            }), Dom.element("p", {
              children: tr('خانه‌ی ثبت حالت حالا «حال دل ما» است؛ همان‌جا با همان انتخاب‌های امروزت ثبتش کن 🌸', 'Your daily feelings now live in Our Hearts, with the same selections 🌸')
            }), Dom.element("div", {
              className: "care-actions",
              children: Dom.element("button", {
                type: "button",
                className: "primary-button",
                onClick: () => {
                  setSection('mood');
                  window.setTimeout(() => {
                    var _document$getElementB;
                    return (_document$getElementB = document.getElementById('care-log-home')) === null || _document$getElementB === void 0 ? void 0 : _document$getElementB.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start'
                    });
                  }, 80);
                },
                children: tr('رفتن به ثبت حال در حال دل ما 💗', 'Open today’s feelings in Our Hearts 💗')
              })
            })]
          }), Dom.element("details", {
            className: "care-settings",
            children: [Dom.element("summary", {
              children: [Dom.element("span", {
                className: "care-settings-icon",
                children: Dom.element(Settings, {
                  size: 18
                })
              }), Dom.element("b", {
                children: tr('تنظیمات', 'Settings')
              }), Dom.element("span", {
                className: "care-settings-count",
                children: [[careShare === null || careShare === void 0 ? void 0 : careShare.shareCycle, careShare === null || careShare === void 0 ? void 0 : careShare.shareMood, careShare === null || careShare === void 0 ? void 0 : careShare.shareHistory, careShare === null || careShare === void 0 ? void 0 : careShare.shareOvulation].filter(Boolean).length.toLocaleString(language === 'fa' ? 'fa-IR' : 'en-CA'), " ", tr('از ۴ اجازه روشن است', 'of 4 permissions on')]
              }), Dom.element("span", {
                className: "care-settings-chevron",
                "aria-hidden": "true",
                children: "\u2304"
              })]
            }), Dom.element("div", {
              className: "care-toggles",
              children: [Dom.element("div", {
                className: "care-toggle",
                children: [Dom.element("div", {
                  children: [Dom.element("b", {
                    children: tr('نمایش تخمک‌گذاری', 'Show ovulation')
                  }), Dom.element("small", {
                    children: tr('بازه‌ی سبز روشن در نوار چرخه و تقویم؛ تخمینی و بر اساس ثبت‌های توست.', 'The light-green window in the cycle bar and calendar; an estimate from your records.')
                  })]
                }), Dom.element("button", {
                  type: "button",
                  role: "switch",
                  "aria-checked": showOvulation,
                  "aria-label": tr('نمایش تخمک‌گذاری', 'Show ovulation'),
                  className: "care-switch",
                  onClick: toggleOvulationDisplay
                })]
              }), Dom.element("div", {
                className: "care-toggle",
                children: [Dom.element("div", {
                  children: [Dom.element("b", {
                    children: tr(("نمایش تخمک‌گذاری به "+(globalThis.Couple?.man??'مرد')), ("Share ovulation with "+(globalThis.Couple?.man??'Man')))
                  }), Dom.element("small", {
                    children: tr(("فقط بازه‌ی سبز تخمینی در تقویم "+(globalThis.Couple?.man??'مرد')+"؛ جدا از بقیه‌ی اجازه‌ها و پیش‌فرض خاموش."), ("Only the estimated green window in "+(globalThis.Couple?.man??'Man')+"’s calendar; separate from the other permissions and off by default."))
                  })]
                }), Dom.element("button", {
                  type: "button",
                  role: "switch",
                  "aria-checked": !!(careShare !== null && careShare !== void 0 && careShare.shareOvulation),
                  "aria-label": tr(("نمایش تخمک‌گذاری به "+(globalThis.Couple?.man??'مرد')), ("Share ovulation with "+(globalThis.Couple?.man??'Man'))),
                  className: "care-switch",
                  onClick: () => publishCare({
                    shareOvulation: !(careShare !== null && careShare !== void 0 && careShare.shareOvulation),
                    ovulationWindows: !(careShare !== null && careShare !== void 0 && careShare.shareOvulation) ? ovulationWindows(sortedPeriodCycles, forecastStart).map(w => ({
                      start: w.start,
                      end: w.end
                    })) : undefined
                  })
                })]
              }), Dom.element("div", {
                className: "care-toggle",
                children: [Dom.element("div", {
                  children: [Dom.element("b", {
                    children: tr(("نمایش وضعیت چرخه به "+(globalThis.Couple?.man??'مرد')), ("Share cycle status with "+(globalThis.Couple?.man??'Man')))
                  }), Dom.element("small", {
                    children: tr('فقط فاز امروز؛ تاریخ‌ها روی گوشی تو می‌ماند.', 'Only today’s phase; dates stay on your phone.')
                  })]
                }), Dom.element("button", {
                  type: "button",
                  role: "switch",
                  "aria-checked": !!(careShare !== null && careShare !== void 0 && careShare.shareCycle),
                  "aria-label": tr(("نمایش وضعیت چرخه به "+(globalThis.Couple?.man??'مرد')), 'Share cycle status'),
                  className: "care-switch",
                  onClick: () => publishCare({
                    shareCycle: !(careShare !== null && careShare !== void 0 && careShare.shareCycle),
                    phase: carePhaseInfo.phase,
                    predicted: carePhaseInfo.predicted
                  })
                })]
              }), Dom.element("div", {
                className: "care-toggle",
                children: [Dom.element("div", {
                  children: [Dom.element("b", {
                    children: tr(("نمایش حال و چیزهای انرژی‌بخش به "+(globalThis.Couple?.man??'مرد')), ("Share feelings & energizers with "+(globalThis.Couple?.man??'Man')))
                  }), Dom.element("small", {
                    children: tr('فقط ثبت امروز، جدا از اجازه‌ی بالا.', 'Only today’s log, separate from the toggle above.')
                  })]
                }), Dom.element("button", {
                  type: "button",
                  role: "switch",
                  "aria-checked": !!(careShare !== null && careShare !== void 0 && careShare.shareMood),
                  "aria-label": tr(("نمایش حال به "+(globalThis.Couple?.man??'مرد')), 'Share feelings'),
                  className: "care-switch",
                  onClick: toggleShareMood
                })]
              }), Dom.element("div", {
                className: "care-toggle",
                children: [Dom.element("div", {
                  children: [Dom.element("b", {
                    children: tr(("نمایش تاریخچه‌ی دوره‌ها به "+(globalThis.Couple?.man??'مرد')), ("Share period history with "+(globalThis.Couple?.man??'Man')))
                  }), Dom.element("small", {
                    children: tr(("دوره‌های گذشته در تقویم "+(globalThis.Couple?.man??'مرد')+"؛ خاموش‌کردن نسخه‌ی اشتراکی را پاک می‌کند."), ("Past cycles in "+(globalThis.Couple?.man??'Man')+"’s calendar; turning it off removes the shared copy."))
                  })]
                }), Dom.element("button", {
                  type: "button",
                  role: "switch",
                  "aria-checked": !!(careShare !== null && careShare !== void 0 && careShare.shareHistory),
                  "aria-label": tr(("نمایش تاریخچه‌ی دوره‌ها به "+(globalThis.Couple?.man??'مرد')), 'Share period history'),
                  className: "care-switch",
                  onClick: () => publishCare({
                    shareHistory: !(careShare !== null && careShare !== void 0 && careShare.shareHistory),
                    history: !(careShare !== null && careShare !== void 0 && careShare.shareHistory) ? sortedPeriodCycles.map(c => ({
                      startDate: c.startDate,
                      endDate: c.endDate,
                      pmsDays: c.pmsDays
                    })) : undefined
                  })
                })]
              })]
            })]
          }), Dom.element("details", {
            className: "care-accordion period-entry-accordion",
            children: [Dom.element("summary", {
              children: [Dom.element("b", {
                children: tr('ثبت و اصلاح دوره 🌸', 'Log & correct a period 🌸')
              }), Dom.element("span", {
                className: "care-accordion-chevron",
                "aria-hidden": "true",
                children: "\u2304"
              })]
            }), Dom.element("div", {
              className: "care-accordion-body",
              children: [Dom.element("div", {
                className: "period-entry-tabs",
                role: "tablist",
                "aria-label": tr('نوع ثبت دوره', 'Period entry type'),
                children: [Dom.element("button", {
                  type: "button",
                  role: "tab",
                  "aria-selected": periodEntryTab === 'actual',
                  className: periodEntryTab === 'actual' ? 'active' : '',
                  onClick: () => {
                    setPeriodEntryTab('actual');
                    setPeriodEntryFeedback(null);
                  },
                  children: tr('شروع واقعی این دوره', 'Actual start')
                }), Dom.element("button", {
                  type: "button",
                  role: "tab",
                  "aria-selected": periodEntryTab === 'past',
                  className: periodEntryTab === 'past' ? 'active' : '',
                  onClick: () => {
                    setPeriodEntryTab('past');
                    setPeriodEntryFeedback(null);
                  },
                  children: tr('ثبت دوره‌ی گذشته', 'Log a past period')
                })]
              }), periodEntryTab === 'actual' ? Dom.element("div", {
                className: "period-entry-panel",
                role: "tabpanel",
                children: [Dom.element("div", {
                  className: "care-actions period-entry-actions",
                  children: Dom.element("button", {
                    type: "button",
                    className: "primary-button",
                    onClick: () => correctActualStart(careToday),
                    children: tr('امروز پریودم شروع شد 🌸', 'My period started today 🌸')
                  })
                }), Dom.element(DualDatePicker, {
                  label: tr('تاریخ واقعی شروع', 'Actual start date'),
                  value: actualStartInput,
                  onChange: setActualStartInput,
                  profile: profile,
                  language: language,
                  max: careToday,
                  allowClear: true,
                  accent: "period",
                  placeholder: tr('تاریخ را انتخاب کن', 'Choose a date')
                }), Dom.element("div", {
                  className: "care-actions period-entry-actions",
                  children: Dom.element("button", {
                    type: "button",
                    className: "soft-button",
                    disabled: !actualStartInput,
                    onClick: () => correctActualStart(actualStartInput),
                    children: tr('ثبت تاریخ واقعی', 'Save actual date')
                  })
                })]
              }) : Dom.element("div", {
                className: "period-entry-panel cycle-entry",
                role: "tabpanel",
                children: [Dom.element("div", {
                  className: "cycle-date-fields",
                  children: [Dom.element(DualDatePicker, {
                    label: tr('تاریخ شروع', 'Start date'),
                    value: periodStartInput,
                    onChange: setPeriodStartInput,
                    profile: profile,
                    language: language,
                    max: careToday,
                    allowClear: true,
                    accent: "period"
                  }), Dom.element(DualDatePicker, {
                    label: tr('تاریخ پایان', 'End date'),
                    value: periodEndInput,
                    onChange: setPeriodEndInput,
                    profile: profile,
                    language: language,
                    min: periodStartInput || undefined,
                    max: careToday,
                    allowClear: true,
                    accent: "period"
                  }), Dom.element("label", {
                    children: [tr('مدت PMS پیش از شروع (روز)', 'PMS days before start'), Dom.element("input", {
                      type: "number",
                      min: "0",
                      max: "14",
                      value: pmsDaysInput,
                      onChange: event => setPmsDaysInput(event.target.value)
                    })]
                  })]
                }), periodStartInput && periodEndInput && periodEndInput >= periodStartInput && Dom.element("p", {
                  className: "period-duration-preview",
                  children: [tr('مدت این دوره', 'This period lasts'), ": ", Dom.element("b", {
                    children: [periodNumberText(periodDuration({
                      startDate: periodStartInput,
                      endDate: periodEndInput
                    })), " ", tr('روز', 'days')]
                  })]
                }), Dom.element("button", {
                  type: "button",
                  className: "primary-button period-entry-save",
                  disabled: !periodStartInput || !periodEndInput,
                  onClick: savePeriodCycle,
                  children: [Dom.element(Plus, {
                    size: 16
                  }), tr('ذخیره دوره در تاریخچه', 'Save period to history')]
                })]
              }), periodEntryFeedback && Dom.element("p", {
                className: 'period-feedback ' + periodEntryFeedback.kind,
                role: "status",
                children: periodEntryFeedback.text
              })]
            })]
          }), Dom.element("details", {
            className: "care-accordion period-details-accordion",
            children: [Dom.element("summary", {
              children: [Dom.element("b", {
                children: tr('جزئیات چرخه و تاریخ انتخاب‌شده 🌷', 'Cycle details & selected date 🌷')
              }), Dom.element("span", {
                className: "care-accordion-chevron",
                "aria-hidden": "true",
                children: "\u2304"
              })]
            }), Dom.element("div", {
              className: "care-accordion-body period-details-body",
              children: [Dom.element("div", {
                className: 'period-selected-status ' + (selectedIsPeriod || selectedForecastPeriod ? 'is-period' : selectedIsPms || selectedForecastPms ? 'is-pms' : selectedIsOvulation ? 'is-ovulation' : 'is-calm'),
                children: [Dom.element("span", {
                  className: "period-selected-icon",
                  "aria-hidden": "true",
                  children: selectedIsPeriod || selectedForecastPeriod ? '🌸' : selectedIsPms || selectedForecastPms ? '🌷' : selectedIsOvulation ? Dom.element(OvulationHeart, {
                    size: 20
                  }) : '💗'
                }), Dom.element("div", {
                  children: [Dom.element("small", {
                    children: periodDateText(selectedCalendarDate)
                  }), Dom.element("strong", {
                    children: selectedIsPeriod ? tr('روزهای پریود', 'Period days') : selectedIsPms ? tr('روزهای PMS', 'PMS days') : selectedForecastPeriod ? tr('احتمال شروع پریود', 'Period may start around here') : selectedForecastPms ? tr('احتمال PMS', 'PMS may be around here') : selectedIsOvulation ? tr('بازه‌ی تخمینی تخمک‌گذاری', 'Estimated ovulation window') : tr('خارج از بازه‌ی ثبت‌شده', 'Outside tracked dates')
                  }), (selectedForecastPeriod || selectedForecastPms || selectedIsOvulation) && Dom.element("p", {
                    children: tr('تخمینی و قطعی نیست.', 'An estimate, not a certainty.')
                  })]
                })]
              }), Dom.element("div", {
                className: "period-stats-grid",
                children: [Dom.element("div", {
                  children: [Dom.element("small", {
                    children: tr('میانگین طول چرخه', 'Average cycle')
                  }), Dom.element("strong", {
                    children: averageCycleLength ? periodNumberText(averageCycleLength) + ' ' + tr('روز', 'days') : tr('پس از ۲ شروع', 'After 2 starts')
                  })]
                }), Dom.element("div", {
                  children: [Dom.element("small", {
                    children: tr('میانگین مدت پریود', 'Average period')
                  }), Dom.element("strong", {
                    children: periodStats.bleedLengths.length >= 2 && periodStats.averageBleedLength ? periodNumberText(periodStats.averageBleedLength) + ' ' + tr('روز', 'days') : tr('با ثبت بیشتر دقیق‌تر می‌شود', 'More records help')
                  })]
                }), Dom.element("div", {
                  children: [Dom.element("small", {
                    children: tr('دامنه‌ی معمول چرخه', 'Usual cycle range')
                  }), Dom.element("strong", {
                    children: periodStats.usualCycleRange ? periodNumberText(periodStats.usualCycleRange.min) + '–' + periodNumberText(periodStats.usualCycleRange.max) + ' ' + tr('روز', 'days') : tr('هنوز داده کافی نیست', 'Not enough data yet')
                  })]
                }), Dom.element("div", {
                  children: [Dom.element("small", {
                    children: tr('شروع احتمالی بعدی', 'Next likely start')
                  }), Dom.element("strong", {
                    children: periodStats.likelyStartWindow ? periodStats.likelyStartWindow.start === periodStats.likelyStartWindow.end ? periodDateText(periodStats.likelyStartWindow.start) : periodDateText(periodStats.likelyStartWindow.start) + ' ' + tr('تا', 'to') + ' ' + periodDateText(periodStats.likelyStartWindow.end) : tr('پس از ثبت ۲ دوره', 'After 2 periods')
                  })]
                })]
              }), Dom.element("p", {
                className: "period-estimate-note",
                children: tr('عددها تخمینی و بر اساس ثبت‌های توست 🌸', 'Estimates based on your records 🌸')
              }), selectedCyclePhase && Dom.element("div", {
                className: "cycle-gentle-message period-gentle-message",
                children: [Dom.element("span", {
                  children: selectedIsPeriod || selectedForecastPeriod ? '🌸' : selectedIsOvulation ? Dom.element(OvulationHeart, {
                    size: 18
                  }) : '🌷'
                }), Dom.element("p", {
                  children: [Dom.element("b", {
                    children: tr('کنارتم 💗', 'I’m here for you 💗')
                  }), " ", tr(((globalThis.Couple?.woman??'زن')+" این روزها بیشتر از همیشه به مهربانی تو نیاز دارد؛ به یک پیام، یک لبخند و حسِ «کنارتم»."), ("These days "+(globalThis.Couple?.woman??'Woman')+" needs your kindness more than ever; a message, a smile, and the feeling of “I’m here for you.”"))]
                }), Dom.element("button", {
                  type: "button",
                  onClick: preparePeriodMessage,
                  children: [Dom.element(MessageCircle, {
                    size: 16
                  }), tr(("آماده کردن پیام برای "+(globalThis.Couple?.man??'مرد')), ("Prepare a message for "+(globalThis.Couple?.man??'Man')))]
                })]
              }), preparedPeriodMessage && Dom.element("div", {
                className: "period-message-preview",
                children: [Dom.element("p", {
                  children: preparedPeriodMessage
                }), Dom.element("button", {
                  type: "button",
                  onClick: () => {
                    var _navigator$clipboard3;
                    return void ((_navigator$clipboard3 = navigator.clipboard) === null || _navigator$clipboard3 === void 0 ? void 0 : _navigator$clipboard3.writeText(preparedPeriodMessage));
                  },
                  children: [Dom.element(Copy, {
                    size: 15
                  }), tr('کپی پیام', 'Copy message')]
                })]
              })]
            })]
          }), renderPeriodHistory(true)]
        }), !isKimia && Dom.element("p", {
          className: "cycle-note",
          children: tr(("بدون اجازه‌ی جدا، تاریخچه فقط روی گوشی "+(globalThis.Couple?.woman??'زن')+" می‌ماند."), ("Without separate permission, history stays only on "+(globalThis.Couple?.woman??'Woman')+"’s phone."))
        })]
      })
    }), calendarTab === 'work' && Dom.element("div", {
      className: "calendar-tab-panel",
      role: "tabpanel",
      children: [Dom.element("button", {
        type: "button",
        className: 'work-form-open-button' + (workFormOpen ? ' is-open' : ''),
        "aria-expanded": workFormOpen,
        "aria-controls": "work-event-form",
        onClick: () => setWorkFormOpen(v => !v),
        children: [Dom.element(Plus, {
          size: 17
        }), workFormOpen ? tr('بستن فرم ثبت برنامه', 'Close schedule form') : tr('ثبت برنامه‌ی تازه', 'Add a new schedule'), Dom.element("span", {
          className: "work-form-chevron",
          "aria-hidden": "true",
          children: "\u25BE"
        })]
      }), Dom.element("div", {
        className: 'work-form-collapse' + (workFormOpen ? ' is-open' : ''),
        "aria-hidden": !workFormOpen,
        children: Dom.element("div", {
          className: "work-form-collapse-inner",
          children: Dom.element("div", {
            className: "work-event-form",
            id: "work-event-form",
            "data-owner": workOwner,
            dir: language === 'fa' ? 'rtl' : 'ltr',
            children: [Dom.element("h4", {
              children: workEditing ? tr('ویرایش جلسه', 'Edit meeting') : tr('ثبت کار یا جلسه', 'Add work or meeting')
            }), Dom.element(DualDatePicker, {
              label: tr('تاریخ کار یا جلسه', 'Work or meeting date'),
              value: selectedCalendarDate,
              onChange: iso => {
                setSelectedCalendarDate(iso);
                setCalendarAnchor(dateFromKey(iso));
              },
              profile: profile,
              language: language,
              accent: "work"
            }), Dom.element("label", {
              className: "work-zone-label",
              children: tr('ساعت را به وقت کدام شهر وارد می‌کنی؟', 'Which city time are you entering?')
            }), Dom.element("div", {
              className: "work-city-dropdown",
              children: [Dom.element("button", {
                type: "button",
                className: "work-city-toggle",
                "aria-expanded": cityMenuOpen,
                "aria-haspopup": "listbox",
                onClick: () => setCityMenuOpen(v => !v),
                children: [Dom.element("span", {
                  children: [workEntryZone === TEHRAN_TZ ? '🩷 ' : workEntryZone === REGINA_TZ ? '🩵 ' : '📍 ', cityLabel(workEntryZone, language)]
                }), Dom.element("span", {
                  className: "work-city-chevron",
                  "aria-hidden": "true",
                  children: cityMenuOpen ? '▴' : '▾'
                })]
              }), cityMenuOpen && Dom.element("div", {
                className: "work-city-panel",
                children: [Dom.element("div", {
                  className: "work-city-presets",
                  role: "listbox",
                  "aria-label": tr('شهرهای پرکاربرد', 'Common cities'),
                  children: CITY_PRESETS.map(c => Dom.element("button", {
                    type: "button",
                    role: "option",
                    "aria-selected": workEntryZone === c.tz,
                    className: workEntryZone === c.tz ? 'active' : '',
                    onClick: () => {
                      setWorkEntryZone(c.tz);
                      setCityMenuOpen(false);
                    },
                    children: [c.tz === TEHRAN_TZ ? '🩷 ' : c.tz === REGINA_TZ ? '🩵 ' : '', language === 'fa' ? c.fa : c.en, workEntryZone === c.tz ? ' ✓' : '']
                  }, c.tz))
                }), Dom.element("div", {
                  className: "work-zone-search",
                  children: [Dom.element("input", {
                    value: zoneSearch,
                    onChange: e => setZoneSearch(e.target.value),
                    placeholder: tr('شهر دیگری؟ جست‌وجو کن…', 'Another city? Search…'),
                    "aria-label": tr('جست‌وجوی شهر', 'Search city')
                  }), zoneSearch.trim() && Dom.element("div", {
                    className: "work-zone-results",
                    children: allTimeZones().filter(tz => (tz + ' ' + (CITY_FA[tz] || '')).toLowerCase().includes(zoneSearch.trim().toLowerCase())).slice(0, 8).map(tz => Dom.element("button", {
                      type: "button",
                      onClick: () => {
                        setWorkEntryZone(tz);
                        setZoneSearch('');
                        setCityMenuOpen(false);
                      },
                      children: [cityLabel(tz, language), " ", Dom.element("small", {
                        dir: "ltr",
                        children: tz
                      })]
                    }, tz))
                  })]
                })]
              })]
            }), Dom.element("p", {
              className: "work-zone-hint",
              children: tr('اصفهان و رجاینا خودکار حساب می‌شود.', 'Isfahan & Regina auto-calculated.')
            }), Dom.element("div", {
              className: "work-time-fields",
              children: [Dom.element("label", {
                children: [tr('ساعت شروع', 'Start time'), Dom.element(Time24Select, {
                  value: workStart,
                  onChange: setWorkStart,
                  language: language,
                  label: tr('ساعت شروع', 'Start time')
                })]
              }), Dom.element("label", {
                children: [tr('ساعت پایان', 'End time'), Dom.element(Time24Select, {
                  value: workEnd,
                  onChange: setWorkEnd,
                  language: language,
                  label: tr('ساعت پایان', 'End time')
                })]
              })]
            }), (() => {
              const st = localDateTimeToUtc(selectedCalendarDate, workStart, workEntryZone),
                en = localDateTimeToUtc(selectedCalendarDate, workEnd, workEntryZone),
                loc = language === 'fa' ? 'fa-IR' : 'en-CA';
              return Dom.element("div", {
                className: "work-dual-preview",
                "aria-live": "polite",
                children: [workEntryZone !== TEHRAN_TZ && workEntryZone !== REGINA_TZ && Dom.element("span", {
                  className: "dual-city",
                  children: ["\uD83D\uDCCD ", cityLabel(workEntryZone, language), Dom.element("b", {
                    dir: "ltr",
                    children: cityTimeRange(st, en, workEntryZone, loc)
                  }), Dom.element("small", {
                    children: dayShiftLabel(st, workEntryZone, selectedCalendarDate, language)
                  })]
                }), Dom.element("span", {
                  className: "dual-kimia",
                  children: ["\uD83E\uDE77 ", tr(((globalThis.Couple?.woman??'زن')+" · اصفهان"), ((globalThis.Couple?.woman??'Woman')+" · Isfahan")), Dom.element("b", {
                    dir: "ltr",
                    children: cityTimeRange(st, en, TEHRAN_TZ, loc)
                  }), Dom.element("small", {
                    children: dayShiftLabel(st, TEHRAN_TZ, selectedCalendarDate, language)
                  })]
                }), Dom.element("span", {
                  className: "dual-ramin",
                  children: ["\uD83E\uDE75 ", tr(((globalThis.Couple?.man??'مرد')+" · رجاینا"), ((globalThis.Couple?.man??'Man')+" · Regina")), Dom.element("b", {
                    dir: "ltr",
                    children: cityTimeRange(st, en, REGINA_TZ, loc)
                  }), Dom.element("small", {
                    children: dayShiftLabel(st, REGINA_TZ, selectedCalendarDate, language)
                  })]
                })]
              });
            })(), Dom.element("div", {
              className: "work-quick-chips",
              "aria-label": tr('انتخاب سریع نوع برنامه', 'Quick schedule type'),
              children: [Dom.element("button", {
                type: "button",
                onClick: () => setWorkNote(tr('جلسه', 'Meeting')),
                children: tr('جلسه', 'Meeting')
              }), Dom.element("button", {
                type: "button",
                onClick: () => setWorkNote(tr('کلاس', 'Class')),
                children: tr('کلاس', 'Class')
              }), Dom.element("button", {
                type: "button",
                onClick: () => setWorkNote(tr('شیفت کاری', 'Work shift')),
                children: tr('شیفت کاری', 'Work shift')
              }), Dom.element("button", {
                type: "button",
                onClick: () => setWorkNote(tr('کار شخصی', 'Personal task')),
                children: tr('کار شخصی', 'Personal task')
              })]
            }), Dom.element("label", {
              children: [tr('توضیح کوتاه', 'Short note'), Dom.element("input", {
                id: "work-note-input",
                value: workNote,
                onChange: event => setWorkNote(event.target.value),
                onKeyDown: event => {
                  if (event.key === 'Enter') addWorkEvent();
                },
                placeholder: tr('مثلاً جلسه، شیفت کاری، کلاس…', 'e.g. meeting, work shift, class…')
              })]
            }), (workEditing === null || workEditing === void 0 ? void 0 : workEditing.scope) !== 'one' && Dom.element("div", {
              className: "work-repeat-box",
              children: [Dom.element("button", {
                type: "button",
                className: 'work-repeat-toggle' + (workEditing || workRepeat ? ' active' : ''),
                "aria-pressed": !!workEditing || workRepeat,
                disabled: !!workEditing,
                onClick: () => {
                  const next = !workRepeat;
                  setWorkRepeat(next);
                  if (next) {
                    setWorkEndMode('none');
                    setWorkUntil('');
                    if (!workWeekdays.length) setWorkWeekdays([dateFromKey(selectedCalendarDate).getDay()]);
                  }
                },
                children: ["\uD83D\uDD01 ", tr('هر هفته تکرار شود', 'Repeat weekly')]
              }), (workEditing || workRepeat) && Dom.element(Dom.group, {
                children: [Dom.element("div", {
                  className: "work-weekday-chips",
                  role: "group",
                  "aria-label": tr('روزهای هفته', 'Weekdays'),
                  children: WEEKDAY_ORDER.map(day => Dom.element("button", {
                    type: "button",
                    "aria-pressed": workWeekdays.includes(day),
                    className: workWeekdays.includes(day) ? 'active' : '',
                    onClick: () => setWorkWeekdays(current => current.includes(day) ? current.filter(d => d !== day) : [...current, day]),
                    children: language === 'fa' ? WEEKDAY_FA[day] : WEEKDAY_EN[day].slice(0, 3)
                  }, day))
                }), Dom.element("div", {
                  className: "work-end-mode",
                  role: "group",
                  "aria-label": tr('پایان تکرار هفتگی', 'Weekly repeat end'),
                  children: [Dom.element("button", {
                    type: "button",
                    "aria-pressed": workEndMode === 'none',
                    className: workEndMode === 'none' ? 'active' : '',
                    onClick: () => {
                      setWorkEndMode('none');
                      setWorkUntil('');
                    },
                    children: tr('بدون پایان؛ همه‌ی ماه‌ها', 'No end; every month')
                  }), Dom.element("button", {
                    type: "button",
                    "aria-pressed": workEndMode === 'date',
                    className: workEndMode === 'date' ? 'active' : '',
                    onClick: () => setWorkEndMode('date'),
                    children: tr('تا تاریخ مشخص', 'Until a date')
                  })]
                }), workEndMode === 'date' && Dom.element(DualDatePicker, {
                  className: "work-until-label",
                  label: tr('تاریخ پایان تکرار', 'Repeat end date'),
                  value: workUntil,
                  onChange: setWorkUntil,
                  profile: profile,
                  language: language,
                  min: selectedCalendarDate,
                  allowClear: true,
                  accent: "work"
                }), Dom.element("p", {
                  className: "work-repeat-hint",
                  children: workEndMode === 'date' && workUntil ? tr('تا این تاریخ، هر هفته در روزهای انتخابی و در همه‌ی ماه‌های بین راه دیده می‌شود.', 'Shown every week on the selected days, in every month until this date.') : tr('بدون تاریخ پایان، در ماه‌های بعد هم هر هفته دیده می‌شود تا وقتی خودت حذفش کنی.', 'With no end date, it appears every week in later months too, until you delete it.')
                })]
              })]
            }), workEditing && Dom.element("p", {
              className: "work-editing-note",
              children: workEditing.scope === 'one' ? tr('در حال ویرایش فقط همین جلسه هستی؛ اگر تاریخش را جابه‌جا کنی، همان یک جلسه در تقویم جابه‌جا می‌شود و بقیه‌ی تکرارها سر جایشان می‌مانند.', 'Editing only this meeting; if you move its date, that one meeting moves on the calendar and the other repeats stay put.') : tr('در حال ویرایش همه‌ی تکرارهای این برنامه‌ی هفتگی هستی.', 'Editing all repeats of this weekly schedule.')
            }), Dom.element("button", {
              type: "button",
              className: "primary-button work-save-button",
              disabled: !workNote.trim() || workEnd <= workStart || (workRepeat || (workEditing === null || workEditing === void 0 ? void 0 : workEditing.scope) === 'all') && !workWeekdays.length || workEndMode === 'date' && !workUntil,
              onClick: addWorkEvent,
              children: [Dom.element(Plus, {
                size: 16
              }), workEditing ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت برنامه', 'Save schedule')]
            }), workEditing ? Dom.element("button", {
              type: "button",
              className: "work-cancel-edit",
              onClick: resetWorkForm,
              children: tr('لغو ویرایش', 'Cancel edit')
            }) : Dom.element("button", {
              type: "button",
              className: "work-cancel-edit",
              onClick: () => setWorkFormOpen(false),
              children: tr('بستن فرم', 'Close form')
            })]
          })
        })
      }), Dom.element("div", {
        className: "work-day-segments",
        role: "tablist",
        "aria-label": tr('برنامه‌ها یا کارهای روزانه', 'Schedules or daily tasks'),
        children: [Dom.element("button", {
          type: "button",
          role: "tab",
          "aria-selected": workDayView === 'programs',
          className: 'work-day-segment' + (workDayView === 'programs' ? ' active' : ''),
          onClick: () => setWorkDayView('programs'),
          children: [tr('برنامه‌های این روز', 'Schedules for this day'), " \xB7 ", language === 'fa' ? selectedWorkEvents.length.toLocaleString('fa-IR') : selectedWorkEvents.length]
        }), Dom.element("button", {
          type: "button",
          role: "tab",
          "aria-selected": workDayView === 'tasks',
          className: 'work-day-segment' + (workDayView === 'tasks' ? ' active' : ''),
          onClick: () => setWorkDayView('tasks'),
          children: [tr('کارهای روزانه', 'Daily tasks'), dailyTaskCounts.total > 0 ? ` · ${language === 'fa' ? dailyTaskCounts.done.toLocaleString('fa-IR') : dailyTaskCounts.done} ${tr('از', 'of')} ${language === 'fa' ? dailyTaskCounts.total.toLocaleString('fa-IR') : dailyTaskCounts.total}` : '']
        })]
      }), Dom.element("div", {
        className: "work-day-tasks-panel",
        hidden: workDayView !== 'tasks',
        children: Dom.element(DailyTasksCard, {
          data: data,
          profile: profile,
          language: language,
          update: setData,
          variant: "calendar",
          date: selectedCalendarDate,
          hideHeader: true,
          onCountsChange: (done, total) => setDailyTaskCounts(prev => prev.done === done && prev.total === total ? prev : {
            done,
            total
          })
        })
      }), Dom.element("div", {
        className: "work-events-list",
        hidden: workDayView !== 'programs',
        children: [selectedWorkEvents.length ? selectedWorkEvents.map(item => {
          var _item$occurrenceDate;
          const zone = item.timeZone || (item.owner === 'Kimia' ? TEHRAN_TZ : REGINA_TZ);
          const st = item.startAt || localDateTimeToUtc(item.date, item.startTime, zone),
            en = item.endAt || localDateTimeToUtc(item.date, item.endTime, zone),
            loc = language === 'fa' ? 'fa-IR' : 'en-CA';
          const menuKey = item.id + '-' + ((_item$occurrenceDate = item.occurrenceDate) !== null && _item$occurrenceDate !== void 0 ? _item$occurrenceDate : item.date);
          return Dom.element("article", {
            className: "work-event-item work-event-item-compact",
            children: [Dom.element("div", {
              className: "work-event-main",
              children: [Dom.element("div", {
                className: "work-event-title-row",
                children: [Dom.element("span", {
                  className: "work-event-icon",
                  children: Dom.element(BriefcaseBusiness, {
                    size: 16
                  })
                }), Dom.element("strong", {
                  children: [item.owner === 'Kimia' ? '🩷 ' + tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : '🩵 ' + tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man')), " \xB7 ", item.note]
                })]
              }), item.occurrenceException && Dom.element("div", {
                className: "work-exception-strip",
                role: "note",
                children: item.occurrenceException.kind === 'moved' && item.occurrenceException.fromDate && item.occurrenceException.toDate ? Dom.element(Dom.group, {
                  children: [Dom.element("b", {
                    children: tr('استثنای این هفته:', 'This week’s exception:')
                  }), " ", language === 'fa' ? Dom.element(Dom.group, {
                    children: ["\u0628\u0647\u200C\u062C\u0627\u06CC ", WEEKDAY_FA[dateFromKey(item.occurrenceException.fromDate).getDay()], "\u060C ", WEEKDAY_FA[dateFromKey(item.occurrenceException.toDate).getDay()], " \u0628\u0631\u06AF\u0632\u0627\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F."]
                  }) : Dom.element(Dom.group, {
                    children: ["held on ", WEEKDAY_EN[dateFromKey(item.occurrenceException.toDate).getDay()], " instead of ", WEEKDAY_EN[dateFromKey(item.occurrenceException.fromDate).getDay()], "."]
                  })]
                }) : item.occurrenceException.kind === 'changed' ? Dom.element(Dom.group, {
                  children: [Dom.element("b", {
                    children: tr('استثنای این هفته:', 'This week’s exception:')
                  }), " ", tr('ساعت یا توضیح فقط همین جلسه تغییر کرده است.', 'only this meeting’s time or note changed.')]
                }) : Dom.element(Dom.group, {
                  children: [Dom.element("b", {
                    children: tr('استثنای این هفته', 'This week’s exception')
                  }), " ", tr('داخل همین برنامه‌ی ثابت نمایش داده می‌شود.', 'is shown inside this fixed program.')]
                })
              }), item.recurrence && Dom.element("small", {
                className: "work-recurring-badge",
                children: ["\uD83D\uDD01 ", tr('هر هفته', 'Weekly'), ": ", item.recurrence.weekdays.map(day => language === 'fa' ? WEEKDAY_FA[day] : WEEKDAY_EN[day].slice(0, 3)).join('، '), item.recurrence.until ? ` · ${tr('تا', 'until')} ${formatDualDate(item.recurrence.until, profile === 'Kimia' ? 'jalaali' : 'gregorian', language).primary}` : '']
              }), Dom.element("div", {
                className: "work-event-times",
                children: [Dom.element("div", {
                  className: "work-event-time dual-kimia",
                  children: [Dom.element("span", {
                    children: ["\uD83E\uDE77 ", tr('اصفهان', 'Isfahan')]
                  }), Dom.element("b", {
                    dir: "ltr",
                    children: cityTimeRange(st, en, TEHRAN_TZ, loc)
                  }), dayShiftLabel(st, TEHRAN_TZ, item.date, language) && Dom.element("small", {
                    children: dayShiftLabel(st, TEHRAN_TZ, item.date, language)
                  })]
                }), Dom.element("div", {
                  className: "work-event-time dual-ramin",
                  children: [Dom.element("span", {
                    children: ["\uD83E\uDE75 ", tr('رجاینا', 'Regina')]
                  }), Dom.element("b", {
                    dir: "ltr",
                    children: cityTimeRange(st, en, REGINA_TZ, loc)
                  }), dayShiftLabel(st, REGINA_TZ, item.date, language) && Dom.element("small", {
                    children: dayShiftLabel(st, REGINA_TZ, item.date, language)
                  })]
                })]
              }), zone !== TEHRAN_TZ && zone !== REGINA_TZ && Dom.element("small", {
                className: "work-event-third-zone",
                children: ["\uD83D\uDCCD ", cityLabel(zone, language), ": ", Dom.element("b", {
                  dir: "ltr",
                  children: cityTimeRange(st, en, zone, loc)
                }), dayShiftLabel(st, zone, item.date, language)]
              })]
            }), Dom.element(OverflowMenu, {
              id: 'work-' + menuKey,
              label: tr('گزینه‌های این جلسه‌ی کاری', 'Options for this work meeting'),
              wrapClassName: "work-event-menu-wrap",
              buttonClassName: "work-event-menu-button",
              onClose: () => setWorkMenuAction(null),
              children: close => Dom.element(Dom.group, {
                children: !item.recurrence ? Dom.element(Dom.group, {
                  children: [Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    onClick: () => {
                      close();
                      setWorkMenuAction(null);
                      startEditWork(item, 'all');
                    },
                    children: [Dom.element(Pencil, {
                      size: 16
                    }), tr('ویرایش', 'Edit')]
                  }), Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    className: "danger",
                    onClick: () => {
                      close();
                      setWorkMenuAction(null);
                      deleteWorkEvent(item, 'all');
                    },
                    children: [Dom.element(Trash2, {
                      size: 16
                    }), tr('حذف', 'Delete')]
                  })]
                }) : !workMenuAction ? Dom.element(Dom.group, {
                  children: [Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    onClick: () => setWorkMenuAction('edit'),
                    children: [Dom.element(Pencil, {
                      size: 16
                    }), tr('ویرایش', 'Edit')]
                  }), Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    className: "danger",
                    onClick: () => setWorkMenuAction('delete'),
                    children: [Dom.element(Trash2, {
                      size: 16
                    }), tr('حذف', 'Delete')]
                  })]
                }) : Dom.element(Dom.group, {
                  children: [Dom.element("span", {
                    className: "work-menu-scope-title",
                    children: workMenuAction === 'edit' ? tr('ویرایش کدام؟', 'Edit which?') : tr('حذف کدام؟', 'Delete which?')
                  }), Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    className: workMenuAction === 'delete' ? 'danger' : undefined,
                    onClick: () => {
                      const action = workMenuAction;
                      close();
                      setWorkMenuAction(null);
                      if (action === 'edit') startEditWork(item, 'one');else deleteWorkEvent(item, 'one');
                    },
                    children: tr('فقط همین جلسه', 'Only this meeting')
                  }), Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    className: workMenuAction === 'delete' ? 'danger' : undefined,
                    onClick: () => {
                      const action = workMenuAction;
                      close();
                      setWorkMenuAction(null);
                      if (action === 'edit') startEditWork(item, 'all');else deleteWorkEvent(item, 'all');
                    },
                    children: tr('همه‌ی تکرارها', 'All repeats')
                  }), Dom.element("button", {
                    type: "button",
                    role: "menuitem",
                    className: "work-menu-back",
                    onClick: () => setWorkMenuAction(null),
                    children: tr('بازگشت', 'Back')
                  })]
                })
              })
            })]
          }, menuKey);
        }) : Dom.element("p", {
          className: "muted",
          children: tr('برای این روز برنامه کاری ثبت نشده است.', 'No work or meetings saved for this day.')
        }), selectedMovedWorkEvents.map(item => {
          var _item$occurrenceExcep, _item$occurrenceExcep2;
          return Dom.element("p", {
            className: "work-moved-away-note",
            role: "note",
            children: ["\u21AA ", item.note, " \xB7 ", language === 'fa' ? Dom.element(Dom.group, {
              children: ["\u0627\u0633\u062A\u062B\u0646\u0627\u06CC \u0627\u06CC\u0646 \u0647\u0641\u062A\u0647: \u0628\u0647\u200C\u062C\u0627\u06CC ", WEEKDAY_FA[dateFromKey(item.date).getDay()], "\u060C ", (_item$occurrenceExcep = item.occurrenceException) !== null && _item$occurrenceExcep !== void 0 && _item$occurrenceExcep.toDate ? WEEKDAY_FA[dateFromKey(item.occurrenceException.toDate).getDay()] : '', " \u0628\u0631\u06AF\u0632\u0627\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F."]
            }) : Dom.element(Dom.group, {
              children: ["This week\u2019s exception: held on ", (_item$occurrenceExcep2 = item.occurrenceException) !== null && _item$occurrenceExcep2 !== void 0 && _item$occurrenceExcep2.toDate ? WEEKDAY_EN[dateFromKey(item.occurrenceException.toDate).getDay()] : '', " instead of ", WEEKDAY_EN[dateFromKey(item.date).getDay()], "."]
            })]
          }, 'moved-' + item.id + '-' + item.date);
        })]
      })]
    })]
  });
}

Object.assign(exports, { default: Screen })
})
