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
