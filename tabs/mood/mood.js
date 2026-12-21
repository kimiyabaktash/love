Kimia.define("tabs/mood/screen", (exports, get, session) => {
"use strict";
const { Heart, Pencil, Plus, Trash2, X } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { careMessageForKimia } = get("tabs/calendar/care-support")
const { toggleSuggestion } = get("tabs/calendar/period-care")
const { formatMoodDate, moodLabelsOf, moodPeriodRange, moodRecordScore, MOOD_OPTIONS, summarizeMoodRange } = get("lib/state-normalize")
const { sharedSkySentence, weekConstellation } = get("tabs/mood/sky-model")
const { ENERGY_LEVELS, NEED_OPTIONS, energyLabelOfLevel, unifiedFieldsFromRecord } = get("tabs/mood/mood-unified")
const { moodDisplayLabel, MoodTrendChart } = get("app/helpers")
const { useModel } = get("tabs/mood/model")
const { default: SectionArt } = get("components/SectionArt")

// 1.1.0.34/35 — light dawn section with the watercolor mood header
// (Kimiya: no train/city header), calendar-style subtabs
// (ثبت حال | حال امروز | هفته ما), no dropdown menus, no nightly
// question. Check-in is a 4-station step journey;
// save semantics live unchanged in tabs/mood/model.js.
function Screen(props) {
  const {
    tr, profile, language, moodRecords, moodLabels, setMoodLabels,
    moodNotes, setMoodNotes, moodEnergy, setMoodEnergy, moodNeeds,
    setMoodNeeds, moodHelps, setMoodHelps, moodWish, setMoodWish,
    moodCareFeelings, setMoodCareFeelings, setMoodFormDirty,
    moodTab, setMoodTab, station, setStation, moodSavedNotice,
    relationshipView, setRelationshipView, selectedMoodIds,
    setSelectedMoodIds, showAllMoodHistory, setShowAllMoodHistory,
    careNotice, isKimia, carePhaseInfo, careShare, careDaySeed,
    todayMoodOf, moodCardData, saveUnifiedMood, clearUnifiedMood,
    renderSupportMessages, careToday, partner,
    receivedMeteors, sendMeteor, meteorNotice, markNeedDone,
    deleteMood, deleteSelectedMoods, deleteOwnMoodHistory,
    moodOptions, optionEditorGroup, optionDraft, setOptionDraft,
    editingOption, setEditingOption, optionEditDraft, setOptionEditDraft,
    optionNotice, openOptionEditor, closeOptionEditor, addOwnOption,
    startEditOption, saveEditOption, deleteOwnOption
  } = useModel(props);
  const nameOf = owner => owner === 'Kimia' ? (globalThis.Couple?.woman ?? tr('زن', 'Woman')) : (globalThis.Couple?.man ?? tr('مرد', 'Man'));
  const partnerName = nameOf(partner);
  const labelText = label => language === 'fa' ? label : (MOOD_OPTIONS.find(m => m.label === label) || {}).en || label;
  const cards = { Kimia: moodCardData('Kimia'), Ramin: moodCardData('Ramin') };
  const todayLabels = owner => cards[owner].isToday ? cards[owner].labels : [];
  const sentence = sharedSkySentence(todayLabels('Kimia'), todayLabels('Ramin'));
  const carePhase = isKimia ? carePhaseInfo.phase : (careShare && careShare.shareCycle ? careShare.phase : 'none');
  const careActive = carePhase === 'pms' || carePhase === 'period';
  const scrollToId = id => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };
  const energyHearts = level => Dom.element("span", {
    className: "train-energy-hearts",
    "aria-hidden": "true",
    children: [1, 2, 3, 4, 5].map(i => Dom.element("span", {
      className: "train-energy-heart" + (level >= i ? " is-lit" : ""),
      children: "♥"
    }, i))
  });

  // 1.1.0.35 — each need/help/feeling chip has its own vivid identity
  // (Kimiya: identical pale chips were boring). Tone classes carry CSS
  // variables in mood-train.css; labels themselves are unchanged.
  const NEED_TONES = {
    'باهام حرف بزن': ['blue', '💬'],
    'بغلم کن از دور': ['pink', '🤗'],
    'فضای آروم': ['green', '🌿'],
    'بخندونم': ['gold', '😄'],
    'فقط کنارم باش': ['violet', '💜'],
    'یک پیام عاشقانه بفرست': ['rose', '💌']
  };
  const HELP_TONES = ['peach', 'sky', 'mint', 'lilac', 'gold', 'rose', 'violet', 'green', 'pink'];
  const FEELING_TONES = ['pink', 'gold', 'violet', 'sky', 'green', 'rose'];
  const chipChildren = (icon, label, selected) => [
    Dom.element("span", { className: "train-chip-icon", "aria-hidden": "true", children: icon }),
    Dom.element("span", { children: label }),
    selected && Dom.element("span", { className: "train-chip-check", "aria-hidden": "true", children: "✓" })
  ];

  const NEED_TONE_CYCLE = [['blue', '💬'], ['pink', '🤗'], ['green', '🌿'], ['gold', '😄'], ['violet', '💜'], ['rose', '💌']];
  const needToneOf = (label, index) => NEED_TONES[label] || NEED_TONE_CYCLE[index % NEED_TONE_CYCLE.length];
  const needLabelOf = label => language === 'fa' ? label : (NEED_OPTIONS.find(o => o.fa === label) || {}).en || label;

  // 1.1.0.36 — editable chip options: group ⋮ opens the editor, each
  // option has its own ⋮ ویرایش/حذف, plus add-new (Kimiya's rule:
  // edit/delete inside ⋮ menus, page stays compact).
  const optionGroupMenu = group => Dom.element(OverflowMenu, {
    id: 'mood-options-' + group,
    label: tr('گزینه‌های این بخش', 'Options for this group'),
    wrapClassName: "train-options-menu-wrap",
    buttonClassName: "train-options-menu-button",
    iconSize: 17,
    children: close => Dom.element("button", {
      type: "button", role: "menuitem",
      onClick: () => { close(); openOptionEditor(group); },
      children: [Dom.element(Pencil, { size: 15 }), tr('ویرایش گزینه‌ها', 'Edit options')]
    })
  });
  const optionEditor = group => optionEditorGroup !== group ? null : Dom.element("div", {
    className: "train-options-editor",
    "aria-label": group === 'needs' ? tr('ویرایش گزینه‌های نیاز', 'Edit need options') : tr('ویرایش گزینه‌های انرژی‌بخش', 'Edit energizing options'),
    children: [
      Dom.element("div", {
        className: "train-options-editor-head",
        children: [
          Dom.element("b", { children: group === 'needs' ? tr('گزینه‌های نیاز من', 'My need options') : tr('گزینه‌های انرژی‌بخش من', 'My energizing options') }),
          Dom.element("button", {
            type: "button", className: "train-options-close",
            "aria-label": tr('بستن ویرایش گزینه‌ها', 'Close option editor'),
            onClick: closeOptionEditor,
            children: Dom.element(X, { size: 16 })
          })
        ]
      }),
      moodOptions[group].length === 0 && Dom.element("p", {
        className: "train-options-empty",
        children: tr('هنوز گزینه‌ای نیست؛ اولین گزینه‌ات را پایین بنویس 🌸', 'No options yet; write your first one below 🌸')
      }),
      ...moodOptions[group].map((label, index) => {
        const [tone, icon] = group === 'needs' ? needToneOf(label, index) : [HELP_TONES[index % HELP_TONES.length], '✦'];
        return editingOption === label ? Dom.element("div", {
          className: "train-options-row is-editing",
          children: [
            Dom.element("input", {
              type: "text", value: optionEditDraft, maxLength: 60,
              "aria-label": tr('متن تازه گزینه', 'New option text'),
              onChange: e => setOptionEditDraft(e.target.value.slice(0, 60)),
              onKeyDown: e => { if (e.key === 'Enter') saveEditOption(group); }
            }),
            Dom.element("button", {
              type: "button", className: "train-options-save",
              onClick: () => saveEditOption(group),
              children: tr('ذخیره', 'Save')
            }),
            Dom.element("button", {
              type: "button", className: "train-options-cancel",
              onClick: () => setEditingOption(null),
              children: tr('انصراف', 'Cancel')
            })
          ]
        }, label) : Dom.element("div", {
          className: "train-options-row",
          children: [
            Dom.element("span", {
              className: 'care-chip train-chip train-options-chip tone-' + tone,
              children: chipChildren(icon, group === 'needs' ? needLabelOf(label) : label, false)
            }),
            Dom.element(OverflowMenu, {
              id: 'mood-option-' + group + '-' + index,
              label: tr('گزینه‌های «', 'Options for “') + label + '»',
              wrapClassName: "train-options-menu-wrap",
              buttonClassName: "train-options-menu-button",
              iconSize: 16,
              children: close => Dom.element(Dom.group, {
                children: [
                  Dom.element("button", {
                    type: "button", role: "menuitem",
                    onClick: () => { close(); startEditOption(label); },
                    children: [Dom.element(Pencil, { size: 15 }), tr('ویرایش', 'Edit')]
                  }),
                  Dom.element("button", {
                    type: "button", role: "menuitem", className: "danger",
                    onClick: () => { close(); deleteOwnOption(group, label); },
                    children: [Dom.element(Trash2, { size: 15 }), tr('حذف', 'Delete')]
                  })
                ]
              })
            })
          ]
        }, label);
      }),
      Dom.element("div", {
        className: "train-options-add",
        children: [
          Dom.element("input", {
            type: "text", value: optionDraft, maxLength: 60,
            "aria-label": tr('گزینه تازه', 'New option'),
            placeholder: tr('گزینه تازه بنویس…', 'Write a new option…'),
            onChange: e => setOptionDraft(e.target.value.slice(0, 60)),
            onKeyDown: e => { if (e.key === 'Enter') addOwnOption(group); }
          }),
          Dom.element("button", {
            type: "button", className: "train-options-save",
            onClick: () => addOwnOption(group),
            children: [Dom.element(Plus, { size: 15 }), tr('افزودن', 'Add')]
          })
        ]
      }),
      optionNotice && Dom.element("p", { className: "train-options-notice", role: "status", children: optionNotice })
    ]
  });

  // ---- حال امروز: two tickets ----
  const ticketOf = owner => {
    const card = cards[owner];
    const feelings = card.labels.length ? card.labels.map(labelText).join('، ') : card.fields.careFeelings.join('، ');
    const emojis = card.labels.map(label => (MOOD_OPTIONS.find(m => m.label === label) || {}).emoji || '💗').join(' ');
    const needs = [...card.fields.needs, card.fields.wish].filter(Boolean);
    const done = !!(card.today && card.today.needDoneAt);
    return Dom.element("article", {
      className: "train-ticket train-ticket-" + owner.toLowerCase() + (card.isToday ? "" : " is-waiting"),
      children: [
        Dom.element("div", {
          className: "train-ticket-head",
          children: [
            Dom.element("span", { className: "train-avatar", "aria-hidden": "true", children: "♥" }),
            Dom.element("strong", { children: nameOf(owner) + (owner === profile ? " · " + tr('من', 'me') : "") }),
            Dom.element("span", { className: "train-ticket-stamp", children: card.isToday ? tr('بلیت امروز', 'Today’s ticket') : tr('در انتظار', 'Waiting') })
          ]
        }),
        card.isToday ? Dom.element(Dom.group, {
          children: [
            emojis && Dom.element("p", { className: "train-ticket-stickers", "aria-hidden": "true", children: emojis }),
            Dom.element("p", { className: "train-ticket-feelings", children: feelings || tr('حال امروز ثبت شده', 'Checked in today') }),
            card.fields.energyLevel ? Dom.element("p", {
              className: "train-ticket-energy",
              children: [energyHearts(card.fields.energyLevel), Dom.element("span", { children: tr('انرژی ', 'Energy ') + energyLabelOfLevel(card.fields.energyLevel, language) })]
            }) : null,
            card.record && card.record.note && Dom.element("p", { className: "train-ticket-note", children: card.record.note }),
            card.fields.helps.length > 0 && Dom.element("p", { className: "train-ticket-helps", children: tr('انرژی می‌گیرد از: ', 'Energized by: ') + card.fields.helps.join('، ') }),
            needs.length > 0 && Dom.element("p", {
              className: "train-ticket-need" + (done ? " is-done" : ""),
              children: [
                Dom.element("span", { "aria-hidden": "true", children: done ? "⭐ " : "✦ " }),
                owner === profile ? tr('نیاز امروز تو: ', 'Your need today: ') : tr('نیاز امروز ', 'Today ') + nameOf(owner) + tr(': ', ' needs: '),
                Dom.element("b", { children: needs.join('، ') }),
                done && Dom.element("span", { className: "train-need-done", children: " · " + tr('انجام شد ✓', 'Done ✓') }),
                !done && owner !== profile && card.today && Dom.element("button", {
                  type: "button",
                  className: "train-need-done-button",
                  onClick: () => markNeedDone(card.today.id),
                  children: tr('انجام شد ✓', 'Mark done ✓')
                })
              ]
            })
          ]
        }) : Dom.element("p", {
          className: "train-ticket-empty",
          children: card.record
            ? tr('امروز هنوز ثبت نکرده؛ آخرین حال: ', 'Not saved yet today; latest: ') + (feelings || "—") + " · " + formatMoodDate(card.record.updatedAt || card.record.createdAt, language)
            : tr('هنوز حال امروز را ثبت نکرده؛ منتظر اولین ثبتش هستیم 💗', 'No mood saved yet; waiting for their first check-in 💗')
        })
      ]
    }, owner);
  };

  const todayPanel = Dom.element("div", {
    className: "train-panel",
    role: "tabpanel",
    children: [
      Dom.element("p", { className: "train-sentence", role: "status", children: language === 'fa' ? sentence.fa : sentence.en }),
      Dom.element("div", { className: "train-tickets", children: [ticketOf('Kimia'), ticketOf('Ramin')] }),
      isKimia && carePhaseInfo.phase !== 'none' && Dom.element("p", {
        className: "train-care-strip", role: "status",
        children: ["💗 ", careMessageForKimia(carePhaseInfo.phase, language, careDaySeed)]
      }),
      !isKimia && carePhase !== 'none' && Dom.element("p", {
        className: "train-care-strip", role: "status",
        children: ["💗 ", tr(nameOf('Kimia') + " این روزها بیشتر از همیشه به مهربانی تو نیاز دارد؛ به یک پیام، یک لبخند و حسِ «کنارتم».", "These days " + nameOf('Kimia') + " needs your kindness more than ever; a message, a smile, and the feeling of “I’m here for you.”")]
      }),
      careActive && !isKimia && Dom.element("p", {
        className: "train-care-meteor",
        children: tr('دل ' + nameOf('Kimia') + ' این روزها حساس‌تر است؛ با یک شهاب قلبی روشنش کن ✨', nameOf('Kimia') + '’s heart is more tender these days; light it up with a heart meteor ✨')
      }),
      receivedMeteors.length > 0 && Dom.element("p", {
        className: "train-meteor-received", role: "status",
        children: "☄️ " + tr(partnerName + ' برایت شهاب قلبی فرستاد', partnerName + ' sent you a heart meteor') + " · " + formatMoodDate(receivedMeteors[0].createdAt, language)
      }),
      Dom.element("div", {
        className: "train-actions",
        children: [
          Dom.element("button", {
            type: "button", className: "train-primary-button",
            onClick: () => setMoodTab('checkin'),
            children: todayMoodOf(profile) ? tr('ویرایش حال امروز من', 'Edit my mood today') : tr('ثبت حال من', 'Save my mood')
          }),
          Dom.element("button", {
            type: "button", className: "train-ghost-button", onClick: sendMeteor,
            children: tr('شهاب قلبی بفرست', 'Send a heart meteor')
          }),
          careActive && !isKimia && carePhase === 'pms' && Dom.element("button", {
            type: "button", className: "train-ghost-button",
            onClick: () => scrollToId('mood-support-messages'),
            children: tr('برای ' + nameOf('Kimia') + ' بنویسم', 'Write to ' + nameOf('Kimia'))
          })
        ]
      }),
      meteorNotice && Dom.element("p", { className: "train-notice", role: "status", children: meteorNotice }),
      moodSavedNotice === profile && Dom.element("p", {
        className: "train-notice", role: "status",
        children: tr('حال امروزت ثبت شد و در دل ما نشست 💗', 'Your mood is saved in our hearts 💗')
      }),
      renderSupportMessages()
    ]
  });

  // ---- ثبت حال: 4 stations ----
  const selectedLabels = moodLabels[profile] || [];
  const summaryOf = index => {
    if (index === 0) return [...selectedLabels.map(labelText), ...moodCareFeelings].join('، ');
    if (index === 1) return moodEnergy ? tr('انرژی ', 'Energy ') + energyLabelOfLevel(moodEnergy, language) : '';
    if (index === 2) return [...moodNeeds, moodWish.trim(), ...moodHelps].filter(Boolean).join('، ');
    return (moodNotes[profile] || '').trim();
  };
  const stationDone = index => !!summaryOf(index);
  const canSave = selectedLabels.length > 0 || !!moodEnergy || moodNeeds.length > 0 || moodHelps.length > 0 || moodCareFeelings.length > 0 || !!moodWish.trim();

  const feelingsStation = Dom.element(Dom.group, {
    children: [
      Dom.element("b", { className: "train-question", children: tr('الان چه حسی داری؟', 'How do you feel right now?') }),
      Dom.element("p", { className: "train-hint", children: tr('یک یا چند حس را با هم انتخاب کن؛ با زدن دوباره حذف می‌شود.', 'Choose one or more feelings together; tap again to remove.') }),
      (selectedLabels.length > 0 || moodCareFeelings.length > 0) && Dom.element("div", {
        className: "care-selected-chips mood-selected-chips train-selected-chips",
        "aria-label": tr('حس‌های انتخاب‌شده', 'Selected feelings'),
        children: [
          ...selectedLabels.map(label => {
            const option = MOOD_OPTIONS.find(m => m.label === label);
            return Dom.element("button", {
              type: "button", className: "care-selected-chip",
              "aria-label": tr('حذف ', 'Remove ') + label,
              onClick: () => { setMoodFormDirty(true); setMoodLabels(old => ({ ...old, [profile]: (old[profile] || []).filter(item => item !== label) })); },
              children: [(option || {}).emoji, " ", labelText(label), Dom.element(X, { size: 13 })]
            }, label);
          }),
          ...moodCareFeelings.map(f => Dom.element("button", {
            type: "button", className: "care-selected-chip mood-legacy-chip",
            "aria-label": tr('حذف ', 'Remove ') + f,
            onClick: () => { setMoodFormDirty(true); setMoodCareFeelings(old => old.filter(item => item !== f)); },
            children: [f, Dom.element(X, { size: 13 })]
          }, f))
        ]
      }),
      Dom.element("div", {
        className: "mood-emoji-picker mood-category-grid train-sticker-grid",
        children: MOOD_OPTIONS.map((m, moodIndex) => {
          const selected = selectedLabels.includes(m.label);
          return Dom.element("button", {
            type: "button", className: 'train-feeling-tile tone-' + FEELING_TONES[moodIndex % FEELING_TONES.length] + (selected ? ' selected' : ''), "aria-pressed": selected,
            onClick: () => {
              setMoodFormDirty(true);
              setMoodLabels(old => ({ ...old, [profile]: selected ? (old[profile] || []).filter(label => label !== m.label) : [...(old[profile] || []), m.label] }));
            },
            title: language === 'fa' ? m.label : m.en,
            children: [
              Dom.element("span", { className: "mood-sticker", children: m.emoji }),
              Dom.element("small", { children: language === 'fa' ? m.label : m.en }),
              selected && Dom.element("span", { className: "mood-selected-check", "aria-hidden": "true", children: "✓" })
            ]
          }, m.label);
        })
      })
    ]
  });

  const energyStation = Dom.element(Dom.group, {
    children: [
      Dom.element("b", { className: "train-question", children: tr('انرژی امروزت چقدر است؟', 'How is your energy today?') }),
      Dom.element("p", { className: "train-hint", children: tr('قلب‌های طلایی انرژی تو را نشان می‌دهند؛ با زدن دوباره پاک می‌شود.', 'The gold hearts show your energy; tap again to clear.') }),
      Dom.element("div", {
        className: "mood-energy-row train-energy-row", role: "radiogroup",
        "aria-label": tr('انرژی امروز', 'Today’s energy'),
        children: ENERGY_LEVELS.map(item => Dom.element("button", {
          type: "button", role: "radio", "aria-checked": moodEnergy === item.level,
          className: 'mood-energy-step' + (moodEnergy >= item.level && moodEnergy > 0 ? ' filled' : '') + (moodEnergy === item.level ? ' selected' : ''),
          onClick: () => { setMoodFormDirty(true); setMoodEnergy(moodEnergy === item.level ? 0 : item.level); },
          children: [
            Dom.element("span", { className: "mood-energy-heart", "aria-hidden": "true", style: { fontSize: (17 + item.level * 5) + "px" }, children: "♥" }),
            Dom.element("small", { children: language === 'fa' ? item.fa : item.en })
          ]
        }, item.level))
      })
    ]
  });

  const needSentence = (() => {
    const chosen = [...moodNeeds.map(needLabelOf), moodWish.trim()].filter(Boolean);
    if (!chosen.length) return tr('امشب از ' + partnerName + ' چی لازم داری؟', 'Tonight, what do you need from ' + partnerName + '?');
    return language === 'fa'
      ? 'امشب از ' + partnerName + ' ' + chosen.join(' و ') + ' لازم دارم 💗'
      : 'Tonight I need ' + chosen.join(' and ') + ' from ' + partnerName + ' 💗';
  })();
  const needStation = Dom.element(Dom.group, {
    children: [
      Dom.element("p", { className: "train-need-sentence", role: "status", children: needSentence }),
      Dom.element("div", {
        className: "train-options-head",
        children: [Dom.element("b", { className: "train-options-title", children: tr('نیازهای من', 'My needs') }), optionGroupMenu('needs')]
      }),
      Dom.element("div", {
        className: "care-chips mood-need-chips train-chips train-need-chips",
        children: [...new Set([...moodOptions.needs, ...moodNeeds])].map((label, index) => {
          const selected = moodNeeds.includes(label);
          const [tone, icon] = needToneOf(label, index);
          return Dom.element("button", {
            type: "button", "aria-pressed": selected,
            className: 'care-chip train-chip tone-' + tone + (selected ? ' selected' : ''),
            onClick: () => { setMoodFormDirty(true); setMoodNeeds(old => toggleSuggestion(old, label)); },
            children: chipChildren(icon, needLabelOf(label), selected)
          }, label);
        })
      }),
      optionEditor('needs'),
      Dom.element("label", {
        className: "mood-wish-label train-wish-label",
        children: Dom.element("input", {
          type: "text", "aria-label": tr('نیاز امروز به زبان خودت', 'Today’s need in your own words'),
          value: moodWish, maxLength: 300,
          onChange: e => { setMoodFormDirty(true); setMoodWish(e.target.value.slice(0, 300)); },
          placeholder: tr('یا به زبان خودت بنویس… (اختیاری)', 'Or write it your way… (optional)')
        })
      }),
      Dom.element("div", {
        className: "train-options-head train-options-head-sub",
        children: [
          Dom.element("b", { className: "train-question train-question-sub", children: tr('چه چیزی به تو انرژی می‌دهد؟', 'What energizes you?') }),
          optionGroupMenu('helps')
        ]
      }),
      Dom.element("div", {
        className: "care-chips mood-help-chips train-chips train-help-chips",
        children: [...new Set([...moodOptions.helps, ...moodHelps])].map((f, helpIndex) => {
          const selected = moodHelps.includes(f);
          return Dom.element("button", {
            type: "button", "aria-pressed": selected,
            className: 'care-chip train-chip tone-' + HELP_TONES[helpIndex % HELP_TONES.length] + (selected ? ' selected' : ''),
            onClick: () => { setMoodFormDirty(true); setMoodHelps(old => toggleSuggestion(old, f)); },
            children: chipChildren('✦', f, selected)
          }, f);
        })
      }),
      optionEditor('helps')
    ]
  });

  const arrivalStation = Dom.element(Dom.group, {
    children: [
      Dom.element("b", { className: "train-question", children: tr('به مقصد آغوش رسیدیم 💗', 'We have arrived at the hug station 💗') }),
      Dom.element("div", {
        className: "train-summary-ticket",
        children: [
          Dom.element("p", { children: [Dom.element("b", { children: tr('حس امروز: ', 'Feelings: ') }), summaryOf(0) || tr('هنوز انتخاب نشده', 'Not chosen yet')] }),
          Dom.element("p", { children: [Dom.element("b", { children: tr('انرژی: ', 'Energy: ') }), moodEnergy ? energyLabelOfLevel(moodEnergy, language) : tr('هنوز انتخاب نشده', 'Not chosen yet')] }),
          Dom.element("p", { children: [Dom.element("b", { children: tr('نیاز امروز: ', 'Need today: ') }), [...moodNeeds, moodWish.trim()].filter(Boolean).join('، ') || tr('هنوز انتخاب نشده', 'Not chosen yet')] }),
          moodHelps.length > 0 && Dom.element("p", { children: [Dom.element("b", { children: tr('انرژی می‌گیرم از: ', 'Energized by: ') }), moodHelps.join('، ')] })
        ]
      }),
      Dom.element("label", {
        className: "mood-note-label train-note-label",
        children: [
          tr('یادداشت کوتاه (اختیاری)', 'Short note (optional)'),
          Dom.element("textarea", {
            value: moodNotes[profile] || '', maxLength: 300,
            onChange: e => { setMoodFormDirty(true); setMoodNotes(old => ({ ...old, [profile]: e.target.value.slice(0, 300) })); },
            placeholder: tr('امروز چه خبر است؟', 'How are you feeling today?')
          })
        ]
      }),
      Dom.element("div", {
        className: "train-actions",
        children: [
          Dom.element("button", {
            type: "button", className: "train-ghost-button", onClick: clearUnifiedMood,
            children: tr('پاک کردن انتخاب‌های امروز', 'Clear today’s selections')
          })
        ]
      })
    ]
  });

  const stations = [
    { title: tr('ایستگاه حس', 'Feelings station'), body: feelingsStation },
    { title: tr('ایستگاه انرژی', 'Energy station'), body: energyStation },
    { title: tr('ایستگاه نیاز', 'Need station'), body: needStation },
    { title: tr('مقصد آغوش', 'Hug destination'), body: arrivalStation }
  ];
  const checkinPanel = Dom.element("section", {
    id: "care-log-home",
    className: 'train-panel train-journey mood-unified-form mood-form-' + profile.toLowerCase(),
    role: "tabpanel",
    "aria-label": tr('ثبت حال امروز', 'Save today’s feelings'),
    children: [
      Dom.element("div", {
        className: "train-rail",
        children: stations.map((item, index) => {
          const active = station === index;
          const done = stationDone(index) || index < station;
          return Dom.element("div", {
            className: "train-station" + (active ? " is-active" : "") + (done && !active ? " is-done" : ""),
            children: [
              Dom.element("button", {
                type: "button", className: "train-station-head",
                "aria-expanded": active,
                onClick: () => setStation(index),
                children: [
                  Dom.element("span", { className: "train-station-dot", "aria-hidden": "true", children: done && !active ? "✓" : "♥" }),
                  Dom.element("span", { className: "train-station-title", children: item.title }),
                  !active && summaryOf(index) && Dom.element("span", { className: "train-station-summary", children: summaryOf(index) })
                ]
              }),
              active && Dom.element("div", { className: "train-station-body", children: item.body })
            ]
          }, index);
        })
      }),
      Dom.element("div", {
        className: "train-journey-nav",
        children: [
          station > 0 && Dom.element("button", {
            type: "button", className: "train-ghost-button",
            onClick: () => setStation(station - 1),
            children: tr('ایستگاه قبلی', 'Previous station')
          }),
          station < 3 ? Dom.element("button", {
            type: "button", className: "train-primary-button",
            onClick: () => setStation(station + 1),
            children: tr('ایستگاه بعدی 💗', 'Next station 💗')
          }) : Dom.element("button", {
            type: "button",
            className: 'train-primary-button mood-today-cta mood-cta-' + profile.toLowerCase(),
            disabled: !canSave, onClick: saveUnifiedMood,
            children: [Dom.element(Plus, { size: 16 }), tr('ثبت حال من 💗', 'Save my mood 💗')]
          })
        ]
      }),
      careNotice && Dom.element("p", { className: "train-notice", role: "status", children: careNotice })
    ]
  });

  // ---- هفته ما: constellation + history + trend, no dropdowns ----
  const constellation = weekConstellation(moodRecords, careToday, moodRecordScore);
  const weekdayOf = dateKey => new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { weekday: 'long' }).format(new Date(dateKey + 'T12:00:00'));
  const sortedRecords = moodRecords.slice().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
  const historyPanel = Dom.element("section", {
    className: "train-card train-history",
    "aria-label": tr('حال‌های قبلی ما', 'Our earlier moods'),
    children: [
      Dom.element("div", {
        className: "train-card-head",
        children: [
          Dom.element("div", {
            children: [
              Dom.element("h4", { children: tr('حال‌های قبلی ما', 'Our earlier moods') }),
              Dom.element("small", { children: moodRecords.length + " " + tr('ثبت؛ تازه‌ترین اول', 'entries; newest first') })
            ]
          }),
          Dom.element(OverflowMenu, {
            id: "mood-history-menu",
            label: tr('گزینه‌های تاریخچه حال', 'Mood history options'),
            wrapClassName: "mood-history-menu-wrap",
            buttonClassName: "mood-history-menu-button",
            iconSize: 17,
            children: close => Dom.element(Dom.group, {
              children: [
                Dom.element("button", {
                  type: "button", role: "menuitem", className: "danger",
                  disabled: !selectedMoodIds.some(id => moodRecords.some(m => m.id === id && m.owner === profile)),
                  onClick: () => { close(); deleteSelectedMoods(); },
                  children: [Dom.element(Trash2, { size: 15 }), tr('حذف انتخاب‌شده‌ها', 'Delete selected'), " (", selectedMoodIds.filter(id => moodRecords.some(m => m.id === id && m.owner === profile)).length, ")"]
                }),
                Dom.element("button", {
                  type: "button", role: "menuitem", className: "danger",
                  disabled: !moodRecords.some(m => m.owner === profile),
                  onClick: () => { close(); deleteOwnMoodHistory(); },
                  children: [Dom.element(Trash2, { size: 15 }), tr('حذف همه‌ی من', 'Delete all mine')]
                })
              ]
            })
          })
        ]
      }),
      moodRecords.length === 0
        ? Dom.element("p", { className: "train-empty", children: tr('هنوز حالی ثبت نشده است؛ اولین حال را از «ثبت حال» ثبت کن 💗', 'No mood entries yet; save the first one in “Save mood” 💗') })
        : Dom.element(Dom.group, {
          children: [
            ...sortedRecords.slice(0, showAllMoodHistory ? sortedRecords.length : 6).map(m => {
              const fields = unifiedFieldsFromRecord(m);
              return Dom.element("div", {
                id: 'activity-mood-' + m.id,
                className: 'mood-history-row train-history-row ' + (m.owner === 'Kimia' ? 'kimia' : 'ramin'),
                children: [
                  m.owner === profile ? Dom.element("input", {
                    className: "mood-history-select", type: "checkbox",
                    "aria-label": tr('انتخاب برای حذف', 'Select for deletion'),
                    checked: selectedMoodIds.includes(m.id),
                    onChange: e => setSelectedMoodIds(current => e.target.checked ? [...current, m.id] : current.filter(id => id !== m.id))
                  }) : Dom.element("span", { className: "mood-history-spacer" }),
                  Dom.element("span", { className: "mood-sticker mood-sticker-history", children: m.emoji }),
                  Dom.element("div", {
                    children: [
                      Dom.element("b", { children: [nameOf(m.owner), " · ", moodDisplayLabel(m, language)] }),
                      fields.careFeelings.filter(f => !moodLabelsOf(m).includes(f)).length > 0 && Dom.element("small", { children: fields.careFeelings.filter(f => !moodLabelsOf(m).includes(f)).join('، ') }),
                      Dom.element("small", {
                        children: [[m.note || '—', fields.energyLevel ? tr('انرژی: ', 'Energy: ') + energyLabelOfLevel(fields.energyLevel, language) : '', fields.needs.length || fields.wish ? tr('لازم داشت: ', 'Needed: ') + [...fields.needs, fields.wish].filter(Boolean).join('، ') : '', fields.helps.length ? tr('انرژی گرفت از: ', 'Energized by: ') + fields.helps.join('، ') : ''].filter(Boolean).join(' · '), " · ", formatMoodDate(m.updatedAt || m.createdAt, language)]
                      })
                    ]
                  }),
                  Dom.element(OverflowMenu, {
                    id: 'mood-' + m.id,
                    label: tr('گزینه‌های این ثبت حال', 'Options for this mood entry'),
                    wrapClassName: "mood-history-menu-wrap",
                    buttonClassName: "mood-history-menu-button",
                    iconSize: 16,
                    children: close => Dom.element("button", {
                      type: "button", role: "menuitem", className: "danger",
                      onClick: () => { close(); deleteMood(m.id); },
                      children: [Dom.element(Trash2, { size: 15 }), tr('حذف از تاریخچه مشترک', 'Delete from shared history')]
                    })
                  })
                ]
              }, m.id);
            }),
            moodRecords.length > 6 && Dom.element("button", {
              type: "button", className: "train-ghost-button train-history-toggle",
              onClick: () => setShowAllMoodHistory(v => !v),
              children: showAllMoodHistory ? tr('نمایش کمتر', 'Show less') : tr('مشاهده همه حال‌ها', 'View all moods')
            })
          ]
        })
    ]
  });

  const trendPanel = (() => {
    const range = moodPeriodRange(relationshipView);
    const prior = moodPeriodRange(relationshipView, -1);
    const current = summarizeMoodRange(moodRecords, range);
    const previous = summarizeMoodRange(moodRecords, prior);
    const people = current.map((p, i) => ({ ...p, delta: p.score === null || previous[i].score === null ? null : p.score - previous[i].score }));
    const both = people.every(p => p.score !== null);
    const joint = both ? Math.round(people.reduce((sum, p) => sum + (p.score ?? 0), 0) / 2) : null;
    const word = score => score === null ? tr('بدون داده', 'No data') : score >= 80 ? tr('بسیار خوب', 'Very good') : score >= 60 ? tr('خوب', 'Good') : score >= 40 ? tr('متوسط', 'Mixed') : score >= 20 ? tr('نیازمند مراقبت', 'Needs care') : tr('دوره دشوار', 'Difficult');
    const trend = delta => delta === null ? tr('داده کافی برای مقایسه نیست', 'Not enough data to compare') : delta > 5 ? tr('رو به بهتر شدن', 'Improving') : delta < -5 ? tr('کمی دشوارتر از قبل', 'More difficult than before') : tr('تقریباً ثابت', 'Mostly steady');
    return Dom.element("section", {
      className: "train-card relationship-card relationship-engine",
      "aria-label": tr('روند حال رابطه ما', 'Our relationship trend'),
      children: [
        Dom.element("div", {
          className: "relationship-heading",
          children: [
            Dom.element("div", {
              children: [
                Dom.element("h3", { children: tr('حال رابطه ما', 'Our relationship mood') }),
                Dom.element("p", { children: tr('از روند حال هر دوی شما؛ بدون ثبت دستی و جداگانه', 'Based on both of your mood check-ins') })
              ]
            }),
            Dom.element(Heart, { size: 23 })
          ]
        }),
        Dom.element("div", {
          className: "relationship-range relationship-period-tabs", role: "tablist",
          "aria-label": tr('بازه محاسبه', 'Calculation period'),
          children: [
            { id: 'day', fa: 'روزانه', en: 'Day' }, { id: 'week', fa: 'هفتگی', en: 'Week' },
            { id: 'month', fa: 'ماهانه', en: 'Month' }, { id: 'year', fa: 'سالانه', en: 'Year' }
          ].map(item => Dom.element("button", {
            type: "button", role: "tab", "aria-selected": relationshipView === item.id,
            className: relationshipView === item.id ? 'active' : '',
            onClick: () => setRelationshipView(item.id),
            children: tr(item.fa, item.en)
          }, item.id))
        }),
        Dom.element("div", {
          className: "relationship-joint-score",
          children: joint === null
            ? [Dom.element("strong", { children: "—" }), Dom.element("span", { children: tr('امتیاز مشترک هنوز قابل محاسبه نیست', 'A shared score is not available yet') })]
            : [Dom.element("strong", { children: [joint, Dom.element("small", { children: "/۱۰۰" })] }), Dom.element("span", { children: [tr('امتیاز مشترک', 'Shared score'), " · ", word(joint)] })]
        }),
        Dom.element("div", {
          className: "relationship-person-summaries",
          children: people.map(p => Dom.element("article", {
            className: 'relationship-person-summary ' + (p.owner === 'Kimia' ? 'kimia' : 'ramin'),
            children: [
              Dom.element("div", {
                className: "relationship-person-name",
                children: [
                  Dom.element("b", { children: (p.owner === 'Kimia' ? "💗 " : "💙 ") + nameOf(p.owner) }),
                  Dom.element("strong", { children: p.score === null ? '—' : p.score + '/100' })
                ]
              }),
              Dom.element("div", { className: "relationship-score-track", children: Dom.element("i", { style: { width: (p.score ?? 0) + '%' } }) }),
              Dom.element("div", {
                className: "relationship-person-meta",
                children: [Dom.element("span", { children: word(p.score) }), Dom.element("span", { children: [p.days, " ", tr('روز دارای ثبت', 'days checked in')] })]
              }),
              Dom.element("small", { className: "relationship-trend", children: [trend(p.delta), p.delta === null ? '' : ' · ' + (p.delta > 0 ? '+' : '') + p.delta] })
            ]
          }, p.owner))
        }),
        Dom.element("div", {
          className: "relationship-trend-panel",
          children: [
            Dom.element("div", {
              className: "relationship-trend-title",
              children: [
                Dom.element("b", { children: tr('روند تغییرات حال', 'Mood trend') }),
                Dom.element("small", { children: relationshipView === 'day' ? tr('در طول امروز', 'Across today') : relationshipView === 'week' ? tr('روزهای هفته', 'Days of the week') : relationshipView === 'month' ? tr('روزهای ماه', 'Days of the month') : tr('ماه‌های سال', 'Months of the year') })
              ]
            }),
            Dom.element(MoodTrendChart, { records: moodRecords, view: relationshipView, language })
          ]
        }),
        !both && Dom.element("p", {
          className: "relationship-data-note",
          children: people.every(p => p.score === null)
            ? tr('در این بازه هنوز هیچ ثبت حالی وجود ندارد؛ با ثبت حال توسط هر دو نفر، امتیاز مشترک نمایش داده می‌شود.', 'There are no check-ins in this period. A shared score appears once both partners have checked in.')
            : tr('اطلاعات این بازه کامل نیست؛ امتیاز مشترک تا زمان ثبت حال هر دو نفر نمایش داده نمی‌شود.', 'This period has incomplete data. The shared score stays hidden until both partners have checked in.')
        })
      ]
    });
  })();

  const weekPanel = Dom.element("div", {
    className: "train-panel", role: "tabpanel",
    children: [
      Dom.element("section", {
        className: "train-night-card",
        "aria-label": tr('صورت فلکی هفته ما', 'Our week constellation'),
        children: [
          Dom.element("h4", { children: tr('صورت فلکی هفته ما', 'Our week constellation') }),
          constellation.hasData ? Dom.element(Dom.group, {
            children: [
              Dom.element("svg", {
                className: "train-constellation-svg", viewBox: "0 0 320 118", role: "img",
                "aria-label": tr('ستاره‌های قلبی هفت روز گذشته', 'Heart-stars of the last seven days'),
                children: (() => {
                  const values = constellation.days.filter(day => day.value !== null).map(day => day.value);
                  const min = Math.min(...values), max = Math.max(...values);
                  const pointOf = (day, i) => ({ x: 24 + i * 45, y: day.value === null ? 88 : 88 - (max === min ? 30 : ((day.value - min) / (max - min)) * 58) });
                  const points = constellation.days.map(pointOf);
                  const line = constellation.days.map((day, i) => day.value === null ? null : points[i].x + "," + points[i].y).filter(Boolean).join(" ");
                  return [
                    line && Dom.element("polyline", { points: line, className: "train-constellation-line" }),
                    ...constellation.days.map((day, i) => Dom.element("path", {
                      className: "train-constellation-star " + (day.value === null ? "is-empty" : day.best ? "is-best" : "is-" + day.owner.toLowerCase()),
                      transform: "translate(" + points[i].x + " " + points[i].y + ") scale(" + (day.best ? 1.15 : 0.85) + ") translate(-12 -12)",
                      d: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                    }, day.date))
                  ];
                })()
              }),
              Dom.element("div", {
                className: "train-constellation-days",
                children: constellation.days.map(day => Dom.element("span", {
                  className: day.best ? "is-best" : "",
                  children: new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { weekday: 'short' }).format(new Date(day.date + 'T12:00:00'))
                }, day.date))
              }),
              Dom.element("p", { className: "train-best-day", children: "⭐ " + tr('بهترین روز هفته: ', 'Best day of the week: ') + weekdayOf(constellation.bestDate) })
            ]
          }) : Dom.element("p", {
            className: "train-night-empty",
            children: tr('هنوز ستاره‌ای در صورت فلکی این هفته نیست؛ با ثبت حال، اولین ستاره روشن می‌شود ✨', 'No stars in this week’s constellation yet; your first check-in lights one ✨')
          })
        ]
      }),
      historyPanel,
      trendPanel
    ]
  });

  // Kimiya: ثبت حال first and open by default.
  const subtabs = [
    { id: 'checkin', fa: 'ثبت حال', en: 'Save mood' },
    { id: 'today', fa: 'حال امروز', en: 'Today' },
    { id: 'week', fa: 'هفته ما', en: 'Our week' }
  ];
  return Dom.element("section", {
    className: "content-card mood-dashboard mood-unified mood-train",
    children: [
      Dom.element(SectionArt, { kind: "mood", className: "train-header-art" }),
      Dom.element("div", {
        className: "train-hero",
        children: [
          Dom.element("h3", { className: "train-title", children: tr('حال دل ما', 'Our Hearts Today') }),
          Dom.element("p", { className: "train-subtitle", children: tr('چهار ایستگاه تا مقصد آغوش؛ حس، انرژی، نیاز و یادداشت', 'Four stations to the hug destination: feelings, energy, need and a note') })
        ]
      }),
      Dom.element("div", {
        className: "train-subtabs", role: "tablist",
        "aria-label": tr('بخش‌های حال دل ما', 'Mood sections'),
        children: subtabs.map(item => Dom.element("button", {
          type: "button", role: "tab", "aria-selected": moodTab === item.id,
          className: "train-subtab" + (moodTab === item.id ? " is-active" : ""),
          onClick: () => setMoodTab(item.id),
          children: tr(item.fa, item.en)
        }, item.id))
      }),
      moodTab === 'checkin' ? checkinPanel : moodTab === 'week' ? weekPanel : todayPanel
    ]
  });
}

Object.assign(exports, { default: Screen })
})
