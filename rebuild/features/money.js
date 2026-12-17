
Kimia.define("tabs/money/model", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useModel = useModel;
var _react = get("react");
var _helpers = get("app/helpers");
function useModel(props) {
  const {
    setSection,
    profile,
    language,
    tr,
    data,
    setData,
    setSharedTab
  } = props;
  const [accountTitle, setAccountTitle] = (0, _react.useState)('');
  const [accountAmount, setAccountAmount] = (0, _react.useState)('');
  const [accountCurrency, setAccountCurrency] = (0, _react.useState)('CAD');
  const [accountDate, setAccountDate] = (0, _react.useState)((0, _helpers.localDateKey)(new Date()));
  const [accountNote, setAccountNote] = (0, _react.useState)('');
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
  return {
    setSection,
    language,
    profile,
    tr,
    data,
    setData,
    setSharedTab,
    accountTitle,
    setAccountTitle,
    accountAmount,
    setAccountAmount,
    accountCurrency,
    setAccountCurrency,
    accountDate,
    setAccountDate,
    accountNote,
    setAccountNote,
    transferExpense
  };
}

})

Kimia.define("tabs/money/screen", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = MoneyTab;
var _lucideReact = get("icons");
var _DualDatePicker = _interopRequireDefault(get("components/DualDatePicker"));
var _SectionArt = _interopRequireDefault(get("components/SectionArt"));
var _model = get("tabs/money/model");
var _helpers = get("app/helpers");
var _jsxRuntime = get("jsx");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function MoneyTab(props) {
  var _data$accountExpenses, _data$accountExpenses2, _data$accountExpenses3;
  const {
    setSection,
    language,
    profile,
    tr,
    data,
    setData,
    setSharedTab,
    accountTitle,
    setAccountTitle,
    accountAmount,
    setAccountAmount,
    accountCurrency,
    setAccountCurrency,
    accountDate,
    setAccountDate,
    accountNote,
    setAccountNote,
    transferExpense
  } = (0, _model.useModel)(props);
  return (0, _jsxRuntime.jsxs)("section", {
    className: "content-card money-ledger",
    children: [(0, _jsxRuntime.jsx)(_SectionArt.default, {
      kind: "money"
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "money-ledger-head",
      children: [(0, _jsxRuntime.jsx)("span", {
        className: "money-ledger-icon",
        children: (0, _jsxRuntime.jsx)(_lucideReact.Wallet, {
          size: 24
        })
      }), (0, _jsxRuntime.jsxs)("div", {
        children: [(0, _jsxRuntime.jsx)("h3", {
          children: tr('حساب مشترک ما', 'Our shared account')
        }), (0, _jsxRuntime.jsx)("p", {
          children: tr('هزینه‌های دونفره، با منشأ روشن و بدون دوباره‌شماری.', 'Shared expenses, clearly sourced and never double-counted.')
        })]
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "account-hub-shortcuts",
      children: [(0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: "account-hub-shortcut shopping-shortcut",
        onClick: () => {
          setSharedTab('shopping');
          setSection('shared');
        },
        children: ["\uD83D\uDECD\uFE0F ", (0, _jsxRuntime.jsxs)("span", {
          children: [(0, _jsxRuntime.jsx)("b", {
            children: tr('سبد ما', 'Our shopping list')
          }), (0, _jsxRuntime.jsx)("small", {
            children: tr('خریدها و هزینه‌های خرید', 'Purchases & costs')
          })]
        }), (0, _jsxRuntime.jsx)(_lucideReact.ChevronLeft, {
          size: 17
        })]
      }), (0, _jsxRuntime.jsxs)("button", {
        type: "button",
        className: "account-hub-shortcut travel-shortcut",
        onClick: () => {
          setSharedTab('trips');
          setSection('shared');
        },
        children: ["\uD83E\uDDF3 ", (0, _jsxRuntime.jsxs)("span", {
          children: [(0, _jsxRuntime.jsx)("b", {
            children: tr('ماجراجویی ما', 'Our adventures')
          }), (0, _jsxRuntime.jsx)("small", {
            children: tr('برنامه سفر، چمدان و بودجه', 'Trips, packing & budget')
          })]
        }), (0, _jsxRuntime.jsx)(_lucideReact.ChevronLeft, {
          size: 17
        })]
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "account-manual-form",
      children: [(0, _jsxRuntime.jsx)("h4", {
        children: tr('ثبت هزینه جدید', 'Add an expense')
      }), (0, _jsxRuntime.jsx)("input", {
        value: accountTitle,
        onChange: e => setAccountTitle(e.target.value),
        placeholder: tr('عنوان هزینه', 'Expense title')
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "shared-fields",
        children: [(0, _jsxRuntime.jsx)("input", {
          type: "number",
          min: "0",
          value: accountAmount,
          onChange: e => setAccountAmount(e.target.value),
          placeholder: tr('مبلغ واقعی', 'Actual amount')
        }), (0, _jsxRuntime.jsxs)("select", {
          value: accountCurrency,
          onChange: e => setAccountCurrency(e.target.value),
          children: [(0, _jsxRuntime.jsx)("option", {
            children: "CAD"
          }), (0, _jsxRuntime.jsx)("option", {
            children: "USD"
          }), (0, _jsxRuntime.jsx)("option", {
            children: "\u062A\u0648\u0645\u0627\u0646"
          })]
        })]
      }), (0, _jsxRuntime.jsxs)("div", {
        className: "shared-fields account-date-fields",
        children: [(0, _jsxRuntime.jsx)(_DualDatePicker.default, {
          label: tr('تاریخ هزینه', 'Expense date'),
          value: accountDate,
          onChange: setAccountDate,
          profile: profile,
          language: language,
          accent: "green"
        }), (0, _jsxRuntime.jsx)("input", {
          value: accountNote,
          onChange: e => setAccountNote(e.target.value),
          placeholder: tr('یادداشت (اختیاری)', 'Note (optional)')
        })]
      }), (0, _jsxRuntime.jsxs)("button", {
        className: "primary-button",
        disabled: !accountTitle.trim() || !(Number(accountAmount) > 0),
        onClick: () => {
          transferExpense({
            title: accountTitle.trim(),
            amount: Number(accountAmount),
            currency: accountCurrency,
            date: accountDate,
            note: accountNote.trim(),
            sourceType: 'manual',
            sourceId: crypto.randomUUID(),
            sourceLabel: tr('ثبت دستی', 'Manual entry')
          });
          setAccountTitle('');
          setAccountAmount('');
          setAccountNote('');
        },
        children: [(0, _jsxRuntime.jsx)(_lucideReact.Plus, {
          size: 16
        }), " ", tr('افزودن هزینه', 'Add expense')]
      })]
    }), (0, _jsxRuntime.jsxs)("div", {
      className: "account-ledger-summary",
      children: [(0, _jsxRuntime.jsx)("strong", {
        children: tr('هزینه‌های ثبت‌شده', 'Recorded expenses')
      }), (0, _jsxRuntime.jsxs)("span", {
        children: [((_data$accountExpenses = data.accountExpenses) !== null && _data$accountExpenses !== void 0 ? _data$accountExpenses : []).length, " ", tr('مورد', 'entries')]
      })]
    }), (0, _jsxRuntime.jsx)("div", {
      className: "account-ledger-list",
      children: ((_data$accountExpenses2 = data.accountExpenses) !== null && _data$accountExpenses2 !== void 0 ? _data$accountExpenses2 : []).slice().sort((a, b) => {
        var _b$date, _a$date, _b$createdAt, _a$createdAt;
        return String((_b$date = b.date) !== null && _b$date !== void 0 ? _b$date : '').localeCompare(String((_a$date = a.date) !== null && _a$date !== void 0 ? _a$date : '')) || String((_b$createdAt = b.createdAt) !== null && _b$createdAt !== void 0 ? _b$createdAt : '').localeCompare(String((_a$createdAt = a.createdAt) !== null && _a$createdAt !== void 0 ? _a$createdAt : ''));
      }).map(expense => (0, _jsxRuntime.jsxs)("article", {
        className: "account-expense-card",
        children: [(0, _jsxRuntime.jsxs)("div", {
          className: "account-expense-main",
          children: [(0, _jsxRuntime.jsx)("strong", {
            children: expense.title
          }), (0, _jsxRuntime.jsxs)("small", {
            children: [(0, _helpers.dateLabel)(expense.date, language), " \xB7 ", (0, _jsxRuntime.jsx)("span", {
              className: "account-source-chip",
              children: expense.sourceLabel
            })]
          }), expense.note && (0, _jsxRuntime.jsx)("p", {
            children: expense.note
          })]
        }), (0, _jsxRuntime.jsxs)("b", {
          children: [expense.amount.toLocaleString(), " ", expense.currency]
        }), (0, _jsxRuntime.jsx)("button", {
          className: "icon-delete",
          "aria-label": tr('حذف هزینه', 'Delete expense'),
          onClick: () => {
            if (!window.confirm(tr('این هزینه از حساب مشترک حذف شود؟', 'Remove this expense from the shared account?'))) return;
            setData(old => {
              var _old$accountExpenses;
              return {
                ...old,
                accountExpenses: ((_old$accountExpenses = old.accountExpenses) !== null && _old$accountExpenses !== void 0 ? _old$accountExpenses : []).filter(x => x.id !== expense.id)
              };
            });
          },
          children: (0, _jsxRuntime.jsx)(_lucideReact.Trash2, {
            size: 15
          })
        })]
      }, expense.id))
    }), ((_data$accountExpenses3 = data.accountExpenses) !== null && _data$accountExpenses3 !== void 0 ? _data$accountExpenses3 : []).length === 0 && (0, _jsxRuntime.jsxs)("div", {
      className: "empty-state",
      children: [(0, _jsxRuntime.jsx)(_lucideReact.Wallet, {
        size: 30
      }), (0, _jsxRuntime.jsx)("strong", {
        children: tr('هنوز هزینه‌ای ثبت نشده', 'No expenses yet')
      }), (0, _jsxRuntime.jsx)("span", {
        children: tr('می‌توانی هزینه را مستقیم وارد کنی یا از سبد خرید و سفرها به حساب منتقل کنی.', 'Add an expense here or transfer it from shopping and trips.')
      })]
    }), (0, _jsxRuntime.jsx)("p", {
      className: "account-ledger-footnote",
      children: tr('هر خرید یا مورد سفر با شناسه منبع یکتا ثبت می‌شود؛ انتقال دوباره همان مورد، هزینه تکراری ایجاد نمی‌کند. حذف از این صفحه فقط رکورد حساب را حذف می‌کند و آیتم اصلی در سبد یا سفر باقی می‌ماند.', 'Each source item can be transferred only once. Deleting an account entry leaves the original shopping/trip item intact.')
    })]
  });
}

})
