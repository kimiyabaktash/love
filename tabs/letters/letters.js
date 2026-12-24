Kimia.define("tabs/letters/screen", (exports, get, session) => {
"use strict";
const { ENVELOPE_EVERYDAY, ENVELOPE_FUTURE, ENVELOPE_KIMIA, ENVELOPE_RAMIN } = get("tabs/letters/envelope-assets")
const { letterMailboxOf, textDirection } = get("tabs/letters/letters-filter")
const { MAILBOX_KIMIA, MAILBOX_RAMIN, MAILBOX_FUTURE, MAILBOX_LONGING, HAFEZIEH } = get("tabs/letters/mailbox-assets")
const { ENVELOPE_MODELS, envelopeModelById } = get("tabs/letters/envelope-models")
const { SHEET_MODELS, loadSheetArt, loadAllSheetArt, sheetModelOf } = get("tabs/letters/sheet-models")
const { HAFEZ_FALS } = get("poems")
const { Check, Plus, BookHeart, Trash2, X, ChevronRight, ChevronDown, Feather } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: SectionArt } = get("components/SectionArt")
const { default: DualDatePicker } = get("components/DualDatePicker")
const { default: SharedBudgets } = get("tabs/money/shared-budgets")
const { formatDualDate } = get("lib/date-calendar")
const { localDateKey, letterIsLocked, toFaDigits, jalaliDateLabel, dateLabel, letterClosedParts, letterUnlockLabel, localTimeKey, Time24Select } = get("app/helpers")
const { useModel } = get("tabs/letters/model")
const { LongingEnvelopes } = get("tabs/letters/together")
function Screen(props) {
  var _data$shoppingItems, _data$trips, _falTodayRecord$poemF, _falTodayRecord$poemE, _falTodayRecord$refle, _falTodayRecord$refle2;
  const {
    sharedTab,
    setSection,
    tr,
    data,
    profile,
    language,
    setData,
    quoteIndex,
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
    openMailbox,
    setOpenMailbox,
    falOpen,
    setFalOpen,
    longingOpen,
    setLongingOpen,
    letterComposeMode,
    setLetterComposeMode,
    letterComposeOpen,
    setLetterComposeOpen,
    editingLetterId,
    setEditingLetterId,
    openLetterId,
    setOpenLetterId,
    letterEnvelopeModel,
    setLetterEnvelopeModel,
    letterSheetModel,
    setLetterSheetModel,
    letterVoiceNoteUrl,
    setLetterVoiceNoteUrl,
    letterAuthor,
    setLetterAuthor,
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
    letterMailboxCounts,
    letterAuthorFilter,
    setLetterAuthorFilter,
    letterTimeFilter,
    setLetterTimeFilter,
    letterFilterCounts,
    sealedLongingForMe,
    falTodayKey,
    falTodayRecord,
    falHistory,
    recordTodayFal
  } = useModel(props);
  // 1.1.0.89: tapping the latest envelope on home lands here with the
  // letter already open (jump carries openLetter + its mailbox).
  ViewState.watch(() => {
    try {
      const jump = JSON.parse(session.getItem('jump') || '{}');
      if (jump.openLetter) {
        if (jump.mailbox) setOpenMailbox(jump.mailbox);
        setOpenLetterId(jump.openLetter);
      }
    } catch {}
  }, []);
  return Dom.element("section", {
    className: "content-card shared-hub",
    children: [sharedTab !== 'letters' && Dom.element("button", {
      type: "button",
      className: "account-back-link",
      onClick: () => setSection('money'),
      children: [Dom.element(ChevronRight, {
        size: 16
      }), " ", tr('بازگشت به حساب ما', 'Back to Our Account')]
    }), sharedTab === 'letters' ? Dom.element(Dom.group, {
      children: [Dom.element(SectionArt, {
        kind: "letters"
      }), Dom.element("div", {
        className: "mood-dashboard-heading",
        children: [Dom.element("div", {
          children: Dom.element("h3", {
            children: tr('نامه و دلنوشته', 'Letters & Notes')
          })
        }), Dom.element("span", {
          children: "\u2661"
        })]
      })]
    }) : sharedTab === 'trips' ? Dom.element(Dom.group, {
      children: [Dom.element(SectionArt, {
        kind: "trips"
      }), Dom.element("div", {
        className: "mood-dashboard-heading",
        children: [Dom.element("div", {
          children: [Dom.element("h3", {
            children: tr('سفرهای ما', 'Our Trips')
          }), Dom.element("p", {
            className: "muted",
            children: tr('سفرهای دونفره‌مان، از رؤیا تا چمدان', 'Our trips together, from dream to suitcase')
          })]
        }), Dom.element("span", {
          children: "\u2661"
        })]
      })]
    }) : sharedTab === 'home' ? Dom.element(Dom.group, {
      children: [Dom.element(SectionArt, {
        kind: "future"
      }), Dom.element("div", {
        className: "mood-dashboard-heading",
        children: [Dom.element("div", {
          children: [Dom.element("h3", {
            children: tr('خانه‌ی آینده‌ی ما', 'Our Future Home')
          }), Dom.element("p", {
            className: "muted",
            children: tr(("پیشرفت FHSA "+(globalThis.Couple?.man??'مرد')+"، قدم‌به‌قدم تا خانه‌مان"), ((globalThis.Couple?.man??'Man')+"’s FHSA progress, step by step to our home"))
          })]
        }), Dom.element("span", {
          children: "\u2661"
        })]
      })]
    }) : Dom.element(Dom.group, {
      children: [Dom.element(SectionArt, {
        kind: "shopping"
      }), Dom.element("div", {
        className: "mood-dashboard-heading",
        children: [Dom.element("div", {
          children: [Dom.element("h3", {
            children: tr('سبد ما', 'Our Basket')
          }), Dom.element("p", {
            className: "muted",
            children: tr('لیست خرید مشترکمان، برای خانه و سفر و هدیه', 'Our shared shopping list for home, trips and gifts')
          })]
        }), Dom.element("span", {
          children: "\u2661"
        })]
      })]
    }), sharedTab === 'home' && Dom.element(SharedBudgets, {
      data: data,
      profile: profile,
      language: language,
      update: setData,
      part: "home"
    }), sharedTab === 'shopping' && Dom.element("div", {
      className: "shared-panel",
      children: [Dom.element("div", {
        className: "shared-form",
        children: [Dom.element("input", {
          value: shopTitle,
          onChange: e => setShopTitle(e.target.value),
          placeholder: tr('چه چیزی بخریم؟', 'What should we buy?')
        }), Dom.element("div", {
          className: "shared-fields",
          children: [Dom.element("select", {
            value: shopCategory,
            onChange: e => setShopCategory(e.target.value),
            children: [Dom.element("option", {
              children: "\u062E\u0627\u0646\u0647 \u0648 \u0631\u0648\u0632\u0645\u0631\u0647"
            }), Dom.element("option", {
              children: "\u0647\u062F\u06CC\u0647 \u0648 \u0622\u0631\u0632\u0648\u0647\u0627"
            }), Dom.element("option", {
              children: "\u0633\u0641\u0631 \u0648 \u0645\u0646\u0627\u0633\u0628\u062A"
            })]
          }), Dom.element("select", {
            value: shopPriority,
            onChange: e => setShopPriority(e.target.value),
            children: [Dom.element("option", {
              value: "necessary",
              children: "\u0636\u0631\u0648\u0631\u06CC"
            }), Dom.element("option", {
              value: "nice",
              children: "\u062F\u0648\u0633\u062A\u200C\u062F\u0627\u0634\u062A\u0646\u06CC"
            })]
          }), Dom.element("input", {
            type: "number",
            min: "0",
            value: shopPrice,
            onChange: e => setShopPrice(e.target.value),
            placeholder: "\u0642\u06CC\u0645\u062A \u062A\u0642\u0631\u06CC\u0628\u06CC"
          }), Dom.element("select", {
            value: shopCurrency,
            onChange: e => setShopCurrency(e.target.value),
            children: [Dom.element("option", {
              children: "\u062A\u0648\u0645\u0627\u0646"
            }), Dom.element("option", {
              children: "CAD"
            }), Dom.element("option", {
              children: "USD"
            })]
          })]
        }), Dom.element("input", {
          value: shopNote,
          onChange: e => setShopNote(e.target.value),
          placeholder: tr('یادداشت کوتاه (اختیاری)', 'Short note (optional)')
        }), Dom.element("button", {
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
          children: [Dom.element(Plus, {
            size: 16
          }), " \u0627\u0641\u0632\u0648\u062F\u0646 \u0628\u0647 \u0633\u0628\u062F"]
        })]
      }), Dom.element("div", {
        className: "shared-filters",
        children: Dom.element("select", {
          value: shopFilter,
          onChange: e => setShopFilter(e.target.value),
          children: [Dom.element("option", {
            children: "\u0647\u0645\u0647"
          }), Dom.element("option", {
            children: "\u062E\u0627\u0646\u0647 \u0648 \u0631\u0648\u0632\u0645\u0631\u0647"
          }), Dom.element("option", {
            children: "\u0647\u062F\u06CC\u0647 \u0648 \u0622\u0631\u0632\u0648\u0647\u0627"
          }), Dom.element("option", {
            children: "\u0633\u0641\u0631 \u0648 \u0645\u0646\u0627\u0633\u0628\u062A"
          }), Dom.element("option", {
            children: "\u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647"
          }), Dom.element("option", {
            children: "\u062E\u0631\u06CC\u062F\u0647\u200C\u0634\u062F\u0647"
          })]
        })
      }), Dom.element("div", {
        className: "shared-list",
        children: ((_data$shoppingItems = data.shoppingItems) !== null && _data$shoppingItems !== void 0 ? _data$shoppingItems : []).filter(x => shopFilter === 'همه' || x.category === shopFilter || shopFilter === 'باقی‌مانده' && !x.bought || shopFilter === 'خریده‌شده' && x.bought).map(item => {
          var _data$accountExpenses, _data$accountExpenses2;
          return Dom.element("article", {
            className: 'shared-entry ' + (item.bought ? 'is-done' : ''),
            children: [Dom.element("label", {
              children: [Dom.element("input", {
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
              }), Dom.element("span", {
                children: [Dom.element("b", {
                  children: item.title
                }), Dom.element("small", {
                  children: [item.category, " \xB7 ", item.priority === 'necessary' ? 'ضروری' : 'دوست‌داشتنی', item.note ? ' · ' + item.note : '']
                })]
              })]
            }), Dom.element("strong", {
              children: item.price ? item.price.toLocaleString() + ' ' + item.currency : '—'
            }), item.price > 0 && !((_data$accountExpenses = data.accountExpenses) !== null && _data$accountExpenses !== void 0 ? _data$accountExpenses : []).some(x => x.sourceType === 'shopping' && x.sourceId === item.id) && Dom.element("button", {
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
            }), ((_data$accountExpenses2 = data.accountExpenses) !== null && _data$accountExpenses2 !== void 0 ? _data$accountExpenses2 : []).some(x => x.sourceType === 'shopping' && x.sourceId === item.id) && Dom.element("span", {
              className: "account-source-chip",
              children: ["\u2713 ", tr('در حساب ثبت شد', 'In account')]
            }), Dom.element(OverflowMenu, {
              id: 'shop-' + item.id,
              label: tr('گزینه‌های این خرید', 'Shopping item options'),
              wrapClassName: "shared-item-menu",
              buttonClassName: "shared-item-menu-button",
              iconSize: 16,
              children: close => Dom.element("button", {
                type: "button",
                role: "menuitem",
                className: "danger",
                onClick: () => {
                  close();
                  if (window.confirm(tr('این مورد از سبد حذف شود؟', 'Remove this from the basket?'))) setData(old => {
                    var _old$shoppingItems3;
                    return {
                      ...old,
                      shoppingItems: ((_old$shoppingItems3 = old.shoppingItems) !== null && _old$shoppingItems3 !== void 0 ? _old$shoppingItems3 : []).filter(x => x.id !== item.id)
                    };
                  });
                },
                children: [Dom.element(Trash2, {
                  size: 15
                }), tr('حذف', 'Delete')]
              })
            })]
          }, item.id);
        })
      }), Dom.element("div", {
        className: "shared-total",
        children: [Dom.element("b", {
          children: "\u062C\u0645\u0639 \u062A\u0642\u0631\u06CC\u0628\u06CC \u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647"
        }), ['تومان', 'CAD', 'USD'].map(currency => {
          var _data$shoppingItems2;
          return Dom.element("span", {
            children: [currency, ": ", ((_data$shoppingItems2 = data.shoppingItems) !== null && _data$shoppingItems2 !== void 0 ? _data$shoppingItems2 : []).filter(x => !x.bought && x.currency === currency).reduce((sum, x) => sum + x.price, 0).toLocaleString()]
          }, currency);
        })]
      })]
    }), sharedTab === 'trips' && Dom.element("div", {
      className: "shared-panel",
      children: [Dom.element("div", {
        className: "shared-form",
        children: [Dom.element("input", {
          value: tripTitle,
          onChange: e => setTripTitle(e.target.value),
          placeholder: "\u0639\u0646\u0648\u0627\u0646 \u0633\u0641\u0631"
        }), Dom.element("input", {
          value: tripDestination,
          onChange: e => setTripDestination(e.target.value),
          placeholder: "\u0645\u0642\u0635\u062F"
        }), Dom.element("div", {
          className: "shared-fields trip-date-fields",
          children: [Dom.element(DualDatePicker, {
            label: tr('تاریخ شروع سفر (اختیاری)', 'Trip start date (optional)'),
            value: tripStartDate,
            onChange: iso => {
              setTripStartDate(iso);
              const dual = iso ? formatDualDate(iso, profile === 'Kimia' ? 'jalaali' : 'gregorian', language) : null;
              setTripDates(iso && tripEndDate ? dual.primary + ' ' + tr('تا', 'to') + ' ' + formatDualDate(tripEndDate, profile === 'Kimia' ? 'jalaali' : 'gregorian', language).primary : iso ? dual.primary + ' · ' + dual.secondary : '');
            },
            profile: profile,
            language: language,
            max: tripEndDate || undefined,
            allowClear: true,
            accent: "blue"
          }), Dom.element(DualDatePicker, {
            label: tr('تاریخ پایان سفر (اختیاری)', 'Trip end date (optional)'),
            value: tripEndDate,
            onChange: iso => {
              setTripEndDate(iso);
              const dual = iso ? formatDualDate(iso, profile === 'Kimia' ? 'jalaali' : 'gregorian', language) : null;
              setTripDates(iso && tripStartDate ? formatDualDate(tripStartDate, profile === 'Kimia' ? 'jalaali' : 'gregorian', language).primary + ' ' + tr('تا', 'to') + ' ' + dual.primary : iso ? dual.primary + ' · ' + dual.secondary : '');
            },
            profile: profile,
            language: language,
            min: tripStartDate || undefined,
            allowClear: true,
            accent: "blue"
          })]
        }), Dom.element("input", {
          value: tripDates,
          onChange: e => setTripDates(e.target.value),
          placeholder: tr('بازه زمانی تقریبی یا توضیح تاریخ؛ مثلاً تابستان ۱۴۰۶', 'Approximate date range or note; e.g. summer 2027')
        }), Dom.element("textarea", {
          value: tripChecklist,
          onChange: e => setTripChecklist(e.target.value),
          placeholder: "\u0648\u0633\u0627\u06CC\u0644 \u0686\u0645\u062F\u0627\u0646\u061B \u0647\u0631 \u0645\u0648\u0631\u062F \u062F\u0631 \u06CC\u06A9 \u062E\u0637"
        }), Dom.element("textarea", {
          value: tripExperiences,
          onChange: e => setTripExperiences(e.target.value),
          placeholder: "\u062C\u0627\u0647\u0627 \u0648 \u062A\u062C\u0631\u0628\u0647\u200C\u0647\u0627\u06CC\u06CC \u06A9\u0647 \u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u06CC\u0645\u061B \u0647\u0631 \u0645\u0648\u0631\u062F \u062F\u0631 \u06CC\u06A9 \u062E\u0637"
        }), Dom.element("div", {
          className: "shared-fields",
          children: [Dom.element("input", {
            type: "number",
            min: "0",
            value: tripBudget,
            onChange: e => setTripBudget(e.target.value),
            placeholder: "\u0628\u0631\u0622\u0648\u0631\u062F \u0647\u0632\u06CC\u0646\u0647"
          }), Dom.element("select", {
            value: tripCurrency,
            onChange: e => setTripCurrency(e.target.value),
            children: [Dom.element("option", {
              children: "CAD"
            }), Dom.element("option", {
              children: "USD"
            }), Dom.element("option", {
              children: "\u062A\u0648\u0645\u0627\u0646"
            })]
          })]
        }), Dom.element("button", {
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
          children: [Dom.element(Plus, {
            size: 16
          }), " \u062B\u0628\u062A \u0633\u0641\u0631"]
        })]
      }), Dom.element("div", {
        className: "shared-list",
        children: ((_data$trips = data.trips) !== null && _data$trips !== void 0 ? _data$trips : []).map(trip => {
          var _data$accountExpenses7, _data$accountExpenses8;
          return Dom.element("article", {
            className: "trip-card",
            children: [Dom.element("div", {
              className: "trip-heading",
              children: [Dom.element("div", {
                children: [Dom.element("b", {
                  children: trip.title
                }), Dom.element("small", {
                  children: ["\uD83D\uDCCD ", trip.destination, " \xB7 ", trip.dateRange || 'بدون تاریخ']
                })]
              }), Dom.element("button", {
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
            }), Dom.element("p", {
              className: "muted",
              children: "\u0686\u0645\u062F\u0627\u0646 \u0648 \u0648\u0633\u0627\u06CC\u0644"
            }), trip.checklist.map(task => {
              var _task$amount2, _task$amount3, _data$accountExpenses3, _data$accountExpenses4;
              return Dom.element("div", {
                className: "trip-task-row",
                children: [Dom.element("label", {
                  className: "trip-task",
                  children: [Dom.element("input", {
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
                }), Dom.element("div", {
                  className: "trip-cost-tools",
                  children: [Dom.element("input", {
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
                  }), Dom.element("select", {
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
                    children: [Dom.element("option", {
                      children: "CAD"
                    }), Dom.element("option", {
                      children: "USD"
                    }), Dom.element("option", {
                      children: "\u062A\u0648\u0645\u0627\u0646"
                    })]
                  }), ((_task$amount3 = task.amount) !== null && _task$amount3 !== void 0 ? _task$amount3 : 0) > 0 && Dom.element("button", {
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
            }), Dom.element("p", {
              className: "muted",
              children: "\u062C\u0627\u0647\u0627 \u0648 \u062A\u062C\u0631\u0628\u0647\u200C\u0647\u0627"
            }), trip.experiences.map(task => {
              var _task$amount5, _task$amount6, _data$accountExpenses5, _data$accountExpenses6;
              return Dom.element("div", {
                className: "trip-task-row",
                children: [Dom.element("label", {
                  className: "trip-task",
                  children: [Dom.element("input", {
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
                }), Dom.element("div", {
                  className: "trip-cost-tools",
                  children: [Dom.element("input", {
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
                  }), Dom.element("select", {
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
                    children: [Dom.element("option", {
                      children: "CAD"
                    }), Dom.element("option", {
                      children: "USD"
                    }), Dom.element("option", {
                      children: "\u062A\u0648\u0645\u0627\u0646"
                    })]
                  }), ((_task$amount6 = task.amount) !== null && _task$amount6 !== void 0 ? _task$amount6 : 0) > 0 && Dom.element("button", {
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
            }), Dom.element("small", {
              className: "trip-budget",
              children: ["\u0628\u0631\u0622\u0648\u0631\u062F \u0647\u0632\u06CC\u0646\u0647: ", trip.budget.toLocaleString(), " ", trip.currency, " \xB7 \u067E\u06CC\u0634\u0631\u0641\u062A: ", [...trip.checklist, ...trip.experiences].filter(x => x.done).length, "/", trip.checklist.length + trip.experiences.length]
            }), trip.budget > 0 && Dom.element("div", {
              className: "trip-account-row",
              children: ((_data$accountExpenses7 = data.accountExpenses) !== null && _data$accountExpenses7 !== void 0 ? _data$accountExpenses7 : []).some(x => x.sourceType === 'trip' && x.sourceId === trip.id) ? Dom.element("span", {
                className: "account-source-chip",
                children: ["\u2713 ", tr('هزینه کلی سفر در حساب ثبت شده', 'Trip total added to account')]
              }) : ((_data$accountExpenses8 = data.accountExpenses) !== null && _data$accountExpenses8 !== void 0 ? _data$accountExpenses8 : []).some(x => x.sourceType === 'trip-task' && x.sourceId.startsWith(trip.id + ':')) ? Dom.element("span", {
                className: "account-source-chip",
                children: tr('هزینه‌های جزئی این سفر ثبت شده‌اند؛ برای جلوگیری از دوباره‌شماری، مبلغ کلی قابل انتقال نیست.', 'Individual trip costs are recorded; the trip total is locked to prevent double counting.')
              }) : Dom.element("button", {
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
    }), sharedTab === 'letters' && Dom.element("div", {
      className: "shared-panel letters-panel letters-mailbox-panel",
      children: [Dom.element("div", {
        className: "mailbox-grid",
        role: "group",
        "aria-label": tr('صندوق‌های نامه', 'Letter mailboxes'),
        children: [{
          id: 'kimia',
          art: MAILBOX_KIMIA,
          label: tr(("صندوق " + (globalThis.Couple?.woman ?? 'زن')), ((globalThis.Couple?.woman ?? 'Woman') + "’s mailbox")),
          count: letterMailboxCounts.kimia,
          unit: tr('نامه', 'letters'),
          badge: 0
        }, {
          id: 'ramin',
          art: MAILBOX_RAMIN,
          label: tr(("صندوق " + (globalThis.Couple?.man ?? 'مرد')), ((globalThis.Couple?.man ?? 'Man') + "’s mailbox")),
          count: letterMailboxCounts.ramin,
          unit: tr('نامه', 'letters'),
          badge: 0
        }, {
          id: 'future',
          art: MAILBOX_FUTURE,
          label: tr('صندوق آینده', 'Future mailbox'),
          count: letterMailboxCounts.future,
          unit: tr('نامه', 'letters'),
          badge: 0
        }, {
          id: 'longing',
          art: MAILBOX_LONGING,
          label: tr('صندوق دلتنگی', 'Longing mailbox'),
          count: letterMailboxCounts.longing,
          unit: tr('پاکت', 'envelopes'),
          badge: sealedLongingForMe
        }].map(box => Dom.element("button", {
          type: "button",
          className: 'mailbox-card mailbox-' + box.id,
          "aria-expanded": box.id === 'longing' ? longingOpen : undefined,
          onClick: () => {
            setOpenLetterId(null);
            if (box.id === 'longing') {
              // 1.1.0.140 — open/close the longing envelopes panel
              // right under the mailboxes (was: scroll to a section
              // that no longer exists, so the tap did nothing).
              const next = !longingOpen;
              setLongingOpen(next);
              if (next) setTimeout(() => document.querySelector('.tg-envelopes')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
              }), 80);
              return;
            }
            setLongingOpen(false);
            if (box.id === 'future') {
              setLetterAuthorFilter('all');
              setLetterTimeFilter('future');
              return;
            }
            setLetterAuthorFilter(box.id === 'kimia' ? profile === 'Kimia' ? 'mine' : 'other' : profile === 'Ramin' ? 'mine' : 'other');
            setLetterTimeFilter('past');
          },
          children: [box.badge > 0 && Dom.element("span", {
            className: "mailbox-badge",
            "aria-label": tr('پاکت مهرشده برای تو', 'Sealed envelope for you'),
            children: ["\u2B50 ", language === 'fa' ? toFaDigits(box.badge) : box.badge]
          }), Dom.element("img", {
            className: "mailbox-art",
            src: box.art,
            alt: "",
            "aria-hidden": "true",
            width: 320,
            height: 320,
            loading: "lazy",
            decoding: "async",
            draggable: false
          }), Dom.element("span", {
            className: "mailbox-text",
            children: [Dom.element("strong", {
              className: "mailbox-name",
              children: box.label
            }), Dom.element("span", {
              className: "mailbox-count",
              children: [language === 'fa' ? toFaDigits(box.count) : box.count, " ", box.unit]
            })]
          })]
        }, box.id))
      }), longingOpen && Dom.element(LongingEnvelopes, {
        data,
        profile,
        language,
        update: setData
      }), Dom.element("button", {
        type: "button",
        className: "letter-compose-launch letter-compose-launch-top mailbox-compose",
        onClick: () => {
          setEditingLetterId(null);
          setLetterComposeMode(letterTimeFilter === 'future' ? 'future' : 'past');
          setLetterComposeOpen(true);
        },
        children: [Dom.element(Feather, {
          size: 19
        }), Dom.element("span", {
          children: tr('نوشتن نامه‌ی جدید', 'Write a new letter')
        }), Dom.element("span", {
          className: "compose-launch-heart",
          "aria-hidden": "true",
          children: "\uD83D\uDC8C"
        })]
      }), Dom.element("button", {
        type: "button",
        className: 'fal-launch' + (falOpen ? ' is-open' : ''),
        "aria-expanded": falOpen,
        "aria-controls": "fal-today-panel",
        onClick: () => setFalOpen(open => !open),
        children: [Dom.element("img", {
          className: "fal-launch-art",
          src: HAFEZIEH,
          alt: "",
          "aria-hidden": "true",
          width: 720,
          height: 273,
          loading: "lazy",
          decoding: "async",
          draggable: false
        }), Dom.element("span", {
          className: "fal-launch-text",
          children: [Dom.element("strong", {
            children: tr('فال حافظ امروز ما', 'Our Hafez fal today')
          }), Dom.element("small", {
            children: tr('شعر امروز از دیوان حافظ', 'Today’s poem from the Divan of Hafez')
          })]
        }), Dom.element(ChevronDown, {
          size: 19,
          className: "fal-launch-chevron",
          "aria-hidden": "true"
        })]
      }), falOpen && Dom.element("section", {
        id: "fal-today-panel",
        className: "fal-today-card",
        "aria-label": tr('فال حافظ امروز ما', 'Our Hafez fal today'),
        children: [Dom.element("div", {
          className: "fal-today-head",
          children: [Dom.element("h4", {
            children: tr('فال حافظ امروز ما', 'Our Hafez fal today')
          }), Dom.element("small", {
            children: [jalaliDateLabel(falTodayKey), " \xB7 ", dateLabel(falTodayKey, language)]
          })]
        }), Dom.element("div", {
          className: "fal-today-poem",
          dir: language === 'fa' ? 'rtl' : 'ltr',
          children: (language === 'fa' ? (_falTodayRecord$poemF = falTodayRecord === null || falTodayRecord === void 0 ? void 0 : falTodayRecord.poemFa) !== null && _falTodayRecord$poemF !== void 0 ? _falTodayRecord$poemF : HAFEZ_FALS[quoteIndex].fa : (_falTodayRecord$poemE = falTodayRecord === null || falTodayRecord === void 0 ? void 0 : falTodayRecord.poemEn) !== null && _falTodayRecord$poemE !== void 0 ? _falTodayRecord$poemE : HAFEZ_FALS[quoteIndex].en).split('\n').map((line, i) => Dom.element("span", {
            children: line
          }, i))
        }), Dom.element("p", {
          className: "fal-today-reflection",
          dir: language === 'fa' ? 'rtl' : 'ltr',
          children: language === 'fa' ? (_falTodayRecord$refle = falTodayRecord === null || falTodayRecord === void 0 ? void 0 : falTodayRecord.reflectionFa) !== null && _falTodayRecord$refle !== void 0 ? _falTodayRecord$refle : HAFEZ_FALS[quoteIndex].reflectionFa : (_falTodayRecord$refle2 = falTodayRecord === null || falTodayRecord === void 0 ? void 0 : falTodayRecord.reflectionEn) !== null && _falTodayRecord$refle2 !== void 0 ? _falTodayRecord$refle2 : HAFEZ_FALS[quoteIndex].reflectionEn
        }), Dom.element("button", {
          type: "button",
          className: "fal-record-button",
          onClick: recordTodayFal,
          disabled: !!falTodayRecord,
          children: falTodayRecord ? Dom.element(Dom.group, {
            children: [Dom.element(Check, {
              size: 16
            }), tr('شعر امروز با تاریخش ثبت شد', 'Today’s poem is recorded with its date')]
          }) : Dom.element(Dom.group, {
            children: [Dom.element(BookHeart, {
              size: 16
            }), tr('ثبت شعر امروز با تاریخ', 'Record today’s poem with its date')]
          })
        }), Dom.element("p", {
          className: "fal-today-note",
          children: tr('شعر هر روز با تاریخش همین‌جا می‌ماند؛ داخل نامه‌ها نمی‌رود 🤍', 'Each day’s poem stays here with its date; it never goes inside letters 🤍')
        }), falHistory.length > 0 && Dom.element("div", {
          className: "fal-history",
          children: [Dom.element("h5", {
            children: tr('فال روزهای گذشته', 'Past days’ fals')
          }), falHistory.map(record => {
            var _record$poemEn, _record$poemEn2;
            return Dom.element("details", {
              className: "fal-history-item",
              children: [Dom.element("summary", {
                children: [Dom.element("span", {
                  children: ["\uD83C\uDF19 ", jalaliDateLabel(record.date)]
                }), Dom.element("small", {
                  children: (language === 'fa' ? record.poemFa : (_record$poemEn = record.poemEn) !== null && _record$poemEn !== void 0 ? _record$poemEn : record.poemFa).split('\n')[0]
                })]
              }), Dom.element("div", {
                className: "fal-history-poem",
                dir: language === 'fa' ? 'rtl' : 'ltr',
                children: (language === 'fa' ? record.poemFa : (_record$poemEn2 = record.poemEn) !== null && _record$poemEn2 !== void 0 ? _record$poemEn2 : record.poemFa).split('\n').map((line, i) => Dom.element("span", {
                  children: line
                }, i))
              }), (language === 'fa' ? record.reflectionFa : record.reflectionEn) && Dom.element("p", {
                className: "fal-history-reflection",
                children: language === 'fa' ? record.reflectionFa : record.reflectionEn
              }), Dom.element("small", {
                className: "fal-history-date",
                children: dateLabel(record.date, language)
              })]
            }, record.id);
          })]
        })]
      }), Dom.element("div", {
        className: 'mailbox-panel letters-list-panel',
        children: [Dom.element("div", {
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
              envelopeModel: 'model-40',
              sheetModel: undefined,
              writtenAt: undefined,
              unlockAt: undefined,
              signature: undefined,
              createdAt: item.createdAt
            }));
            const all = [...((_data$letters = data.letters) !== null && _data$letters !== void 0 ? _data$letters : []), ...legacy];
            const visible = all.filter(item => {
              const author = item.author === 'Ramin' ? 'Ramin' : 'Kimia';
              const locked = letterIsLocked(item);
              const authorOk = letterAuthorFilter === 'all' || letterAuthorFilter === 'mine' ? letterAuthorFilter === 'all' || author === profile : author !== profile;
              const timeOk = letterTimeFilter === 'all' || letterTimeFilter === 'future' ? letterTimeFilter === 'all' || locked : !locked;
              return authorOk && timeOk;
            }).sort((a, b) => {
              var _ref, _a$unlockAt, _ref2, _b$unlockAt, _b$writtenAt, _a$writtenAt;
              return letterTimeFilter === 'future' ? ((_ref = (_a$unlockAt = a.unlockAt) !== null && _a$unlockAt !== void 0 ? _a$unlockAt : a.unlockDate) !== null && _ref !== void 0 ? _ref : '').localeCompare((_ref2 = (_b$unlockAt = b.unlockAt) !== null && _b$unlockAt !== void 0 ? _b$unlockAt : b.unlockDate) !== null && _ref2 !== void 0 ? _ref2 : '') : ((_b$writtenAt = b.writtenAt) !== null && _b$writtenAt !== void 0 ? _b$writtenAt : b.date).localeCompare((_a$writtenAt = a.writtenAt) !== null && _a$writtenAt !== void 0 ? _a$writtenAt : a.date);
            });
            return visible.length ? Dom.element("div", {
              className: "letter-row-list letter-big-list",
              children: visible.map(item => {
                var _ref3, _chosenModel$src, _envelopeModelById, _item$body$split$find, _item$sheetModel, _item$sheetModel2, _item$signature, _item$signature2;
                const locked = letterIsLocked(item);
                const author = item.author === 'Ramin' ? 'Ramin' : 'Kimia';
                const isOpen = openLetterId === item.id && !locked;
                const chosenModel = envelopeModelById(item.envelopeModel);
                const legacyModelId = locked ? 'model-40' : item.envelopeStyle === 'blush' ? 'model-47' : item.envelopeStyle === 'lavender' ? 'model-42' : author === 'Kimia' ? 'model-47' : 'model-46';
                const envelopeImg = (_ref3 = (_chosenModel$src = chosenModel === null || chosenModel === void 0 ? void 0 : chosenModel.src) !== null && _chosenModel$src !== void 0 ? _chosenModel$src : (_envelopeModelById = envelopeModelById(legacyModelId)) === null || _envelopeModelById === void 0 ? void 0 : _envelopeModelById.src) !== null && _ref3 !== void 0 ? _ref3 : locked ? ENVELOPE_FUTURE : author === 'Kimia' ? ENVELOPE_KIMIA : ENVELOPE_RAMIN;
                const closedParts = letterClosedParts(item, language);
                const preview = locked ? '🔒 ' + tr('زمان باز شدن:', 'Opens at:') + ' ' + letterUnlockLabel(item, language) : ((_item$body$split$find = item.body.split('\n').find(line => line.trim())) !== null && _item$body$split$find !== void 0 ? _item$body$split$find : '').slice(0, 90);
                return Dom.element("article", {
                  id: 'activity-letter-' + item.id,
                  className: 'letter-row ' + (author === 'Kimia' ? 'letter-kimia' : 'letter-ramin') + (isOpen ? ' is-open' : '') + (locked ? ' is-locked' : ''),
                  children: [Dom.element("button", {
                    type: "button",
                    className: "letter-row-button",
                    onClick: () => {
                      if (!locked) setOpenLetterId(current => current === item.id ? null : item.id);
                    },
                    "aria-expanded": isOpen,
                    "aria-label": (locked ? tr('نامه‌ای برای آینده', 'A letter for the future') : item.title) + ' — ' + (locked ? tr('مهر و موم تا روز موعود', 'sealed until its day') : isOpen ? tr('بستن نامه', 'close letter') : tr('برای باز کردن لمس کن', 'tap to open')),
                    children: [Dom.element("img", {
                      className: "letter-row-thumb",
                      src: envelopeImg,
                      alt: "",
                      loading: "lazy"
                    }), Dom.element("span", {
                      className: "letter-row-main",
                      children: [Dom.element("strong", {
                        className: "letter-row-title",
                        children: locked ? tr('نامه‌ای برای آینده 🔒', 'A letter for the future 🔒') : item.title
                      }), locked && Dom.element("small", {
                        className: "letter-row-preview",
                        children: preview
                      }), Dom.element("small", {
                        className: "letter-row-meta",
                        children: [Dom.element("span", {
                          className: author === 'Kimia' ? 'sender-kimia' : 'sender-ramin',
                          children: [author === 'Kimia' ? '🩷' : '🩵', " ", tr('از طرف ', 'From '), author === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))]
                        }), Dom.element("span", {
                          children: ["\uD83D\uDCC5 ", closedParts.date, closedParts.time ? ' · ' + closedParts.time : '']
                        })]
                      })]
                    }), Dom.element("span", {
                      className: "letter-row-chevron",
                      "aria-hidden": "true",
                      children: locked ? '🔒' : isOpen ? '×' : '‹'
                    })]
                  }), isOpen && Dom.element("div", {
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
                    children: Dom.element("div", {
                      className: 'letter-sheet sheet-model-' + sheetModelOf(item.sheetModel) + ' ' + (author === 'Kimia' ? 'sheet-kimia' : 'sheet-ramin'),
                      children: [loadSheetArt(sheetModelOf(item.sheetModel)), Dom.element("h6", {
                        className: "letter-sheet-title" + (textDirection(item.title) === 'ltr' ? " letter-latin" : ""),
                        dir: textDirection(item.title),
                        children: item.title
                      }), Dom.element("p", {
                        className: "letter-sheet-body",
                        children: String(item.body ?? '').split('\n').map((line, i) => Dom.element("span", {
                          className: "letter-line" + (textDirection(line) === 'ltr' ? " letter-latin" : ""),
                          dir: textDirection(line),
                          children: line || "\u00A0"
                        }, i))
                      }), item.photo && Dom.element("button", {
                        type: "button",
                        className: "letter-photo-open",
                        onClick: () => setLetterViewer(item.photo),
                        children: [Dom.element("img", {
                          src: item.photo,
                          alt: item.title
                        }), Dom.element("span", {
                          children: tr('مشاهده عکس در اندازه کامل', 'View full size')
                        })]
                      }), item.voiceNoteUrl && Dom.element("div", {
                        className: "letter-voice-note",
                        children: [Dom.element("span", {
                          children: ["\uD83C\uDFA7 ", tr('صدای همراه نامه', 'A voice note')]
                        }), Dom.element("audio", {
                          controls: true,
                          preload: "none",
                          src: item.voiceNoteUrl
                        })]
                      }), Dom.element("div", {
                        className: "letter-sheet-footer",
                        children: Dom.element("div", {
                          className: "letter-sheet-signoff",
                          children: Dom.element("span", {
                            className: "letter-signoff-inner",
                            children: [Dom.element("span", {
                              className: "letter-signoff-phrase",
                              children: ((_item$signature = item.signature) === null || _item$signature === void 0 ? void 0 : _item$signature.trim()) === 'با تمام عشقم' || !((_item$signature2 = item.signature) !== null && _item$signature2 !== void 0 && _item$signature2.trim()) ? tr('برای تو، با تمام عشقم', 'For you, with all my love') : item.signature.trim()
                            }), Dom.element("b", {
                              className: "letter-signoff-hand",
                              children: author === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))
                            })]
                          })
                        })
                      })]
                    })
                  }), Dom.element("div", {
                    className: "letter-row-footer",
                    children: Dom.element(OverflowMenu, {
                      id: 'letter-' + item.id,
                      label: tr('گزینه‌های این نامه', 'Letter options'),
                      wrapClassName: "letter-menu",
                      buttonClassName: "letter-menu-button",
                      iconSize: 16,
                      children: close => [Dom.element("button", {
                        type: "button",
                        role: "menuitem",
                        onClick: () => {
                          close();
                          // 1.1.0.91 — edit this letter in the same
                          // compose form, prefilled (Kimiya asked for
                          // edit inside the three-dot menu).
                          const locked = letterIsLocked(item);
                          setEditingLetterId(item.id);
                          setLetterComposeMode(locked ? 'future' : 'past');
                          setLetterTitle(item.title || '');
                          setLetterBody(item.body || '');
                          setLetterAuthor(author);
                          setLetterEnvelopeModel(item.envelopeModel || 'auto');
                          setLetterSheetModel(sheetModelOf(item.sheetModel));
                          setLetterPhoto(item.photo || '');
                          setLetterVoiceNoteUrl(item.voiceNoteUrl || '');
                          setLetterSignature(item.signature || 'با مهرِ بی‌نهایت');
                          setLetterSignatureCustom('');
                          const when = new Date(locked ? (item.unlockAt || item.unlockDate) : (item.writtenAt || item.date));
                          if (Number.isFinite(when.getTime())) {
                            setLetterDate(localDateKey(when));
                            setLetterTime(localTimeKey(when));
                          }
                          setLetterError('');
                          setLetterComposeOpen(true);
                        },
                        children: [Dom.element(Feather, {
                          size: 15
                        }), tr('ویرایش نامه', 'Edit letter')]
                      }), Dom.element("button", {
                        type: "button",
                        role: "menuitem",
                        className: "danger",
                        onClick: () => {
                          close();
                          if (window.confirm(tr('این نامه حذف شود؟', 'Delete this letter?'))) setData(old => {
                            var _old$letters, _old$timeCapsules;
                            return {
                              ...old,
                              letters: ((_old$letters = old.letters) !== null && _old$letters !== void 0 ? _old$letters : []).filter(x => x.id !== item.id),
                              timeCapsules: ((_old$timeCapsules = old.timeCapsules) !== null && _old$timeCapsules !== void 0 ? _old$timeCapsules : []).filter(x => x.id !== item.id)
                            };
                          });
                        },
                        children: [Dom.element(Trash2, {
                          size: 15
                        }), tr('حذف نامه', 'Delete letter')]
                      })]
                    })
                  })]
                }, item.id);
              })
            }) : Dom.element("div", {
              className: "letter-empty mailbox-empty",
              children: [Dom.element("img", {
                src: ENVELOPE_EVERYDAY,
                alt: "",
                loading: "lazy"
              }), Dom.element("p", {
                className: "muted",
                children: letterTimeFilter === 'future' ? tr('هنوز نامه‌ای برای آینده مهر نشده؛ با دکمه‌ی نوشتن نامه‌ی جدید، یکی برای روز موعود بنویس 🔒', 'No future letter sealed yet; write one for its day 🔒') : tr('هنوز نامه‌ای اینجا نیست؛ اولین پاکت عاشقانه را بسازید 💌', 'No letters here yet; create the first love letter 💌')
              })]
            });
          })()
        })]
      }), letterComposeOpen && Dom.element("div", {
        className: "letter-compose-overlay",
        role: "presentation",
        onMouseDown: event => {
          if (event.target === event.currentTarget) setLetterComposeOpen(false);
        },
        children: Dom.element("section", {
          className: "letter-compose-sheet",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "letter-compose-title",
          dir: language === 'fa' ? 'rtl' : 'ltr',
          children: [Dom.element("div", {
            className: "letter-compose-sheet-head",
            children: [Dom.element("div", {
              children: [Dom.element("span", {
                className: "eyebrow",
                children: tr('یک حرفِ ماندنی', 'A NOTE TO KEEP')
              }), Dom.element("h4", {
                id: "letter-compose-title",
                children: tr('نامه‌ی تازه برای عشق من', 'A new letter for my love')
              })]
            }), Dom.element("button", {
              type: "button",
              className: "letter-compose-close",
              onClick: () => setLetterComposeOpen(false),
              "aria-label": tr('بستن', 'Close'),
              children: Dom.element(X, {
                size: 19
              })
            })]
          }), Dom.element("div", {
            className: "letter-compose",
            children: [Dom.element("div", {
              className: "letter-compose-mode",
              role: "tablist",
              "aria-label": tr('نوع نامه', 'Letter kind'),
              children: [Dom.element("button", {
                type: "button",
                role: "tab",
                "aria-selected": letterComposeMode === 'past',
                className: letterComposeMode === 'past' ? 'active' : '',
                onClick: () => {
                  setLetterComposeMode('past');
                  setLetterDate(localDateKey(new Date()));
                  setLetterTime(localTimeKey(new Date()));
                },
                children: ["\uD83C\uDF37 ", tr('یادگاری گذشته', 'A past keepsake')]
              }), Dom.element("button", {
                type: "button",
                role: "tab",
                "aria-selected": letterComposeMode === 'future',
                className: letterComposeMode === 'future' ? 'active' : '',
                onClick: () => {
                  setLetterComposeMode('future');
                  setLetterDate(localDateKey(new Date(Date.now() + 86400000)));
                  setLetterTime(localTimeKey(new Date()));
                },
                children: ["\uD83D\uDD12 ", tr('نامه‌ای برای آینده', 'A letter for the future')]
              })]
            }), Dom.element("input", {
              className: textDirection(letterTitle) === 'ltr' ? "letter-latin" : undefined,
              dir: textDirection(letterTitle),
              value: letterTitle,
              onChange: e => setLetterTitle(e.target.value),
              placeholder: tr('عنوان نامه؛ مثلاً دلتنگی‌های امشب…', 'Letter title…')
            }), Dom.element("textarea", {
              className: textDirection(letterBody) === 'ltr' ? "letter-latin" : undefined,
              dir: textDirection(letterBody),
              value: letterBody,
              onChange: e => setLetterBody(e.target.value),
              placeholder: letterComposeMode === 'future' ? tr('برای روزی که این نامه را باز می‌کنیم، چه می‌خواهی بنویسی؟', 'Write a message for the day this letter is opened…') : tr('از آن روز، حس‌وحال یا خاطره‌ای که می‌خواهی نگه داری بنویس…', 'Write the memory or feeling you want to keep…')
            }), Dom.element("div", {
              className: "letter-date-label",
              children: [Dom.element(DualDatePicker, {
                label: letterComposeMode === 'future' ? tr('تاریخ باز شدن نامه', 'Unlock date') : tr('تاریخ این خاطره', 'Date of this memory'),
                value: letterDate,
                onChange: setLetterDate,
                profile: profile,
                language: language,
                min: letterComposeMode === 'future' ? localDateKey(new Date()) : undefined,
                max: letterComposeMode === 'past' ? localDateKey(new Date()) : undefined,
                accent: "pink"
              }), Dom.element("small", {
                children: letterComposeMode === 'future' ? tr('نامه تا این تاریخ مهر و موم می‌ماند.', 'This letter stays sealed until this date.') : tr('تاریخی را انتخاب کن که این یادگاری به آن مربوط است.', 'Choose the date this keepsake belongs to.')
              })]
            }), Dom.element("label", {
              className: "letter-date-label",
              children: [letterComposeMode === 'future' ? tr('ساعت باز شدن نامه', 'Unlock time') : tr('ساعت نوشته شدن نامه', 'Time this letter was written'), Dom.element(Time24Select, {
                value: letterTime,
                onChange: setLetterTime,
                language: language,
                label: letterComposeMode === 'future' ? tr('ساعت باز شدن نامه', 'Unlock time') : tr('ساعت نوشته شدن نامه', 'Time this letter was written')
              }), Dom.element("small", {
                children: letterComposeMode === 'future' ? tr('نامه دقیقاً در همین تاریخ و ساعت، به وقت گوشی تو، باز می‌شود.', 'The letter opens at exactly this date and time, in your phone timezone.') : tr('ساعتی را انتخاب کن که این نامه یا خاطره نوشته شده است.', 'Choose the time this letter or memory was written.')
              })]
            }), Dom.element("label", {
              className: "letter-date-label",
              children: [tr('مهر و امضای پایان نامه', 'Signature at the end of the letter'), Dom.element("select", {
                value: letterSignature,
                onChange: e => setLetterSignature(e.target.value),
                children: [Dom.element("option", {
                  value: "\u0628\u0627 \u0645\u0647\u0631\u0650 \u0628\u06CC\u200C\u0646\u0647\u0627\u06CC\u062A",
                  children: tr('با مهرِ بی‌نهایت', 'With infinite love')
                }), Dom.element("option", {
                  value: "\u0628\u0631\u0627\u06CC \u062A\u0648\u060C \u0628\u0627 \u062A\u0645\u0627\u0645 \u0639\u0634\u0642\u0645",
                  children: tr('برای تو، با تمام عشقم', 'For you, with all my love')
                }), Dom.element("option", {
                  value: "\u062F\u0644\u062A\u0646\u06AF \u062A\u0648",
                  children: tr('دلتنگ تو', 'Missing you')
                }), Dom.element("option", {
                  value: "\u062A\u0627 \u0627\u0628\u062F \u06A9\u0646\u0627\u0631\u062A\u0645",
                  children: tr('تا ابد کنارتم', 'Beside you forever')
                }), Dom.element("option", {
                  value: "__custom",
                  children: tr('متن دلخواه خودم…', 'My own words…')
                })]
              }), letterSignature === '__custom' && Dom.element("input", {
                value: letterSignatureCustom,
                maxLength: 60,
                onChange: e => setLetterSignatureCustom(e.target.value),
                placeholder: tr('مثلاً: عاشقانه‌ترین سلام من', 'e.g. My most loving hello')
              }), Dom.element("small", {
                children: tr('این جمله پایین نامه، کنار اسمت دیده می‌شود.', 'This phrase appears at the bottom of the letter, beside your name.')
              })]
            }), Dom.element("div", {
              className: "envelope-model-picker",
              children: [Dom.element("div", {
                className: "envelope-model-head",
                children: [Dom.element("strong", {
                  children: tr('مدل پاکت نامه‌ات را انتخاب کن 💌', 'Choose your envelope model 💌')
                }), Dom.element("small", {
                  children: tr('هر مدلی را که دوست داری بزن؛ همان پاکت در صندوقچه دیده می‌شود.', 'Tap the model you love; that envelope will show in the letter box.')
                })]
              }), Dom.element("div", {
                className: "envelope-model-grid",
                role: "radiogroup",
                "aria-label": tr('مدل پاکت نامه', 'Envelope model'),
                children: [Dom.element("button", {
                  type: "button",
                  role: "radio",
                  "aria-checked": letterEnvelopeModel === 'auto',
                  className: 'envelope-model-option' + (letterEnvelopeModel === 'auto' ? ' selected' : ''),
                  onClick: () => setLetterEnvelopeModel('auto'),
                  children: [Dom.element("img", {
                    src: letterComposeMode === 'future' ? ENVELOPE_FUTURE : profile === 'Kimia' ? ENVELOPE_KIMIA : ENVELOPE_RAMIN,
                    alt: "",
                    loading: "lazy"
                  }), Dom.element("span", {
                    children: letterComposeMode === 'future' ? tr('شب صورتی آینده', 'Pink night, for the future') : profile === 'Kimia' ? tr(("سرخابی "+(globalThis.Couple?.woman??'زن')), ((globalThis.Couple?.woman??'Woman')+" magenta")) : tr(("آبی آسمانی "+(globalThis.Couple?.man??'مرد')), ((globalThis.Couple?.man??'Man')+" sky blue"))
                  }), letterEnvelopeModel === 'auto' && Dom.element("b", {
                    "aria-hidden": "true",
                    children: "\u2713"
                  })]
                }), ENVELOPE_MODELS.map(model => Dom.element("button", {
                  type: "button",
                  role: "radio",
                  "aria-checked": letterEnvelopeModel === model.id,
                  className: 'envelope-model-option' + (letterEnvelopeModel === model.id ? ' selected' : ''),
                  onClick: () => setLetterEnvelopeModel(model.id),
                  children: [Dom.element("img", {
                    src: model.src,
                    alt: "",
                    loading: "lazy"
                  }), Dom.element("span", {
                    children: language === 'fa' ? model.fa : model.en
                  }), letterEnvelopeModel === model.id && Dom.element("b", {
                    "aria-hidden": "true",
                    children: "\u2713"
                  })]
                }, model.id))]
              })]
            }), Dom.element("div", {
              className: "envelope-model-picker sheet-model-picker",
              children: [Dom.element("div", {
                className: "envelope-model-head",
                children: [Dom.element("strong", {
                  children: tr('طرح برگه‌ی داخل نامه 💌', 'Letter sheet design 💌')
                }), Dom.element("small", {
                  children: tr('برای این نامه کدام برگه را دوست داری؟', 'Which sheet do you love for this letter?')
                })]
              }), Dom.element("div", {
                className: "sheet-model-grid",
                role: "radiogroup",
                "aria-label": tr('طرح برگه نامه', 'Letter sheet design'),
                children: (loadAllSheetArt(), SHEET_MODELS.map(m => [m.id, m.fa, m.en, ''])).map(([id, fa, en, icon]) => Dom.element("button", {
                  type: "button",
                  role: "radio",
                  "aria-checked": sheetModelOf(letterSheetModel) === id,
                  className: 'sheet-model-option sheet-thumb-art sheet-thumb-' + id + (sheetModelOf(letterSheetModel) === id ? ' selected' : ''),
                  onClick: () => setLetterSheetModel(id),
                  children: [Dom.element("span", {
                    className: "sheet-thumb-paper sheet-mini",
                    "aria-hidden": "true",
                    children: [Dom.element("i", {
                      className: "sheet-mini-corner",
                      children: icon
                    }), Dom.element("strong", {
                      className: "sheet-mini-title",
                      children: tr('برای تو', 'For you')
                    }), Dom.element("em", {
                      className: "sheet-mini-line"
                    }), Dom.element("small", {
                      className: "sheet-mini-body",
                      children: tr('دوستت دارم، امروز و همیشه…', 'I love you, today and always…')
                    }), Dom.element("em", {
                      className: "sheet-mini-line"
                    }), Dom.element("small", {
                      className: "sheet-mini-sign",
                      children: tr('با تمام عشقم ♥', 'With all my love ♥')
                    })]
                  }), Dom.element("span", {
                    children: language === 'fa' ? fa : en
                  }), sheetModelOf(letterSheetModel) === id && Dom.element("b", {
                    "aria-hidden": "true",
                    children: "\u2713"
                  })]
                }, id))
              })]
            }), Dom.element("label", {
              className: "letter-date-label",
              children: [tr('لینک ویس (اختیاری)', 'Voice note link (optional)'), Dom.element("input", {
                type: "url",
                value: letterVoiceNoteUrl,
                onChange: e => setLetterVoiceNoteUrl(e.target.value),
                placeholder: "https://\u2026"
              }), Dom.element("small", {
                children: tr('پس از باز شدن نامه، پخش‌کننده‌ی صدا نمایش داده می‌شود.', 'An audio player appears when the letter is opened.')
              })]
            }), Dom.element("label", {
              className: "letter-photo-picker",
              children: ["\uD83D\uDCF7 ", tr('افزودن عکس نامه (اختیاری)', 'Add a letter photo (optional)'), Dom.element("input", {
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
            }), letterPhoto && Dom.element("div", {
              className: "letter-photo-preview",
              children: [Dom.element("img", {
                src: letterPhoto,
                alt: "Letter preview"
              }), Dom.element("button", {
                type: "button",
                onClick: () => setLetterPhoto(''),
                children: [tr('حذف عکس', 'Remove photo'), " \xD7"]
              })]
            }), letterError && Dom.element("p", {
              className: "letter-error",
              children: letterError
            }), Dom.element("div", {
              className: "letter-author-note letter-author-pick",
              role: "radiogroup",
              "aria-label": tr('نویسنده نامه', 'Letter author'),
              children: [Dom.element("span", {
                children: tr('نویسنده:', 'Written by:')
              }), [['Kimia', '🩷 ' + tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman'))], ['Ramin', '🩵 ' + tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))]].map(([id, label]) => Dom.element("button", {
                type: "button",
                role: "radio",
                "aria-checked": letterAuthor === id,
                className: 'letter-author-choice ' + (id === 'Kimia' ? 'letter-author-kimia' : 'letter-author-ramin') + (letterAuthor === id ? ' selected' : ''),
                onClick: () => setLetterAuthor(id),
                children: label
              }, id))]
            }), Dom.element("button", {
              className: "primary-button",
              disabled: !letterTitle.trim() || !letterBody.trim() && !letterPhoto || !letterDate || !letterTime || letterComposeMode === 'future' && new Date(letterDate + 'T' + letterTime).getTime() <= Date.now() || letterComposeMode === 'past' && new Date(letterDate + 'T' + letterTime).getTime() > Date.now() || letterPhotoBusy || !!letterVoiceNoteUrl.trim() && !/^https?:\/\//i.test(letterVoiceNoteUrl.trim()),
              onClick: () => {
                const now = new Date().toISOString();
                const future = letterComposeMode === 'future';
                const author = letterAuthor === 'Ramin' ? 'Ramin' : 'Kimia';
                const envelopeModel = letterEnvelopeModel === 'auto' ? future ? 'model-40' : author === 'Kimia' ? 'model-47' : 'model-46' : letterEnvelopeModel;
                const envelopeStyle = author === 'Kimia' ? 'blush' : 'lavender';
                setData(old => {
                  var _old$letters2;
                  const record = {
                      id: editingLetterId || crypto.randomUUID(),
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
                      sheetModel: sheetModelOf(letterSheetModel),
                      createdAt: editingLetterId ? ((old.letters || []).find(x => x.id === editingLetterId) || {}).createdAt || now : now
                  };
                  const rest = ((_old$letters2 = old.letters) !== null && _old$letters2 !== void 0 ? _old$letters2 : []).filter(x => x.id !== editingLetterId);
                  return {
                    ...old,
                    letters: [record, ...rest]
                  };
                });
                setEditingLetterId(null);
                setLetterTitle('');
                setLetterBody('');
                setLetterPhoto('');
                setLetterVoiceNoteUrl('');
                setLetterEnvelopeModel('auto');
                setLetterSheetModel('art-rose-moon');
                setLetterDate(localDateKey(new Date()));
                setLetterTime(localTimeKey(new Date()));
                setLetterSignature('با مهرِ بی‌نهایت');
                setLetterSignatureCustom('');
                setLetterAuthor(profile === 'Ramin' ? 'Ramin' : 'Kimia');
                setLetterComposeOpen(false);
                setOpenLetterId(null);
                setOpenMailbox(future ? 'future' : author === 'Ramin' ? 'ramin' : 'kimia');
              },
              children: [Dom.element(Plus, {
                size: 16
              }), letterPhotoBusy ? tr('در حال فشرده‌سازی عکس…', 'Compressing photo…') : editingLetterId ? tr('ذخیره ویرایش نامه', 'Save letter edit') : letterComposeMode === 'future' ? tr('مهر و موم برای آینده', 'Seal for the future') : tr('ثبت در یادگاری‌های گذشته', 'Save to the past')]
            })]
          })]
        })
      })]
    })]
  });
}

Object.assign(exports, { default: Screen })
})
