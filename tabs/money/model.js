Kimia.define("tabs/money/model", (exports, get, session) => {
"use strict";
const { localDateKey } = get("app/helpers")
function useModel(props) {
  const {
    tr,
    setSharedTab,
    setSection,
    data,
    profile,
    language,
    setData
  } = props;
  const [accountTitle, setAccountTitle] = ViewState.state('');
  const [accountAmount, setAccountAmount] = ViewState.state('');
  const [accountCurrency, setAccountCurrency] = ViewState.state('CAD');
  const [accountDate, setAccountDate] = ViewState.state(localDateKey(new Date()));
  const [accountNote, setAccountNote] = ViewState.state('');
  const [accountFormOpen, setAccountFormOpen] = ViewState.state(false);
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
  return {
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
  };
}

Object.assign(exports, { useModel })
})
