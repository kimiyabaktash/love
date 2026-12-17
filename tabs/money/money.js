Kimia.define("tabs/money/screen", (exports, get, session) => {
"use strict";
const { Wallet, Plus, Trash2, ChevronLeft } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: SectionArt } = get("components/SectionArt")
const { default: DualDatePicker } = get("components/DualDatePicker")
const { default: SharedBudgets } = get("tabs/money/shared-budgets")
const { dateLabel } = get("app/helpers")
const { useModel } = get("tabs/money/model")
function Screen(props) {
  var _data$accountExpenses, _data$accountExpenses2, _data$accountExpenses3;
  const {
    tr,
    setSharedTab,
    setSection,
    data,
    profile,
    language,
    setData,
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
    accountFormOpen,
    setAccountFormOpen,
    transferExpense
  } = useModel(props);
  return Dom.element("section", {
    className: "content-card money-ledger",
    children: [Dom.element(SectionArt, {
      kind: "money"
    }), Dom.element("div", {
      className: "money-ledger-head",
      children: [Dom.element("span", {
        className: "money-ledger-icon",
        children: Dom.element(Wallet, {
          size: 24
        })
      }), Dom.element("div", {
        children: [Dom.element("h3", {
          children: tr('حساب مشترک ما', 'Our shared account')
        }), Dom.element("p", {
          children: tr('هزینه‌های دونفره، با منشأ روشن و بدون دوباره‌شماری.', 'Shared expenses, clearly sourced and never double-counted.')
        })]
      })]
    }), Dom.element("div", {
      className: "account-hub-shortcuts",
      children: [Dom.element("button", {
        type: "button",
        className: "account-hub-shortcut shopping-shortcut",
        onClick: () => {
          setSharedTab('shopping');
          setSection('shared');
        },
        children: ["\uD83D\uDECD\uFE0F ", Dom.element("span", {
          children: [Dom.element("b", {
            children: tr('سبد ما', 'Our shopping list')
          }), Dom.element("small", {
            children: tr('خریدها و هزینه‌های خرید', 'Purchases & costs')
          })]
        }), Dom.element(ChevronLeft, {
          size: 17
        })]
      }), Dom.element("button", {
        type: "button",
        className: "account-hub-shortcut travel-shortcut",
        onClick: () => {
          setSharedTab('trips');
          setSection('shared');
        },
        children: ["\uD83E\uDDF3 ", Dom.element("span", {
          children: [Dom.element("b", {
            children: tr('ماجراجویی ما', 'Our adventures')
          }), Dom.element("small", {
            children: tr('برنامه سفر، چمدان و بودجه', 'Trips, packing & budget')
          })]
        }), Dom.element(ChevronLeft, {
          size: 17
        })]
      }), Dom.element("button", {
        type: "button",
        className: "account-hub-shortcut home-shortcut",
        onClick: () => {
          setSharedTab('home');
          setSection('shared');
        },
        children: ["\uD83C\uDFE1 ", Dom.element("span", {
          children: [Dom.element("b", {
            children: tr('خانه‌ی آینده‌ی ما', 'Our future home')
          }), Dom.element("small", {
            children: tr(("پیشرفت FHSA "+(globalThis.Couple?.man??'مرد')), ((globalThis.Couple?.man??'Man')+"’s FHSA progress"))
          })]
        }), Dom.element(ChevronLeft, {
          size: 17
        })]
      })]
    }), Dom.element(SharedBudgets, {
      data: data,
      profile: profile,
      language: language,
      update: setData
    }), Dom.element("button", {
      type: "button",
      className: 'collapsible-form-button account-form-open-button' + (accountFormOpen ? ' is-open' : ''),
      "aria-expanded": accountFormOpen,
      "aria-controls": "account-manual-form",
      onClick: () => setAccountFormOpen(v => !v),
      children: [Dom.element(Plus, {
        size: 17
      }), tr('ثبت هزینه جدید', 'Add an expense'), Dom.element("span", {
        className: "collapsible-form-chevron",
        "aria-hidden": "true",
        children: accountFormOpen ? '▴' : '▾'
      })]
    }), Dom.element("div", {
      className: 'collapsible-form' + (accountFormOpen ? ' is-open' : ''),
      "aria-hidden": !accountFormOpen,
      children: Dom.element("div", {
        className: "collapsible-form-inner",
        children: Dom.element("div", {
          className: "account-manual-form",
          id: "account-manual-form",
          children: [Dom.element("h4", {
            children: tr('ثبت هزینه جدید', 'Add an expense')
          }), Dom.element("input", {
            value: accountTitle,
            onChange: e => setAccountTitle(e.target.value),
            placeholder: tr('عنوان هزینه', 'Expense title')
          }), Dom.element("div", {
            className: "shared-fields",
            children: [Dom.element("input", {
              type: "number",
              min: "0",
              value: accountAmount,
              onChange: e => setAccountAmount(e.target.value),
              placeholder: tr('مبلغ واقعی', 'Actual amount')
            }), Dom.element("select", {
              value: accountCurrency,
              onChange: e => setAccountCurrency(e.target.value),
              children: [Dom.element("option", {
                children: "CAD"
              }), Dom.element("option", {
                children: "USD"
              }), Dom.element("option", {
                children: "\u062A\u0648\u0645\u0627\u0646"
              })]
            })]
          }), Dom.element("div", {
            className: "shared-fields account-date-fields",
            children: [Dom.element(DualDatePicker, {
              label: tr('تاریخ هزینه', 'Expense date'),
              value: accountDate,
              onChange: setAccountDate,
              profile: profile,
              language: language,
              accent: "green"
            }), Dom.element("input", {
              value: accountNote,
              onChange: e => setAccountNote(e.target.value),
              placeholder: tr('یادداشت (اختیاری)', 'Note (optional)')
            })]
          }), Dom.element("button", {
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
              setAccountFormOpen(false);
            },
            children: [Dom.element(Plus, {
              size: 16
            }), " ", tr('افزودن هزینه', 'Add expense')]
          })]
        })
      })
    }), Dom.element("div", {
      className: "account-ledger-summary",
      children: [Dom.element("strong", {
        children: tr('هزینه‌های ثبت‌شده', 'Recorded expenses')
      }), Dom.element("span", {
        children: [((_data$accountExpenses = data.accountExpenses) !== null && _data$accountExpenses !== void 0 ? _data$accountExpenses : []).length, " ", tr('مورد', 'entries')]
      })]
    }), Dom.element("div", {
      className: "account-ledger-list",
      children: ((_data$accountExpenses2 = data.accountExpenses) !== null && _data$accountExpenses2 !== void 0 ? _data$accountExpenses2 : []).slice().sort((a, b) => {
        var _b$date, _a$date, _b$createdAt, _a$createdAt;
        return String((_b$date = b.date) !== null && _b$date !== void 0 ? _b$date : '').localeCompare(String((_a$date = a.date) !== null && _a$date !== void 0 ? _a$date : '')) || String((_b$createdAt = b.createdAt) !== null && _b$createdAt !== void 0 ? _b$createdAt : '').localeCompare(String((_a$createdAt = a.createdAt) !== null && _a$createdAt !== void 0 ? _a$createdAt : ''));
      }).map(expense => Dom.element("article", {
        className: "account-expense-card",
        children: [Dom.element("div", {
          className: "account-expense-main",
          children: [Dom.element("strong", {
            children: expense.title
          }), Dom.element("small", {
            children: [dateLabel(expense.date, language), " \xB7 ", Dom.element("span", {
              className: "account-source-chip",
              children: expense.sourceLabel
            })]
          }), expense.note && Dom.element("p", {
            children: expense.note
          })]
        }), Dom.element("b", {
          children: [expense.amount.toLocaleString(), " ", expense.currency]
        }), Dom.element(OverflowMenu, {
          id: 'expense-' + expense.id,
          label: tr('گزینه‌های این هزینه', 'Expense options'),
          wrapClassName: "shared-item-menu",
          buttonClassName: "shared-item-menu-button",
          iconSize: 16,
          children: close => Dom.element("button", {
            type: "button",
            role: "menuitem",
            className: "danger",
            onClick: () => {
              close();
              if (!window.confirm(tr('این هزینه از حساب مشترک حذف شود؟', 'Remove this expense from the shared account?'))) return;
              setData(old => {
                var _old$accountExpenses;
                return {
                  ...old,
                  accountExpenses: ((_old$accountExpenses = old.accountExpenses) !== null && _old$accountExpenses !== void 0 ? _old$accountExpenses : []).filter(x => x.id !== expense.id)
                };
              });
            },
            children: [Dom.element(Trash2, {
              size: 15
            }), tr('حذف هزینه', 'Delete expense')]
          })
        })]
      }, expense.id))
    }), ((_data$accountExpenses3 = data.accountExpenses) !== null && _data$accountExpenses3 !== void 0 ? _data$accountExpenses3 : []).length === 0 && Dom.element("div", {
      className: "empty-state",
      children: [Dom.element(Wallet, {
        size: 30
      }), Dom.element("strong", {
        children: tr('هنوز هزینه‌ای ثبت نشده', 'No expenses yet')
      }), Dom.element("span", {
        children: tr('می‌توانی هزینه را مستقیم وارد کنی یا از سبد خرید و سفرها به حساب منتقل کنی.', 'Add an expense here or transfer it from shopping and trips.')
      })]
    }), Dom.element("p", {
      className: "account-ledger-footnote",
      children: tr('هر خرید یا مورد سفر با شناسه منبع یکتا ثبت می‌شود؛ انتقال دوباره همان مورد، هزینه تکراری ایجاد نمی‌کند. حذف از این صفحه فقط رکورد حساب را حذف می‌کند و آیتم اصلی در سبد یا سفر باقی می‌ماند.', 'Each source item can be transferred only once. Deleting an account entry leaves the original shopping/trip item intact.')
    })]
  });
}

Object.assign(exports, { default: Screen })
})
