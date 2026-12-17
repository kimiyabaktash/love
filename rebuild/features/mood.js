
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

Kimia.define("tabs/mood/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = MoodTab;
var _lucideReact = get("icons");
var _SectionArt = _interopRequireDefault(get("components/SectionArt"));
var _model = get("tabs/mood/model");
var _helpers = get("app/helpers");
var _careSupport = get("tabs/calendar/care-support");
var _stateNormalize = get("lib/state-normalize");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function MoodTab(props) {
  const {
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
  } = (0, _model.useModel)(props);
  return (0, _jsxRuntime.jsxs)("section", {
    className: "content-card mood-dashboard",
    children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
      kind: "mood"
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "mood-dashboard-heading",
      children: [(0, _jsxRuntime.jsxs)("div", {
        children: [(0, _jsxRuntime.jsx)("h3", {
          children: tr('حال دل ما', 'Our Hearts')
        }), (0, _jsxRuntime.jsx)("p", {
          className: "muted",
          children: tr('سه نمای ساده و جدا برای حال شخصی و مشترک‌مان.', 'Three clear views for your personal and shared mood.')
        })]
      }), (0, _jsxRuntime.jsx)("span", {
        children: "\u2661"
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "mood-main-tabs",
      role: "tablist",
      "aria-label": tr('نمای حال', 'Mood views'),
      children: [(0, _jsxRuntime.jsx)("button", {
        type: "button",
        role: "tab",
        "aria-selected": moodTab === 'mine',
        className: 'mood-tab-mine mood-tab-' + profile.toLowerCase() + (moodTab === 'mine' ? ' active' : ''),
        onClick: () => setMoodTab('mine'),
        children: tr('حال من', 'My mood')
      }), (0, _jsxRuntime.jsx)("button", {
        type: "button",
        role: "tab",
        "aria-selected": moodTab === 'partner',
        className: 'mood-tab-partner mood-tab-' + (profile === 'Kimia' ? 'ramin' : 'kimia') + (moodTab === 'partner' ? ' active' : ''),
        onClick: () => setMoodTab('partner'),
        children: profile === 'Kimia' ? tr('حال رامین', 'Ramin’s mood') : tr('حال کیمیا', 'Kimia’s mood')
      }), (0, _jsxRuntime.jsx)("button", {
        type: "button",
        role: "tab",
        "aria-selected": moodTab === 'relationship',
        className: 'mood-tab-relationship' + (moodTab === 'relationship' ? ' active' : ''),
        onClick: () => setMoodTab('relationship'),
        children: tr('حال رابطه ما', 'Our relationship')
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "care-card",
      children: [(0, _jsxRuntime.jsx)("h4", {
        children: tr('کنارتم 💗', 'I’m here for you 💗')
      }), (0, _jsxRuntime.jsx)("p", {
        children: isKimia ? carePhaseInfo.phase === 'none' ? tr('امروز خارج از بازه‌ی PMS و پریودی؛ هر وقت خواستی حال و چیزهایی را که به تو انرژی می‌دهند در تقویم ثبت کن 🌸', 'You are outside your PMS and period window today; log how you feel and what energizes you in the calendar anytime 🌸') : (0, _careSupport.careMessageForKimia)(carePhaseInfo.phase, language, careDaySeed) : careShare !== null && careShare !== void 0 && careShare.shareCycle && careShare.phase !== 'none' ? tr('کیمیا این روزها بیشتر از همیشه به مهربانی تو نیاز دارد؛ به یک پیام، یک لبخند و حسِ «کنارتم».', 'These days Kimia needs your kindness more than ever; a message, a smile, and the feeling of “I’m here for you.”') : tr('وقتی کیمیا اجازه‌ی نمایش وضعیت چرخه‌اش را بدهد، پیام‌های عاشقانه‌ی «کنارتم» اینجا دیده می‌شود 💗', 'When Kimia allows sharing her cycle status, loving care messages will appear here 💗')
      }), (0, _jsxRuntime.jsx)("div", {
        className: "care-actions",
        children: (0, _jsxRuntime.jsx)("button", {
          type: "button",
          className: "primary-button care-write-button",
          onClick: () => {
            setSection('dates');
            setCalendarTab('period');
          },
          children: isKimia ? tr('برای رامین بنویسم 💗', 'Write for Ramin 💗') : tr('کارت کنارتم را ببینم 💗', 'See the care card 💗')
        })
      })]
    }), moodTab === 'mine' && (0, _jsxRuntime.jsxs)("div", {
      className: "mood-tab-panel",
      children: [(0, _jsxRuntime.jsx)("div", {
        className: "personal-mood-grid mood-top-grid",
        children: (() => {
          const owner = profile;
          const latest = moodRecords.filter(m => m.owner === owner).sort((a, b) => {
            var _b$createdAt, _a$createdAt;
            return String((_b$createdAt = b.createdAt) !== null && _b$createdAt !== void 0 ? _b$createdAt : '').localeCompare(String((_a$createdAt = a.createdAt) !== null && _a$createdAt !== void 0 ? _a$createdAt : ''));
          })[0];
          const todayKey = (0, _helpers.localDateKey)(new Date());
          const checkedToday = moodRecords.some(m => m.owner === owner && (0, _helpers.localDateKey)(new Date(m.createdAt)) === todayKey);
          const color = owner === 'Kimia' ? 'kimia' : 'ramin';
          return (0, _jsxRuntime.jsxs)("article", {
            className: 'personal-mood-card ' + color + ' mood-own-card',
            children: [(0, _jsxRuntime.jsxs)("div", {
              className: "personal-mood-head",
              children: [(0, _jsxRuntime.jsx)("span", {
                className: "person-dot"
              }), (0, _jsxRuntime.jsx)("strong", {
                children: tr('حال من', 'My mood')
              }), (0, _jsxRuntime.jsx)("small", {
                children: latest ? (0, _stateNormalize.formatMoodDate)(latest.createdAt, language) : tr('هنوز ثبت نشده', 'No check-in yet')
              })]
            }), (0, _jsxRuntime.jsx)("div", {
              className: "mood-current",
              children: latest ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                children: [(0, _jsxRuntime.jsx)("span", {
                  className: "mood-sticker mood-sticker-current",
                  children: latest.emoji
                }), (0, _jsxRuntime.jsxs)("div", {
                  children: [(0, _jsxRuntime.jsx)("b", {
                    children: (0, _helpers.moodDisplayLabel)(latest, language)
                  }), (0, _jsxRuntime.jsx)("small", {
                    children: latest.note || tr('بدون یادداشت', 'No note')
                  })]
                })]
              }) : (0, _jsxRuntime.jsx)("span", {
                className: "muted",
                children: tr('هنوز حالی ثبت نکرده‌ای.', 'You have not checked in yet.')
              })
            }), (0, _jsxRuntime.jsxs)("p", {
              className: "mood-multi-hint",
              children: [tr('یک یا چند حس را با هم انتخاب کن؛ با زدن دوباره حذف می‌شود.', 'Choose one or more feelings together; tap again to remove.'), " ", (moodLabels[owner] || []).length > 0 && (0, _jsxRuntime.jsxs)("b", {
                children: [(moodLabels[owner] || []).length, " ", tr('حس انتخاب شده', 'selected')]
              })]
            }), (0, _jsxRuntime.jsx)("div", {
              className: "mood-emoji-picker mood-category-grid",
              children: _stateNormalize.MOOD_OPTIONS.map(m => {
                const selected = (moodLabels[owner] || []).includes(m.label);
                return (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  className: selected ? 'selected' : '',
                  "aria-pressed": selected,
                  onClick: () => setMoodLabels(old => ({
                    ...old,
                    [owner]: selected ? (old[owner] || []).filter(label => label !== m.label) : [...(old[owner] || []), m.label]
                  })),
                  title: language === 'fa' ? m.label : m.en,
                  children: [(0, _jsxRuntime.jsx)("span", {
                    className: "mood-sticker",
                    children: m.emoji
                  }), (0, _jsxRuntime.jsx)("small", {
                    children: language === 'fa' ? m.label : m.en
                  }), selected && (0, _jsxRuntime.jsx)("span", {
                    className: "mood-selected-check",
                    "aria-hidden": "true",
                    children: "\u2713"
                  })]
                }, m.label);
              })
            }), (0, _jsxRuntime.jsxs)("label", {
              className: "mood-note-label",
              children: [tr('یادداشت کوتاه', 'Short note'), (0, _jsxRuntime.jsx)("textarea", {
                value: moodNotes[owner] || '',
                onChange: e => setMoodNotes(old => ({
                  ...old,
                  [owner]: e.target.value
                })),
                placeholder: tr('امروز چه خبر است؟', 'How are you feeling today?')
              })]
            }), (0, _jsxRuntime.jsxs)("button", {
              type: "button",
              className: 'primary-button mood-today-cta mood-cta-' + color,
              disabled: !(moodLabels[owner] || []).length,
              onClick: () => addMood(owner, moodLabels[owner] || []),
              children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
                size: 16
              }), checkedToday ? tr('ثبت حال جدید', 'Add another check-in') : tr('ثبت حال امروز', 'Check in today')]
            }), moodSavedNotice === owner && (0, _jsxRuntime.jsx)("p", {
              className: "mood-saved-feedback",
              role: "status",
              children: tr('حال شما ثبت شد و بلافاصله در تاریخچه نمایش داده شد.', 'Your mood is saved and has appeared in your history.')
            })]
          });
        })()
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "mood-history mood-history-compact",
        children: [(0, _jsxRuntime.jsxs)("div", {
          className: "mood-history-toolbar",
          children: [(0, _jsxRuntime.jsxs)("div", {
            children: [(0, _jsxRuntime.jsx)("h4", {
              children: tr('تاریخچه حال من', 'My mood history')
            }), (0, _jsxRuntime.jsxs)("small", {
              children: [moodRecords.filter(m => m.owner === profile).length, " ", tr('ثبت', 'entries')]
            })]
          }), (0, _jsxRuntime.jsxs)("div", {
            className: "mood-history-actions",
            children: [(0, _jsxRuntime.jsxs)("button", {
              type: "button",
              className: "soft-button mood-delete-selected",
              disabled: !selectedMoodIds.some(id => moodRecords.some(m => m.id === id && m.owner === profile)),
              onClick: deleteSelectedMoods,
              children: [tr('حذف انتخاب‌شده‌ها', 'Delete selected'), " (", selectedMoodIds.filter(id => moodRecords.some(m => m.id === id && m.owner === profile)).length, ")"]
            }), (0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "text-button mood-clear-all",
              disabled: !moodRecords.some(m => m.owner === profile),
              onClick: deleteOwnMoodHistory,
              children: tr('حذف همه', 'Delete all')
            })]
          })]
        }), moodRecords.filter(m => m.owner === profile).length === 0 ? (0, _jsxRuntime.jsx)("p", {
          className: "muted",
          children: tr('هنوز حالی ثبت نکرده‌ای.', 'No personal mood entries yet.')
        }) : (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
          children: [moodRecords.filter(m => m.owner === profile).slice().sort((a, b) => {
            var _b$createdAt2, _a$createdAt2;
            return String((_b$createdAt2 = b.createdAt) !== null && _b$createdAt2 !== void 0 ? _b$createdAt2 : '').localeCompare(String((_a$createdAt2 = a.createdAt) !== null && _a$createdAt2 !== void 0 ? _a$createdAt2 : ''));
          }).slice(0, showAllMoodHistory ? moodRecords.length : 4).map(m => (0, _jsxRuntime.jsxs)("div", {
            id: 'activity-mood-' + m.id,
            className: 'mood-history-row ' + (m.owner === 'Kimia' ? 'kimia' : 'ramin'),
            children: [(0, _jsxRuntime.jsx)("input", {
              className: "mood-history-select",
              type: "checkbox",
              "aria-label": tr('انتخاب برای حذف', 'Select for deletion'),
              checked: selectedMoodIds.includes(m.id),
              onChange: e => setSelectedMoodIds(current => e.target.checked ? [...current, m.id] : current.filter(id => id !== m.id))
            }), (0, _jsxRuntime.jsx)("span", {
              className: "mood-sticker mood-sticker-history",
              children: m.emoji
            }), (0, _jsxRuntime.jsxs)("div", {
              children: [(0, _jsxRuntime.jsx)("b", {
                children: (0, _helpers.moodDisplayLabel)(m, language)
              }), (0, _jsxRuntime.jsxs)("small", {
                children: [m.note || '—', " \xB7 ", (0, _stateNormalize.formatMoodDate)(m.createdAt, language)]
              })]
            }), (0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "icon-delete mood-history-delete",
              "aria-label": tr('حذف این حال', 'Delete this mood'),
              onClick: () => deleteMood(m.id),
              children: (0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                size: 15
              })
            })]
          }, m.id)), moodRecords.filter(m => m.owner === profile).length > 4 && (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            className: "mood-history-toggle",
            onClick: () => setShowAllMoodHistory(v => !v),
            children: [showAllMoodHistory ? tr('نمایش کمتر', 'Show less') : tr('مشاهده همه', 'View all'), " ", (0, _jsxRuntime.jsx)("span", {
              children: showAllMoodHistory ? '⌃' : '⌄'
            })]
          })]
        })]
      })]
    }), moodTab === 'partner' && (0, _jsxRuntime.jsxs)("div", {
      className: "mood-tab-panel",
      children: [(() => {
        const owner = profile === 'Kimia' ? 'Ramin' : 'Kimia';
        const latest = moodRecords.filter(m => m.owner === owner).sort((a, b) => {
          var _b$createdAt3, _a$createdAt3;
          return String((_b$createdAt3 = b.createdAt) !== null && _b$createdAt3 !== void 0 ? _b$createdAt3 : '').localeCompare(String((_a$createdAt3 = a.createdAt) !== null && _a$createdAt3 !== void 0 ? _a$createdAt3 : ''));
        })[0];
        const color = owner === 'Kimia' ? 'kimia' : 'ramin';
        return (0, _jsxRuntime.jsxs)("article", {
          className: 'personal-mood-card ' + color + ' mood-partner-card',
          children: [(0, _jsxRuntime.jsxs)("div", {
            className: "personal-mood-head",
            children: [(0, _jsxRuntime.jsx)("span", {
              className: "person-dot"
            }), (0, _jsxRuntime.jsx)("strong", {
              children: owner === 'Kimia' ? tr('حال کیمیا', 'Kimia’s mood') : tr('حال رامین', 'Ramin’s mood')
            }), (0, _jsxRuntime.jsx)("small", {
              children: latest ? (0, _stateNormalize.formatMoodDate)(latest.createdAt, language) : tr('هنوز ثبت نشده', 'No check-in yet')
            })]
          }), (0, _jsxRuntime.jsx)("div", {
            className: "mood-current",
            children: latest ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
              children: [(0, _jsxRuntime.jsx)("span", {
                className: "mood-sticker mood-sticker-current",
                children: latest.emoji
              }), (0, _jsxRuntime.jsxs)("div", {
                children: [(0, _jsxRuntime.jsx)("b", {
                  children: (0, _helpers.moodDisplayLabel)(latest, language)
                }), (0, _jsxRuntime.jsx)("small", {
                  children: latest.note || tr('بدون یادداشت', 'No note')
                })]
              })]
            }) : (0, _jsxRuntime.jsx)("span", {
              className: "muted",
              children: tr('هنوز حالی از طرف مقابل ثبت نشده است.', 'No partner mood has been shared yet.')
            })
          }), (0, _jsxRuntime.jsx)("div", {
            className: "partner-mood-status",
            children: latest && (0, _helpers.localDateKey)(new Date(latest.createdAt)) === (0, _helpers.localDateKey)(new Date()) ? (0, _jsxRuntime.jsxs)("span", {
              className: "partner-checked-today",
              children: ["\u25CF ", tr('امروز ثبت کرده', 'Checked in today')]
            }) : (0, _jsxRuntime.jsx)("span", {
              children: tr('آخرین وضعیت ثبت‌شده', 'Latest shared status')
            })
          })]
        });
      })(), (0, _jsxRuntime.jsxs)("div", {
        className: "mood-history mood-history-compact mood-partner-history",
        children: [(0, _jsxRuntime.jsx)("div", {
          className: "mood-history-toolbar",
          children: (0, _jsxRuntime.jsxs)("div", {
            children: [(0, _jsxRuntime.jsx)("h4", {
              children: profile === 'Kimia' ? tr('تاریخچه حال رامین', 'Ramin’s mood history') : tr('تاریخچه حال کیمیا', 'Kimia’s mood history')
            }), (0, _jsxRuntime.jsxs)("small", {
              children: [moodRecords.filter(m => m.owner !== profile).length, " ", tr('ثبت · فقط مشاهده', 'entries · view only')]
            })]
          })
        }), moodRecords.filter(m => m.owner !== profile).length === 0 ? (0, _jsxRuntime.jsx)("p", {
          className: "muted",
          children: tr('هنوز حالی از طرف مقابل ثبت نشده است.', 'No partner mood entries yet.')
        }) : moodRecords.filter(m => m.owner !== profile).slice().sort((a, b) => {
          var _b$createdAt4, _a$createdAt4;
          return String((_b$createdAt4 = b.createdAt) !== null && _b$createdAt4 !== void 0 ? _b$createdAt4 : '').localeCompare(String((_a$createdAt4 = a.createdAt) !== null && _a$createdAt4 !== void 0 ? _a$createdAt4 : ''));
        }).slice(0, showAllMoodHistory ? moodRecords.length : 5).map(m => (0, _jsxRuntime.jsxs)("div", {
          id: 'activity-mood-' + m.id,
          className: 'mood-history-row ' + (m.owner === 'Kimia' ? 'kimia' : 'ramin'),
          children: [(0, _jsxRuntime.jsx)("span", {
            className: "mood-history-spacer"
          }), (0, _jsxRuntime.jsx)("span", {
            className: "mood-sticker mood-sticker-history",
            children: m.emoji
          }), (0, _jsxRuntime.jsxs)("div", {
            children: [(0, _jsxRuntime.jsx)("b", {
              children: (0, _helpers.moodDisplayLabel)(m, language)
            }), (0, _jsxRuntime.jsxs)("small", {
              className: 'mood-owner-tag ' + (m.owner === 'Kimia' ? 'kimia' : 'ramin'),
              children: ["\uD83D\uDD12 ", m.owner === 'Kimia' ? tr('ثبت کیمیا · فقط مشاهده', 'By Kimia · view only') : tr('ثبت رامین · فقط مشاهده', 'By Ramin · view only')]
            }), (0, _jsxRuntime.jsxs)("small", {
              children: [m.note || '—', " \xB7 ", (0, _stateNormalize.formatMoodDate)(m.createdAt, language)]
            })]
          }), (0, _jsxRuntime.jsx)("button", {
            type: "button",
            className: "icon-delete mood-history-delete",
            "aria-label": tr('حذف این ثبت از تاریخچه مشترک', 'Remove this entry from shared history'),
            title: tr('حذف از تاریخچه مشترک', 'Delete from shared history'),
            onClick: () => deleteMood(m.id),
            children: (0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
              size: 15
            })
          })]
        }, m.id))]
      })]
    }), moodTab === 'relationship' && (0, _jsxRuntime.jsx)("div", {
      className: "mood-tab-panel",
      children: (0, _jsxRuntime.jsxs)("section", {
        className: "relationship-card relationship-engine",
        children: [(0, _jsxRuntime.jsxs)("div", {
          className: "relationship-heading",
          children: [(0, _jsxRuntime.jsxs)("div", {
            children: [(0, _jsxRuntime.jsx)("h3", {
              children: tr('حال رابطه ما', 'Our relationship mood')
            }), (0, _jsxRuntime.jsx)("p", {
              children: tr('از روند حال هر دوی شما؛ بدون ثبت دستی و جداگانه', 'Based on both of your mood check-ins')
            })]
          }), (0, _jsxRuntime.jsx)(_lucideReact.Heart, {
            size: 23
          })]
        }), (0, _jsxRuntime.jsx)("div", {
          className: "relationship-range relationship-period-tabs",
          role: "tablist",
          "aria-label": tr('بازه محاسبه', 'Calculation period'),
          children: [{
            id: 'day',
            fa: 'روزانه',
            en: 'Day'
          }, {
            id: 'week',
            fa: 'هفتگی',
            en: 'Week'
          }, {
            id: 'month',
            fa: 'ماهانه',
            en: 'Month'
          }, {
            id: 'year',
            fa: 'سالانه',
            en: 'Year'
          }].map(item => (0, _jsxRuntime.jsx)("button", {
            type: "button",
            role: "tab",
            "aria-selected": relationshipView === item.id,
            className: relationshipView === item.id ? 'active' : '',
            onClick: () => setRelationshipView(item.id),
            children: tr(item.fa, item.en)
          }, item.id))
        }), (() => {
          const range = (0, _stateNormalize.moodPeriodRange)(relationshipView);
          const prior = (0, _stateNormalize.moodPeriodRange)(relationshipView, -1);
          const current = (0, _stateNormalize.summarizeMoodRange)(moodRecords, range);
          const previous = (0, _stateNormalize.summarizeMoodRange)(moodRecords, prior);
          const labels = {
            day: tr('امروز', 'Today'),
            week: tr('این هفته', 'This week'),
            month: tr('این ماه', 'This month'),
            year: tr('امسال', 'This year')
          };
          const people = current.map((p, i) => ({
            ...p,
            delta: p.score === null || previous[i].score === null ? null : p.score - previous[i].score
          }));
          const both = people.every(p => p.score !== null);
          const joint = both ? Math.round(people.reduce((sum, p) => {
            var _p$score;
            return sum + ((_p$score = p.score) !== null && _p$score !== void 0 ? _p$score : 0);
          }, 0) / 2) : null;
          const word = score => score === null ? tr('بدون داده', 'No data') : score >= 80 ? tr('بسیار خوب', 'Very good') : score >= 60 ? tr('خوب', 'Good') : score >= 40 ? tr('متوسط', 'Mixed') : score >= 20 ? tr('نیازمند مراقبت', 'Needs care') : tr('دوره دشوار', 'Difficult');
          const trend = delta => delta === null ? tr('داده کافی برای مقایسه نیست', 'Not enough data to compare') : delta > 5 ? tr('رو به بهتر شدن', 'Improving') : delta < -5 ? tr('کمی دشوارتر از قبل', 'More difficult than before') : tr('تقریباً ثابت', 'Mostly steady');
          return (0, _jsxRuntime.jsxs)("div", {
            className: "relationship-period-summary",
            children: [(0, _jsxRuntime.jsxs)("div", {
              className: "relationship-period-top",
              children: [(0, _jsxRuntime.jsx)("span", {
                children: labels[relationshipView]
              }), (0, _jsxRuntime.jsx)("small", {
                children: tr('امتیاز مشترک میانگین حال هر دوی شماست و امتیاز هر ثبت میانگین حس‌های انتخاب‌شده‌ی همان ثبت است؛ در هر روز فقط آخرین ثبت هر نفر حساب می‌شود و روزهای بدون ثبت صفر نمی‌شوند. دلتنگِ آغوشتم حس عاشقانه است و امتیاز را پایین نمی‌کشد.', 'The shared score averages both of you and each check-in averages its selected feelings; only each person’s latest check-in per day counts and unrecorded days are not zero. Missing a hug is a loving feeling and does not pull the score down.')
              })]
            }), (0, _jsxRuntime.jsx)("div", {
              className: "relationship-joint-score",
              children: joint === null ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                children: [(0, _jsxRuntime.jsx)("strong", {
                  children: "\u2014"
                }), (0, _jsxRuntime.jsx)("span", {
                  children: tr('امتیاز مشترک هنوز قابل محاسبه نیست', 'A shared score is not available yet')
                })]
              }) : (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                children: [(0, _jsxRuntime.jsxs)("strong", {
                  children: [joint, (0, _jsxRuntime.jsx)("small", {
                    children: "/\u06F1\u06F0\u06F0"
                  })]
                }), (0, _jsxRuntime.jsxs)("span", {
                  children: [tr('امتیاز مشترک', 'Shared score'), " \xB7 ", word(joint)]
                })]
              })
            }), (0, _jsxRuntime.jsx)("div", {
              className: "relationship-person-summaries",
              children: people.map(p => {
                var _p$score2;
                return (0, _jsxRuntime.jsxs)("article", {
                  className: 'relationship-person-summary ' + (p.owner === 'Kimia' ? 'kimia' : 'ramin'),
                  children: [(0, _jsxRuntime.jsxs)("div", {
                    className: "relationship-person-name",
                    children: [(0, _jsxRuntime.jsx)("b", {
                      children: p.owner === 'Kimia' ? '💗 کیمیا' : '💙 رامین'
                    }), (0, _jsxRuntime.jsx)("strong", {
                      children: p.score === null ? '—' : p.score + '/100'
                    })]
                  }), (0, _jsxRuntime.jsx)("div", {
                    className: "relationship-score-track",
                    children: (0, _jsxRuntime.jsx)("i", {
                      style: {
                        width: ((_p$score2 = p.score) !== null && _p$score2 !== void 0 ? _p$score2 : 0) + '%'
                      }
                    })
                  }), (0, _jsxRuntime.jsxs)("div", {
                    className: "relationship-person-meta",
                    children: [(0, _jsxRuntime.jsx)("span", {
                      children: word(p.score)
                    }), (0, _jsxRuntime.jsxs)("span", {
                      children: [p.days, " ", tr('روز دارای ثبت', 'days checked in')]
                    })]
                  }), (0, _jsxRuntime.jsxs)("small", {
                    className: "relationship-trend",
                    children: [trend(p.delta), p.delta === null ? '' : ' · ' + (p.delta > 0 ? '+' : '') + p.delta]
                  })]
                }, p.owner);
              })
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "relationship-trend-panel",
              children: [(0, _jsxRuntime.jsxs)("div", {
                className: "relationship-trend-title",
                children: [(0, _jsxRuntime.jsx)("b", {
                  children: tr('روند تغییرات حال', 'Mood trend')
                }), (0, _jsxRuntime.jsx)("small", {
                  children: relationshipView === 'day' ? tr('در طول امروز', 'Across today') : relationshipView === 'week' ? tr('روزهای هفته', 'Days of the week') : relationshipView === 'month' ? tr('روزهای ماه', 'Days of the month') : tr('ماه‌های سال', 'Months of the year')
                })]
              }), (0, _jsxRuntime.jsx)(_helpers.MoodTrendChart, {
                records: moodRecords,
                view: relationshipView,
                language: language
              })]
            }), !both && (0, _jsxRuntime.jsx)("p", {
              className: "relationship-data-note",
              children: people.every(p => p.score === null) ? tr('در این بازه هنوز هیچ ثبت حالی وجود ندارد؛ با ثبت حال توسط هر دو نفر، امتیاز مشترک نمایش داده می‌شود.', 'There are no check-ins in this period. A shared score appears once both partners have checked in.') : tr('اطلاعات این بازه کامل نیست؛ امتیاز مشترک تا زمان ثبت حال هر دو نفر نمایش داده نمی‌شود.', 'This period has incomplete data. The shared score stays hidden until both partners have checked in.')
            })]
          });
        })()]
      })
    })]
  });
}

})
