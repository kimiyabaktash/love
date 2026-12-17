Kimia.define("tabs/letters/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = LettersTab;
var _lucideReact = get("icons");
var _DualDatePicker = _interopRequireDefault(get("components/DualDatePicker"));
var _SectionArt = _interopRequireDefault(get("components/SectionArt"));
var _model = get("tabs/letters/model");
var _helpers = get("app/helpers");
var _dateCalendar = get("lib/date-calendar");
var _envelopeAssets = get("tabs/letters/envelope-assets");
var _envelopeModels = get("tabs/letters/envelope-models");
var _letterSheetOrnaments = get("tabs/letters/letter-sheet-ornaments");
var _lettersFilter = get("tabs/letters/letters-filter");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function LettersTab(props) {
  var _data$shoppingItems, _data$trips;
  const {
    setSection,
    language,
    profile,
    tr,
    data,
    setData,
    sharedTab,
    shopTitle,
    setShopTitle,
    shopCategory,
    setShopCategory,
    shopPriority,
    setShopPriority,
    shopPrice,
    setShopPrice,
    shopCurrency,
    setShopCurrency,
    shopNote,
    setShopNote,
    shopFilter,
    setShopFilter,
    tripTitle,
    setTripTitle,
    tripDestination,
    setTripDestination,
    tripDates,
    setTripDates,
    tripStartDate,
    setTripStartDate,
    tripEndDate,
    setTripEndDate,
    tripChecklist,
    setTripChecklist,
    tripExperiences,
    setTripExperiences,
    tripBudget,
    setTripBudget,
    tripCurrency,
    setTripCurrency,
    letterTab,
    setLetterTab,
    letterAuthorFilter,
    setLetterAuthorFilter,
    letterComposeMode,
    setLetterComposeMode,
    letterComposeOpen,
    setLetterComposeOpen,
    openLetterId,
    setOpenLetterId,
    letterEnvelopeModel,
    setLetterEnvelopeModel,
    letterSheetModel,
    setLetterSheetModel,
    letterVoiceNoteUrl,
    setLetterVoiceNoteUrl,
    letterTitle,
    setLetterTitle,
    letterBody,
    setLetterBody,
    letterDate,
    setLetterDate,
    letterTime,
    setLetterTime,
    letterSignature,
    setLetterSignature,
    letterSignatureCustom,
    setLetterSignatureCustom,
    letterPhoto,
    setLetterPhoto,
    letterPhotoBusy,
    setLetterPhotoBusy,
    letterError,
    setLetterError,
    setLetterViewer,
    transferExpense,
    letterPartner,
    letterCounts,
    letterMineLabel,
    letterOtherLabel,
    letterSummary
  } = (0, _model.useModel)(props);
  return (0, _jsxRuntime.jsxs)("section", {
    className: "content-card shared-hub",
    children: [sharedTab !== 'letters' && (0, _jsxRuntime.jsxs)("button", {
      type: "button",
      className: "account-back-link",
      onClick: () => setSection('money'),
      children: [(0, _jsxRuntime.jsx)(_lucideReact.ChevronRight, {
        size: 16
      }), " ", tr('بازگشت به حساب ما', 'Back to Our Account')]
    }), sharedTab === 'letters' ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
      children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
        kind: "letters"
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "mood-dashboard-heading",
        children: [(0, _jsxRuntime.jsxs)("div", {
          children: [(0, _jsxRuntime.jsx)("h3", {
            children: tr('نامه و دلنوشته', 'Letters & Notes')
          }), (0, _jsxRuntime.jsx)("p", {
            className: "muted",
            children: tr('نامه‌هایی با مهرِ عشق', 'Sealed with love')
          })]
        }), (0, _jsxRuntime.jsx)("span", {
          children: "\u2661"
        })]
      })]
    }) : sharedTab === 'trips' ? (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
      children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
        kind: "trips"
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "mood-dashboard-heading",
        children: [(0, _jsxRuntime.jsxs)("div", {
          children: [(0, _jsxRuntime.jsx)("h3", {
            children: tr('سفرهای ما', 'Our Trips')
          }), (0, _jsxRuntime.jsx)("p", {
            className: "muted",
            children: tr('سفرهای دونفره‌مان، از رؤیا تا چمدان', 'Our trips together, from dream to suitcase')
          })]
        }), (0, _jsxRuntime.jsx)("span", {
          children: "\u2661"
        })]
      })]
    }) : (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
      children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
        kind: "shopping"
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "mood-dashboard-heading",
        children: [(0, _jsxRuntime.jsxs)("div", {
          children: [(0, _jsxRuntime.jsx)("h3", {
            children: tr('سبد ما', 'Our Basket')
          }), (0, _jsxRuntime.jsx)("p", {
            className: "muted",
            children: tr('لیست خرید مشترکمان، برای خانه و سفر و هدیه', 'Our shared shopping list for home, trips and gifts')
          })]
        }), (0, _jsxRuntime.jsx)("span", {
          children: "\u2661"
        })]
      })]
    }), sharedTab === 'shopping' && (0, _jsxRuntime.jsxs)("div", {
      className: "shared-panel",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "shared-form",
        children: [(0, _jsxRuntime.jsx)("input", {
          value: shopTitle,
          onChange: e => setShopTitle(e.target.value),
          placeholder: tr('چه چیزی بخریم؟', 'What should we buy?')
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "shared-fields",
          children: [(0, _jsxRuntime.jsxs)("select", {
            value: shopCategory,
            onChange: e => setShopCategory(e.target.value),
            children: [(0, _jsxRuntime.jsx)("option", {
              children: "\u062E\u0627\u0646\u0647 \u0648 \u0631\u0648\u0632\u0645\u0631\u0647"
            }), (0, _jsxRuntime.jsx)("option", {
              children: "\u0647\u062F\u06CC\u0647 \u0648 \u0622\u0631\u0632\u0648\u0647\u0627"
            }), (0, _jsxRuntime.jsx)("option", {
              children: "\u0633\u0641\u0631 \u0648 \u0645\u0646\u0627\u0633\u0628\u062A"
            })]
          }), (0, _jsxRuntime.jsxs)("select", {
            value: shopPriority,
            onChange: e => setShopPriority(e.target.value),
            children: [(0, _jsxRuntime.jsx)("option", {
              value: "necessary",
              children: "\u0636\u0631\u0648\u0631\u06CC"
            }), (0, _jsxRuntime.jsx)("option", {
              value: "nice",
              children: "\u062F\u0648\u0633\u062A\u200C\u062F\u0627\u0634\u062A\u0646\u06CC"
            })]
          }), (0, _jsxRuntime.jsx)("input", {
            type: "number",
            min: "0",
            value: shopPrice,
            onChange: e => setShopPrice(e.target.value),
            placeholder: "\u0642\u06CC\u0645\u062A \u062A\u0642\u0631\u06CC\u0628\u06CC"
          }), (0, _jsxRuntime.jsxs)("select", {
            value: shopCurrency,
            onChange: e => setShopCurrency(e.target.value),
            children: [(0, _jsxRuntime.jsx)("option", {
              children: "\u062A\u0648\u0645\u0627\u0646"
            }), (0, _jsxRuntime.jsx)("option", {
              children: "CAD"
            }), (0, _jsxRuntime.jsx)("option", {
              children: "USD"
            })]
          })]
        }), (0, _jsxRuntime.jsx)("input", {
          value: shopNote,
          onChange: e => setShopNote(e.target.value),
          placeholder: tr('یادداشت کوتاه (اختیاری)', 'Short note (optional)')
        }), (0, _jsxRuntime.jsxs)("button", {
          className: "primary-button",
          disabled: !shopTitle.trim(),
          onClick: () => {
            setData(old => {
              var _old$shoppingItems;
              return {
                ...old,
                shoppingItems: [{
                  id: crypto.randomUUID(),
                  title: shopTitle.trim(),
                  category: shopCategory,
                  priority: shopPriority,
                  price: Number(shopPrice) || 0,
                  currency: shopCurrency,
                  note: shopNote.trim(),
                  bought: false,
                  createdAt: new Date().toISOString()
                }, ...((_old$shoppingItems = old.shoppingItems) !== null && _old$shoppingItems !== void 0 ? _old$shoppingItems : [])]
              };
            });
            setShopTitle('');
            setShopPrice('');
            setShopNote('');
          },
          children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
            size: 16
          }), " \u0627\u0641\u0632\u0648\u062F\u0646 \u0628\u0647 \u0633\u0628\u062F"]
        })]
      }), (0, _jsxRuntime.jsx)("div", {
        className: "shared-filters",
        children: (0, _jsxRuntime.jsxs)("select", {
          value: shopFilter,
          onChange: e => setShopFilter(e.target.value),
          children: [(0, _jsxRuntime.jsx)("option", {
            children: "\u0647\u0645\u0647"
          }), (0, _jsxRuntime.jsx)("option", {
            children: "\u062E\u0627\u0646\u0647 \u0648 \u0631\u0648\u0632\u0645\u0631\u0647"
          }), (0, _jsxRuntime.jsx)("option", {
            children: "\u0647\u062F\u06CC\u0647 \u0648 \u0622\u0631\u0632\u0648\u0647\u0627"
          }), (0, _jsxRuntime.jsx)("option", {
            children: "\u0633\u0641\u0631 \u0648 \u0645\u0646\u0627\u0633\u0628\u062A"
          }), (0, _jsxRuntime.jsx)("option", {
            children: "\u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647"
          }), (0, _jsxRuntime.jsx)("option", {
            children: "\u062E\u0631\u06CC\u062F\u0647\u200C\u0634\u062F\u0647"
          })]
        })
      }), (0, _jsxRuntime.jsx)("div", {
        className: "shared-list",
        children: ((_data$shoppingItems = data.shoppingItems) !== null && _data$shoppingItems !== void 0 ? _data$shoppingItems : []).filter(x => shopFilter === 'همه' || x.category === shopFilter || shopFilter === 'باقی‌مانده' && !x.bought || shopFilter === 'خریده‌شده' && x.bought).map(item => {
          var _data$accountExpenses, _data$accountExpenses2;
          return (0, _jsxRuntime.jsxs)("article", {
            className: 'shared-entry ' + (item.bought ? 'is-done' : ''),
            children: [(0, _jsxRuntime.jsxs)("label", {
              children: [(0, _jsxRuntime.jsx)("input", {
                type: "checkbox",
                checked: item.bought,
                onChange: e => {
                  if (e.target.checked && item.price > 0 && window.confirm(tr('هزینه این خرید هم در حساب ما ثبت شود؟', 'Also record this purchase in Our Account?'))) transferExpense({
                    title: item.title,
                    amount: item.price,
                    currency: item.currency,
                    sourceType: 'shopping',
                    sourceId: item.id,
                    sourceLabel: 'سبد ما'
                  });
                  setData(old => {
                    var _old$shoppingItems2;
                    return {
                      ...old,
                      shoppingItems: ((_old$shoppingItems2 = old.shoppingItems) !== null && _old$shoppingItems2 !== void 0 ? _old$shoppingItems2 : []).map(x => x.id === item.id ? {
                        ...x,
                        bought: e.target.checked
                      } : x)
                    };
                  });
                }
              }), (0, _jsxRuntime.jsxs)("span", {
                children: [(0, _jsxRuntime.jsx)("b", {
                  children: item.title
                }), (0, _jsxRuntime.jsxs)("small", {
                  children: [item.category, " \xB7 ", item.priority === 'necessary' ? 'ضروری' : 'دوست‌داشتنی', item.note ? ' · ' + item.note : '']
                })]
              })]
            }), (0, _jsxRuntime.jsx)("strong", {
              children: item.price ? item.price.toLocaleString() + ' ' + item.currency : '—'
            }), item.price > 0 && !((_data$accountExpenses = data.accountExpenses) !== null && _data$accountExpenses !== void 0 ? _data$accountExpenses : []).some(x => x.sourceType === 'shopping' && x.sourceId === item.id) && (0, _jsxRuntime.jsxs)("button", {
              className: "account-transfer-chip",
              onClick: () => transferExpense({
                title: item.title,
                amount: item.price,
                currency: item.currency,
                sourceType: 'shopping',
                sourceId: item.id,
                sourceLabel: 'سبد ما'
              }),
              children: ["\uFF0B ", tr('ثبت در حساب ما', 'Add to account')]
            }), ((_data$accountExpenses2 = data.accountExpenses) !== null && _data$accountExpenses2 !== void 0 ? _data$accountExpenses2 : []).some(x => x.sourceType === 'shopping' && x.sourceId === item.id) && (0, _jsxRuntime.jsxs)("span", {
              className: "account-source-chip",
              children: ["\u2713 ", tr('در حساب ثبت شد', 'In account')]
            }), (0, _jsxRuntime.jsx)("button", {
              className: "icon-delete",
              onClick: () => setData(old => {
                var _old$shoppingItems3;
                return {
                  ...old,
                  shoppingItems: ((_old$shoppingItems3 = old.shoppingItems) !== null && _old$shoppingItems3 !== void 0 ? _old$shoppingItems3 : []).filter(x => x.id !== item.id)
                };
              }),
              children: (0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                size: 15
              })
            })]
          }, item.id);
        })
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "shared-total",
        children: [(0, _jsxRuntime.jsx)("b", {
          children: "\u062C\u0645\u0639 \u062A\u0642\u0631\u06CC\u0628\u06CC \u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647"
        }), ['تومان', 'CAD', 'USD'].map(currency => {
          var _data$shoppingItems2;
          return (0, _jsxRuntime.jsxs)("span", {
            children: [currency, ": ", ((_data$shoppingItems2 = data.shoppingItems) !== null && _data$shoppingItems2 !== void 0 ? _data$shoppingItems2 : []).filter(x => !x.bought && x.currency === currency).reduce((sum, x) => sum + x.price, 0).toLocaleString()]
          }, currency);
        })]
      })]
    }), sharedTab === 'trips' && (0, _jsxRuntime.jsxs)("div", {
      className: "shared-panel",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "shared-form",
        children: [(0, _jsxRuntime.jsx)("input", {
          value: tripTitle,
          onChange: e => setTripTitle(e.target.value),
          placeholder: "\u0639\u0646\u0648\u0627\u0646 \u0633\u0641\u0631"
        }), (0, _jsxRuntime.jsx)("input", {
          value: tripDestination,
          onChange: e => setTripDestination(e.target.value),
          placeholder: "\u0645\u0642\u0635\u062F"
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "shared-fields trip-date-fields",
          children: [(0, _jsxRuntime.jsx)(_DualDatePicker.default, {
            label: tr('تاریخ شروع سفر (اختیاری)', 'Trip start date (optional)'),
            value: tripStartDate,
            onChange: iso => {
              setTripStartDate(iso);
              const dual = iso ? (0, _dateCalendar.formatDualDate)(iso, profile === 'Kimia' ? 'jalaali' : 'gregorian', language) : null;
              setTripDates(iso && tripEndDate ? dual.primary + ' ' + tr('تا', 'to') + ' ' + (0, _dateCalendar.formatDualDate)(tripEndDate, profile === 'Kimia' ? 'jalaali' : 'gregorian', language).primary : iso ? dual.primary + ' · ' + dual.secondary : '');
            },
            profile: profile,
            language: language,
            max: tripEndDate || undefined,
            allowClear: true,
            accent: "blue"
          }), (0, _jsxRuntime.jsx)(_DualDatePicker.default, {
            label: tr('تاریخ پایان سفر (اختیاری)', 'Trip end date (optional)'),
            value: tripEndDate,
            onChange: iso => {
              setTripEndDate(iso);
              const dual = iso ? (0, _dateCalendar.formatDualDate)(iso, profile === 'Kimia' ? 'jalaali' : 'gregorian', language) : null;
              setTripDates(iso && tripStartDate ? (0, _dateCalendar.formatDualDate)(tripStartDate, profile === 'Kimia' ? 'jalaali' : 'gregorian', language).primary + ' ' + tr('تا', 'to') + ' ' + dual.primary : iso ? dual.primary + ' · ' + dual.secondary : '');
            },
            profile: profile,
            language: language,
            min: tripStartDate || undefined,
            allowClear: true,
            accent: "blue"
          })]
        }), (0, _jsxRuntime.jsx)("input", {
          value: tripDates,
          onChange: e => setTripDates(e.target.value),
          placeholder: tr('بازه زمانی تقریبی یا توضیح تاریخ؛ مثلاً تابستان ۱۴۰۶', 'Approximate date range or note; e.g. summer 2027')
        }), (0, _jsxRuntime.jsx)("textarea", {
          value: tripChecklist,
          onChange: e => setTripChecklist(e.target.value),
          placeholder: "\u0648\u0633\u0627\u06CC\u0644 \u0686\u0645\u062F\u0627\u0646\u061B \u0647\u0631 \u0645\u0648\u0631\u062F \u062F\u0631 \u06CC\u06A9 \u062E\u0637"
        }), (0, _jsxRuntime.jsx)("textarea", {
          value: tripExperiences,
          onChange: e => setTripExperiences(e.target.value),
          placeholder: "\u062C\u0627\u0647\u0627 \u0648 \u062A\u062C\u0631\u0628\u0647\u200C\u0647\u0627\u06CC\u06CC \u06A9\u0647 \u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u06CC\u0645\u061B \u0647\u0631 \u0645\u0648\u0631\u062F \u062F\u0631 \u06CC\u06A9 \u062E\u0637"
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "shared-fields",
          children: [(0, _jsxRuntime.jsx)("input", {
            type: "number",
            min: "0",
            value: tripBudget,
            onChange: e => setTripBudget(e.target.value),
            placeholder: "\u0628\u0631\u0622\u0648\u0631\u062F \u0647\u0632\u06CC\u0646\u0647"
          }), (0, _jsxRuntime.jsxs)("select", {
            value: tripCurrency,
            onChange: e => setTripCurrency(e.target.value),
            children: [(0, _jsxRuntime.jsx)("option", {
              children: "CAD"
            }), (0, _jsxRuntime.jsx)("option", {
              children: "USD"
            }), (0, _jsxRuntime.jsx)("option", {
              children: "\u062A\u0648\u0645\u0627\u0646"
            })]
          })]
        }), (0, _jsxRuntime.jsxs)("button", {
          className: "primary-button",
          disabled: !tripTitle.trim() || !tripDestination.trim(),
          onClick: () => {
            const tasks = s => s.split('\n').map(x => x.trim()).filter(Boolean).map(text => ({
              id: crypto.randomUUID(),
              text,
              done: false
            }));
            setData(old => {
              var _old$trips;
              return {
                ...old,
                trips: [{
                  id: crypto.randomUUID(),
                  title: tripTitle.trim(),
                  destination: tripDestination.trim(),
                  dateRange: tripDates.trim(),
                  checklist: tasks(tripChecklist),
                  experiences: tasks(tripExperiences),
                  budget: Number(tripBudget) || 0,
                  currency: tripCurrency,
                  completed: false,
                  createdAt: new Date().toISOString()
                }, ...((_old$trips = old.trips) !== null && _old$trips !== void 0 ? _old$trips : [])]
              };
            });
            setTripTitle('');
            setTripDestination('');
            setTripDates('');
            setTripStartDate('');
            setTripEndDate('');
            setTripChecklist('');
            setTripExperiences('');
            setTripBudget('');
          },
          children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
            size: 16
          }), " \u062B\u0628\u062A \u0633\u0641\u0631"]
        })]
      }), (0, _jsxRuntime.jsx)("div", {
        className: "shared-list",
        children: ((_data$trips = data.trips) !== null && _data$trips !== void 0 ? _data$trips : []).map(trip => {
          var _data$accountExpenses7, _data$accountExpenses8;
          return (0, _jsxRuntime.jsxs)("article", {
            className: "trip-card",
            children: [(0, _jsxRuntime.jsxs)("div", {
              className: "trip-heading",
              children: [(0, _jsxRuntime.jsxs)("div", {
                children: [(0, _jsxRuntime.jsx)("b", {
                  children: trip.title
                }), (0, _jsxRuntime.jsxs)("small", {
                  children: ["\uD83D\uDCCD ", trip.destination, " \xB7 ", trip.dateRange || 'بدون تاریخ']
                })]
              }), (0, _jsxRuntime.jsx)("button", {
                className: "soft-button",
                onClick: () => setData(old => {
                  var _old$trips2;
                  return {
                    ...old,
                    trips: ((_old$trips2 = old.trips) !== null && _old$trips2 !== void 0 ? _old$trips2 : []).map(x => x.id === trip.id ? {
                      ...x,
                      completed: !x.completed
                    } : x)
                  };
                }),
                children: trip.completed ? '✓ سفر انجام‌شده' : 'علامت‌گذاری انجام سفر'
              })]
            }), (0, _jsxRuntime.jsx)("p", {
              className: "muted",
              children: "\u0686\u0645\u062F\u0627\u0646 \u0648 \u0648\u0633\u0627\u06CC\u0644"
            }), trip.checklist.map(task => {
              var _task$amount2, _task$amount3, _data$accountExpenses3, _data$accountExpenses4;
              return (0, _jsxRuntime.jsxs)("div", {
                className: "trip-task-row",
                children: [(0, _jsxRuntime.jsxs)("label", {
                  className: "trip-task",
                  children: [(0, _jsxRuntime.jsx)("input", {
                    type: "checkbox",
                    checked: task.done,
                    onChange: e => {
                      var _task$amount;
                      if (e.target.checked && ((_task$amount = task.amount) !== null && _task$amount !== void 0 ? _task$amount : 0) > 0 && window.confirm(tr('هزینه این مورد هم در حساب ما ثبت شود؟', 'Also record this item in Our Account?'))) transferExpense({
                        title: task.text,
                        amount: task.amount,
                        currency: task.currency || trip.currency,
                        sourceType: 'trip-task',
                        sourceId: trip.id + ':' + task.id,
                        sourceLabel: trip.title
                      });
                      setData(old => {
                        var _old$trips3;
                        return {
                          ...old,
                          trips: ((_old$trips3 = old.trips) !== null && _old$trips3 !== void 0 ? _old$trips3 : []).map(x => x.id === trip.id ? {
                            ...x,
                            checklist: x.checklist.map(y => y.id === task.id ? {
                              ...y,
                              done: e.target.checked
                            } : y)
                          } : x)
                        };
                      });
                    }
                  }), task.text]
                }), (0, _jsxRuntime.jsxs)("div", {
                  className: "trip-cost-tools",
                  children: [(0, _jsxRuntime.jsx)("input", {
                    type: "number",
                    min: "0",
                    value: (_task$amount2 = task.amount) !== null && _task$amount2 !== void 0 ? _task$amount2 : '',
                    placeholder: tr('هزینه', 'Cost'),
                    onChange: e => setData(old => {
                      var _old$trips4;
                      return {
                        ...old,
                        trips: ((_old$trips4 = old.trips) !== null && _old$trips4 !== void 0 ? _old$trips4 : []).map(x => x.id === trip.id ? {
                          ...x,
                          checklist: x.checklist.map(y => y.id === task.id ? {
                            ...y,
                            amount: Number(e.target.value) || 0
                          } : y)
                        } : x)
                      };
                    })
                  }), (0, _jsxRuntime.jsxs)("select", {
                    value: task.currency || trip.currency,
                    onChange: e => setData(old => {
                      var _old$trips5;
                      return {
                        ...old,
                        trips: ((_old$trips5 = old.trips) !== null && _old$trips5 !== void 0 ? _old$trips5 : []).map(x => x.id === trip.id ? {
                          ...x,
                          checklist: x.checklist.map(y => y.id === task.id ? {
                            ...y,
                            currency: e.target.value
                          } : y)
                        } : x)
                      };
                    }),
                    children: [(0, _jsxRuntime.jsx)("option", {
                      children: "CAD"
                    }), (0, _jsxRuntime.jsx)("option", {
                      children: "USD"
                    }), (0, _jsxRuntime.jsx)("option", {
                      children: "\u062A\u0648\u0645\u0627\u0646"
                    })]
                  }), ((_task$amount3 = task.amount) !== null && _task$amount3 !== void 0 ? _task$amount3 : 0) > 0 && (0, _jsxRuntime.jsx)("button", {
                    className: "account-transfer-chip",
                    disabled: ((_data$accountExpenses3 = data.accountExpenses) !== null && _data$accountExpenses3 !== void 0 ? _data$accountExpenses3 : []).some(x => x.sourceType === 'trip-task' && x.sourceId === trip.id + ':' + task.id || x.sourceType === 'trip' && x.sourceId === trip.id),
                    onClick: () => transferExpense({
                      title: task.text,
                      amount: task.amount,
                      currency: task.currency || trip.currency,
                      sourceType: 'trip-task',
                      sourceId: trip.id + ':' + task.id,
                      sourceLabel: trip.title
                    }),
                    children: ((_data$accountExpenses4 = data.accountExpenses) !== null && _data$accountExpenses4 !== void 0 ? _data$accountExpenses4 : []).some(x => x.sourceType === 'trip-task' && x.sourceId === trip.id + ':' + task.id) ? '✓ ثبت شد' : tr('ثبت در حساب', 'Add to account')
                  })]
                })]
              }, task.id);
            }), (0, _jsxRuntime.jsx)("p", {
              className: "muted",
              children: "\u062C\u0627\u0647\u0627 \u0648 \u062A\u062C\u0631\u0628\u0647\u200C\u0647\u0627"
            }), trip.experiences.map(task => {
              var _task$amount5, _task$amount6, _data$accountExpenses5, _data$accountExpenses6;
              return (0, _jsxRuntime.jsxs)("div", {
                className: "trip-task-row",
                children: [(0, _jsxRuntime.jsxs)("label", {
                  className: "trip-task",
                  children: [(0, _jsxRuntime.jsx)("input", {
                    type: "checkbox",
                    checked: task.done,
                    onChange: e => {
                      var _task$amount4;
                      if (e.target.checked && ((_task$amount4 = task.amount) !== null && _task$amount4 !== void 0 ? _task$amount4 : 0) > 0 && window.confirm(tr('هزینه این مورد هم در حساب ما ثبت شود؟', 'Also record this item in Our Account?'))) transferExpense({
                        title: task.text,
                        amount: task.amount,
                        currency: task.currency || trip.currency,
                        sourceType: 'trip-task',
                        sourceId: trip.id + ':' + task.id,
                        sourceLabel: trip.title
                      });
                      setData(old => {
                        var _old$trips6;
                        return {
                          ...old,
                          trips: ((_old$trips6 = old.trips) !== null && _old$trips6 !== void 0 ? _old$trips6 : []).map(x => x.id === trip.id ? {
                            ...x,
                            experiences: x.experiences.map(y => y.id === task.id ? {
                              ...y,
                              done: e.target.checked
                            } : y)
                          } : x)
                        };
                      });
                    }
                  }), task.text]
                }), (0, _jsxRuntime.jsxs)("div", {
                  className: "trip-cost-tools",
                  children: [(0, _jsxRuntime.jsx)("input", {
                    type: "number",
                    min: "0",
                    value: (_task$amount5 = task.amount) !== null && _task$amount5 !== void 0 ? _task$amount5 : '',
                    placeholder: tr('هزینه', 'Cost'),
                    onChange: e => setData(old => {
                      var _old$trips7;
                      return {
                        ...old,
                        trips: ((_old$trips7 = old.trips) !== null && _old$trips7 !== void 0 ? _old$trips7 : []).map(x => x.id === trip.id ? {
                          ...x,
                          experiences: x.experiences.map(y => y.id === task.id ? {
                            ...y,
                            amount: Number(e.target.value) || 0
                          } : y)
                        } : x)
                      };
                    })
                  }), (0, _jsxRuntime.jsxs)("select", {
                    value: task.currency || trip.currency,
                    onChange: e => setData(old => {
                      var _old$trips8;
                      return {
                        ...old,
                        trips: ((_old$trips8 = old.trips) !== null && _old$trips8 !== void 0 ? _old$trips8 : []).map(x => x.id === trip.id ? {
                          ...x,
                          experiences: x.experiences.map(y => y.id === task.id ? {
                            ...y,
                            currency: e.target.value
                          } : y)
                        } : x)
                      };
                    }),
                    children: [(0, _jsxRuntime.jsx)("option", {
                      children: "CAD"
                    }), (0, _jsxRuntime.jsx)("option", {
                      children: "USD"
                    }), (0, _jsxRuntime.jsx)("option", {
                      children: "\u062A\u0648\u0645\u0627\u0646"
                    })]
                  }), ((_task$amount6 = task.amount) !== null && _task$amount6 !== void 0 ? _task$amount6 : 0) > 0 && (0, _jsxRuntime.jsx)("button", {
                    className: "account-transfer-chip",
                    disabled: ((_data$accountExpenses5 = data.accountExpenses) !== null && _data$accountExpenses5 !== void 0 ? _data$accountExpenses5 : []).some(x => x.sourceType === 'trip-task' && x.sourceId === trip.id + ':' + task.id),
                    onClick: () => transferExpense({
                      title: task.text,
                      amount: task.amount,
                      currency: task.currency || trip.currency,
                      sourceType: 'trip-task',
                      sourceId: trip.id + ':' + task.id,
                      sourceLabel: trip.title
                    }),
                    children: ((_data$accountExpenses6 = data.accountExpenses) !== null && _data$accountExpenses6 !== void 0 ? _data$accountExpenses6 : []).some(x => x.sourceType === 'trip-task' && x.sourceId === trip.id + ':' + task.id) ? '✓ ثبت شد' : tr('ثبت در حساب', 'Add to account')
                  })]
                })]
              }, task.id);
            }), (0, _jsxRuntime.jsxs)("small", {
              className: "trip-budget",
              children: ["\u0628\u0631\u0622\u0648\u0631\u062F \u0647\u0632\u06CC\u0646\u0647: ", trip.budget.toLocaleString(), " ", trip.currency, " \xB7 \u067E\u06CC\u0634\u0631\u0641\u062A: ", [...trip.checklist, ...trip.experiences].filter(x => x.done).length, "/", trip.checklist.length + trip.experiences.length]
            }), trip.budget > 0 && (0, _jsxRuntime.jsx)("div", {
              className: "trip-account-row",
              children: ((_data$accountExpenses7 = data.accountExpenses) !== null && _data$accountExpenses7 !== void 0 ? _data$accountExpenses7 : []).some(x => x.sourceType === 'trip' && x.sourceId === trip.id) ? (0, _jsxRuntime.jsxs)("span", {
                className: "account-source-chip",
                children: ["\u2713 ", tr('هزینه کلی سفر در حساب ثبت شده', 'Trip total added to account')]
              }) : ((_data$accountExpenses8 = data.accountExpenses) !== null && _data$accountExpenses8 !== void 0 ? _data$accountExpenses8 : []).some(x => x.sourceType === 'trip-task' && x.sourceId.startsWith(trip.id + ':')) ? (0, _jsxRuntime.jsx)("span", {
                className: "account-source-chip",
                children: tr('هزینه‌های جزئی این سفر ثبت شده‌اند؛ برای جلوگیری از دوباره‌شماری، مبلغ کلی قابل انتقال نیست.', 'Individual trip costs are recorded; the trip total is locked to prevent double counting.')
              }) : (0, _jsxRuntime.jsxs)("button", {
                className: "account-transfer-chip",
                onClick: () => transferExpense({
                  title: 'هزینه کلی سفر: ' + trip.title,
                  amount: trip.budget,
                  currency: trip.currency,
                  sourceType: 'trip',
                  sourceId: trip.id,
                  sourceLabel: trip.title
                }),
                children: ["\uFF0B ", tr('ثبت هزینه کلی سفر در حساب ما', 'Add trip cost to account')]
              })
            })]
          }, trip.id);
        })
      })]
    }), sharedTab === 'letters' && (0, _jsxRuntime.jsxs)("div", {
      className: "shared-panel letters-panel letters-envelope-experience",
      children: [(0, _jsxRuntime.jsxs)("div", {
        className: "letters-nav-card",
        children: [(0, _jsxRuntime.jsx)("span", {
          className: "letters-nav-caption",
          children: tr('نامه‌های چه کسی را ببینیم؟', 'Whose letters shall we see?')
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "letters-author-tabs letters-author-tabs-3",
          role: "tablist",
          "aria-label": tr('نویسنده نامه', 'Letter author'),
          children: [(0, _jsxRuntime.jsxs)("button", {
            type: "button",
            role: "tab",
            "aria-selected": letterAuthorFilter === 'all',
            className: 'chip-all ' + (letterAuthorFilter === 'all' ? 'active' : ''),
            onClick: () => {
              setLetterAuthorFilter('all');
              setOpenLetterId(null);
            },
            children: ["\uD83D\uDC8C ", tr('همه نامه‌ها', 'All letters'), (0, _jsxRuntime.jsx)("span", {
              className: "letters-tab-count",
              children: language === 'fa' ? (0, _helpers.toFaDigits)(letterCounts.all) : letterCounts.all
            })]
          }), (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            role: "tab",
            "aria-selected": letterAuthorFilter === 'mine',
            className: (profile === 'Kimia' ? 'chip-kimia ' : 'chip-ramin ') + (letterAuthorFilter === 'mine' ? 'active' : ''),
            onClick: () => {
              setLetterAuthorFilter('mine');
              setOpenLetterId(null);
            },
            children: [letterMineLabel, (0, _jsxRuntime.jsx)("span", {
              className: "letters-tab-count",
              children: language === 'fa' ? (0, _helpers.toFaDigits)(letterCounts.mine) : letterCounts.mine
            })]
          }), (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            role: "tab",
            "aria-selected": letterAuthorFilter === 'other',
            className: (letterPartner === 'Ramin' ? 'chip-ramin ' : 'chip-kimia ') + (letterAuthorFilter === 'other' ? 'active' : ''),
            onClick: () => {
              setLetterAuthorFilter('other');
              setOpenLetterId(null);
            },
            children: [letterOtherLabel, (0, _jsxRuntime.jsx)("span", {
              className: "letters-tab-count",
              children: language === 'fa' ? (0, _helpers.toFaDigits)(letterCounts.other) : letterCounts.other
            })]
          })]
        }), (0, _jsxRuntime.jsx)("span", {
          className: "letters-nav-caption",
          children: tr('نمایش:', 'Show:')
        }), (0, _jsxRuntime.jsxs)("div", {
          className: "letters-tabs letters-tabs-3",
          role: "tablist",
          "aria-label": tr('زمان نامه', 'Letter time'),
          children: [(0, _jsxRuntime.jsxs)("button", {
            type: "button",
            role: "tab",
            "aria-selected": letterTab === 'all',
            className: letterTab === 'all' ? 'active' : '',
            onClick: () => {
              setLetterTab('all');
              setOpenLetterId(null);
            },
            children: [tr('همه', 'All'), (0, _jsxRuntime.jsx)("span", {
              className: "letters-tab-count",
              children: language === 'fa' ? (0, _helpers.toFaDigits)(letterCounts.timeAll) : letterCounts.timeAll
            })]
          }), (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            role: "tab",
            "aria-selected": letterTab === 'past',
            className: letterTab === 'past' ? 'active' : '',
            onClick: () => {
              setLetterTab('past');
              setOpenLetterId(null);
            },
            children: ["\uD83C\uDF37 ", tr('بازشده و گذشته', 'Opened & past'), (0, _jsxRuntime.jsx)("span", {
              className: "letters-tab-count",
              children: language === 'fa' ? (0, _helpers.toFaDigits)(letterCounts.past) : letterCounts.past
            })]
          }), (0, _jsxRuntime.jsxs)("button", {
            type: "button",
            role: "tab",
            "aria-selected": letterTab === 'future',
            className: letterTab === 'future' ? 'active' : '',
            onClick: () => {
              setLetterTab('future');
              setOpenLetterId(null);
            },
            children: ["\uD83D\uDD12 ", tr('نامه‌ای برای آینده', 'A Letter for the Future'), (0, _jsxRuntime.jsx)("span", {
              className: "letters-tab-count",
              children: language === 'fa' ? (0, _helpers.toFaDigits)(letterCounts.future) : letterCounts.future
            })]
          })]
        })]
      }), letterTab === 'future' && (0, _jsxRuntime.jsx)(_SectionArt.default, {
        kind: "future"
      }), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: "letter-compose-launch letter-compose-launch-top",
        onClick: () => {
          setLetterComposeMode(letterTab === 'future' ? 'future' : 'past');
          setLetterComposeOpen(true);
        },
        children: [(0, _jsxRuntime.jsx)(_lucideReact.Feather, {
          size: 19
        }), (0, _jsxRuntime.jsx)("span", {
          children: tr('نوشتن نامه‌ی جدید', 'Write a new letter')
        }), (0, _jsxRuntime.jsx)("span", {
          className: "compose-launch-heart",
          "aria-hidden": "true",
          children: "\uD83D\uDC8C"
        })]
      }), (0, _jsxRuntime.jsx)("div", {
        className: "letter-collection",
        children: ((_data$timeCapsules, _data$letters) => {
          const legacy = ((_data$timeCapsules = data.timeCapsules) !== null && _data$timeCapsules !== void 0 ? _data$timeCapsules : []).map(item => ({
            id: item.id,
            title: item.title,
            body: item.body,
            author: 'Kimia',
            date: item.createdAt.slice(0, 10),
            unlockDate: item.unlockDate,
            photo: undefined,
            voiceNoteUrl: undefined,
            envelopeStyle: 'blush',
            waxSeal: 'glass',
            envelopeModel: 'model-11',
            sheetModel: undefined,
            writtenAt: undefined,
            unlockAt: undefined,
            signature: undefined,
            createdAt: item.createdAt
          }));
          const all = [...((_data$letters = data.letters) !== null && _data$letters !== void 0 ? _data$letters : []), ...legacy];
          const visible = all.filter(item => (letterTab === 'all' || (letterTab === 'future' ? (0, _helpers.letterIsLocked)(item) : !(0, _helpers.letterIsLocked)(item))) && (0, _lettersFilter.letterAuthorMatches)(item.author, letterAuthorFilter, profile)).sort((a, b) => {
            var _ref, _a$unlockAt, _ref2, _b$unlockAt, _b$writtenAt, _a$writtenAt;
            const aLocked = (0, _helpers.letterIsLocked)(a),
              bLocked = (0, _helpers.letterIsLocked)(b);
            if (aLocked !== bLocked) return aLocked ? 1 : -1;
            return aLocked ? ((_ref = (_a$unlockAt = a.unlockAt) !== null && _a$unlockAt !== void 0 ? _a$unlockAt : a.unlockDate) !== null && _ref !== void 0 ? _ref : '').localeCompare((_ref2 = (_b$unlockAt = b.unlockAt) !== null && _b$unlockAt !== void 0 ? _b$unlockAt : b.unlockDate) !== null && _ref2 !== void 0 ? _ref2 : '') : ((_b$writtenAt = b.writtenAt) !== null && _b$writtenAt !== void 0 ? _b$writtenAt : b.date).localeCompare((_a$writtenAt = a.writtenAt) !== null && _a$writtenAt !== void 0 ? _a$writtenAt : a.date);
          });
          return visible.length ? (0, _jsxRuntime.jsx)("div", {
            className: "letter-envelope-grid",
            children: visible.map(item => {
              var _ref3, _chosenModel$src, _envelopeModelById, _item$unlockDate, _item$sheetModel, _item$sheetModel2, _item$signature, _item$signature2;
              const locked = (0, _helpers.letterIsLocked)(item);
              const author = item.author === 'Ramin' ? 'Ramin' : 'Kimia';
              const isOpen = openLetterId === item.id && !locked;
              const envelopeStyle = item.envelopeStyle || (author === 'Kimia' ? 'blush' : 'lavender');
              const waxSeal = 'rose';
              const chosenModel = (0, _envelopeModels.envelopeModelById)(item.envelopeModel);
              const legacyModelId = locked ? 'model-11' : item.envelopeStyle === 'blush' ? 'model-02' : item.envelopeStyle === 'lavender' ? 'model-04' : author === 'Kimia' ? 'model-13' : 'model-14';
              const envelopeImg = (_ref3 = (_chosenModel$src = chosenModel === null || chosenModel === void 0 ? void 0 : chosenModel.src) !== null && _chosenModel$src !== void 0 ? _chosenModel$src : (_envelopeModelById = (0, _envelopeModels.envelopeModelById)(legacyModelId)) === null || _envelopeModelById === void 0 ? void 0 : _envelopeModelById.src) !== null && _ref3 !== void 0 ? _ref3 : locked ? _envelopeAssets.ENVELOPE_FUTURE : author === 'Kimia' ? _envelopeAssets.ENVELOPE_KIMIA : _envelopeAssets.ENVELOPE_RAMIN;
              const envelopeAlt = locked ? tr('پاکت شبانه‌ی صورتی با ماه و ستاره، مهر و موم برای آینده', 'Night-pink envelope with moon and stars, sealed for the future') : author === 'Kimia' ? tr('پاکت سرخابی کیمیا با مهر طلایی قلب', 'Kimia’s magenta envelope with a gold heart seal') : tr('پاکت آبی آسمانی رامین با مهر طلایی قلب', 'Ramin’s sky-blue envelope with a gold heart seal');
              return (0, _jsxRuntime.jsxs)("article", {
                id: 'activity-letter-' + item.id,
                className: 'letter-envelope-card ' + (author === 'Kimia' ? 'letter-kimia' : 'letter-ramin') + (isOpen ? ' envelope-expanded' : ''),
                children: [(0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  className: 'love-postcard ' + (author === 'Kimia' ? 'postcard-kimia' : 'postcard-ramin') + (locked ? ' is-locked' : '') + (isOpen ? ' is-open' : ''),
                  onClick: () => {
                    if (!locked) setOpenLetterId(current => current === item.id ? null : item.id);
                  },
                  "aria-expanded": isOpen,
                  "aria-label": (locked ? tr('نامه‌ای برای آینده', 'A letter for the future') : item.title) + ' — ' + (locked ? tr('مهر و موم تا روز موعود', 'sealed until its day') : isOpen ? tr('بستن نامه', 'close letter') : tr('برای باز کردن لمس کن', 'tap to open')),
                  children: [(0, _jsxRuntime.jsxs)("span", {
                    className: "postcard-pill",
                    children: [(0, _jsxRuntime.jsx)("span", {
                      "aria-hidden": "true",
                      children: "\uD83D\uDC8C"
                    }), tr('نامهٔ عاشقانه', 'Love letter')]
                  }), (0, _jsxRuntime.jsxs)("span", {
                    className: "envelope-photo-wrap",
                    children: [(0, _jsxRuntime.jsx)("img", {
                      className: "envelope-photo",
                      src: envelopeImg,
                      alt: envelopeAlt,
                      loading: "lazy"
                    }), locked && (0, _jsxRuntime.jsx)("span", {
                      className: "envelope-lock-badge",
                      "aria-hidden": "true",
                      children: "\uD83D\uDD12"
                    })]
                  }), (0, _jsxRuntime.jsx)("strong", {
                    className: "envelope-card-title",
                    children: locked ? tr('نامه‌ای برای آینده 🔒', 'A letter for the future 🔒') : item.title
                  }), item.voiceNoteUrl && (0, _jsxRuntime.jsxs)("span", {
                    className: "postcard-voice",
                    children: [(0, _jsxRuntime.jsx)("span", {
                      className: "postcard-wave",
                      "aria-hidden": "true",
                      children: Array.from({
                        length: 21
                      }, (_, i) => (0, _jsxRuntime.jsx)("i", {
                        style: {
                          height: 6 + i * 13 % 17 + 'px'
                        }
                      }, i))
                    }), (0, _jsxRuntime.jsxs)("span", {
                      children: ["\uD83C\uDF99 ", tr('پیام صوتی دونفره', 'Voice note')]
                    })]
                  }), (0, _jsxRuntime.jsx)("span", {
                    className: "postcard-status",
                    children: locked ? '🔒 ' + tr('تا روز موعود مهر و موم است', 'Sealed until its day') : isOpen ? tr('بستن نامه ×', 'Close letter ×') : tr('برای باز کردن لمس کن', 'Tap to open')
                  }), (0, _jsxRuntime.jsxs)("span", {
                    className: "postcard-chips",
                    children: [((_item$writtenAt, _item$writtenAt2) => {
                      const closedParts = (0, _helpers.letterClosedParts)(item, language);
                      return (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                        children: [(0, _jsxRuntime.jsxs)("span", {
                          className: "postcard-chip postcard-chip-date",
                          children: ["\uD83D\uDCC5 ", (0, _jsxRuntime.jsx)("time", {
                            dateTime: (_item$writtenAt = item.writtenAt) !== null && _item$writtenAt !== void 0 ? _item$writtenAt : item.date,
                            children: closedParts.date
                          })]
                        }), closedParts.time && (0, _jsxRuntime.jsxs)("span", {
                          className: "postcard-chip postcard-chip-time",
                          children: ["\uD83D\uDD50 ", (0, _jsxRuntime.jsx)("time", {
                            dateTime: (_item$writtenAt2 = item.writtenAt) !== null && _item$writtenAt2 !== void 0 ? _item$writtenAt2 : item.date,
                            children: closedParts.time
                          })]
                        })]
                      });
                    })(), (0, _jsxRuntime.jsxs)("span", {
                      className: 'postcard-chip postcard-chip-sender ' + (author === 'Kimia' ? 'sender-kimia' : 'sender-ramin'),
                      children: [author === 'Kimia' ? '🩷' : '🩵', " ", tr('از طرف ', 'From '), author === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')]
                    })]
                  })]
                }), false && (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  className: 'love-envelope ' + (envelopeStyle === 'blush' ? 'envelope-blush' : 'envelope-lavender') + (isOpen ? ' is-open' : '') + (locked ? ' is-locked' : ''),
                  "aria-expanded": isOpen,
                  onClick: () => {
                    if (!locked) setOpenLetterId(current => current === item.id ? null : item.id);
                  },
                  children: [(0, _jsxRuntime.jsx)("span", {
                    className: "envelope-paper-grain",
                    "aria-hidden": "true"
                  }), (0, _jsxRuntime.jsx)("span", {
                    className: "envelope-flap",
                    "aria-hidden": "true"
                  }), (0, _jsxRuntime.jsx)("span", {
                    className: 'envelope-wax-seal seal-' + waxSeal,
                    "aria-hidden": "true",
                    children: (0, _jsxRuntime.jsx)("span", {
                      children: "\u221E"
                    })
                  }), (0, _jsxRuntime.jsxs)("span", {
                    className: "envelope-content",
                    children: [(0, _jsxRuntime.jsxs)("span", {
                      className: "envelope-meta",
                      children: [(0, _jsxRuntime.jsx)("b", {
                        children: author === 'Kimia' ? '♡ کیمیا' : '♡ رامین'
                      }), (0, _jsxRuntime.jsx)("time", {
                        children: (0, _helpers.dateLabel)((_item$unlockDate = item.unlockDate) !== null && _item$unlockDate !== void 0 ? _item$unlockDate : item.date, language)
                      })]
                    }), !isOpen && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                      children: [(0, _jsxRuntime.jsx)("strong", {
                        className: "envelope-title",
                        children: item.title
                      }), (0, _jsxRuntime.jsx)("span", {
                        className: "envelope-preview",
                        children: locked ? tr('این نامه تا روز موعود مهر و موم می‌ماند…', 'Sealed until its special day…') : tr('یک نامه‌ی کوچک، پر از حرف‌های نگفته…', 'A little letter, full of unspoken words…')
                      })]
                    }), (0, _jsxRuntime.jsx)("span", {
                      className: "envelope-open-hint",
                      children: locked ? '🔒 ' + tr('هنوز زمان بازشدن نرسیده', 'Not ready to open yet') : isOpen ? tr('بستن نامه ×', 'Close letter ×') : tr('برای باز کردن لمس کن', 'Tap to open')
                    })]
                  })]
                }), false && (0, _jsxRuntime.jsxs)("div", {
                  className: "letter-audio-teaser",
                  "aria-label": tr('پیام صوتی دونفره', 'A shared voice note'),
                  children: [(0, _jsxRuntime.jsx)("span", {
                    className: "letter-audio-wave",
                    "aria-hidden": "true",
                    children: Array.from({
                      length: 23
                    }, (_, i) => (0, _jsxRuntime.jsx)("i", {
                      style: {
                        height: 7 + i * 13 % 17 + 'px'
                      }
                    }, i))
                  }), (0, _jsxRuntime.jsx)("small", {
                    children: tr('پیام صوتی دونفره', 'A shared voice note')
                  })]
                }), isOpen && (0, _jsxRuntime.jsx)("div", {
                  className: "letter-sheet-wrap letter-sheet-reveal",
                  ref: el => {
                    if (el && !el.dataset.shown) {
                      el.dataset.shown = '1';
                      setTimeout(() => el.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                      }), 900);
                    }
                  },
                  dir: language === 'fa' ? 'rtl' : 'ltr',
                  children: (0, _jsxRuntime.jsxs)("div", {
                    className: 'letter-sheet letter-sheet-rose sheet-model-' + ((_item$sheetModel = item.sheetModel) !== null && _item$sheetModel !== void 0 ? _item$sheetModel : 'rose') + ' ' + (author === 'Kimia' ? 'sheet-kimia' : 'sheet-ramin'),
                    children: [((_item$sheetModel2 = item.sheetModel) !== null && _item$sheetModel2 !== void 0 ? _item$sheetModel2 : 'rose') === 'rose' && (0, _jsxRuntime.jsxs)(_jsxRuntime.Fragment, {
                      children: [(0, _jsxRuntime.jsx)("img", {
                        className: "letter-rose letter-rose-tl",
                        src: _letterSheetOrnaments.LETTER_ROSE_TL,
                        alt: "",
                        "aria-hidden": "true"
                      }), (0, _jsxRuntime.jsx)("img", {
                        className: "letter-rose letter-rose-br",
                        src: _letterSheetOrnaments.LETTER_ROSE_TL,
                        alt: "",
                        "aria-hidden": "true"
                      })]
                    }), (0, _jsxRuntime.jsx)("h6", {
                      className: "letter-sheet-title",
                      children: item.title
                    }), (0, _jsxRuntime.jsx)("p", {
                      className: "letter-sheet-body",
                      children: item.body
                    }), item.photo && (0, _jsxRuntime.jsxs)("button", {
                      type: "button",
                      className: "letter-photo-open",
                      onClick: () => setLetterViewer(item.photo),
                      children: [(0, _jsxRuntime.jsx)("img", {
                        src: item.photo,
                        alt: item.title
                      }), (0, _jsxRuntime.jsx)("span", {
                        children: tr('مشاهده عکس در اندازه کامل', 'View full size')
                      })]
                    }), item.voiceNoteUrl && (0, _jsxRuntime.jsxs)("div", {
                      className: "letter-voice-note",
                      children: [(0, _jsxRuntime.jsxs)("span", {
                        children: ["\uD83C\uDFA7 ", tr('صدای همراه نامه', 'A voice note')]
                      }), (0, _jsxRuntime.jsx)("audio", {
                        controls: true,
                        preload: "none",
                        src: item.voiceNoteUrl
                      })]
                    }), (0, _jsxRuntime.jsx)("div", {
                      className: "letter-sheet-footer",
                      children: (0, _jsxRuntime.jsx)("div", {
                        className: "letter-sheet-signoff",
                        children: (0, _jsxRuntime.jsxs)("span", {
                          className: "letter-signoff-inner",
                          children: [(0, _jsxRuntime.jsx)("span", {
                            className: "letter-signoff-phrase",
                            children: ((_item$signature = item.signature) === null || _item$signature === void 0 ? void 0 : _item$signature.trim()) === 'با تمام عشقم' || !((_item$signature2 = item.signature) !== null && _item$signature2 !== void 0 && _item$signature2.trim()) ? tr('برای تو، با تمام عشقم', 'For you, with all my love') : item.signature.trim()
                          }), (0, _jsxRuntime.jsx)("b", {
                            className: "letter-signoff-hand",
                            children: author === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')
                          })]
                        })
                      })
                    })]
                  })
                }), locked && (0, _jsxRuntime.jsxs)("div", {
                  className: "letter-locked-note",
                  children: ["\uD83D\uDD10 ", tr('زمان باز شدن:', 'Opens at:'), " ", (0, _helpers.letterUnlockLabel)(item, language)]
                }), (0, _jsxRuntime.jsx)("div", {
                  className: "letter-envelope-footer",
                  children: (0, _jsxRuntime.jsxs)("button", {
                    className: "icon-delete",
                    "aria-label": tr('حذف نامه', 'Delete letter'),
                    onClick: () => {
                      if (window.confirm(tr('این نامه حذف شود؟', 'Delete this letter?'))) setData(old => {
                        var _old$letters, _old$timeCapsules;
                        return {
                          ...old,
                          letters: ((_old$letters = old.letters) !== null && _old$letters !== void 0 ? _old$letters : []).filter(x => x.id !== item.id),
                          timeCapsules: ((_old$timeCapsules = old.timeCapsules) !== null && _old$timeCapsules !== void 0 ? _old$timeCapsules : []).filter(x => x.id !== item.id)
                        };
                      });
                    },
                    children: [(0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
                      size: 15
                    }), (0, _jsxRuntime.jsx)("span", {
                      children: tr('حذف نامه', 'Delete letter')
                    })]
                  })
                })]
              }, item.id);
            })
          }) : (0, _jsxRuntime.jsxs)("div", {
            className: "letter-empty",
            children: [(0, _jsxRuntime.jsx)("img", {
              src: _envelopeAssets.ENVELOPE_EVERYDAY,
              alt: tr('پاکت صورتی با پاپیون، منتظر اولین نامه', 'Pink bow envelope waiting for the first letter'),
              loading: "lazy"
            }), (0, _jsxRuntime.jsx)("p", {
              className: "muted",
              children: letterAuthorFilter === 'all' && letterTab === 'all' ? tr('هنوز نامه‌ای در این صندوقچه نیست؛ اولین پاکت عاشقانه را بسازید.', 'No letters here yet. Create your first little love letter.') : tr('در این نمایش نامه‌ای نیست: ', 'No letters in this view: ') + letterSummary
            }), (letterAuthorFilter !== 'all' || letterTab !== 'all') && (0, _jsxRuntime.jsxs)("button", {
              type: "button",
              className: "letters-empty-reset",
              onClick: () => {
                setLetterAuthorFilter('all');
                setLetterTab('all');
                setOpenLetterId(null);
              },
              children: ["\uD83D\uDC8C ", tr('دیدن همه‌ی نامه‌ها', 'See all letters')]
            })]
          });
        })()
      }), letterComposeOpen && (0, _jsxRuntime.jsx)("div", {
        className: "letter-compose-overlay",
        role: "presentation",
        onMouseDown: event => {
          if (event.target === event.currentTarget) setLetterComposeOpen(false);
        },
        children: (0, _jsxRuntime.jsxs)("section", {
          className: "letter-compose-sheet",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "letter-compose-title",
          dir: language === 'fa' ? 'rtl' : 'ltr',
          children: [(0, _jsxRuntime.jsxs)("div", {
            className: "letter-compose-sheet-head",
            children: [(0, _jsxRuntime.jsxs)("div", {
              children: [(0, _jsxRuntime.jsx)("span", {
                className: "eyebrow",
                children: tr('یک حرفِ ماندنی', 'A NOTE TO KEEP')
              }), (0, _jsxRuntime.jsx)("h4", {
                id: "letter-compose-title",
                children: tr('نامه‌ی تازه برای عشق من', 'A new letter for my love')
              })]
            }), (0, _jsxRuntime.jsx)("button", {
              type: "button",
              className: "letter-compose-close",
              onClick: () => setLetterComposeOpen(false),
              "aria-label": tr('بستن', 'Close'),
              children: (0, _jsxRuntime.jsx)(_lucideReact.X, {
                size: 19
              })
            })]
          }), (0, _jsxRuntime.jsxs)("div", {
            className: "letter-compose",
            children: [(0, _jsxRuntime.jsxs)("div", {
              className: "letter-compose-mode",
              role: "tablist",
              "aria-label": tr('نوع نامه', 'Letter kind'),
              children: [(0, _jsxRuntime.jsxs)("button", {
                type: "button",
                role: "tab",
                "aria-selected": letterComposeMode === 'past',
                className: letterComposeMode === 'past' ? 'active' : '',
                onClick: () => {
                  setLetterComposeMode('past');
                  setLetterDate((0, _helpers.localDateKey)(new Date()));
                  setLetterTime((0, _helpers.localTimeKey)(new Date()));
                },
                children: ["\uD83C\uDF37 ", tr('یادگاری گذشته', 'A past keepsake')]
              }), (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                role: "tab",
                "aria-selected": letterComposeMode === 'future',
                className: letterComposeMode === 'future' ? 'active' : '',
                onClick: () => {
                  setLetterComposeMode('future');
                  setLetterDate((0, _helpers.localDateKey)(new Date(Date.now() + 86400000)));
                  setLetterTime((0, _helpers.localTimeKey)(new Date()));
                },
                children: ["\uD83D\uDD12 ", tr('نامه‌ای برای آینده', 'A letter for the future')]
              })]
            }), (0, _jsxRuntime.jsx)("input", {
              value: letterTitle,
              onChange: e => setLetterTitle(e.target.value),
              placeholder: tr('عنوان نامه؛ مثلاً دلتنگی‌های امشب…', 'Letter title…')
            }), (0, _jsxRuntime.jsx)("textarea", {
              value: letterBody,
              onChange: e => setLetterBody(e.target.value),
              placeholder: letterComposeMode === 'future' ? tr('برای روزی که این نامه را باز می‌کنیم، چه می‌خواهی بنویسی؟', 'Write a message for the day this letter is opened…') : tr('از آن روز، حس‌وحال یا خاطره‌ای که می‌خواهی نگه داری بنویس…', 'Write the memory or feeling you want to keep…')
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "letter-date-label",
              children: [(0, _jsxRuntime.jsx)(_DualDatePicker.default, {
                label: letterComposeMode === 'future' ? tr('تاریخ باز شدن نامه', 'Unlock date') : tr('تاریخ این خاطره', 'Date of this memory'),
                value: letterDate,
                onChange: setLetterDate,
                profile: profile,
                language: language,
                min: letterComposeMode === 'future' ? (0, _helpers.localDateKey)(new Date()) : undefined,
                max: letterComposeMode === 'past' ? (0, _helpers.localDateKey)(new Date()) : undefined,
                accent: "pink"
              }), (0, _jsxRuntime.jsx)("small", {
                children: letterComposeMode === 'future' ? tr('نامه تا این تاریخ مهر و موم می‌ماند.', 'This letter stays sealed until this date.') : tr('تاریخی را انتخاب کن که این یادگاری به آن مربوط است.', 'Choose the date this keepsake belongs to.')
              })]
            }), (0, _jsxRuntime.jsxs)("label", {
              className: "letter-date-label",
              children: [letterComposeMode === 'future' ? tr('ساعت باز شدن نامه', 'Unlock time') : tr('ساعت نوشته شدن نامه', 'Time this letter was written'), (0, _jsxRuntime.jsx)(_helpers.Time24Select, {
                value: letterTime,
                onChange: setLetterTime,
                language: language,
                label: letterComposeMode === 'future' ? tr('ساعت باز شدن نامه', 'Unlock time') : tr('ساعت نوشته شدن نامه', 'Time this letter was written')
              }), (0, _jsxRuntime.jsx)("small", {
                children: letterComposeMode === 'future' ? tr('نامه دقیقاً در همین تاریخ و ساعت، به وقت گوشی تو، باز می‌شود.', 'The letter opens at exactly this date and time, in your phone timezone.') : tr('ساعتی را انتخاب کن که این نامه یا خاطره نوشته شده است.', 'Choose the time this letter or memory was written.')
              })]
            }), (0, _jsxRuntime.jsxs)("label", {
              className: "letter-date-label",
              children: [tr('مهر و امضای پایان نامه', 'Signature at the end of the letter'), (0, _jsxRuntime.jsxs)("select", {
                value: letterSignature,
                onChange: e => setLetterSignature(e.target.value),
                children: [(0, _jsxRuntime.jsx)("option", {
                  value: "\u0628\u0627 \u0645\u0647\u0631\u0650 \u0628\u06CC\u200C\u0646\u0647\u0627\u06CC\u062A",
                  children: tr('با مهرِ بی‌نهایت', 'With infinite love')
                }), (0, _jsxRuntime.jsx)("option", {
                  value: "\u0628\u0631\u0627\u06CC \u062A\u0648\u060C \u0628\u0627 \u062A\u0645\u0627\u0645 \u0639\u0634\u0642\u0645",
                  children: tr('برای تو، با تمام عشقم', 'For you, with all my love')
                }), (0, _jsxRuntime.jsx)("option", {
                  value: "\u062F\u0644\u062A\u0646\u06AF \u062A\u0648",
                  children: tr('دلتنگ تو', 'Missing you')
                }), (0, _jsxRuntime.jsx)("option", {
                  value: "\u062A\u0627 \u0627\u0628\u062F \u06A9\u0646\u0627\u0631\u062A\u0645",
                  children: tr('تا ابد کنارتم', 'Beside you forever')
                }), (0, _jsxRuntime.jsx)("option", {
                  value: "__custom",
                  children: tr('متن دلخواه خودم…', 'My own words…')
                })]
              }), letterSignature === '__custom' && (0, _jsxRuntime.jsx)("input", {
                value: letterSignatureCustom,
                maxLength: 60,
                onChange: e => setLetterSignatureCustom(e.target.value),
                placeholder: tr('مثلاً: عاشقانه‌ترین سلام من', 'e.g. My most loving hello')
              }), (0, _jsxRuntime.jsx)("small", {
                children: tr('این جمله پایین نامه، کنار اسمت دیده می‌شود.', 'This phrase appears at the bottom of the letter, beside your name.')
              })]
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "envelope-model-picker",
              children: [(0, _jsxRuntime.jsxs)("div", {
                className: "envelope-model-head",
                children: [(0, _jsxRuntime.jsx)("strong", {
                  children: tr('مدل پاکت نامه‌ات را انتخاب کن 💌', 'Choose your envelope model 💌')
                }), (0, _jsxRuntime.jsx)("small", {
                  children: tr('هر مدلی را که دوست داری بزن؛ همان پاکت در صندوقچه دیده می‌شود.', 'Tap the model you love; that envelope will show in the letter box.')
                })]
              }), (0, _jsxRuntime.jsxs)("div", {
                className: "envelope-model-grid",
                role: "radiogroup",
                "aria-label": tr('مدل پاکت نامه', 'Envelope model'),
                children: [(0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  role: "radio",
                  "aria-checked": letterEnvelopeModel === 'auto',
                  className: 'envelope-model-option' + (letterEnvelopeModel === 'auto' ? ' selected' : ''),
                  onClick: () => setLetterEnvelopeModel('auto'),
                  children: [(0, _jsxRuntime.jsx)("img", {
                    src: letterComposeMode === 'future' ? _envelopeAssets.ENVELOPE_FUTURE : profile === 'Kimia' ? _envelopeAssets.ENVELOPE_KIMIA : _envelopeAssets.ENVELOPE_RAMIN,
                    alt: "",
                    loading: "lazy"
                  }), (0, _jsxRuntime.jsx)("span", {
                    children: letterComposeMode === 'future' ? tr('شب صورتی آینده', 'Pink night, for the future') : profile === 'Kimia' ? tr('سرخابی کیمیا', 'Kimia magenta') : tr('آبی آسمانی رامین', 'Ramin sky blue')
                  }), letterEnvelopeModel === 'auto' && (0, _jsxRuntime.jsx)("b", {
                    "aria-hidden": "true",
                    children: "\u2713"
                  })]
                }), _envelopeModels.ENVELOPE_MODELS.map(model => (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  role: "radio",
                  "aria-checked": letterEnvelopeModel === model.id,
                  className: 'envelope-model-option' + (letterEnvelopeModel === model.id ? ' selected' : ''),
                  onClick: () => setLetterEnvelopeModel(model.id),
                  children: [(0, _jsxRuntime.jsx)("img", {
                    src: model.src,
                    alt: "",
                    loading: "lazy"
                  }), (0, _jsxRuntime.jsx)("span", {
                    children: language === 'fa' ? model.fa : model.en
                  }), letterEnvelopeModel === model.id && (0, _jsxRuntime.jsx)("b", {
                    "aria-hidden": "true",
                    children: "\u2713"
                  })]
                }, model.id))]
              })]
            }), (0, _jsxRuntime.jsxs)("div", {
              className: "envelope-model-picker sheet-model-picker",
              children: [(0, _jsxRuntime.jsxs)("div", {
                className: "envelope-model-head",
                children: [(0, _jsxRuntime.jsx)("strong", {
                  children: tr('طرح برگه‌ی داخل نامه 💌', 'Letter sheet design 💌')
                }), (0, _jsxRuntime.jsx)("small", {
                  children: tr('برای این نامه کدام برگه را دوست داری؟', 'Which sheet do you love for this letter?')
                })]
              }), (0, _jsxRuntime.jsx)("div", {
                className: "sheet-model-grid",
                role: "radiogroup",
                "aria-label": tr('طرح برگه نامه', 'Letter sheet design'),
                children: [['rose', 'رز کرمی', 'Cream rose', '🌹'], ['golomorgh', 'گل و مرغ سنتی', 'Gol-o-morgh', '✿'], ['pastel', 'پاستیلی مدرن', 'Modern pastel', '💗'], ['night', 'شب صورتی', 'Pink night', '☾'], ['shiraz', 'باغ شیراز', 'Shiraz garden', '🕊️'], ['snow', 'برفی', 'Snowy', '❄️'], ['autumn', 'پاییزی', 'Autumn', '🍂'], ['music', 'موسیقی', 'Music', '🎵'], ['sky', 'آبی آسمانی', 'Sky blue', '🩵'], ['gold', 'طلایی کلاسیک', 'Classic gold', '✨']].map(([id, fa, en, icon]) => (0, _jsxRuntime.jsxs)("button", {
                  type: "button",
                  role: "radio",
                  "aria-checked": letterSheetModel === id,
                  className: 'sheet-model-option sheet-thumb-' + id + (letterSheetModel === id ? ' selected' : ''),
                  onClick: () => setLetterSheetModel(id),
                  children: [(0, _jsxRuntime.jsxs)("span", {
                    className: "sheet-thumb-paper sheet-mini",
                    "aria-hidden": "true",
                    children: [(0, _jsxRuntime.jsx)("i", {
                      className: "sheet-mini-corner",
                      children: icon
                    }), (0, _jsxRuntime.jsx)("strong", {
                      className: "sheet-mini-title",
                      children: tr('برای تو', 'For you')
                    }), (0, _jsxRuntime.jsx)("em", {
                      className: "sheet-mini-line"
                    }), (0, _jsxRuntime.jsx)("small", {
                      className: "sheet-mini-body",
                      children: tr('دوستت دارم، امروز و همیشه…', 'I love you, today and always…')
                    }), (0, _jsxRuntime.jsx)("em", {
                      className: "sheet-mini-line"
                    }), (0, _jsxRuntime.jsx)("small", {
                      className: "sheet-mini-sign",
                      children: tr('با تمام عشقم ♥', 'With all my love ♥')
                    })]
                  }), (0, _jsxRuntime.jsx)("span", {
                    children: language === 'fa' ? fa : en
                  }), letterSheetModel === id && (0, _jsxRuntime.jsx)("b", {
                    "aria-hidden": "true",
                    children: "\u2713"
                  })]
                }, id))
              })]
            }), (0, _jsxRuntime.jsxs)("label", {
              className: "letter-date-label",
              children: [tr('لینک ویس (اختیاری)', 'Voice note link (optional)'), (0, _jsxRuntime.jsx)("input", {
                type: "url",
                value: letterVoiceNoteUrl,
                onChange: e => setLetterVoiceNoteUrl(e.target.value),
                placeholder: "https://\u2026"
              }), (0, _jsxRuntime.jsx)("small", {
                children: tr('پس از باز شدن نامه، پخش‌کننده‌ی صدا نمایش داده می‌شود.', 'An audio player appears when the letter is opened.')
              })]
            }), (0, _jsxRuntime.jsxs)("label", {
              className: "letter-photo-picker",
              children: ["\uD83D\uDCF7 ", tr('افزودن عکس نامه (اختیاری)', 'Add a letter photo (optional)'), (0, _jsxRuntime.jsx)("input", {
                type: "file",
                accept: "image/*",
                onChange: async e => {
                  var _e$target$files;
                  const file = (_e$target$files = e.target.files) === null || _e$target$files === void 0 ? void 0 : _e$target$files[0];
                  if (!file) return;
                  setLetterError('');
                  if (!file.type.startsWith('image/')) {
                    setLetterError(tr('لطفاً یک فایل تصویری انتخاب کنید.', 'Please choose an image file.'));
                    return;
                  }
                  if (file.size > 15 * 1024 * 1024) {
                    setLetterError(tr('حجم عکس اولیه باید کمتر از ۱۵ مگابایت باشد.', 'Original image must be under 15 MB.'));
                    return;
                  }
                  setLetterPhotoBusy(true);
                  try {
                    const bitmap = await createImageBitmap(file);
                    const scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.round(bitmap.width * scale);
                    canvas.height = Math.round(bitmap.height * scale);
                    const ctx = canvas.getContext('2d');
                    if (!ctx) throw new Error('canvas');
                    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
                    bitmap.close();
                    const blob = await new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('compress')), 'image/jpeg', 0.76));
                    if (blob.size > 2 * 1024 * 1024) throw new Error('large');
                    const reader = new FileReader();
                    reader.onload = () => setLetterPhoto(String(reader.result));
                    reader.onerror = () => setLetterError(tr('خواندن عکس ناموفق بود.', 'Could not read the image.'));
                    reader.readAsDataURL(blob);
                  } catch {
                    setLetterError(tr('فشرده‌سازی عکس ناموفق بود؛ عکس کوچک‌تری انتخاب کنید.', 'Could not compress this image; please choose a smaller one.'));
                  } finally {
                    setLetterPhotoBusy(false);
                    e.currentTarget.value = '';
                  }
                }
              })]
            }), letterPhoto && (0, _jsxRuntime.jsxs)("div", {
              className: "letter-photo-preview",
              children: [(0, _jsxRuntime.jsx)("img", {
                src: letterPhoto,
                alt: "Letter preview"
              }), (0, _jsxRuntime.jsxs)("button", {
                type: "button",
                onClick: () => setLetterPhoto(''),
                children: [tr('حذف عکس', 'Remove photo'), " \xD7"]
              })]
            }), letterError && (0, _jsxRuntime.jsx)("p", {
              className: "letter-error",
              children: letterError
            }), (0, _jsxRuntime.jsxs)("small", {
              className: "letter-author-note",
              children: [tr('نویسنده:', 'Written by:'), " ", (0, _jsxRuntime.jsx)("b", {
                className: profile === 'Kimia' ? 'letter-author-kimia' : 'letter-author-ramin',
                children: profile === 'Kimia' ? tr('کیمیا', 'Kimia') : tr('رامین', 'Ramin')
              })]
            }), (0, _jsxRuntime.jsxs)("button", {
              className: "primary-button",
              disabled: !letterTitle.trim() || !letterBody.trim() && !letterPhoto || !letterDate || !letterTime || letterComposeMode === 'future' && new Date(letterDate + 'T' + letterTime).getTime() <= Date.now() || letterComposeMode === 'past' && new Date(letterDate + 'T' + letterTime).getTime() > Date.now() || letterPhotoBusy || !!letterVoiceNoteUrl.trim() && !/^https?:\/\//i.test(letterVoiceNoteUrl.trim()),
              onClick: () => {
                const now = new Date().toISOString();
                const future = letterComposeMode === 'future';
                const author = profile === 'Ramin' ? 'Ramin' : 'Kimia';
                const envelopeModel = letterEnvelopeModel === 'auto' ? future ? 'model-11' : author === 'Kimia' ? 'model-13' : 'model-14' : letterEnvelopeModel;
                const envelopeStyle = author === 'Kimia' ? 'blush' : 'lavender';
                setData(old => {
                  var _old$letters2;
                  return {
                    ...old,
                    letters: [{
                      id: crypto.randomUUID(),
                      title: letterTitle.trim(),
                      body: letterBody.trim(),
                      author,
                      date: future ? now.slice(0, 10) : letterDate,
                      unlockDate: future ? letterDate : undefined,
                      writtenAt: future ? now : new Date(letterDate + 'T' + letterTime).toISOString(),
                      unlockAt: future ? new Date(letterDate + 'T' + letterTime).toISOString() : undefined,
                      signature: ((letterSignature === '__custom' ? letterSignatureCustom.trim() : letterSignature) || 'با مهرِ بی‌نهایت').slice(0, 60),
                      photo: letterPhoto || undefined,
                      voiceNoteUrl: letterVoiceNoteUrl.trim() || undefined,
                      envelopeStyle,
                      waxSeal: 'rose',
                      envelopeModel,
                      sheetModel: letterSheetModel,
                      createdAt: now
                    }, ...((_old$letters2 = old.letters) !== null && _old$letters2 !== void 0 ? _old$letters2 : [])]
                  };
                });
                setLetterTitle('');
                setLetterBody('');
                setLetterPhoto('');
                setLetterVoiceNoteUrl('');
                setLetterEnvelopeModel('auto');
                setLetterSheetModel('rose');
                setLetterDate((0, _helpers.localDateKey)(new Date()));
                setLetterTime((0, _helpers.localTimeKey)(new Date()));
                setLetterSignature('با مهرِ بی‌نهایت');
                setLetterSignatureCustom('');
                setLetterComposeOpen(false);
                setOpenLetterId(null);
                setLetterAuthorFilter('mine');
                setLetterTab(future ? 'future' : 'past');
              },
              children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
                size: 16
              }), letterPhotoBusy ? tr('در حال فشرده‌سازی عکس…', 'Compressing photo…') : letterComposeMode === 'future' ? tr('مهر و موم برای آینده', 'Seal for the future') : tr('ثبت در یادگاری‌های گذشته', 'Save to the past')]
            })]
          })]
        })
      })]
    })]
  });
}

})
