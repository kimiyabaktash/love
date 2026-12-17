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
