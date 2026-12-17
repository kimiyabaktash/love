
Kimia.define("tabs/letters/letter-sheet-ornaments", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.LETTER_ROSE_TL = exports.LETTER_ROSE_BR = void 0;
// Rose corner ornaments cropped from Kimia's chosen preview (model 1), text/photo excluded.
const LETTER_ROSE_TL = exports.LETTER_ROSE_TL = 'data:image/webp;base64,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';
const LETTER_ROSE_BR = exports.LETTER_ROSE_BR = 'data:image/webp;base64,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';

})

Kimia.define("tabs/letters/letters-filter", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.letterAuthorMatches = letterAuthorMatches;
exports.letterAuthorOf = void 0;
exports.letterCounts = letterCounts;
exports.otherProfile = void 0;
// Letter author filters, relative to the current user: «نامه‌های من» is
// always the current profile and the other chip names the partner (Kimia
// sees «نامه‌های رامین», Ramin sees «نامه‌های کیمیا»). Legacy letters with
// an unknown author are shown as Kimia's in the list, so counting uses
// the same normalisation and no letter disappears from the counters.

const letterAuthorOf = author => author === 'Ramin' ? 'Ramin' : 'Kimia';
exports.letterAuthorOf = letterAuthorOf;
const otherProfile = profile => profile === 'Kimia' ? 'Ramin' : 'Kimia';
exports.otherProfile = otherProfile;
function letterAuthorMatches(author, filter, profile) {
  if (filter === 'all') return true;
  const who = letterAuthorOf(author);
  return filter === 'mine' ? who === profile : who === otherProfile(profile);
}
function letterCounts(items, profile, filter, isLocked) {
  const mine = items.filter(item => letterAuthorOf(item.author) === profile).length;
  const other = items.filter(item => letterAuthorOf(item.author) === otherProfile(profile)).length;
  const inFilter = items.filter(item => letterAuthorMatches(item.author, filter, profile));
  return {
    all: items.length,
    mine,
    other,
    timeAll: inFilter.length,
    past: inFilter.filter(item => !isLocked(item)).length,
    future: inFilter.filter(item => isLocked(item)).length
  };
}

})

