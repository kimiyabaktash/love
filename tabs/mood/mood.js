Kimia.define("tabs/mood/screen", (exports, get, session) => {
"use strict";
const { Heart, Pencil, Plus, Trash2, X } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { careMessageForKimia } = get("tabs/calendar/care-support")
const { toggleSuggestion } = get("tabs/calendar/period-care")
const { formatMoodDate, moodLabelsOf, moodPeriodRange, moodRecordScore, MOOD_OPTIONS, summarizeMoodRange } = get("lib/state-normalize")
const { sharedSkySentence, weekConstellation, groupMoodHistory, nextMoodSelection } = get("tabs/mood/sky-model")
const { ENERGY_LEVELS, NEED_OPTIONS, energyLabelOfLevel, unifiedFieldsFromRecord } = get("tabs/mood/mood-unified")
const { useModel } = get("tabs/mood/model")
const { default: SectionArt } = get("components/SectionArt")
const { default: StickerSheetCell } = get("components/StickerSheetCell")
const { sheetDisplayName } = get("lib/sticker-sheets")

// 1.1.0.34/35 — light dawn section with the watercolor mood header
// (Kimiya: no train/city header), calendar-style subtabs
// (ثبت حال | حال امروز | هفته ما), no dropdown menus, no nightly
// question. Check-in is a 4-station step journey;
// save semantics live unchanged in tabs/mood/model.js.
function Screen(props) {
  const {
    tr, profile, language, sheetOf, ownMoodSheets, stickerSheets, chooseMoodSheet, setSection, setLoveTab, moodRecords, moodLabels, setMoodLabels,
    moodNotes, setMoodNotes, moodEnergy, setMoodEnergy, moodNeeds,
    setMoodNeeds, moodHelps, setMoodHelps, moodWish, setMoodWish,
    moodCareFeelings, setMoodCareFeelings, setMoodFormDirty,
    moodTab, setMoodTab, station, setStation, moodSavedNotice,
    selectedMoodIds,
    setSelectedMoodIds, showAllMoodHistory, setShowAllMoodHistory,
    historySelectMode, setHistorySelectMode,
    careNotice, isKimia, carePhaseInfo, careShare, careDaySeed,
    todayMoodOf, todayEntriesOf, daySummary, editingMoodId, startNewMoodCheckin, startEditMood,
    moodCardData, saveUnifiedMood, clearUnifiedMood,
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
  // 1.1.0.49: the shared sentence follows the day's dominant feelings
  // across every check-in, not only the latest one.
  const dominantOf = owner => cards[owner].isToday ? cards[owner].summary.dominantLabels : [];
  const sentence = sharedSkySentence(dominantOf('Kimia'), dominantOf('Ramin'));
  const summary = daySummary();
  const timeLabelOf = record => {
    const at = new Date(record && record.createdAt);
    return Number.isFinite(at.getTime())
      ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at)
      : '';
  };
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
    const ticketSheet = sheetOf(owner);
    const ticketCells = ticketSheet ? card.labels.map(label => MOOD_OPTIONS.findIndex(m => m.label === label)).filter(i => i >= 0) : [];
    const needs = [...card.fields.needs, card.fields.wish].filter(Boolean);
    const done = !!(card.today && card.today.needDoneAt);
    return Dom.element("article", {
      className: "train-ticket train-ticket-" + owner.toLowerCase() + (card.isToday ? "" : " is-waiting"),
      children: [
        Dom.element("div", {
          className: "train-ticket-head",
          children: [
            Dom.element("span", { className: "train-avatar", "aria-hidden": "true", children: "♥" }),
            Dom.element("strong", { children: nameOf(owner) }),
            Dom.element("span", { className: "train-ticket-stamp", children: card.isToday
              ? tr('آخرین حس', 'Latest') + (timeLabelOf(card.today) ? ' · ' + timeLabelOf(card.today) : '') + (card.summary.count > 1 ? ' · ' + card.summary.count + tr(' ثبت امروز', ' check-ins today') : '')
              : tr('در انتظار', 'Waiting') })
          ]
        }),
        card.isToday ? Dom.element(Dom.group, {
          children: [
            ticketCells.length ? Dom.element("p", { className: "train-ticket-stickers", "aria-hidden": "true", children: ticketCells.map(cell => Dom.element(StickerSheetCell, { sheet: ticketSheet, cell, className: "is-mood-ticket" }, cell)) })
              : emojis && Dom.element("p", { className: "train-ticket-stickers", "aria-hidden": "true", children: emojis }),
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
            }),
            card.entries.length > 1 && Dom.element("div", {
              className: "train-ticket-earlier",
              children: [
                Dom.element("p", { className: "train-ticket-earlier-head", children: tr('حس‌های قبلی امروز', 'Earlier today') }),
                ...[...card.entries].slice(0, -1).reverse().map(entry => Dom.element("div", {
                  className: "train-ticket-entry",
                  children: [
                    Dom.element("small", { className: "train-ticket-entry-time", children: timeLabelOf(entry) }),
                    Dom.element("span", { className: "train-ticket-entry-feelings", children: moodLabelsOf(entry).map(labelText).join('، ') }),
                    entry.energyLevel ? Dom.element("small", { className: "train-ticket-entry-energy", children: tr('انرژی ', 'Energy ') + energyLabelOfLevel(entry.energyLevel, language) }) : null,
                    Dom.element(OverflowMenu, {
                      id: 'today-mood-' + entry.id,
                      label: tr('گزینه‌های این ثبت حال', 'Options for this mood entry'),
                      wrapClassName: "mood-history-menu-wrap train-history-menu-wrap",
                      buttonClassName: "mood-history-menu-button train-history-menu-button",
                      iconSize: 15,
                      children: close => Dom.element(Dom.group, {
                        children: [
                          owner === profile && Dom.element("button", {
                            type: "button", role: "menuitem",
                            onClick: () => { close(); startEditMood(entry); },
                            children: [Dom.element(Pencil, { size: 15 }), tr('ویرایش این ثبت', 'Edit this entry')]
                          }),
                          Dom.element("button", {
                            type: "button", role: "menuitem", className: "danger",
                            onClick: () => { close(); deleteMood(entry.id); },
                            children: [Dom.element(Trash2, { size: 15 }), tr('حذف این ثبت', 'Delete this entry')]
                          })
                        ]
                      })
                    })
                  ]
                }, entry.id))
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
      summary.count > 0 && Dom.element("p", {
        className: "train-day-summary", role: "status",
        children: [
          tr('حال رابطه ما امروز: ', 'Our hearts today: '),
          summary.dominantLabels.length ? tr('حس غالب ', 'mostly ') + summary.dominantLabels.map(labelText).join(' و ') : '',
          summary.avgEnergy ? ' · ' + tr('میانگین انرژی ', 'average energy ') + energyLabelOfLevel(Math.round(summary.avgEnergy), language) : '',
          summary.needs.length ? ' · ' + tr('نیازها: ', 'needs: ') + summary.needs.join('، ') : ''
        ].filter(Boolean).join('')
      }),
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
            onClick: startNewMoodCheckin,
            children: todayEntriesOf(profile).length ? tr('حسم عوض شد، دوباره ثبت می‌کنم 💗', 'My mood changed, check in again 💗') : tr('ثبت حال من', 'Save my mood')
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
      Dom.element("p", { className: "train-hint", children: tr('فقط یک حس را انتخاب کن؛ با زدن حس دیگر جایش را می‌گیرد و با زدن دوباره حذف می‌شود.', 'Choose just one feeling; tapping another replaces it, tapping again clears it.') }),
      ownMoodSheets.length ? Dom.element("div", {
        className: "train-outfit-chips", role: "group",
        "aria-label": tr('لباس استیکرهای من', 'My sticker outfit'),
        children: ownMoodSheets.map(sheet => Dom.element("button", {
          type: "button", "aria-pressed": sheetOf(profile) && sheetOf(profile).id === sheet.id,
          className: "train-outfit-chip" + (sheetOf(profile) && sheetOf(profile).id === sheet.id ? " is-active" : ""),
          onClick: () => chooseMoodSheet(sheet.id),
          children: sheetDisplayName(stickerSheets, sheet, profile === 'Kimia' ? (globalThis.Couple?.woman ?? tr('کیمیا', 'Kimia')) : (globalThis.Couple?.man ?? tr('رامین', 'Ramin')), language)
        }, sheet.id))
      }) : Dom.element("p", {
        className: "train-outfit-hint",
        children: [
          tr('ست حس‌هات رو در تنظیمات، بخش «استیکرها»، بزار تا حس‌ها با چهره خودت بشن ', 'Add your feelings set in Settings, under Stickers, so feelings wear your own face '),
          Dom.element("button", {
            type: "button", className: "train-outfit-go",
            onClick: () => setSection('settings'),
            children: tr('تنظیمات', 'Settings')
          })
        ]
      }),
      (selectedLabels.length > 0 || moodCareFeelings.length > 0) && Dom.element("div", {
        className: "care-selected-chips mood-selected-chips train-selected-chips",
        "aria-label": tr('حس انتخاب‌شده', 'Selected feeling'),
        children: [
          ...selectedLabels.map(label => {
            const option = MOOD_OPTIONS.find(m => m.label === label);
            return Dom.element("button", {
              type: "button", className: "care-selected-chip",
              "aria-label": tr('حذف ', 'Remove ') + label,
              onClick: () => { setMoodFormDirty(true); setMoodLabels(old => ({ ...old, [profile]: (old[profile] || []).filter(item => item !== label) })); },
              children: [sheetOf(profile) && MOOD_OPTIONS.findIndex(m => m.label === label) >= 0
                ? Dom.element(StickerSheetCell, { sheet: sheetOf(profile), cell: MOOD_OPTIONS.findIndex(m => m.label === label), className: "is-mood-chip" })
                : (option || {}).emoji, " ", labelText(label), Dom.element(X, { size: 13 })]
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
              setMoodLabels(old => ({ ...old, [profile]: nextMoodSelection(old[profile], m.label) }));
            },
            title: language === 'fa' ? m.label : m.en,
            children: [
              sheetOf(profile)
                ? Dom.element(StickerSheetCell, { sheet: sheetOf(profile), cell: moodIndex, className: "is-mood-tile" })
                : Dom.element("span", { className: "mood-sticker", children: m.emoji }),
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
            children: tr('پاک کردن انتخاب‌های فرم', 'Clear form selections')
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
            children: [Dom.element(Plus, { size: 16 }), editingMoodId ? tr('ذخیره ویرایش 💗', 'Save edit 💗') : todayEntriesOf(profile).length ? tr('ثبت حال تازه 💗', 'Save new check-in 💗') : tr('ثبت حال من 💗', 'Save my mood 💗')]
          })
        ]
      }),
      careNotice && Dom.element("p", { className: "train-notice", role: "status", children: careNotice })
    ]
  });

  // ---- هفته ما: constellation + tidy day-grouped history + one
  // compact weekly summary (1.1.0.39; Kimiya: previous moods were
  // messy — long single rows, scores/deltas/chart stacked). ----
  const constellation = weekConstellation(moodRecords, careToday, moodRecordScore);
  const weekdayOf = dateKey => new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { weekday: 'long' }).format(new Date(dateKey + 'T12:00:00'));
  const historyDays = groupMoodHistory(moodRecords);
  const yesterdayKey = (() => { const d = new Date(careToday + 'T12:00:00'); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();
  const dayTitle = dateKey => {
    const date = new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(dateKey + 'T12:00:00'));
    if (dateKey === careToday) return tr('امروز', 'Today') + ' · ' + date;
    if (dateKey === yesterdayKey) return tr('دیروز', 'Yesterday') + ' · ' + date;
    return date;
  };
  const timeOf = record => {
    const at = new Date(record.createdAt);
    return Number.isFinite(at.getTime())
      ? new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at)
      : '';
  };
  // One record inside a partner mini-card. Fields render exactly as
  // stored (Kimiya's energy/needs are absent without shareMood).
  const historyRecord = m => {
    const fields = unifiedFieldsFromRecord(m);
    // 1.1.0.41 (Kimiya screenshot): partner cards stack full-width;
    // each feeling is one inline chip (sticker + label together) so
    // nothing wraps phrase-by-phrase in a narrow column.
    const feelingChips = [
      ...moodLabelsOf(m).map(label => ({
        icon: (MOOD_OPTIONS.find(o => o.label === label) || {}).emoji || '💗',
        cell: MOOD_OPTIONS.findIndex(o => o.label === label),
        text: labelText(label)
      })),
      ...fields.careFeelings.filter(f => !moodLabelsOf(m).includes(f)).map(f => ({ icon: '🌸', text: f }))
    ].filter(chip => chip.text);
    const needs = [...fields.needs, fields.wish].filter(Boolean);
    return Dom.element("div", {
      id: 'activity-mood-' + m.id,
      className: "train-history-record",
      children: [
        Dom.element("div", {
          className: "train-history-record-head",
          children: [
            timeOf(m) && Dom.element("small", { className: "train-history-time", children: timeOf(m) }),
            historySelectMode && m.owner === profile && Dom.element("label", {
              className: "train-history-select",
              children: Dom.element("input", {
                type: "checkbox",
                "aria-label": tr('انتخاب برای حذف', 'Select for deletion'),
                checked: selectedMoodIds.includes(m.id),
                onChange: e => setSelectedMoodIds(current => e.target.checked ? [...current, m.id] : current.filter(id => id !== m.id))
              })
            }),
            Dom.element(OverflowMenu, {
              id: 'mood-' + m.id,
              label: tr('گزینه‌های این ثبت حال', 'Options for this mood entry'),
              wrapClassName: "mood-history-menu-wrap train-history-menu-wrap",
              buttonClassName: "mood-history-menu-button train-history-menu-button",
              iconSize: 16,
              children: close => Dom.element(Dom.group, {
                children: [
                  m.owner === profile && Dom.element("button", {
                    type: "button", role: "menuitem",
                    onClick: () => { close(); startEditMood(m); },
                    children: [Dom.element(Pencil, { size: 15 }), tr('ویرایش این ثبت', 'Edit this entry')]
                  }),
                  Dom.element("button", {
                    type: "button", role: "menuitem", className: "danger",
                    onClick: () => { close(); deleteMood(m.id); },
                    children: [Dom.element(Trash2, { size: 15 }), tr('حذف از تاریخچه مشترک', 'Delete from shared history')]
                  })
                ]
              })
            })
          ]
        }),
        feelingChips.length > 0 && Dom.element("div", {
          className: "train-history-feelings",
          children: feelingChips.map((chip, i) => Dom.element("span", {
            className: "train-history-feeling-chip",
            children: [
              sheetOf(m.owner) && chip.cell >= 0
                ? Dom.element(StickerSheetCell, { sheet: sheetOf(m.owner), cell: chip.cell, className: "is-mood-chip" })
                : Dom.element("span", { className: "train-history-feeling-icon", "aria-hidden": "true", children: chip.icon }),
              Dom.element("span", { children: chip.text })
            ]
          }, i))
        }),
        fields.energyLevel ? Dom.element("p", {
          className: "train-history-energy",
          children: [energyHearts(fields.energyLevel), Dom.element("span", { children: energyLabelOfLevel(fields.energyLevel, language) })]
        }) : null,
        needs.length > 0 && Dom.element("p", {
          className: "train-history-need",
          children: [Dom.element("span", { "aria-hidden": "true", children: "✦ " }), tr('لازم داشت: ', 'Needed: '), Dom.element("b", { children: needs.join('، ') })]
        }),
        fields.helps.length > 0 && Dom.element("p", {
          className: "train-history-helps",
          children: tr('انرژی گرفت از: ', 'Energized by: ') + fields.helps.join('، ')
        }),
        m.note && Dom.element("p", { className: "train-history-note", children: m.note })
      ]
    }, m.id);
  };
  const historyMini = (owner, records) => Dom.element("article", {
    className: "train-history-mini train-history-mini-" + owner.toLowerCase() + (records.length ? "" : " is-empty"),
    children: records.length
      ? [
        Dom.element("div", {
          className: "train-history-mini-head",
          children: [
            Dom.element("span", { className: "train-history-heart", "aria-hidden": "true", children: "♥" }),
            Dom.element("strong", { children: nameOf(owner) })
          ]
        }),
        ...records.map(historyRecord)
      ]
      : [Dom.element("div", {
        className: "train-history-mini-head train-history-empty-row",
        children: [
          Dom.element("span", { className: "train-history-heart", "aria-hidden": "true", children: "♥" }),
          Dom.element("strong", { children: nameOf(owner) }),
          Dom.element("span", { className: "train-history-none", children: tr('این روز ثبت نکرده 🌸', 'No check-in this day 🌸') })
        ]
      })]
  }, owner);
  const visibleDays = showAllMoodHistory ? historyDays : historyDays.slice(0, 7);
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
              Dom.element("small", { children: tr('روزبه‌روز، تازه‌ترین اول', 'Day by day, newest first') })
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
                  type: "button", role: "menuitem",
                  onClick: () => { close(); if (historySelectMode) setSelectedMoodIds([]); setHistorySelectMode(v => !v); },
                  children: historySelectMode ? tr('پایان انتخاب', 'Done selecting') : tr('انتخاب برای حذف', 'Select for deletion')
                }),
                Dom.element("button", {
                  type: "button", role: "menuitem", className: "danger",
                  disabled: !selectedMoodIds.some(id => moodRecords.some(m => m.id === id && m.owner === profile)),
                  onClick: () => { close(); deleteSelectedMoods(); setHistorySelectMode(false); },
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
      historySelectMode && Dom.element("p", {
        className: "train-history-select-hint", role: "status",
        children: tr('ثبت‌های خودت را برای حذف انتخاب کن، بعد از سه‌نقطه بالا «حذف انتخاب‌شده‌ها» را بزن.', 'Select your own entries, then use “Delete selected” in the menu above.')
      }),
      historyDays.length === 0
        ? Dom.element("p", { className: "train-empty", children: tr('هنوز حالی ثبت نشده است؛ اولین حال را از «ثبت حال» ثبت کن 💗', 'No mood entries yet; save the first one in “Save mood” 💗') })
        : Dom.element(Dom.group, {
          children: [
            ...visibleDays.map(day => Dom.element("section", {
              className: "train-history-day",
              "aria-label": dayTitle(day.date),
              children: [
                Dom.element("h5", { className: "train-history-day-head", children: dayTitle(day.date) }),
                Dom.element("div", {
                  className: "train-history-pair",
                  children: [historyMini('Kimia', day.Kimia), historyMini('Ramin', day.Ramin)]
                })
              ]
            }, day.date)),
            historyDays.length > 7 && Dom.element("button", {
              type: "button", className: "train-ghost-button train-history-toggle",
              onClick: () => setShowAllMoodHistory(v => !v),
              children: showAllMoodHistory ? tr('نمایش کمتر', 'Show less') : tr('مشاهده همه روزها', 'View all days')
            })
          ]
        })
    ]
  });

  // One compact weekly summary under the history: joint score + one
  // gentle sentence. No range tabs, deltas, bars or chart clutter.
  const trendPanel = (() => {
    const current = summarizeMoodRange(moodRecords, moodPeriodRange('week'));
    const previous = summarizeMoodRange(moodRecords, moodPeriodRange('week', -1));
    const both = current.every(p => p.score !== null);
    const joint = both ? Math.round(current.reduce((sum, p) => sum + p.score, 0) / 2) : null;
    const priorJoint = previous.every(p => p.score !== null)
      ? Math.round(previous.reduce((sum, p) => sum + p.score, 0) / 2) : null;
    const word = joint === null ? '' : joint >= 80 ? tr('بسیار خوب', 'Very good') : joint >= 60 ? tr('خوب', 'Good') : joint >= 40 ? tr('متوسط', 'Mixed') : joint >= 20 ? tr('نیازمند مراقبت', 'Needs care') : tr('دوره دشوار', 'Difficult');
    const sentence = joint === null
      ? current.some(p => p.score !== null)
        ? tr('این هفته یک نفر حالش را ثبت کرده؛ امتیاز مشترک وقتی هر دو ثبت کنید روشن می‌شود ✨', 'One of you checked in this week; the shared score lights up when you both do ✨')
        : tr('این هفته هنوز حالی ثبت نشده؛ اولین ثبت، چراغ هفته ما را روشن می‌کند 💗', 'No check-ins this week yet; the first one lights our week 💗')
      : priorJoint === null
        ? tr('حال مشترک این هفته ' + word + ' است؛ کنار هم بمانید 💗', 'Our shared mood this week is ' + word.toLowerCase() + '; stay close 💗')
        : joint - priorJoint > 5
          ? tr('حال مشترک ما نسبت به هفته قبل رو به بهتر شدن است 💗', 'Our shared mood is improving on last week 💗')
          : joint - priorJoint < -5
            ? tr('این هفته کمی دشوارتر از قبل بوده؛ بیشتر مراقب دل هم باشید 🌸', 'This week was a little harder; take extra care of each other 🌸')
            : tr('حال مشترک ما تقریباً مثل هفته قبل، آرام و ثابت است 💗', 'Our shared mood is calm and steady, much like last week 💗');
    return Dom.element("section", {
      className: "train-card train-week-summary",
      "aria-label": tr('خلاصه حال رابطه ما در این هفته', 'Our shared mood summary this week'),
      children: [
        Dom.element("div", {
          className: "train-week-summary-head",
          children: [
            Dom.element("h4", { children: tr('حال رابطه ما در این هفته', 'Our shared mood this week') }),
            Dom.element(Heart, { size: 21 })
          ]
        }),
        Dom.element("div", {
          className: "train-week-summary-score",
          children: joint === null
            ? Dom.element("strong", { children: "—" })
            : [Dom.element("strong", { children: [joint, Dom.element("small", { children: "/۱۰۰" })] }),
               Dom.element("span", { children: tr('امتیاز مشترک', 'Shared score') + " · " + word })]
        }),
        Dom.element("p", { className: "train-week-summary-sentence", children: sentence }),
        Dom.element("div", {
          className: "train-week-summary-people",
          children: current.map(p => Dom.element("span", {
            className: "train-week-summary-person is-" + p.owner.toLowerCase(),
            children: (p.owner === 'Kimia' ? "💗 " : "💙 ") + nameOf(p.owner) + " · " + p.days + " " + tr('روز ثبت', 'days')
          }, p.owner))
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
