Kimia.define("tabs/mood/screen", (exports, get, session) => {
"use strict";
const { Heart, Plus, Trash2, X } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { CARE_HELPS, careMessageForKimia } = get("tabs/calendar/care-support")
const { toggleSuggestion } = get("tabs/calendar/period-care")
const { formatMoodDate, moodLabelsOf, moodPeriodRange, moodRecordScore, MOOD_OPTIONS, summarizeMoodRange } = get("lib/state-normalize")
const { sharedSkySentence, starScale, weekConstellation, nightQuestionOf } = get("tabs/mood/sky-model")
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
    careToday,
    partner,
    receivedMeteors,
    sendMeteor,
    meteorNotice,
    markNeedDone,
    nightAnswerOf,
    nightDraft,
    setNightDraft,
    saveNightAnswer,
    nightNotice,
    deleteMood,
    deleteSelectedMoods,
    deleteOwnMoodHistory
  } = useModel(props);
  // ---- 1.1.0.32 «آسمان حال ما» hero ----
  const nameOf = owner => owner === 'Kimia' ? (globalThis.Couple?.woman ?? tr('زن', 'Woman')) : (globalThis.Couple?.man ?? tr('مرد', 'Man'));
  const labelText = label => language === 'fa' ? label : (MOOD_OPTIONS.find(m => m.label === label) || {}).en || label;
  const skyCards = { Kimia: moodCardData('Kimia'), Ramin: moodCardData('Ramin') };
  const todayLabels = owner => skyCards[owner].isToday ? skyCards[owner].labels : [];
  const sentence = sharedSkySentence(todayLabels('Kimia'), todayLabels('Ramin'));
  const carePhase = isKimia ? carePhaseInfo.phase : (careShare && careShare.shareCycle ? careShare.phase : 'none');
  const careActive = carePhase === 'pms' || carePhase === 'period';
  const scrollToId = id => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };
  const needLine = owner => {
    const card = skyCards[owner];
    const needs = [...card.fields.needs, card.fields.wish].filter(Boolean);
    if (!card.isToday || !needs.length) return null;
    const done = !!(card.today && card.today.needDoneAt);
    return Dom.element("p", {
      className: "sky-need-line" + (done ? " is-done" : ""),
      children: [
        Dom.element("span", { "aria-hidden": "true", children: done ? "⭐ " : "✦ " }),
        owner === profile ? tr('نیاز امروز تو: ', 'Your need today: ') : tr('نیاز امروز ', 'Today ') + nameOf(owner) + tr(': ', ' needs: '),
        Dom.element("b", { children: needs.join('، ') }),
        done && Dom.element("span", { className: "sky-need-done", children: " · " + tr('انجام شد ✓', 'Done ✓') }),
        !done && owner !== profile && card.today && Dom.element("button", {
          type: "button",
          className: "sky-need-done-button",
          onClick: () => markNeedDone(card.today.id),
          children: tr('انجام شد ✓', 'Mark done ✓')
        })
      ]
    }, 'need-' + owner);
  };
  const starOf = owner => {
    const card = skyCards[owner];
    const scale = starScale(card.fields.energyLevel, card.isToday);
    const feelings = card.labels.length ? card.labels.map(labelText).join('، ') : card.fields.careFeelings.join('، ');
    return Dom.element("article", {
      className: "sky-star sky-star-" + owner.toLowerCase() + (scale.dim ? " is-dim" : "") + (owner === profile ? " is-mine" : ""),
      children: [
        Dom.element("span", {
          className: "sky-heart-star",
          "aria-hidden": "true",
          style: { fontSize: scale.size + "px", textShadow: "0 0 " + scale.glow + "px currentColor, 0 0 " + (scale.glow * 2) + "px currentColor" },
          children: "♥"
        }),
        Dom.element("strong", { children: nameOf(owner) + (owner === profile ? " · " + tr('من', 'me') : "") }),
        Dom.element("small", {
          children: card.isToday
            ? [feelings || tr('حال امروز ثبت شده', 'Checked in today'), card.fields.energyLevel ? " · " + tr('انرژی ', 'energy ') + energyLabelOfLevel(card.fields.energyLevel, language) : ""].join("")
            : card.record ? tr('آخرین حال: ', 'Latest: ') + (feelings || "—") + " · " + formatMoodDate(card.record.updatedAt || card.record.createdAt, language)
            : tr('هنوز ستاره‌اش روشن نشده', 'Their star is not lit yet')
        }),
        card.isToday && card.record && card.record.note && Dom.element("small", { className: "sky-star-note", children: card.record.note }),
        card.isToday && card.fields.helps.length > 0 && Dom.element("small", { children: tr('انرژی می‌گیرد از: ', 'Energized by: ') + card.fields.helps.join('، ') })
      ]
    }, owner);
  };
  const constellation = weekConstellation(moodRecords, careToday, moodRecordScore);
  const weekdayOf = dateKey => new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { weekday: 'long' }).format(new Date(dateKey + 'T12:00:00'));
  const nightQuestion = nightQuestionOf(careToday);
  const ownNightAnswer = nightAnswerOf(profile);
  const partnerNightAnswer = nightAnswerOf(partner);
  return Dom.element("section", {
    className: "content-card mood-dashboard mood-unified mood-sky",
    children: [Dom.element("div", {
      className: "sky-hero" + (careActive ? " sky-hero-care" : ""),
      children: [
        Dom.element("h3", { className: "sky-title", children: tr('آسمان حال ما', 'The Sky of Our Hearts') }),
        Dom.element("div", { className: "sky-moon" + (careActive ? " sky-moon-care" : ""), "aria-hidden": "true" }),
        careActive && !isKimia && Dom.element("span", { className: "sky-meteor-streak", "aria-hidden": "true", children: "♥" }),
        Dom.element("div", {
          className: "sky-stars",
          children: [
            starOf('Kimia'),
            skyCards.Kimia.isToday && skyCards.Ramin.isToday && Dom.element("span", { className: "sky-link", "aria-hidden": "true" }),
            starOf('Ramin')
          ]
        }),
        Dom.element("p", { className: "sky-sentence", role: "status", children: language === 'fa' ? sentence.fa : sentence.en }),
        isKimia && carePhaseInfo.phase !== 'none' && Dom.element("p", {
          className: "sky-care-strip",
          role: "status",
          children: ["💗 ", careMessageForKimia(carePhaseInfo.phase, language, careDaySeed)]
        }),
        !isKimia && carePhase !== 'none' && Dom.element("p", {
          className: "sky-care-strip",
          role: "status",
          children: ["💗 ", tr((nameOf('Kimia') + " این روزها بیشتر از همیشه به مهربانی تو نیاز دارد؛ به یک پیام، یک لبخند و حسِ «کنارتم»."), ("These days " + nameOf('Kimia') + " needs your kindness more than ever; a message, a smile, and the feeling of “I’m here for you.”"))]
        }),
        careActive && !isKimia && Dom.element("p", {
          className: "sky-care-meteor",
          children: tr('ستاره ' + nameOf('Kimia') + ' امشب کم‌نور است؛ با یک شهاب قلبی روشنش کن ✨', nameOf('Kimia') + '’s star is dim tonight; light it up with a heart meteor ✨')
        }),
        needLine('Kimia'),
        needLine('Ramin'),
        receivedMeteors.length > 0 && Dom.element("p", {
          className: "sky-meteor-received",
          role: "status",
          children: "☄️ " + tr(nameOf(partner) + ' برایت شهاب قلبی فرستاد', nameOf(partner) + ' sent you a heart meteor') + " · " + formatMoodDate(receivedMeteors[0].createdAt, language)
        }),
        Dom.element("div", {
          className: "sky-actions",
          children: [
            Dom.element("button", {
              type: "button",
              className: "sky-primary-button",
              onClick: () => scrollToId('care-log-home'),
              children: tr('ثبت حال من', 'Save my mood')
            }),
            Dom.element("button", {
              type: "button",
              className: "sky-ghost-button",
              onClick: sendMeteor,
              children: tr('شهاب قلبی بفرست', 'Send a heart meteor')
            }),
            careActive && !isKimia && carePhase === 'pms' && Dom.element("button", {
              type: "button",
              className: "sky-ghost-button",
              onClick: () => scrollToId('mood-support-messages'),
              children: tr('برای ' + nameOf('Kimia') + ' بنویسم', 'Write to ' + nameOf('Kimia'))
            })
          ]
        }),
        meteorNotice && Dom.element("p", { className: "sky-meteor-notice", role: "status", children: meteorNotice })
      ]
    }), renderSupportMessages(), Dom.element("section", {
      id: "care-log-home",
      className: 'care-card care-log-card mood-unified-form mood-form-' + profile.toLowerCase(),
      "aria-label": tr('ثبت حال امروز', 'Save today’s feelings'),
      children: [Dom.element("h4", {
        children: tr('ستاره حالت را انتخاب کن ✨', 'Choose your star tonight ✨')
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
        children: tr('انرژی‌ات ستاره‌ات را چقدر روشن کند؟', 'How brightly should your energy light your star?')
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
            className: "mood-energy-heart",
            "aria-hidden": "true",
            style: { fontSize: (15 + item.level * 5) + "px" },
            children: "♥"
          }), Dom.element("small", {
            children: language === 'fa' ? item.fa : item.en
          })]
        }, item.level))
      }), Dom.element("b", {
        children: [tr('امشب از ', 'Tonight, what do you need from '), profile === 'Kimia' ? tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man')) : tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')), tr(' چی لازم داری؟', '?')]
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
        children: tr('حال شما ثبت شد و ستاره‌ات در آسمان بالای همین بخش می‌درخشد ✨', 'Your mood is saved and your star shines in the sky above ✨')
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
    }),
    Dom.element("section", {
      className: "sky-panel sky-constellation",
      "aria-label": tr('صورت فلکی هفته ما', 'Our week constellation'),
      children: [
        Dom.element("h4", { children: tr('صورت فلکی هفته ما', 'Our week constellation') }),
        constellation.hasData ? Dom.element(Dom.group, {
          children: [
            Dom.element("svg", {
              className: "sky-constellation-svg",
              viewBox: "0 0 320 118",
              role: "img",
              "aria-label": tr('ستاره‌های قلبی هفت روز گذشته', 'Heart-stars of the last seven days'),
              children: (() => {
                const values = constellation.days.filter(day => day.value !== null).map(day => day.value);
                const min = Math.min(...values), max = Math.max(...values);
                const pointOf = (day, i) => ({ x: 24 + i * 45, y: day.value === null ? 88 : 88 - (max === min ? 30 : ((day.value - min) / (max - min)) * 58) });
                const points = constellation.days.map(pointOf);
                const line = constellation.days.map((day, i) => day.value === null ? null : points[i].x + "," + points[i].y).filter(Boolean).join(" ");
                return [
                  line && Dom.element("polyline", { points: line, className: "sky-constellation-line" }),
                  ...constellation.days.map((day, i) => Dom.element("path", {
                    className: "sky-constellation-star " + (day.value === null ? "is-empty" : day.best ? "is-best" : "is-" + day.owner.toLowerCase()),
                    transform: "translate(" + points[i].x + " " + points[i].y + ") scale(" + (day.best ? 1.15 : 0.85) + ") translate(-12 -12)",
                    d: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  }, day.date))
                ];
              })()
            }),
            Dom.element("div", {
              className: "sky-constellation-days",
              children: constellation.days.map(day => Dom.element("span", {
                className: day.best ? "is-best" : "",
                children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { weekday: 'short' }).format(new Date(day.date + 'T12:00:00'))
              }, day.date))
            }),
            Dom.element("p", {
              className: "sky-best-day",
              children: "⭐ " + tr('بهترین روز هفته: ', 'Best day of the week: ') + weekdayOf(constellation.bestDate)
            })
          ]
        }) : Dom.element("p", {
          className: "sky-empty",
          children: tr('هنوز ستاره‌ای در صورت فلکی این هفته نیست؛ با ثبت حال، اولین ستاره روشن می‌شود ✨', 'No stars in this week’s constellation yet; your first check-in lights one ✨')
        })
      ]
    }), Dom.element("section", {
      className: "sky-panel sky-night-question",
      "aria-label": tr('پرسش امشب ما', 'Our question tonight'),
      children: [
        Dom.element("h4", { children: tr('پرسش امشب ما', 'Our question tonight') }),
        Dom.element("p", { className: "sky-night-question-text", children: language === 'fa' ? nightQuestion.fa : nightQuestion.en }),
        Dom.element("label", {
          className: "sky-night-answer-label",
          children: [
            tr('پاسخ تو', 'Your answer'),
            Dom.element("textarea", {
              value: nightDraft,
              maxLength: 500,
              rows: 2,
              "aria-label": tr('پاسخ تو به پرسش امشب', 'Your answer to tonight’s question'),
              placeholder: tr('زیر آسمان امشب برایش بنویس…', 'Write it under tonight’s sky…'),
              onChange: e => setNightDraft(e.target.value.slice(0, 500))
            })
          ]
        }),
        Dom.element("button", {
          type: "button",
          className: "sky-primary-button sky-night-save",
          disabled: !nightDraft.trim(),
          onClick: saveNightAnswer,
          children: ownNightAnswer ? tr('ویرایش پاسخ من', 'Update my answer') : tr('ثبت پاسخ من', 'Save my answer')
        }),
        nightNotice && Dom.element("p", { className: "sky-meteor-notice", role: "status", children: nightNotice }),
        ownNightAnswer ? Dom.element("div", {
          className: "sky-night-answers",
          children: [
            Dom.element("article", {
              className: "sky-night-answer is-" + profile.toLowerCase(),
              children: [Dom.element("b", { children: nameOf(profile) }), Dom.element("p", { children: ownNightAnswer.text })]
            }),
            partnerNightAnswer ? Dom.element("article", {
              className: "sky-night-answer is-" + partner.toLowerCase(),
              children: [Dom.element("b", { children: nameOf(partner) }), Dom.element("p", { children: partnerNightAnswer.text })]
            }) : Dom.element("p", {
              className: "sky-empty",
              children: tr('پاسخ ' + nameOf(partner) + ' هنوز نرسیده؛ وقتی جواب بدهد کنار پاسخ تو دیده می‌شود ✨', nameOf(partner) + ' has not answered yet; their answer will appear beside yours ✨')
            })
          ]
        }) : Dom.element("p", {
          className: "sky-empty",
          children: tr('پاسخ ' + nameOf(partner) + ' بعد از ثبت پاسخ تو دیده می‌شود ✨', nameOf(partner) + '’s answer appears after you save yours ✨')
        })
      ]
    }),
    Dom.element("details", {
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