Kimia.define("tabs/letters/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
var _helpers = get("app/helpers");
var _lettersFilter = get("tabs/letters/letters-filter");
function useModel(props) {
  var _data$letters, _data$timeCapsules;
  const {
    setSection,
    profile,
    language,
    tr,
    data,
    setData,
    sharedTab
  } = props;
  const [shopTitle, setShopTitle] = (0, _react.useState)('');
  const [shopCategory, setShopCategory] = (0, _react.useState)('خانه و روزمره');
  const [shopPriority, setShopPriority] = (0, _react.useState)('necessary');
  const [shopPrice, setShopPrice] = (0, _react.useState)('');
  const [shopCurrency, setShopCurrency] = (0, _react.useState)('تومان');
  const [shopNote, setShopNote] = (0, _react.useState)('');
  const [shopFilter, setShopFilter] = (0, _react.useState)('همه');
  const [tripTitle, setTripTitle] = (0, _react.useState)('');
  const [tripDestination, setTripDestination] = (0, _react.useState)('');
  const [tripDates, setTripDates] = (0, _react.useState)('');
  const [tripStartDate, setTripStartDate] = (0, _react.useState)('');
  const [tripEndDate, setTripEndDate] = (0, _react.useState)('');
  const [tripChecklist, setTripChecklist] = (0, _react.useState)('');
  const [tripExperiences, setTripExperiences] = (0, _react.useState)('');
  const [tripBudget, setTripBudget] = (0, _react.useState)('');
  const [tripCurrency, setTripCurrency] = (0, _react.useState)('CAD');
  const [letterTab, setLetterTab] = _react.useState('all')
  _react.useLayoutEffect(() => {
    if(sharedTab === 'letters') document.documentElement.dataset.sectionTheme = letterTab === 'future' ? 'time-capsule' : 'letters'
  }, [letterTab, sharedTab])
  const [letterAuthorFilter, setLetterAuthorFilter] = (0, _react.useState)('all');
  const [letterComposeMode, setLetterComposeMode] = (0, _react.useState)('past');
  const [letterComposeOpen, setLetterComposeOpen] = (0, _react.useState)(false);
  const [openLetterId, setOpenLetterId] = (0, _react.useState)(null);
  const [letterEnvelopeModel, setLetterEnvelopeModel] = (0, _react.useState)('auto');
  const [letterSheetModel, setLetterSheetModel] = (0, _react.useState)('rose');
  const [letterVoiceNoteUrl, setLetterVoiceNoteUrl] = (0, _react.useState)('');
  const [letterTitle, setLetterTitle] = (0, _react.useState)('');
  const [letterBody, setLetterBody] = (0, _react.useState)('');
  const [letterDate, setLetterDate] = (0, _react.useState)((0, _helpers.localDateKey)(new Date()));
  const [letterTime, setLetterTime] = (0, _react.useState)((0, _helpers.localTimeKey)(new Date()));
  const [letterSignature, setLetterSignature] = (0, _react.useState)('با مهرِ بی‌نهایت');
  const [letterSignatureCustom, setLetterSignatureCustom] = (0, _react.useState)('');
  const [letterPhoto, setLetterPhoto] = (0, _react.useState)('');
  const [letterPhotoBusy, setLetterPhotoBusy] = (0, _react.useState)(false);
  const [letterError, setLetterError] = (0, _react.useState)('');
  const [letterViewer, setLetterViewer] = (0, _react.useState)(null);
  const transferExpense = entry => {
    if (!Number.isFinite(entry.amount) || entry.amount <= 0) return;
    setData(old => {
      var _old$accountExpenses;
      const expenses = (_old$accountExpenses = old.accountExpenses) !== null && _old$accountExpenses !== void 0 ? _old$accountExpenses : [];
      if (expenses.some(x => x.sourceType === entry.sourceType && x.sourceId === entry.sourceId)) return old;
      // A trip can be recorded either as one overall budget OR as individual task costs, never both.
      if (entry.sourceType === 'trip' && expenses.some(x => x.sourceType === 'trip-task' && x.sourceId.startsWith(entry.sourceId + ':'))) return old;
      if (entry.sourceType === 'trip-task' && expenses.some(x => x.sourceType === 'trip' && x.sourceId === entry.sourceId.split(':')[0])) return old;
      return {
        ...old,
        accountExpenses: [{
          ...entry,
          id: crypto.randomUUID(),
          date: entry.date || (0, _helpers.localDateKey)(new Date()),
          createdAt: new Date().toISOString()
        }, ...expenses]
      };
    });
  };
  const letterCountItems = [...((_data$letters = data.letters) !== null && _data$letters !== void 0 ? _data$letters : []), ...((_data$timeCapsules = data.timeCapsules) !== null && _data$timeCapsules !== void 0 ? _data$timeCapsules : []).map(item => ({
    author: 'Kimia',
    unlockDate: item.unlockDate,
    unlockAt: undefined
  }))];
  const letterPartner = (0, _lettersFilter.otherProfile)(profile);
  const letterCounts = (0, _lettersFilter.letterCounts)(letterCountItems, profile, letterAuthorFilter, _helpers.letterIsLocked);
  const letterVisibleCount = letterCountItems.filter(item => (0, _lettersFilter.letterAuthorMatches)(item.author, letterAuthorFilter, profile) && (letterTab === 'all' || (letterTab === 'future' ? (0, _helpers.letterIsLocked)(item) : !(0, _helpers.letterIsLocked)(item)))).length;
  const letterMineLabel = tr('نامه‌های من ' + (profile === 'Kimia' ? '🩷' : '🩵'), 'My letters ' + (profile === 'Kimia' ? '🩷' : '🩵'));
  const letterOtherLabel = letterPartner === 'Ramin' ? tr('نامه‌های رامین 🩵', 'Ramin’s letters 🩵') : tr('نامه‌های کیمیا 🩷', 'Kimia’s letters 🩷');
  const letterSummary = tr(letterVisibleCount + ' نامه · ' + (letterAuthorFilter === 'all' ? 'همه‌ی نامه‌ها' : letterAuthorFilter === 'mine' ? letterMineLabel : letterOtherLabel) + ' · ' + (letterTab === 'all' ? 'همه‌ی زمان‌ها' : letterTab === 'past' ? 'بازشده و گذشته 🌷' : 'آینده و قفل‌دار 🔒'), letterVisibleCount + ' letters · ' + (letterAuthorFilter === 'all' ? 'All letters' : letterAuthorFilter === 'mine' ? letterMineLabel : letterOtherLabel) + ' · ' + (letterTab === 'all' ? 'All times' : letterTab === 'past' ? 'Opened & past' : 'Future & sealed'));
  return {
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
  };
}

})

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
