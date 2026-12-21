Kimia.define("tabs/mood/model", (exports, get, session) => {
"use strict";
const { Trash2 } = get("icons")
const { default: OverflowMenu } = get("components/OverflowMenu")
const { blankCareLog, SUPPORT_MESSAGE_PRESETS, careLogForToday, careMessage } = get("tabs/calendar/care-support")
const { cycleStats } = get("tabs/calendar/period-care")
const { formatMoodDate, moodLabelsOf, MOOD_OPTIONS, normalizeMoods } = get("lib/state-normalize")
const { energyLabelOfLevel, hasUnifiedFields, mergeUnifiedFields, unifiedFieldsFromCareLog, unifiedFieldsFromRecord } = get("tabs/mood/mood-unified")
const { dayBetween, localDateKey, addDateDays, dayNumber } = get("app/helpers")
function useModel(props) {
  var _data$careShare, _periodStats$latest;
  const {
    tr,
    profile,
    periodCycles,
    data,
    language,
    setData
  } = props;
  const moodRecords = ViewState.memo(() => normalizeMoods(data.moods), [data.moods]);
  const [moodLabels, setMoodLabels] = ViewState.state({
    Kimia: [],
    Ramin: []
  });
  const [moodNotes, setMoodNotes] = ViewState.state({
    Kimia: '',
    Ramin: ''
  });
  const [stickerPanelOpen, setStickerPanelOpen] = ViewState.state(true);
  const [moodEnergy, setMoodEnergy] = ViewState.state(0);
  const [moodNeeds, setMoodNeeds] = ViewState.state([]);
  const [moodHelps, setMoodHelps] = ViewState.state([]);
  const [moodWish, setMoodWish] = ViewState.state('');
  const [moodCareFeelings, setMoodCareFeelings] = ViewState.state([]);
  const [moodFormDirty, setMoodFormDirty] = ViewState.state(false);
  const [moodHistoryOpen, setMoodHistoryOpen] = ViewState.state(false);
  const [moodSavedNotice, setMoodSavedNotice] = ViewState.state('');
  const [relationshipView, setRelationshipView] = ViewState.state('day');
  const [selectedMoodIds, setSelectedMoodIds] = ViewState.state([]);
  const [showAllMoodHistory, setShowAllMoodHistory] = ViewState.state(false);
  const [preparedPeriodMessage, setPreparedPeriodMessage] = ViewState.state('');
  const [careLogLocal, setCareLogLocal] = ViewState.state(() => {
    try {
      const v = JSON.parse(session.getItem('us-care-log-private') || 'null');
      if (v && typeof v === 'object') return careLogForToday({
        date: String(v.date || ''),
        feelings: Array.isArray(v.feelings) ? v.feelings : [],
        customFeeling: String(v.customFeeling || ''),
        energy: String(v.energy || ''),
        helps: Array.isArray(v.helps) ? v.helps : [],
        customHelp: String(v.customHelp || ''),
        wish: String(v.wish || ''),
        needs: Array.isArray(v.needs) ? v.needs : [],
        updatedAt: String(v.updatedAt || '')
      }, localDateKey(new Date()));
    } catch {}
    return blankCareLog(localDateKey(new Date()));
  });
  const [careNotice, setCareNotice] = ViewState.state('');
  const [supportDraft, setSupportDraft] = ViewState.state('');
  const [meteorNotice, setMeteorNotice] = ViewState.state('');
  const [nightDraft, setNightDraft] = ViewState.state('');
  const [nightNotice, setNightNotice] = ViewState.state('');
  const [supportNotice, setSupportNotice] = ViewState.state('');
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
  const periodStats = cycleStats(displayPeriodCycles);
  const latestCycle = (_periodStats$latest = periodStats.latest) !== null && _periodStats$latest !== void 0 ? _periodStats$latest : undefined;
  const forecastStart = periodStats.forecastStart;
  const forecastEnd = periodStats.forecastEnd;
  const isKimia = profile === 'Kimia';
  const careToday = localDateKey(new Date());
  const carePhaseInfo = (() => {
    if (sortedPeriodCycles.some(c => dayBetween(careToday, c.startDate, c.endDate))) return {
      phase: 'period',
      predicted: false
    };
    if (forecastStart && forecastEnd && dayBetween(careToday, forecastStart, forecastEnd)) return {
      phase: 'period',
      predicted: true
    };
    if (sortedPeriodCycles.some(c => dayBetween(careToday, addDateDays(c.startDate, -c.pmsDays), addDateDays(c.startDate, -1)))) return {
      phase: 'pms',
      predicted: false
    };
    if (forecastStart && latestCycle && dayBetween(careToday, addDateDays(forecastStart, -latestCycle.pmsDays), addDateDays(forecastStart, -1))) return {
      phase: 'pms',
      predicted: true
    };
    if (forecastStart && latestCycle && dayBetween(careToday, addDateDays(forecastStart, -latestCycle.pmsDays - 3), addDateDays(forecastStart, -latestCycle.pmsDays - 1))) return {
      phase: 'approaching-pms',
      predicted: true
    };
    return {
      phase: 'none',
      predicted: false
    };
  })();
  const careShare = data.careShare;
  const careDaySeed = dayNumber(careToday);
  const publishCare = patch => setData(old => {
    var _old$careShare;
    const base = (_old$careShare = old.careShare) !== null && _old$careShare !== void 0 ? _old$careShare : {
      shareCycle: false,
      shareMood: false,
      shareHistory: false,
      phase: 'none',
      updatedAt: new Date().toISOString()
    };
    const next = {
      ...base,
      ...patch,
      updatedAt: new Date().toISOString()
    };
    if (!next.shareCycle) {
      next.phase = 'none';
      next.predicted = false;
    }
    delete next.predictedStart;
    delete next.phaseDate;
    if (!next.shareMood) next.log = undefined;
    if (!next.shareHistory) next.history = undefined;
    if (!next.shareOvulation) next.ovulationWindows = undefined;
    return {
      ...old,
      careShare: next
    };
  });
  const moodFormRef = ViewState.ref({
    profile: '',
    day: '',
    key: ''
  });
  const latestMoodOf = owner => moodRecords.filter(m => m.owner === owner).slice().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)))[0];
  const todayMoodOf = owner => moodRecords.filter(m => m.owner === owner && localDateKey(new Date(m.createdAt)) === careToday).slice().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)))[0];
  const legacyCareFields = owner => {
    if (owner !== 'Kimia') return {
      needs: [],
      helps: [],
      careFeelings: [],
      wish: ''
    };
    if (isKimia) return careLogLocal.date === careToday ? unifiedFieldsFromCareLog(careLogLocal) : {
      needs: [],
      helps: [],
      careFeelings: [],
      wish: ''
    };
    return careShare !== null && careShare !== void 0 && careShare.shareMood && careShare.log && careShare.log.date === careToday ? unifiedFieldsFromCareLog(careShare.log) : {
      needs: [],
      helps: [],
      careFeelings: [],
      wish: ''
    };
  };
  const moodCardData = owner => {
    const today = todayMoodOf(owner);
    const record = today !== null && today !== void 0 ? today : latestMoodOf(owner);
    const legacy = legacyCareFields(owner);
    const fields = mergeUnifiedFields(today ? unifiedFieldsFromRecord(today) : {
      needs: [],
      helps: [],
      careFeelings: [],
      wish: ''
    }, legacy);
    const labels = today ? moodLabelsOf(today) : hasUnifiedFields(legacy) ? [] : record ? moodLabelsOf(record) : [];
    const careFeelings = fields.careFeelings.filter(f => !labels.includes(f));
    return {
      record,
      today,
      labels,
      fields: {
        ...fields,
        careFeelings
      },
      isToday: !!today || hasUnifiedFields(legacy)
    };
  };
  ViewState.watch(() => {
    const ref = moodFormRef.current;
    if (ref.profile !== profile || ref.day !== careToday) {
      ref.profile = profile;
      ref.day = careToday;
      ref.key = '';
      setMoodFormDirty(false);
      setStickerPanelOpen(true);
      setMoodSavedNotice('');
    }
    const today = todayMoodOf(profile);
    const key = profile + ':' + careToday + ':' + ((today === null || today === void 0 ? void 0 : today.id) || '') + ':' + ((today === null || today === void 0 ? void 0 : today.updatedAt) || (today === null || today === void 0 ? void 0 : today.createdAt) || '') + ':' + (isKimia ? careLogLocal.updatedAt : '');
    if (ref.key === key || moodFormDirty) return;
    ref.key = key;
    const fields = mergeUnifiedFields(unifiedFieldsFromRecord(today), legacyCareFields(profile));
    const recordLabels = today ? moodLabelsOf(today) : [];
    const stickerLabels = recordLabels.filter(label => MOOD_OPTIONS.some(option => option.label === label));
    const textLabels = recordLabels.filter(label => !MOOD_OPTIONS.some(option => option.label === label) && label !== 'ثبت حال' && label !== 'ثبت حال امروز');
    setMoodLabels(old => ({
      ...old,
      [profile]: stickerLabels
    }));
    setMoodNotes(old => ({
      ...old,
      [profile]: (today === null || today === void 0 ? void 0 : today.note) || ''
    }));
    setMoodEnergy(fields.energyLevel || 0);
    setMoodNeeds(fields.needs);
    setMoodHelps(fields.helps);
    setMoodWish(fields.wish);
    setMoodCareFeelings([...new Set([...fields.careFeelings, ...textLabels])].filter(f => !stickerLabels.includes(f)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, careToday, moodRecords, careLogLocal, careShare === null || careShare === void 0 ? void 0 : careShare.shareMood, moodFormDirty]);
  const saveUnifiedMood = () => {
    const owner = profile;
    const labels = moodLabels[owner] || [];
    const fields = {
      energyLevel: moodEnergy || undefined,
      needs: moodNeeds,
      helps: moodHelps,
      careFeelings: moodCareFeelings,
      wish: moodWish.trim().slice(0, 300)
    };
    if (!labels.length && !hasUnifiedFields(fields)) return;
    const now = new Date().toISOString();
    const recordLabels = labels.length ? labels : fields.careFeelings.length ? fields.careFeelings : ['ثبت حال امروز'];
    const selected = MOOD_OPTIONS.filter(m => recordLabels.includes(m.label));
    // Privacy: without Kimia's shareMood consent her unified fields never
    // enter the shared record; they live only in her private care log.
    const shareFields = !(isKimia && !(careShare !== null && careShare !== void 0 && careShare.shareMood));
    const sharedFields = shareFields ? {
      energyLevel: fields.energyLevel,
      energy: energyLabelOfLevel(fields.energyLevel) || undefined,
      needs: fields.needs.length ? fields.needs : undefined,
      helps: fields.helps.length ? fields.helps : undefined,
      careFeelings: fields.careFeelings.length ? fields.careFeelings : undefined,
      wish: fields.wish || undefined
    } : {
      energyLevel: undefined,
      energy: undefined,
      needs: undefined,
      helps: undefined,
      careFeelings: undefined,
      wish: undefined
    };
    const existing = data.moods.filter(m => m.owner === owner && localDateKey(new Date(m.createdAt)) === careToday).slice().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)))[0];
    // A changed need is a new need: yesterday's «انجام شد» must not carry.
    const needChanged = !!existing && (JSON.stringify([...(existing.needs || [])].sort()) !== JSON.stringify([...fields.needs].sort()) || (existing.wish || '') !== fields.wish);
    const entry = {
      ...(existing !== null && existing !== void 0 ? existing : {
        id: crypto.randomUUID(),
        owner,
        creator: owner,
        userId: owner,
        createdAt: now
      }),
      owner,
      creator: owner,
      userId: owner,
      emoji: selected.map(m => m.emoji).join('') || '💗',
      label: recordLabels.join('، '),
      labels: recordLabels,
      note: (moodNotes[owner] || '').slice(0, 300),
      ...sharedFields,
      ...(needChanged ? { needDoneAt: undefined, needDoneBy: undefined } : {}),
      updatedAt: now
    };
    setData(current => ({
      ...current,
      moods: existing ? current.moods.map(m => m.id === existing.id ? entry : m) : [entry, ...current.moods]
    }));
    if (isKimia) {
      const log = {
        date: careToday,
        feelings: fields.careFeelings,
        customFeeling: '',
        energy: energyLabelOfLevel(fields.energyLevel),
        helps: fields.helps,
        customHelp: '',
        wish: fields.wish,
        needs: fields.needs,
        updatedAt: now
      };
      setCareLogLocal(log);
      try {
        session.setItem('us-care-log-private', JSON.stringify(log));
      } catch {/* private mode */}
      if (careShare !== null && careShare !== void 0 && careShare.shareMood) publishCare({
        log
      });
    }
    moodFormRef.current.key = '';
    setMoodFormDirty(false);
    setStickerPanelOpen(false);
    setSelectedMoodIds([]);
    setMoodSavedNotice(owner);
    setCareNotice(isKimia && !(careShare !== null && careShare !== void 0 && careShare.shareMood) ? tr(("حال امروزت ثبت شد 💗 انرژی و نیاز امروزت فقط روی گوشی خودت می‌ماند و برای "+(globalThis.Couple?.man??'مرد')+" نمایش داده نمی‌شود 🌸"), ("Saved 💗 Your energy and needs stay only on your phone and are not shown to "+(globalThis.Couple?.man??'Man')+" 🌸")) : tr('حال امروزت ثبت شد و برای ' + (owner === 'Kimia' ? (globalThis.Couple?.man??'مرد') : (globalThis.Couple?.woman??'زن')) + ' هم دیده می‌شود 💗', 'Saved and visible to ' + (owner === 'Kimia' ? 'Ramin' : 'Kimia') + ' too 💗'));
  };
  const clearUnifiedMood = () => {
    setMoodLabels(old => ({
      ...old,
      [profile]: []
    }));
    setMoodNotes(old => ({
      ...old,
      [profile]: ''
    }));
    setMoodEnergy(0);
    setMoodNeeds([]);
    setMoodHelps([]);
    setMoodWish('');
    setMoodCareFeelings([]);
    setStickerPanelOpen(true);
    setMoodSavedNotice('');
    // Dirty until the next save/day/profile so hydration does not refill
    // the just-cleared form from today's saved record.
    setMoodFormDirty(true);
    if (isKimia) {
      const blank = blankCareLog(careToday);
      setCareLogLocal(blank);
      try {
        session.setItem('us-care-log-private', JSON.stringify(blank));
      } catch {/* private mode */}
      if (careShare !== null && careShare !== void 0 && careShare.shareMood) publishCare({
        log: blank
      });
    }
    setCareNotice(tr('انتخاب‌های امروز پاک شد؛ فرم از اول خالی است 🌸', 'Today’s selections are cleared; the form starts blank 🌸'));
  };
  const copyLovingMoodMessage = () => {
    var _navigator$clipboard;
    const labels = moodLabels[profile] || [];
    const details = [labels.length || moodCareFeelings.length ? tr('حس امروزم: ', 'Today I feel: ') + [...labels, ...moodCareFeelings].join('، ') : '', moodEnergy ? tr('انرژی‌ام: ', 'My energy: ') + energyLabelOfLevel(moodEnergy, language) : '', moodHelps.length ? tr('به من انرژی می‌دهد: ', 'What energizes me: ') + moodHelps.join('، ') : '', moodNeeds.length ? tr('امروز لازم دارم: ', 'Today I need: ') + moodNeeds.join('، ') : '', moodWish.trim() ? tr('دوست دارم: ', 'I would love: ') + moodWish.trim() : '', (moodNotes[profile] || '').trim() ? tr('یادداشت: ', 'Note: ') + (moodNotes[profile] || '').trim() : ''].filter(Boolean).join('\n');
    const msg = (isKimia ? careMessage(carePhaseInfo.phase, language, careDaySeed) : tr(((globalThis.Couple?.woman??'زن')+" جان، کنارتم 💗 حال امروزم را برایت نوشتم:"), ((globalThis.Couple?.woman??'Woman')+", I’m here for you 💗 Here is how I feel today:"))) + (details ? '\n' + details : '');
    setPreparedPeriodMessage(msg);
    void ((_navigator$clipboard = navigator.clipboard) === null || _navigator$clipboard === void 0 ? void 0 : _navigator$clipboard.writeText(msg).catch(() => undefined));
    setCareNotice(tr('پیام عاشقانه کپی شد 💗', 'Loving message copied 💗'));
  };
  const renderSupportMessages = () => {
    var _data$supportMessages;
    const messages = [...((_data$supportMessages = data.supportMessages) !== null && _data$supportMessages !== void 0 ? _data$supportMessages : [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const canSend = !isKimia && !!(careShare !== null && careShare !== void 0 && careShare.shareCycle) && careShare.phase === 'pms';
    if (!canSend && !(isKimia && messages.length)) return null;
    const send = text => {
      const clean = text.trim().slice(0, 300);
      if (!clean) return;
      setData(old => {
        var _old$supportMessages;
        return {
          ...old,
          supportMessages: [{
            id: crypto.randomUUID(),
            text: clean,
            author: 'Ramin',
            createdAt: new Date().toISOString()
          }, ...((_old$supportMessages = old.supportMessages) !== null && _old$supportMessages !== void 0 ? _old$supportMessages : [])]
        };
      });
      setSupportDraft('');
      setSupportNotice(tr(("پیام حمایتی‌ات برای "+(globalThis.Couple?.woman??'زن')+" فرستاده شد 💗"), ("Your supportive message was sent to "+(globalThis.Couple?.woman??'Woman')+" 💗")));
    };
    return Dom.element("section", {
      id: "mood-support-messages",
      className: "support-messages-card",
      "aria-label": tr(("پیام حمایتی برای "+(globalThis.Couple?.woman??'زن')), ("Supportive message for "+(globalThis.Couple?.woman??'Woman'))),
      children: [Dom.element("h4", {
        children: isKimia ? tr(("پیام‌های حمایتی "+(globalThis.Couple?.man??'مرد')+" برای تو 💗"), ((globalThis.Couple?.man??'Man')+"’s supportive messages for you 💗")) : tr(("پیام حمایتی برای "+(globalThis.Couple?.woman??'زن')+" 💗"), ("A supportive message for "+(globalThis.Couple?.woman??'Woman')+" 💗"))
      }), canSend && Dom.element(Dom.group, {
        children: [Dom.element("div", {
          className: "support-presets",
          children: SUPPORT_MESSAGE_PRESETS.map(preset => Dom.element("button", {
            type: "button",
            onClick: () => send(language === 'fa' ? preset.fa : preset.en),
            children: language === 'fa' ? preset.fa : preset.en
          }, preset.fa))
        }), Dom.element("div", {
          className: "support-write",
          children: [Dom.element("input", {
            value: supportDraft,
            maxLength: 300,
            "aria-label": tr('پیام حمایتی خودت', 'Your own supportive message'),
            placeholder: tr(("یا با زبان خودت برای "+(globalThis.Couple?.woman??'زن')+" بنویس…"), ("Or write to "+(globalThis.Couple?.woman??'Woman')+" in your own words…")),
            onChange: e => setSupportDraft(e.target.value),
            onKeyDown: e => {
              if (e.key === 'Enter') send(supportDraft);
            }
          }), Dom.element("button", {
            type: "button",
            className: "primary-button",
            disabled: !supportDraft.trim(),
            onClick: () => send(supportDraft),
            children: tr('فرستادن', 'Send')
          })]
        }), supportNotice && Dom.element("p", {
          className: "support-notice",
          role: "status",
          children: supportNotice
        })]
      }), messages.length > 0 && Dom.element("ul", {
        className: "support-message-list",
        children: messages.slice(0, 10).map(message => Dom.element("li", {
          children: [Dom.element("span", {
            className: "support-message-text",
            children: message.text
          }), Dom.element("small", {
            children: formatMoodDate(message.createdAt, language)
          }), Dom.element(OverflowMenu, {
            id: 'support-' + message.id,
            label: tr('گزینه‌های این پیام حمایتی', 'Supportive message options'),
            wrapClassName: "support-menu",
            buttonClassName: "support-menu-button",
            iconSize: 15,
            children: close => Dom.element("button", {
              type: "button",
              role: "menuitem",
              className: "danger",
              onClick: () => {
                close();
                if (window.confirm(tr('این پیام حمایتی حذف شود؟', 'Delete this supportive message?'))) setData(old => {
                  var _old$supportMessages2;
                  return {
                    ...old,
                    supportMessages: ((_old$supportMessages2 = old.supportMessages) !== null && _old$supportMessages2 !== void 0 ? _old$supportMessages2 : []).filter(x => x.id !== message.id)
                  };
                });
              },
              children: [Dom.element(Trash2, {
                size: 15
              }), tr('حذف', 'Delete')]
            })
          })]
        }, message.id))
      })]
    });
  };
  // ---- 1.1.0.32 «آسمان حال ما» actions ----
  const partner = profile === 'Kimia' ? 'Ramin' : 'Kimia';
  const moodMeteors = Array.isArray(data.moodMeteors) ? data.moodMeteors : [];
  const receivedMeteors = moodMeteors.filter(m => m.to === profile).slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const sendMeteor = () => {
    const meteor = { id: crypto.randomUUID(), from: profile, to: partner, createdAt: new Date().toISOString() };
    setData(old => ({ ...old, moodMeteors: [meteor, ...(Array.isArray(old.moodMeteors) ? old.moodMeteors : [])].slice(0, 20) }));
    setMeteorNotice(tr('شهاب قلبی‌ات به آسمان ' + (partner === 'Kimia' ? (globalThis.Couple?.woman??'زن') : (globalThis.Couple?.man??'مرد')) + ' فرستاده شد 💗', 'Your heart meteor is on its way 💗'));
  };
  // Only the partner can mark today's need done; the owner sees the state.
  const markNeedDone = recordId => {
    const target = data.moods.find(m => m.id === recordId);
    if (!target || target.owner === profile || target.needDoneAt) return;
    const now = new Date().toISOString();
    setData(current => ({ ...current, moods: current.moods.map(m => m.id === recordId ? { ...m, needDoneAt: now, needDoneBy: profile } : m) }));
  };
  const moodNightAnswers = Array.isArray(data.moodNightAnswers) ? data.moodNightAnswers : [];
  const nightAnswerOf = owner => moodNightAnswers.find(a => a.date === careToday && a.owner === owner);
  const nightDraftRef = ViewState.ref({ key: '' });
  ViewState.watch(() => {
    const key = profile + ':' + careToday;
    if (nightDraftRef.current.key === key) return;
    nightDraftRef.current.key = key;
    setNightDraft((nightAnswerOf(profile) || {}).text || '');
    setNightNotice('');
  }, [profile, careToday]);
  const saveNightAnswer = () => {
    const text = nightDraft.trim().slice(0, 500);
    if (!text) return;
    const now = new Date().toISOString();
    const existing = nightAnswerOf(profile);
    const answer = existing ? { ...existing, text, updatedAt: now } : { id: crypto.randomUUID(), date: careToday, owner: profile, text, createdAt: now, updatedAt: now };
    setData(old => {
      const list = Array.isArray(old.moodNightAnswers) ? old.moodNightAnswers : [];
      return { ...old, moodNightAnswers: existing ? list.map(a => a.id === existing.id ? answer : a) : [answer, ...list] };
    });
    setNightNotice(tr('پاسخت زیر آسمان امشب ثبت شد ✨', 'Your answer is saved under tonight’s sky ✨'));
  };
  const deleteMood = id => {
    const target = data.moods.find(item => item.id === id);
    if (!target) return;
    const author = target.owner === 'Ramin' ? (globalThis.Couple?.man??'مرد') : target.owner === 'Kimia' ? (globalThis.Couple?.woman??'زن') : 'کاربر دیگر';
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
  };
}

Object.assign(exports, { useModel })
})
