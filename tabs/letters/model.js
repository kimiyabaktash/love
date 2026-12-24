Kimia.define("tabs/letters/model", (exports, get, session) => {
"use strict";
const { mailboxCounts, letterCounts } = get("tabs/letters/letters-filter")
const { dailyHafezIndex, tehranDateKey } = get("poems")
const { dedupeFalRecords, makeFalRecord } = get("tabs/home/fal-records")
const { localDateKey, letterIsLocked, localTimeKey } = get("app/helpers")
function useModel(props) {
  var _data$letters, _data$timeCapsules, _data$longingEnvelope, _data$longingEnvelope2, _data$falRecords;
  const {
    sharedTab,
    setSection,
    tr,
    data,
    profile,
    language,
    setData
  } = props;
  const [quoteIndex, setQuoteIndex] = ViewState.state(() => dailyHafezIndex(new Date()));
  const [shopTitle, setShopTitle] = ViewState.state('');
  const [shopCategory, setShopCategory] = ViewState.state('خانه و روزمره');
  const [shopPriority, setShopPriority] = ViewState.state('necessary');
  const [shopPrice, setShopPrice] = ViewState.state('');
  const [shopCurrency, setShopCurrency] = ViewState.state('تومان');
  const [shopNote, setShopNote] = ViewState.state('');
  const [shopFilter, setShopFilter] = ViewState.state('همه');
  const [tripTitle, setTripTitle] = ViewState.state('');
  const [tripDestination, setTripDestination] = ViewState.state('');
  const [tripDates, setTripDates] = ViewState.state('');
  const [tripStartDate, setTripStartDate] = ViewState.state('');
  const [tripEndDate, setTripEndDate] = ViewState.state('');
  const [tripChecklist, setTripChecklist] = ViewState.state('');
  const [tripExperiences, setTripExperiences] = ViewState.state('');
  const [tripBudget, setTripBudget] = ViewState.state('');
  const [tripCurrency, setTripCurrency] = ViewState.state('CAD');
  const { openMailbox, setOpenMailbox } = props;
  const [falOpen, setFalOpen] = ViewState.state(false);
  // 1.1.0.140 — صندوق دلتنگی opens its envelopes panel on tap
  // (the section was removed in 92, leaving the mailbox tap dead).
  const [longingOpen, setLongingOpen] = ViewState.state(false);
  const [letterComposeMode, setLetterComposeMode] = ViewState.state('past');
  const [letterComposeOpen, setLetterComposeOpen] = ViewState.state(false);
  const [editingLetterId, setEditingLetterId] = ViewState.state(null);
  const [openLetterId, setOpenLetterId] = ViewState.state(null);
  const [letterEnvelopeModel, setLetterEnvelopeModel] = ViewState.state('auto');
  const [letterSheetModel, setLetterSheetModel] = ViewState.state('art-rose-moon');
  const [letterVoiceNoteUrl, setLetterVoiceNoteUrl] = ViewState.state('');
  // 1.1.0.75 — the letter author can be chosen (default: current user),
  // so Ramin's old notes can be filed in his own mailbox.
  const [letterAuthor, setLetterAuthor] = ViewState.state(() => profile === 'Ramin' ? 'Ramin' : 'Kimia');
  const [letterTitle, setLetterTitle] = ViewState.state('');
  const [letterBody, setLetterBody] = ViewState.state('');
  const [letterDate, setLetterDate] = ViewState.state(localDateKey(new Date()));
  const [letterTime, setLetterTime] = ViewState.state(localTimeKey(new Date()));
  const [letterSignature, setLetterSignature] = ViewState.state('با مهرِ بی‌نهایت');
  const [letterSignatureCustom, setLetterSignatureCustom] = ViewState.state('');
  const [letterPhoto, setLetterPhoto] = ViewState.state('');
  const [letterPhotoBusy, setLetterPhotoBusy] = ViewState.state(false);
  const [letterError, setLetterError] = ViewState.state('');
  const [letterViewer, setLetterViewer] = ViewState.state(null);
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
          date: entry.date || localDateKey(new Date()),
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
  const [letterAuthorFilter, setLetterAuthorFilter] = ViewState.state('all');
  const [letterTimeFilter, setLetterTimeFilter] = ViewState.state('all');
  const letterFilterCounts = letterCounts(letterCountItems, profile, letterAuthorFilter, letterIsLocked);
  const letterMailboxCounts = mailboxCounts(letterCountItems, letterIsLocked, ((_data$longingEnvelope = data.longingEnvelopes) !== null && _data$longingEnvelope !== void 0 ? _data$longingEnvelope : []).length);
  const sealedLongingForMe = ((_data$longingEnvelope2 = data.longingEnvelopes) !== null && _data$longingEnvelope2 !== void 0 ? _data$longingEnvelope2 : []).filter(e => e.author !== profile && !e.openedAt).length;
  const falTodayKey = tehranDateKey(new Date());
  const falRecords = dedupeFalRecords((_data$falRecords = data.falRecords) !== null && _data$falRecords !== void 0 ? _data$falRecords : []);
  const falTodayRecord = falRecords.find(r => r.date === falTodayKey);
  const falHistory = falRecords.filter(r => r.date !== falTodayKey);
  const recordTodayFal = () => {
    if (falTodayRecord) return;
    const record = makeFalRecord(falTodayKey, quoteIndex, profile, new Date().toISOString());
    setData(old => {
      var _old$falRecords;
      return {
        ...old,
        falRecords: dedupeFalRecords([record, ...((_old$falRecords = old.falRecords) !== null && _old$falRecords !== void 0 ? _old$falRecords : [])])
      };
    });
  };
  return {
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
    editingLetterId,
    setEditingLetterId,
    setLetterComposeOpen,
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
  };
}

Object.assign(exports, { useModel })
})
