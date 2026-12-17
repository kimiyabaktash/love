Kimia.define("tabs/mood/screen", (exports, get, session) => {
"use strict";
const { Heart, Plus, Trash2, X } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: SectionArt } = get("components/SectionArt")
const { CARE_HELPS, careMessageForKimia } = get("tabs/calendar/care-support")
const { toggleSuggestion } = get("tabs/calendar/period-care")
const { formatMoodDate, moodLabelsOf, moodPeriodRange, MOOD_OPTIONS, summarizeMoodRange } = get("lib/state-normalize")
const { ENERGY_LEVELS, NEED_OPTIONS, energyLabelOfLevel, unifiedFieldsFromRecord } = get("tabs/mood/mood-unified")
const { moodDisplayLabel, MoodTrendChart } = get("app/helpers")
const { useModel } = get("tabs/mood/model")
function Screen(props) {
  const {
    tr,
    profile,
    language,
    moodRecords,
    moodLabels,
    setMoodLabels,
    moodNotes,
    setMoodNotes,
    stickerPanelOpen,
    setStickerPanelOpen,
    moodEnergy,
    setMoodEnergy,
    moodNeeds,
    setMoodNeeds,
    moodHelps,
    setMoodHelps,
    moodWish,
    setMoodWish,
    moodCareFeelings,
    setMoodCareFeelings,
    setMoodFormDirty,
    moodHistoryOpen,
    setMoodHistoryOpen,
    moodSavedNotice,
    relationshipView,
    setRelationshipView,
    selectedMoodIds,
    setSelectedMoodIds,
    showAllMoodHistory,
    setShowAllMoodHistory,
    careNotice,
    isKimia,
    carePhaseInfo,
    careShare,
    careDaySeed,
    todayMoodOf,
    moodCardData,
    saveUnifiedMood,
    clearUnifiedMood,
    copyLovingMoodMessage,
    renderSupportMessages,
    deleteMood,
    deleteSelectedMoods,
    deleteOwnMoodHistory
  } = useModel(props);
  return Dom.element("section", {
    className: "content-card mood-dashboard mood-unified",
    children: [Dom.element(SectionArt, {
      kind: "mood"
    }), Dom.element("div", {
      className: "mood-dashboard-heading",
      children: [Dom.element("div", {
        children: [Dom.element("h3", {
          children: tr('حال دل ما', 'Our Hearts')
        }), Dom.element("p", {
          className: "muted",
          children: tr('حال هر دو نفرمان، کنار هم و در یک بخش 💗🩵', 'Both of our moods, side by side in one place 💗🩵')
        })]
      }), Dom.element("span", {
        children: "\u2661"
      })]
    }), isKimia && carePhaseInfo.phase !== 'none' && Dom.element("p", {
      className: "mood-care-line",
      role: "status",
      children: ["\uD83D\uDC97 ", careMessageForKimia(carePhaseInfo.phase, language, careDaySeed)]
    }), !isKimia && (careShare === null || careShare === void 0 ? void 0 : careShare.shareCycle) && careShare.phase !== 'none' && Dom.element("p", {
      className: "mood-care-line",
      role: "status",
      children: ["\uD83D\uDC97 ", tr(((globalThis.Couple?.woman??'زن')+" این روزها بیشتر از همیشه به مهربانی تو نیاز دارد؛ به یک پیام، یک لبخند و حسِ «کنارتم»."), ("These days "+(globalThis.Couple?.woman??'Woman')+" needs your kindness more than ever; a message, a smile, and the feeling of “I’m here for you.”"))]
    }), renderSupportMessages(), Dom.element("div", {
      className: "mood-top-cards",
      children: ['Kimia', 'Ramin'].map(owner => {
        var _card$record, _card$record2;
        const card = moodCardData(owner);
        const color = owner === 'Kimia' ? 'kimia' : 'ramin';
        const partnerName = owner === 'Kimia' ? tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man')) : tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman'));
        return Dom.element("article", {
          className: 'personal-mood-card mood-top-card ' + color + (owner === profile ? ' is-mine' : ''),
          children: [Dom.element("div", {
            className: "personal-mood-head",
            children: [Dom.element("span", {
              className: "person-dot"
            }), Dom.element("strong", {
              children: [owner === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man')), owner === profile ? ' · ' + tr('من', 'me') : '']
            }), Dom.element("small", {
              children: card.record ? formatMoodDate(card.record.updatedAt || card.record.createdAt, language) : tr('هنوز ثبت نشده', 'No check-in yet')
            })]
          }), card.record || card.fields.careFeelings.length ? Dom.element(Dom.group, {
            children: [Dom.element("div", {
              className: "mood-current",
              children: [Dom.element("span", {
                className: "mood-sticker mood-sticker-current",
                children: ((_card$record = card.record) === null || _card$record === void 0 ? void 0 : _card$record.emoji) || '💗'
              }), Dom.element("div", {
                children: [Dom.element("b", {
                  children: card.labels.length ? card.labels.map(label => {
                    var _MOOD_OPTIONS$find$en, _MOOD_OPTIONS$find;
                    return language === 'fa' ? label : (_MOOD_OPTIONS$find$en = (_MOOD_OPTIONS$find = MOOD_OPTIONS.find(m => m.label === label)) === null || _MOOD_OPTIONS$find === void 0 ? void 0 : _MOOD_OPTIONS$find.en) !== null && _MOOD_OPTIONS$find$en !== void 0 ? _MOOD_OPTIONS$find$en : label;
                  }).join(language === 'fa' ? '، ' : ', ') : card.fields.careFeelings.join('، ')
                }), card.labels.length > 0 && card.fields.careFeelings.length > 0 && Dom.element("small", {
                  children: card.fields.careFeelings.join('، ')
                }), Dom.element("small", {
                  children: ((_card$record2 = card.record) === null || _card$record2 === void 0 ? void 0 : _card$record2.note) || tr('بدون یادداشت', 'No note')
                })]
              })]
            }), Dom.element("div", {
              className: "mood-top-meta",
              children: [card.fields.energyLevel && Dom.element("span", {
                children: [tr('انرژی: ', 'Energy: '), Dom.element("b", {
                  children: energyLabelOfLevel(card.fields.energyLevel, language)
                })]
              }), (card.fields.needs.length > 0 || card.fields.wish) && Dom.element("span", {
                children: [tr('امروز از ', 'Today, from '), partnerName, tr(' لازم دارد: ', ' needs: '), Dom.element("b", {
                  children: [...card.fields.needs, card.fields.wish].filter(Boolean).join('، ')
                })]
              }), card.fields.helps.length > 0 && Dom.element("span", {
                children: [tr('انرژی می‌گیرد از: ', 'Energized by: '), Dom.element("b", {
                  children: card.fields.helps.join('، ')
                })]
              }), Dom.element("span", {
                className: card.isToday ? 'partner-checked-today' : '',
                children: card.isToday ? '● ' + tr('امروز ثبت شده', 'Checked in today') : tr('آخرین وضعیت ثبت‌شده', 'Latest shared status')
              })]
            })]
          }) : Dom.element("p", {
            className: "muted mood-top-empty",
            children: owner === profile ? tr('هنوز حالی ثبت نکرده‌ای؛ پایین همین‌جا ثبتش کن 🌸', 'No check-in yet; add yours right below 🌸') : tr('هنوز حالی ثبت نشده است.', 'No mood shared yet.')
          })]
        }, owner);
      })
    }), Dom.element("section", {
      id: "care-log-home",
      className: 'care-card care-log-card mood-unified-form mood-form-' + profile.toLowerCase(),
      "aria-label": tr('ثبت حال امروز', 'Save today’s feelings'),
      children: [Dom.element("h4", {
        children: tr('ثبت حال امروز 💗', 'Today’s feelings 💗')
      }), Dom.element("b", {
        children: tr('الان چه حسی داری؟', 'How do you feel right now?')
      }), Dom.element("button", {
        type: "button",
        className: "mood-sticker-open",
        "aria-expanded": stickerPanelOpen,
        "aria-controls": "mood-sticker-panel",
        onClick: () => setStickerPanelOpen(open => !open),
        children: [Dom.element("span", {
          className: "mood-sticker-open-icons",
          "aria-hidden": "true",
          children: (moodLabels[profile] || []).length ? (moodLabels[profile] || []).map(label => {
            var _MOOD_OPTIONS$find2;
            return ((_MOOD_OPTIONS$find2 = MOOD_OPTIONS.find(m => m.label === label)) === null || _MOOD_OPTIONS$find2 === void 0 ? void 0 : _MOOD_OPTIONS$find2.emoji) || '💗';
          }).join(' ') : '😊 😍 🥺'
        }), Dom.element("span", {
          children: [tr('انتخاب حس با استیکر', 'Choose feelings with stickers'), (moodLabels[profile] || []).length > 0 && Dom.element("small", {
            children: [" \xB7 ", (moodLabels[profile] || []).length, " ", tr('حس انتخاب شده', 'selected')]
          })]
        }), Dom.element("span", {
          "aria-hidden": "true",
          children: stickerPanelOpen ? '⌃' : '⌄'
        })]
      }), (moodLabels[profile] || []).length > 0 && Dom.element("div", {
        className: "care-selected-chips mood-selected-chips",
        "aria-label": tr('حس‌های انتخاب‌شده', 'Selected feelings'),
        children: (moodLabels[profile] || []).map(label => {
          var _option$en;
          const option = MOOD_OPTIONS.find(m => m.label === label);
          return Dom.element("button", {
            type: "button",
            className: "care-selected-chip",
            "aria-label": tr('حذف ', 'Remove ') + label,
            onClick: () => {
              setMoodFormDirty(true);
              setMoodLabels(old => ({
                ...old,
                [profile]: (old[profile] || []).filter(item => item !== label)
              }));
            },
            children: [option === null || option === void 0 ? void 0 : option.emoji, " ", language === 'fa' ? label : (_option$en = option === null || option === void 0 ? void 0 : option.en) !== null && _option$en !== void 0 ? _option$en : label, Dom.element(X, {
              size: 13
            })]
          }, label);
        })
      }), moodCareFeelings.length > 0 && Dom.element("div", {
        className: "care-selected-chips mood-selected-chips",
        "aria-label": tr('حس‌های متنی قبلی', 'Earlier written feelings'),
        children: moodCareFeelings.map(f => Dom.element("button", {
          type: "button",
          className: "care-selected-chip mood-legacy-chip",
          "aria-label": tr('حذف ', 'Remove ') + f,
          onClick: () => {
            setMoodFormDirty(true);
            setMoodCareFeelings(old => old.filter(item => item !== f));
          },
          children: [f, Dom.element(X, {
            size: 13
          })]
        }, f))
      }), stickerPanelOpen && Dom.element("div", {
        className: "mood-sticker-panel",
        id: "mood-sticker-panel",
        children: [Dom.element("p", {
          className: "mood-multi-hint",
          children: [tr('یک یا چند حس را با هم انتخاب کن؛ با زدن دوباره حذف می‌شود.', 'Choose one or more feelings together; tap again to remove.'), " ", (moodLabels[profile] || []).length > 0 && Dom.element("b", {
            children: [(moodLabels[profile] || []).length, " ", tr('حس انتخاب شده', 'selected')]
          })]
        }), Dom.element("div", {
          className: "mood-emoji-picker mood-category-grid",
          children: MOOD_OPTIONS.map(m => {
            const selected = (moodLabels[profile] || []).includes(m.label);
            return Dom.element("button", {
              type: "button",
              className: selected ? 'selected' : '',
              "aria-pressed": selected,
              onClick: () => {
                setMoodFormDirty(true);
                setMoodLabels(old => ({
                  ...old,
                  [profile]: selected ? (old[profile] || []).filter(label => label !== m.label) : [...(old[profile] || []), m.label]
                }));
              },
              title: language === 'fa' ? m.label : m.en,
              children: [Dom.element("span", {
                className: "mood-sticker",
                children: m.emoji
              }), Dom.element("small", {
                children: language === 'fa' ? m.label : m.en
              }), selected && Dom.element("span", {
                className: "mood-selected-check",
                "aria-hidden": "true",
                children: "\u2713"
              })]
            }, m.label);
          })
        }), Dom.element("button", {
          type: "button",
          className: "soft-button mood-sticker-done",
          onClick: () => setStickerPanelOpen(false),
          children: tr('تمام شد، برگرد به فرم ✓', 'Done, back to the form ✓')
        })]
      }), Dom.element("b", {
        children: tr('انرژی امروزت چطور است؟', 'Your energy today?')
      }), Dom.element("div", {
        className: "mood-energy-row",
        role: "radiogroup",
        "aria-label": tr('انرژی امروز', 'Today’s energy'),
        children: ENERGY_LEVELS.map(item => Dom.element("button", {
          type: "button",
          role: "radio",
          "aria-checked": moodEnergy === item.level,
          className: 'mood-energy-step' + (moodEnergy >= item.level && moodEnergy > 0 ? ' filled' : '') + (moodEnergy === item.level ? ' selected' : ''),
          onClick: () => {
            setMoodFormDirty(true);
            setMoodEnergy(moodEnergy === item.level ? 0 : item.level);
          },
          children: [Dom.element("span", {
            className: "mood-energy-bar",
            "aria-hidden": "true"
          }), Dom.element("small", {
            children: language === 'fa' ? item.fa : item.en
          })]
        }, item.level))
      }), Dom.element("b", {
        children: [tr('امروز از ', 'Today, what do you need from '), profile === 'Kimia' ? tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man')) : tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')), tr(' چی لازم داری؟', '?')]
      }), Dom.element("div", {
        className: "care-chips mood-need-chips",
        children: NEED_OPTIONS.map(option => {
          const value = option.fa;
          return Dom.element("button", {
            type: "button",
            "aria-pressed": moodNeeds.includes(value),
            className: 'care-chip' + (moodNeeds.includes(value) ? ' selected' : ''),
            onClick: () => {
              setMoodFormDirty(true);
              setMoodNeeds(old => toggleSuggestion(old, value));
            },
            children: language === 'fa' ? option.fa : option.en
          }, value);
        })
      }), Dom.element("label", {
        className: "mood-wish-label",
        children: Dom.element("input", {
          type: "text",
          "aria-label": tr('نیاز امروز به زبان خودت', 'Today’s need in your own words'),
          value: moodWish,
          maxLength: 300,
          onChange: e => {
            setMoodFormDirty(true);
            setMoodWish(e.target.value.slice(0, 300));
          },
          placeholder: tr('یا به زبان خودت بنویس… (اختیاری)', 'Or write it your way… (optional)')
        })
      }), Dom.element("b", {
        children: tr('چه چیزی به تو انرژی می‌دهد؟', 'What energizes you?')
      }), Dom.element("div", {
        className: "care-chips mood-help-chips",
        children: [...new Set([...CARE_HELPS, ...moodHelps])].map(f => Dom.element("button", {
          type: "button",
          "aria-pressed": moodHelps.includes(f),
          className: 'care-chip' + (moodHelps.includes(f) ? ' selected' : ''),
          onClick: () => {
            setMoodFormDirty(true);
            setMoodHelps(old => toggleSuggestion(old, f));
          },
          children: f
        }, f))
      }), Dom.element("label", {
        className: "mood-note-label",
        children: [tr('یادداشت کوتاه', 'Short note'), Dom.element("textarea", {
          value: moodNotes[profile] || '',
          maxLength: 300,
          onChange: e => {
            setMoodFormDirty(true);
            setMoodNotes(old => ({
              ...old,
              [profile]: e.target.value.slice(0, 300)
            }));
          },
          placeholder: tr('امروز چه خبر است؟', 'How are you feeling today?')
        })]
      }), Dom.element("div", {
        className: "care-actions care-log-actions mood-unified-actions",
        children: [Dom.element("button", {
          type: "button",
          className: "soft-button care-clear-log",
          onClick: clearUnifiedMood,
          children: tr('پاک کردن انتخاب‌های امروز', 'Clear today’s selections')
        }), Dom.element("button", {
          type: "button",
          className: 'primary-button mood-today-cta mood-cta-' + profile.toLowerCase(),
          disabled: !(moodLabels[profile] || []).length && !moodEnergy && !moodNeeds.length && !moodHelps.length && !moodCareFeelings.length && !moodWish.trim(),
          onClick: saveUnifiedMood,
          children: [Dom.element(Plus, {
            size: 16
          }), tr('ثبت حال من 💗', 'Save my mood 💗')]
        })]
      }), moodSavedNotice === profile && Dom.element("p", {
        className: "mood-saved-feedback",
        role: "status",
        children: tr('حال شما ثبت شد و در کارت بالای همین بخش دیده می‌شود.', 'Your mood is saved and shown in the card above.')
      }), careNotice && Dom.element("p", {
        className: "mood-saved-feedback",
        role: "status",
        children: careNotice
      }), (moodSavedNotice === profile || !!todayMoodOf(profile)) && Dom.element("div", {
        className: "care-actions mood-copy-row",
        children: Dom.element("button", {
          type: "button",
          className: "soft-button",
          onClick: copyLovingMoodMessage,
          children: tr('کپی پیام عاشقانه 💌', 'Copy loving message 💌')
        })
      })]
    }), Dom.element("details", {
      className: "mood-history-details",
      open: moodHistoryOpen,
      onToggle: e => setMoodHistoryOpen(e.currentTarget.open),
      children: [Dom.element("summary", {
        children: [Dom.element("b", {
          children: tr('حال‌های قبلی ما', 'Our earlier moods')
        }), Dom.element("span", {
          children: [moodRecords.length, " ", tr('ثبت', 'entries')]
        }), Dom.element("span", {
          "aria-hidden": "true",
          children: "\u2304"
        })]
      }), Dom.element("div", {
        className: "mood-history mood-history-compact mood-unified-history",
        children: [Dom.element("div", {
          className: "mood-history-toolbar",
          children: [Dom.element("div", {
            children: [Dom.element("h4", {
              children: tr('تاریخچه حال ما', 'Our mood history')
            }), Dom.element("small", {
              children: tr('ثبت‌های هر دو نفر، تازه‌ترین اول', 'Both partners’ check-ins, newest first')
            })]
          }), Dom.element("div", {
            className: "mood-history-actions",
            children: Dom.element(OverflowMenu, {
              id: "mood-history-menu",
              label: tr('گزینه‌های تاریخچه حال', 'Mood history options'),
              wrapClassName: "mood-history-menu-wrap",
              buttonClassName: "mood-history-menu-button",
              iconSize: 17,
              children: close => Dom.element(Dom.group, {
                children: [Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  className: "danger",
                  disabled: !selectedMoodIds.some(id => moodRecords.some(m => m.id === id && m.owner === profile)),
                  onClick: () => {
                    close();
                    deleteSelectedMoods();
                  },
                  children: [Dom.element(Trash2, {
                    size: 15
                  }), tr('حذف انتخاب‌شده‌ها', 'Delete selected'), " (", selectedMoodIds.filter(id => moodRecords.some(m => m.id === id && m.owner === profile)).length, ")"]
                }), Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  className: "danger",
                  disabled: !moodRecords.some(m => m.owner === profile),
                  onClick: () => {
                    close();
                    deleteOwnMoodHistory();
                  },
                  children: [Dom.element(Trash2, {
                    size: 15
                  }), tr('حذف همه‌ی من', 'Delete all mine')]
                })]
              })
            })
          })]
        }), moodRecords.length === 0 ? Dom.element("p", {
          className: "muted",
          children: tr('هنوز حالی ثبت نشده است.', 'No mood entries yet.')
        }) : Dom.element(Dom.group, {
          children: [moodRecords.slice().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt))).slice(0, showAllMoodHistory ? moodRecords.length : 6).map(m => {
            const fields = unifiedFieldsFromRecord(m);
            return Dom.element("div", {
              id: 'activity-mood-' + m.id,
              className: 'mood-history-row ' + (m.owner === 'Kimia' ? 'kimia' : 'ramin'),
              children: [m.owner === profile ? Dom.element("input", {
                className: "mood-history-select",
                type: "checkbox",
                "aria-label": tr('انتخاب برای حذف', 'Select for deletion'),
                checked: selectedMoodIds.includes(m.id),
                onChange: e => setSelectedMoodIds(current => e.target.checked ? [...current, m.id] : current.filter(id => id !== m.id))
              }) : Dom.element("span", {
                className: "mood-history-spacer"
              }), Dom.element("span", {
                className: "mood-sticker mood-sticker-history",
                children: m.emoji
              }), Dom.element("div", {
                children: [Dom.element("b", {
                  children: [m.owner === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man')), " \xB7 ", moodDisplayLabel(m, language)]
                }), fields.careFeelings.filter(f => !moodLabelsOf(m).includes(f)).length > 0 && Dom.element("small", {
                  children: fields.careFeelings.filter(f => !moodLabelsOf(m).includes(f)).join('، ')
                }), Dom.element("small", {
                  children: [[m.note || '—', fields.energyLevel ? tr('انرژی: ', 'Energy: ') + energyLabelOfLevel(fields.energyLevel, language) : '', fields.needs.length || fields.wish ? tr('لازم داشت: ', 'Needed: ') + [...fields.needs, fields.wish].filter(Boolean).join('، ') : '', fields.helps.length ? tr('انرژی گرفت از: ', 'Energized by: ') + fields.helps.join('، ') : ''].filter(Boolean).join(' · '), " \xB7 ", formatMoodDate(m.updatedAt || m.createdAt, language)]
                })]
              }), Dom.element(OverflowMenu, {
                id: 'mood-' + m.id,
                label: tr('گزینه‌های این ثبت حال', 'Options for this mood entry'),
                wrapClassName: "mood-history-menu-wrap",
                buttonClassName: "mood-history-menu-button",
                iconSize: 16,
                children: close => Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  className: "danger",
                  onClick: () => {
                    close();
                    deleteMood(m.id);
                  },
                  children: [Dom.element(Trash2, {
                    size: 15
                  }), tr('حذف از تاریخچه مشترک', 'Delete from shared history')]
                })
              })]
            }, m.id);
          }), moodRecords.length > 6 && Dom.element("button", {
            type: "button",
            className: "mood-history-toggle",
            onClick: () => setShowAllMoodHistory(v => !v),
            children: [showAllMoodHistory ? tr('نمایش کمتر', 'Show less') : tr('مشاهده همه', 'View all'), " ", Dom.element("span", {
              children: showAllMoodHistory ? '⌃' : '⌄'
            })]
          })]
        })]
      })]
    }), Dom.element("details", {
      className: "mood-history-details mood-relationship-details",
      children: [Dom.element("summary", {
        children: [Dom.element("b", {
          children: tr('روند حال رابطه ما', 'Our relationship trend')
        }), Dom.element("span", {
          "aria-hidden": "true",
          children: "\u2304"
        })]
      }), Dom.element("section", {
        className: "relationship-card relationship-engine",
        children: [Dom.element("div", {
          className: "relationship-heading",
          children: [Dom.element("div", {
            children: [Dom.element("h3", {
              children: tr('حال رابطه ما', 'Our relationship mood')
            }), Dom.element("p", {
              children: tr('از روند حال هر دوی شما؛ بدون ثبت دستی و جداگانه', 'Based on both of your mood check-ins')
            })]
          }), Dom.element(Heart, {
            size: 23
          })]
        }), Dom.element("div", {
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
          }].map(item => Dom.element("button", {
            type: "button",
            role: "tab",
            "aria-selected": relationshipView === item.id,
            className: relationshipView === item.id ? 'active' : '',
            onClick: () => setRelationshipView(item.id),
            children: tr(item.fa, item.en)
          }, item.id))
        }), (() => {
          const range = moodPeriodRange(relationshipView);
          const prior = moodPeriodRange(relationshipView, -1);
          const current = summarizeMoodRange(moodRecords, range);
          const previous = summarizeMoodRange(moodRecords, prior);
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
          return Dom.element("div", {
            className: "relationship-period-summary",
            children: [Dom.element("div", {
              className: "relationship-period-top",
              children: [Dom.element("span", {
                children: labels[relationshipView]
              }), Dom.element("small", {
                children: tr('امتیاز مشترک میانگین حال هر دوی شماست و امتیاز هر ثبت میانگین حس‌های انتخاب‌شده‌ی همان ثبت است؛ در هر روز فقط آخرین ثبت هر نفر حساب می‌شود و روزهای بدون ثبت صفر نمی‌شوند. دلتنگِ آغوشتم حس عاشقانه است و امتیاز را پایین نمی‌کشد.', 'The shared score averages both of you and each check-in averages its selected feelings; only each person’s latest check-in per day counts and unrecorded days are not zero. Missing a hug is a loving feeling and does not pull the score down.')
              })]
            }), Dom.element("div", {
              className: "relationship-joint-score",
              children: joint === null ? Dom.element(Dom.group, {
                children: [Dom.element("strong", {
                  children: "\u2014"
                }), Dom.element("span", {
                  children: tr('امتیاز مشترک هنوز قابل محاسبه نیست', 'A shared score is not available yet')
                })]
              }) : Dom.element(Dom.group, {
                children: [Dom.element("strong", {
                  children: [joint, Dom.element("small", {
                    children: "/\u06F1\u06F0\u06F0"
                  })]
                }), Dom.element("span", {
                  children: [tr('امتیاز مشترک', 'Shared score'), " \xB7 ", word(joint)]
                })]
              })
            }), Dom.element("div", {
              className: "relationship-person-summaries",
              children: people.map(p => {
                var _p$score2;
                return Dom.element("article", {
                  className: 'relationship-person-summary ' + (p.owner === 'Kimia' ? 'kimia' : 'ramin'),
                  children: [Dom.element("div", {
                    className: "relationship-person-name",
                    children: [Dom.element("b", {
                      children: p.owner === 'Kimia' ? ("💗 "+(globalThis.Couple?.woman??'زن')) : ("💙 "+(globalThis.Couple?.man??'مرد'))
                    }), Dom.element("strong", {
                      children: p.score === null ? '—' : p.score + '/100'
                    })]
                  }), Dom.element("div", {
                    className: "relationship-score-track",
                    children: Dom.element("i", {
                      style: {
                        width: ((_p$score2 = p.score) !== null && _p$score2 !== void 0 ? _p$score2 : 0) + '%'
                      }
                    })
                  }), Dom.element("div", {
                    className: "relationship-person-meta",
                    children: [Dom.element("span", {
                      children: word(p.score)
                    }), Dom.element("span", {
                      children: [p.days, " ", tr('روز دارای ثبت', 'days checked in')]
                    })]
                  }), Dom.element("small", {
                    className: "relationship-trend",
                    children: [trend(p.delta), p.delta === null ? '' : ' · ' + (p.delta > 0 ? '+' : '') + p.delta]
                  })]
                }, p.owner);
              })
            }), Dom.element("div", {
              className: "relationship-trend-panel",
              children: [Dom.element("div", {
                className: "relationship-trend-title",
                children: [Dom.element("b", {
                  children: tr('روند تغییرات حال', 'Mood trend')
                }), Dom.element("small", {
                  children: relationshipView === 'day' ? tr('در طول امروز', 'Across today') : relationshipView === 'week' ? tr('روزهای هفته', 'Days of the week') : relationshipView === 'month' ? tr('روزهای ماه', 'Days of the month') : tr('ماه‌های سال', 'Months of the year')
                })]
              }), Dom.element(MoodTrendChart, {
                records: moodRecords,
                view: relationshipView,
                language: language
              })]
            }), !both && Dom.element("p", {
              className: "relationship-data-note",
              children: people.every(p => p.score === null) ? tr('در این بازه هنوز هیچ ثبت حالی وجود ندارد؛ با ثبت حال توسط هر دو نفر، امتیاز مشترک نمایش داده می‌شود.', 'There are no check-ins in this period. A shared score appears once both partners have checked in.') : tr('اطلاعات این بازه کامل نیست؛ امتیاز مشترک تا زمان ثبت حال هر دو نفر نمایش داده نمی‌شود.', 'This period has incomplete data. The shared score stays hidden until both partners have checked in.')
            })]
          });
        })()]
      })]
    })]
  });
}

Object.assign(exports, { default: Screen })
})
