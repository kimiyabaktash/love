Kimia.define("tabs/money/shared-budgets", (exports, get, session) => {
"use strict";
const { default: OverflowMenu } = get("components/OverflowMenu")
const { default: DualDatePicker } = get("components/DualDatePicker")
const { Pencil, Trash2 } = get("icons")

// 1.0.346.0 — held proposals 17 + 18 inside «حساب مشترک ما» (two separate
// language/counseling budget cards + «خانه‌ی آینده‌ی ما» FHSA progress).
// 1.0.351.0 — Kimiya redesigned 17: Ramin transfers money into her account
// and SHE manages it, spending on language, counseling or other things.
// So it is ONE unified fund the unified fund with a single balance,
// category totals for language/counseling/other, and one history. Legacy
// two-budget records are migrated in state-normalize (sessions become
// expenses in their old category); nothing saved is lost. Records are
// keyed arrays in the shared state, so the existing record merge syncs
// them between the two phones. No amounts are invented.
// 1.0.353.0 — Kimiya: no explanatory text; a shared bank-card look with
// موجودی inside the card and three sections واریز / برداشت / پس‌انداز.
// پس‌انداز moves money into a piggy bank (قلک, piggy icon) and can be
// taken back out; guards stop saving more than موجودی or withdrawing
// more than the piggy holds (per currency).
const CURRENCIES = ['تومان', 'CAD', 'USD'];
// 1.1.0.84 — Kimiya's watercolor card art replaces the gradient bank
// card. It ships as base64 text (binary cannot ride the snapshot
// publish path) and loads only when «حساب ما» opens, keeping the app
// light; the gradient stays as fallback until it arrives.
let bankcardArtLoading = false;
async function loadArtVar(name, file) {
  const res = await fetch('./core/public/assets/' + file, { cache: 'force-cache' });
  if (!res.ok) throw Error('Art unavailable: ' + file);
  const bin = atob((await res.text()).trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
  document.documentElement.style.setProperty(name, `url(${url})`);
}
function loadBankcardArt() {
  if (bankcardArtLoading) return;
  bankcardArtLoading = true;
  // 1.1.0.95 — Kimiya's four money icons join the card art.
  Promise.all([
    loadArtVar('--bankcard-art', 'bankcard-art.webp.b64.txt'),
    loadArtVar('--money-icon-deposit', 'money-icon-deposit.webp.b64.txt'),
    loadArtVar('--money-icon-withdraw', 'money-icon-withdraw.webp.b64.txt'),
    loadArtVar('--money-icon-saving', 'money-icon-saving.webp.b64.txt'),
    loadArtVar('--money-icon-tithe', 'money-icon-tithe.webp.b64.txt')
  ]).catch(() => { bankcardArtLoading = false; });
}
function MoneyIcon({ kind, small }) {
  return Dom.element("span", {
    className: 'sb-money-icon sb-money-icon-' + kind + (small ? ' sb-money-icon-small' : ''),
    "aria-hidden": "true"
  });
}
const FUND_CATEGORIES = ['language', 'counseling', 'other'];
// One summary per currency present (mixed currencies never silently mix);
// an empty fund still reports a zero تومان summary for the card.
function fundSummaries(entries) {
  const list = entries !== null && entries !== void 0 ? entries : [];
  const present = CURRENCIES.filter(c => list.some(e => e.currency === c));
  const currencies = present.length ? present : ['تومان'];
  return currencies.map(currency => {
    const mine = list.filter(e => e.currency === currency);
    const received = mine.filter(e => e.kind === 'deposit').reduce((a, e) => a + e.amount, 0);
    const expenses = mine.filter(e => e.kind === 'expense' || e.kind === 'session');
    const spent = expenses.reduce((a, e) => a + e.amount, 0);
    const saved = mine.filter(e => e.kind === 'saving').reduce((a, e) => a + e.amount, 0) - mine.filter(e => e.kind === 'saving-withdrawal').reduce((a, e) => a + e.amount, 0);
    const tithePaid = mine.filter(e => e.kind === 'tithe').reduce((a, e) => a + e.amount, 0);
    const byCategory = {
      language: 0,
      counseling: 0,
      other: 0
    };
    for (const e of expenses) {
      var _e$category;
      byCategory[(_e$category = e.category) !== null && _e$category !== void 0 ? _e$category : e.budget === 'counseling' ? 'counseling' : 'language'] += e.amount;
    }
    return {
      currency,
      received,
      spent,
      saved,
      tithePaid,
      balance: received - spent - saved - tithePaid,
      byCategory
    };
  });
}

// Guards: پس‌انداز cannot exceed the spendable موجودی and برداشت از قلک
// cannot exceed what the piggy holds — per currency, ignoring the entry
// being edited so re-saving it is not blocked by itself.
function fundActionAllowed(entries, kind, amount, currency, excludeId) {
  var _summary$balance, _summary$saved;
  if (!amount || amount <= 0) return false;
  if (kind === 'deposit' || kind === 'expense' || kind === 'tithe') return true;
  const rest = (entries !== null && entries !== void 0 ? entries : []).filter(e => e.id !== excludeId);
  const summary = fundSummaries(rest).find(f => f.currency === currency);
  const balance = (_summary$balance = summary === null || summary === void 0 ? void 0 : summary.balance) !== null && _summary$balance !== void 0 ? _summary$balance : 0;
  const saved = (_summary$saved = summary === null || summary === void 0 ? void 0 : summary.saved) !== null && _summary$saved !== void 0 ? _summary$saved : 0;
  return kind === 'saving' ? amount <= balance : amount <= saved;
}

// ---- عشریه (tithe): one tenth of the money remaining in the account
// each Jalali month. Nothing is auto-deducted; payment is recorded by
// hand and deducts from موجودی. The month's basis is the remaining
// balance before that month's tithe payments, so paying does not shrink
// the tenth it is paying toward.
function jalaliMonthKey(dateKey) {
  var _parts$find$value, _parts$find, _parts$find$value2, _parts$find2;
  const parts = new Intl.DateTimeFormat('en-u-ca-persian', {
    year: 'numeric',
    month: 'numeric'
  }).formatToParts(new Date(dateKey + 'T12:00:00'));
  const y = (_parts$find$value = (_parts$find = parts.find(p => p.type === 'year')) === null || _parts$find === void 0 ? void 0 : _parts$find.value) !== null && _parts$find$value !== void 0 ? _parts$find$value : '0';
  const m = ((_parts$find$value2 = (_parts$find2 = parts.find(p => p.type === 'month')) === null || _parts$find2 === void 0 ? void 0 : _parts$find2.value) !== null && _parts$find$value2 !== void 0 ? _parts$find$value2 : '0').padStart(2, '0');
  return `${y}-${m}`;
}
function titheSummaries(entries, monthKey) {
  return fundSummaries(entries).map(f => {
    const paid = (entries !== null && entries !== void 0 ? entries : []).filter(e => e.kind === 'tithe' && e.currency === f.currency && jalaliMonthKey(e.date) === monthKey).reduce((a, e) => a + e.amount, 0);
    const basis = Math.max(0, f.balance + paid);
    const due = Math.round(basis / 10);
    return {
      currency: f.currency,
      monthKey,
      balance: f.balance,
      basis,
      due,
      paid,
      remaining: Math.max(0, due - paid)
    };
  });
}
// Past Jalali months, derived from the records: basis = cumulative
// remaining balance at that month's end plus that month's tithe paid.
function titheHistory(entries, currentMonthKey) {
  const list = entries !== null && entries !== void 0 ? entries : [];
  const months = [...new Set(list.map(e => jalaliMonthKey(e.date)))].filter(m => m < currentMonthKey).sort().reverse();
  const out = [];
  for (const monthKey of months) {
    const upTo = list.filter(e => jalaliMonthKey(e.date) <= monthKey);
    for (const f of fundSummaries(upTo)) {
      const paid = list.filter(e => e.kind === 'tithe' && e.currency === f.currency && jalaliMonthKey(e.date) === monthKey).reduce((a, e) => a + e.amount, 0);
      const basis = Math.max(0, f.balance + paid);
      const due = Math.round(basis / 10);
      if (due > 0 || paid > 0) out.push({
        monthKey,
        currency: f.currency,
        basis,
        due,
        paid
      });
    }
  }
  return out;
}
function fhsaSummary(entries, goal, currency) {
  const contributed = (entries !== null && entries !== void 0 ? entries : []).filter(e => e.currency === currency).reduce((a, e) => a + e.amount, 0);
  const other = (entries !== null && entries !== void 0 ? entries : []).filter(e => e.currency !== currency).length;
  return {
    contributed,
    remaining: Math.max(0, goal - contributed),
    percent: goal > 0 ? Math.min(100, Math.round(contributed / goal * 100)) : 0,
    otherCurrencyCount: other
  };
}
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// 1.0.359.0 — Kimiya chose Model 3 «طلایی و عاشقانه»: every emoji in
// the shared-card section became an inline SVG (gold heart badge, gold
// chip, deposit/withdrawal heart coins, savings jar, tithe heart-sprout).
const heartPath = 'M24 40C13 31 8.5 24.5 8.5 18.5 8.5 13.5 12.3 10 16.8 10c3 0 5.7 1.6 7.2 4.1C25.5 11.6 28.2 10 31.2 10c4.5 0 8.3 3.5 8.3 8.5 0 6-4.5 12.5-15.5 21.5Z';
function HeartIcon({
  size = 16,
  color = '#f9a8d4'
}) {
  return Dom.element("svg", {
    className: "sb-heart-icon",
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    "aria-hidden": "true",
    focusable: "false",
    children: Dom.element("path", {
      d: heartPath,
      fill: color
    })
  });
}
function GoldHeartBadge() {
  return Dom.element("svg", {
    className: "sb-gold-badge",
    width: "36",
    height: "36",
    viewBox: "0 0 48 48",
    "aria-hidden": "true",
    focusable: "false",
    children: [Dom.element("circle", {
      cx: "24",
      cy: "24",
      r: "20",
      fill: "rgba(253,230,138,.12)",
      stroke: "#fcd34d",
      strokeWidth: "2"
    }), Dom.element("path", {
      d: "M24 36C14.5 28.5 10.5 22.8 10.5 17.8c0-4.4 3.3-7.4 7.3-7.4 2.6 0 5 1.4 6.2 3.6 1.2-2.2 3.6-3.6 6.2-3.6 4 0 7.3 3 7.3 7.4 0 5-4 10.7-13.5 18.2Z",
      fill: "#fcd34d"
    })]
  });
}
function GoldChipIcon() {
  return Dom.element("svg", {
    className: "sb-bankcard-chip-svg",
    width: "48",
    height: "36",
    viewBox: "0 0 48 36",
    "aria-hidden": "true",
    focusable: "false",
    children: [Dom.element("defs", {
      children: Dom.element("linearGradient", {
        id: "sb-gold-chip",
        x1: "0",
        y1: "0",
        x2: "1",
        y2: "1",
        children: [Dom.element("stop", {
          offset: "0",
          stopColor: "#fde68a"
        }), Dom.element("stop", {
          offset: "1",
          stopColor: "#d97706"
        })]
      })
    }), Dom.element("rect", {
      x: "1",
      y: "1",
      width: "46",
      height: "34",
      rx: "8",
      fill: "url(#sb-gold-chip)",
      stroke: "#92400e"
    }), Dom.element("path", {
      d: "M1 12h15v12H1M47 12H32v12h15M16 1v11h16V1M16 35V24h16v11",
      fill: "none",
      stroke: "#78350f",
      strokeWidth: "1.6"
    })]
  });
}
function ConstellationArc() {
  return Dom.element("svg", {
    className: "sb-constellation",
    width: "150",
    height: "86",
    viewBox: "0 0 150 86",
    "aria-hidden": "true",
    focusable: "false",
    children: [Dom.element("path", {
      d: "M6 78C42 24 92 6 144 16",
      fill: "none",
      stroke: "#fcd34d",
      strokeWidth: "1.6",
      strokeDasharray: "3 6",
      strokeLinecap: "round",
      opacity: ".65"
    }), Dom.element("circle", {
      cx: "34",
      cy: "46",
      r: "2.4",
      fill: "#fde68a"
    }), Dom.element("circle", {
      cx: "82",
      cy: "20",
      r: "3",
      fill: "#fde68a"
    }), Dom.element("circle", {
      cx: "124",
      cy: "24",
      r: "2.4",
      fill: "#fde68a"
    }), Dom.element("path", {
      d: "M58 30l1.6 4 4 1.6-4 1.6L58 41l-1.6-3.8-4-1.6 4-1.6Z",
      fill: "#fde68a",
      opacity: ".9"
    })]
  });
}
function DepositIcon({
  size = 32
}) {
  return Dom.element("svg", {
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    role: "img",
    "aria-label": "\u0648\u0627\u0631\u06CC\u0632",
    focusable: "false",
    children: [Dom.element("circle", {
      cx: "24",
      cy: "25",
      r: "19",
      fill: "#fde68a",
      stroke: "#d97706",
      strokeWidth: "2.2"
    }), Dom.element("path", {
      d: "M24 38C16 31.5 12.5 26.8 12.5 22.2c0-3.8 2.9-6.4 6.4-6.4 2.1 0 4 1.1 5.1 2.9 1.1-1.8 3-2.9 5.1-2.9 3.5 0 6.4 2.6 6.4 6.4 0 4.6-3.5 9.3-11.5 15.8Z",
      fill: "#db2777"
    }), Dom.element("path", {
      d: "M24 3v7M20.5 6.5h7",
      stroke: "#92400e",
      strokeWidth: "2.6",
      strokeLinecap: "round"
    })]
  });
}
function WithdrawIcon({
  size = 32
}) {
  return Dom.element("svg", {
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    role: "img",
    "aria-label": "\u0628\u0631\u062F\u0627\u0634\u062A",
    focusable: "false",
    children: [Dom.element("circle", {
      cx: "24",
      cy: "25",
      r: "19",
      fill: "#e0e7ff",
      stroke: "#6366f1",
      strokeWidth: "2.2"
    }), Dom.element("path", {
      d: "M24 38C16 31.5 12.5 26.8 12.5 22.2c0-3.8 2.9-6.4 6.4-6.4 2.1 0 4 1.1 5.1 2.9 1.1-1.8 3-2.9 5.1-2.9 3.5 0 6.4 2.6 6.4 6.4 0 4.6-3.5 9.3-11.5 15.8Z",
      fill: "#818cf8"
    }), Dom.element("path", {
      d: "M17 6.5h14",
      stroke: "#4338ca",
      strokeWidth: "3.2",
      strokeLinecap: "round"
    })]
  });
}
// پس‌انداز jar (replaces the piggy per Model 3): pink jar, gold
// heart-coin dropping in, pink heart on the glass.
function SavingJarIcon({
  size = 34
}) {
  return Dom.element("svg", {
    className: "sb-jar-icon",
    width: size,
    height: size,
    viewBox: "0 0 56 52",
    role: "img",
    "aria-label": "\u0642\u0644\u06A9 \u067E\u0633\u200C\u0627\u0646\u062F\u0627\u0632",
    focusable: "false",
    children: [Dom.element("path", {
      d: "M13 48h30l-3-27H16Z",
      fill: "#fbcfe8",
      stroke: "#db2777",
      strokeWidth: "2.4",
      strokeLinejoin: "round"
    }), Dom.element("path", {
      d: "M16 21c4.5-8.5 19.5-8.5 24 0",
      fill: "none",
      stroke: "#db2777",
      strokeWidth: "2.4",
      strokeLinecap: "round"
    }), Dom.element("circle", {
      cx: "28",
      cy: "10",
      r: "7.5",
      fill: "#fde68a",
      stroke: "#d97706",
      strokeWidth: "2"
    }), Dom.element("path", {
      d: "M28 14.6C25.2 12.5 24 10.8 24 9.4c0-1.2 1-2 2-2 .8 0 1.6.5 2 1.2.4-.7 1.2-1.2 2-1.2 1 0 2 .8 2 2 0 1.4-1.2 3.1-4 5.2Z",
      fill: "#db2777"
    }), Dom.element("path", {
      d: "M28 43C22.8 38.8 20.5 35.6 20.5 32.8c0-2.5 1.9-4.2 4.2-4.2 1.4 0 2.6.7 3.3 1.9.7-1.2 1.9-1.9 3.3-1.9 2.3 0 4.2 1.7 4.2 4.2 0 2.8-2.3 6-7.5 10.2Z",
      fill: "#db2777"
    })]
  });
}
function TitheIcon({
  size = 32
}) {
  return Dom.element("svg", {
    className: "sb-tithe-icon",
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    role: "img",
    "aria-label": "\u0639\u0634\u0631\u06CC\u0647",
    focusable: "false",
    children: [Dom.element("path", {
      d: heartPath,
      fill: "#d1fae5",
      stroke: "#059669",
      strokeWidth: "2.4",
      strokeLinejoin: "round"
    }), Dom.element("path", {
      d: "M24 36V24",
      stroke: "#059669",
      strokeWidth: "2.2",
      strokeLinecap: "round"
    }), Dom.element("path", {
      d: "M24 26c0-6-4-9.5-10.5-9.5 0 6.5 3.5 9.5 10.5 9.5Z",
      fill: "#6ee7b7",
      stroke: "#059669",
      strokeWidth: "1.7"
    }), Dom.element("path", {
      d: "M24 22c0-6 4-9.5 10.5-9.5 0 6.5-3.5 9.5-10.5 9.5Z",
      fill: "#34d399",
      stroke: "#059669",
      strokeWidth: "1.7"
    })]
  });
}
function FlowerIcon() {
  return Dom.element("svg", {
    className: "sb-flower-icon",
    width: "20",
    height: "20",
    viewBox: "0 0 48 48",
    "aria-hidden": "true",
    focusable: "false",
    children: [Dom.element("g", {
      fill: "#f9a8d4",
      children: [Dom.element("circle", {
        cx: "24",
        cy: "12",
        r: "8"
      }), Dom.element("circle", {
        cx: "35",
        cy: "20",
        r: "8"
      }), Dom.element("circle", {
        cx: "31",
        cy: "33",
        r: "8"
      }), Dom.element("circle", {
        cx: "17",
        cy: "33",
        r: "8"
      }), Dom.element("circle", {
        cx: "13",
        cy: "20",
        r: "8"
      })]
    }), Dom.element("circle", {
      cx: "24",
      cy: "23",
      r: "6",
      fill: "#fde68a",
      stroke: "#d97706"
    })]
  });
}
function SharedBudgets({
  data,
  profile,
  language,
  update,
  part = 'fund'
}) {
  var _data$fhsaGoal$curren, _data$fhsaGoal, _data$fhsaGoal$goal, _data$fhsaGoal2, _data$fhsaGoal$curren2, _data$fhsaGoal3, _data$budgetEntries, _data$fhsaEntries;
  const fa = language === 'fa';
  const tr = (a, b) => fa ? a : b;
  const num = v => v.toLocaleString(fa ? 'fa-IR' : 'en-CA');
  const money = (v, c) => `${num(v)} ${c}`;
  const dateText = key => fa ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(key + 'T12:00:00')) : new Intl.DateTimeFormat('en-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date(key + 'T12:00:00'));
  ViewState.watch(() => { loadBankcardArt(); }, []);
  const [openForm, setOpenForm] = ViewState.state(null);
  const [amount, setAmount] = ViewState.state('');
  const [date, setDate] = ViewState.state(todayKey());
  const [by, setBy] = ViewState.state('Ramin');
  const [currency, setCurrency] = ViewState.state('تومان');
  const [note, setNote] = ViewState.state('');
  const [savingOut, setSavingOut] = ViewState.state(false);
  const [editingId, setEditingId] = ViewState.state(null);
  const [goalDraft, setGoalDraft] = ViewState.state('');
  const [goalCurrency, setGoalCurrency] = ViewState.state((_data$fhsaGoal$curren = (_data$fhsaGoal = data.fhsaGoal) === null || _data$fhsaGoal === void 0 ? void 0 : _data$fhsaGoal.currency) !== null && _data$fhsaGoal$curren !== void 0 ? _data$fhsaGoal$curren : 'CAD');
  const startForm = (key, defaults = {}) => {
    var _defaults$amount, _defaults$date, _defaults$by, _defaults$currency, _defaults$note, _defaults$editingId, _defaults$savingOut;
    setOpenForm(openForm === key && !defaults.editingId ? null : key);
    setAmount((_defaults$amount = defaults.amount) !== null && _defaults$amount !== void 0 ? _defaults$amount : '');
    setDate((_defaults$date = defaults.date) !== null && _defaults$date !== void 0 ? _defaults$date : todayKey());
    setBy((_defaults$by = defaults.by) !== null && _defaults$by !== void 0 ? _defaults$by : 'Ramin');
    setCurrency((_defaults$currency = defaults.currency) !== null && _defaults$currency !== void 0 ? _defaults$currency : 'تومان');
    setNote((_defaults$note = defaults.note) !== null && _defaults$note !== void 0 ? _defaults$note : '');
    setEditingId((_defaults$editingId = defaults.editingId) !== null && _defaults$editingId !== void 0 ? _defaults$editingId : null);
    setSavingOut((_defaults$savingOut = defaults.savingOut) !== null && _defaults$savingOut !== void 0 ? _defaults$savingOut : false);
  };
  const closeForm = () => {
    setOpenForm(null);
    setEditingId(null);
    setAmount('');
    setNote('');
  };
  const parsedAmount = () => Number(amount.replace(/[,٬\s]/g, ''));
  const saveFundEntry = kind => {
    const value = parsedAmount();
    if (!value || value <= 0 || !date) return;
    if (!fundActionAllowed(data.budgetEntries, kind, value, currency, editingId)) return;
    const now = new Date().toISOString();
    const fields = {
      kind,
      amount: value,
      currency,
      date,
      note: note.trim() || undefined,
      updatedAt: now,
      by: kind === 'deposit' ? by : undefined
      // 1.0.355.0: no category selection (one balance only); category
      // fields are left untouched so old entries keep their data.
    };
    update(old => {
      var _old$budgetEntries;
      const list = (_old$budgetEntries = old.budgetEntries) !== null && _old$budgetEntries !== void 0 ? _old$budgetEntries : [];
      if (editingId) return {
        ...old,
        budgetEntries: list.map(e => e.id === editingId ? {
          ...e,
          ...fields
        } : e)
      };
      return {
        ...old,
        budgetEntries: [{
          id: crypto.randomUUID(),
          ...fields,
          createdAt: now
        }, ...list]
      };
    });
    closeForm();
  };
  const deleteFundEntry = entry => {
    if (!window.confirm(tr('این مورد از کارت حذف شود؟', 'Delete this card entry?'))) return;
    update(old => {
      var _old$budgetEntries2;
      return {
        ...old,
        budgetEntries: ((_old$budgetEntries2 = old.budgetEntries) !== null && _old$budgetEntries2 !== void 0 ? _old$budgetEntries2 : []).filter(e => e.id !== entry.id)
      };
    });
  };
  const editFundEntry = e => {
    var _e$by, _e$note;
    return startForm(e.kind === 'deposit' ? 'fund-deposit' : e.kind === 'saving' || e.kind === 'saving-withdrawal' ? 'fund-saving' : e.kind === 'tithe' ? 'fund-tithe' : 'fund-expense', {
      amount: String(e.amount),
      currency: e.currency,
      by: (_e$by = e.by) !== null && _e$by !== void 0 ? _e$by : 'Ramin',
      date: e.date,
      note: (_e$note = e.note) !== null && _e$note !== void 0 ? _e$note : '',
      editingId: e.id,
      savingOut: e.kind === 'saving-withdrawal'
    });
  };
  const goal = (_data$fhsaGoal$goal = (_data$fhsaGoal2 = data.fhsaGoal) === null || _data$fhsaGoal2 === void 0 ? void 0 : _data$fhsaGoal2.goal) !== null && _data$fhsaGoal$goal !== void 0 ? _data$fhsaGoal$goal : 0;
  const fhsaCurrency = (_data$fhsaGoal$curren2 = (_data$fhsaGoal3 = data.fhsaGoal) === null || _data$fhsaGoal3 === void 0 ? void 0 : _data$fhsaGoal3.currency) !== null && _data$fhsaGoal$curren2 !== void 0 ? _data$fhsaGoal$curren2 : 'CAD';
  const fhsa = fhsaSummary(data.fhsaEntries, goal, fhsaCurrency);
  const saveGoal = () => {
    const value = Number(goalDraft.replace(/[,٬\s]/g, ''));
    if (Number.isNaN(value) || value < 0) return;
    update(old => ({
      ...old,
      fhsaGoal: {
        goal: value,
        currency: goalCurrency,
        updatedAt: new Date().toISOString()
      }
    }));
    setGoalDraft('');
    setOpenForm(null);
  };
  const saveFhsaEntry = () => {
    const value = parsedAmount();
    if (!value || value <= 0 || !date) return;
    const now = new Date().toISOString();
    update(old => {
      var _old$fhsaEntries;
      const list = (_old$fhsaEntries = old.fhsaEntries) !== null && _old$fhsaEntries !== void 0 ? _old$fhsaEntries : [];
      if (editingId) return {
        ...old,
        fhsaEntries: list.map(e => e.id === editingId ? {
          ...e,
          amount: value,
          currency,
          date,
          note: note.trim() || undefined,
          updatedAt: now
        } : e)
      };
      return {
        ...old,
        fhsaEntries: [{
          id: crypto.randomUUID(),
          amount: value,
          currency,
          date,
          note: note.trim() || undefined,
          createdAt: now,
          updatedAt: now
        }, ...list]
      };
    });
    closeForm();
  };
  const deleteFhsaEntry = entry => {
    if (!window.confirm(tr('این واریزی FHSA حذف شود؟', 'Delete this FHSA contribution?'))) return;
    update(old => {
      var _old$fhsaEntries2;
      return {
        ...old,
        fhsaEntries: ((_old$fhsaEntries2 = old.fhsaEntries) !== null && _old$fhsaEntries2 !== void 0 ? _old$fhsaEntries2 : []).filter(e => e.id !== entry.id)
      };
    });
  };
  const amountFields = Dom.element(Dom.group, {
    children: [Dom.element("div", {
      className: "sb-form-row",
      children: [Dom.element("label", {
        children: [tr('مبلغ', 'Amount'), Dom.element("input", {
          type: "number",
          min: "0",
          inputMode: "decimal",
          value: amount,
          onChange: e => setAmount(e.target.value),
          placeholder: tr('مبلغ واقعی', 'Actual amount')
        })]
      }), Dom.element("label", {
        children: [tr('ارز', 'Currency'), Dom.element("select", {
          value: currency,
          onChange: e => setCurrency(e.target.value),
          children: CURRENCIES.map(c => Dom.element("option", {
            value: c,
            children: c
          }, c))
        })]
      })]
    }), Dom.element(DualDatePicker, {
      label: tr('تاریخ', 'Date'),
      value: date,
      onChange: setDate,
      profile: profile,
      language: language,
      accent: "green"
    })]
  });
  const formActions = onSave => Dom.element("div", {
    className: "sb-form-actions",
    children: [Dom.element("button", {
      type: "button",
      className: "primary-button",
      disabled: !parsedAmount() || !date,
      onClick: onSave,
      children: editingId ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت', 'Save')
    }), Dom.element("button", {
      type: "button",
      className: "soft-button",
      onClick: closeForm,
      children: tr('بستن', 'Close')
    })]
  });
  const summaries = fundSummaries(data.budgetEntries);
  const fundEntries = ((_data$budgetEntries = data.budgetEntries) !== null && _data$budgetEntries !== void 0 ? _data$budgetEntries : []).slice().sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const fhsaEntries = ((_data$fhsaEntries = data.fhsaEntries) !== null && _data$fhsaEntries !== void 0 ? _data$fhsaEntries : []).slice().sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const currentMonthKey = jalaliMonthKey(todayKey());
  const tithes = titheSummaries(data.budgetEntries, currentMonthKey);
  const pastTithes = titheHistory(data.budgetEntries, currentMonthKey);
  const monthName = monthKey => {
    var _data$budgetEntries2;
    const sample = ((_data$budgetEntries2 = data.budgetEntries) !== null && _data$budgetEntries2 !== void 0 ? _data$budgetEntries2 : []).find(e => jalaliMonthKey(e.date) === monthKey);
    const d = sample ? new Date(sample.date + 'T12:00:00') : new Date();
    return fa ? new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      month: 'long',
      year: 'numeric'
    }).format(d) : new Intl.DateTimeFormat('en-u-ca-persian', {
      month: 'long',
      year: 'numeric'
    }).format(d);
  };
  const savingKind = savingOut ? 'saving-withdrawal' : 'saving';
  const savingAllowed = fundActionAllowed(data.budgetEntries, savingKind, parsedAmount(), currency, editingId);
  const entryLabel = e => {
    if (e.kind === 'deposit') return '＋ ' + tr('واریز', 'Deposit') + ' · ' + (e.by === 'Kimia' ? tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman')) : tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man')));
    if (e.kind === 'saving') return tr('پس‌انداز در قلک', 'Saved in the piggy');
    if (e.kind === 'saving-withdrawal') return tr('برداشت از قلک', 'Taken out of the piggy');
    if (e.kind === 'tithe') return tr('عشریه', 'Tithe');
    return '− ' + tr('برداشت', 'Withdrawal');
  };
  return Dom.element("section", {
    className: "sb-section",
    "aria-label": part === 'home' ? tr('خانه‌ی آینده‌ی ما', 'Our future home') : tr('کارت مشترک ما', 'Our shared card'),
    children: [part === 'fund' && Dom.element("article", {
      className: "sb-card sb-fund",
      children: [Dom.element("div", {
        className: "sb-bankcard",
        children: [Dom.element("div", {
          className: "sb-bankcard-top",
          children: Dom.element("span", {
            className: "sb-bankcard-title",
            children: [Dom.element(GoldHeartBadge, {}), tr('کارت مشترک ما', 'Our shared card')]
          })
        }), summaries.map(sm => Dom.element("div", {
          className: "sb-bankcard-balance",
          children: [Dom.element("small", {
            children: [tr('موجودی', 'Balance'), summaries.length > 1 ? ' · ' + sm.currency : '']
          }), Dom.element("strong", {
            children: money(sm.balance, sm.currency)
          })]
        }, sm.currency))]
      }), Dom.element("div", {
        className: "sb-actions sb-actions-four",
        children: [Dom.element("button", {
          type: "button",
          className: "soft-button sb-deposit-button",
          onClick: () => startForm('fund-deposit'),
          children: [Dom.element("span", {
            className: "sb-action-main",
            children: [Dom.element(MoneyIcon, { kind: 'deposit' }), tr('واریز', 'Deposit')]
          }), Dom.element("small", {
            className: "sb-action-total",
            children: summaries.map(sm => money(sm.received, sm.currency)).join(' · ')
          })]
        }), Dom.element("button", {
          type: "button",
          className: "soft-button sb-withdraw-button",
          onClick: () => startForm('fund-expense'),
          children: [Dom.element("span", {
            className: "sb-action-main",
            children: [Dom.element(MoneyIcon, { kind: 'withdraw' }), tr('برداشت', 'Withdraw')]
          }), Dom.element("small", {
            className: "sb-action-total",
            children: summaries.map(sm => money(sm.spent, sm.currency)).join(' · ')
          })]
        }), Dom.element("button", {
          type: "button",
          className: "soft-button sb-saving-button",
          onClick: () => startForm('fund-saving'),
          children: [Dom.element("span", {
            className: "sb-action-main",
            children: [Dom.element(MoneyIcon, { kind: 'saving' }), tr('پس‌انداز', 'Save')]
          }), Dom.element("small", {
            className: "sb-action-total sb-saving-total",
            children: [tr('قلک', 'Piggy'), ": ", summaries.map(sm => money(sm.saved, sm.currency)).join(' · ')]
          })]
        }), Dom.element("button", {
          type: "button",
          className: "soft-button sb-tithe-button",
          onClick: () => {
            var _tithes$, _tithes$0$currency, _tithes$2;
            return startForm('fund-tithe', {
              amount: (_tithes$ = tithes[0]) !== null && _tithes$ !== void 0 && _tithes$.remaining ? String(tithes[0].remaining) : '',
              currency: (_tithes$0$currency = (_tithes$2 = tithes[0]) === null || _tithes$2 === void 0 ? void 0 : _tithes$2.currency) !== null && _tithes$0$currency !== void 0 ? _tithes$0$currency : 'تومان'
            });
          },
          children: [Dom.element("span", {
            className: "sb-action-main",
            children: [Dom.element(MoneyIcon, { kind: 'tithe' }), tr('عشریه', 'Tithe')]
          }), Dom.element("small", {
            className: "sb-action-total",
            children: summaries.map(sm => money(sm.tithePaid, sm.currency)).join(' · ')
          })]
        })]
      }), openForm === 'fund-deposit' && Dom.element("div", {
        className: "sb-form",
        children: [amountFields, Dom.element("label", {
          children: [tr('واریز توسط', 'Sent by'), Dom.element("select", {
            value: by,
            onChange: e => setBy(e.target.value),
            children: [Dom.element("option", {
              value: "Ramin",
              children: tr((globalThis.Couple?.man??'مرد'), (globalThis.Couple?.man??'Man'))
            }), Dom.element("option", {
              value: "Kimia",
              children: tr((globalThis.Couple?.woman??'زن'), (globalThis.Couple?.woman??'Woman'))
            })]
          })]
        }), Dom.element("label", {
          children: [tr('یادداشت (اختیاری)', 'Note (optional)'), Dom.element("input", {
            value: note,
            onChange: e => setNote(e.target.value),
            maxLength: 120
          })]
        }), formActions(() => saveFundEntry('deposit'))]
      }), openForm === 'fund-expense' && Dom.element("div", {
        className: "sb-form",
        children: [amountFields, Dom.element("label", {
          children: [tr('یادداشت (اختیاری)', 'Note (optional)'), Dom.element("input", {
            value: note,
            onChange: e => setNote(e.target.value),
            maxLength: 120
          })]
        }), formActions(() => saveFundEntry('expense'))]
      }), openForm === 'fund-saving' && Dom.element("div", {
        className: "sb-form",
        children: [Dom.element("div", {
          className: "sb-saving-toggle",
          role: "group",
          "aria-label": tr('پس‌انداز', 'Savings'),
          children: [Dom.element("button", {
            type: "button",
            className: !savingOut ? 'is-on' : '',
            onClick: () => setSavingOut(false),
            children: [Dom.element(MoneyIcon, { kind: 'saving', small: true }), " ", tr('به قلک', 'Into the piggy')]
          }), Dom.element("button", {
            type: "button",
            className: savingOut ? 'is-on' : '',
            onClick: () => setSavingOut(true),
            children: tr('برداشت از قلک', 'Out of the piggy')
          })]
        }), amountFields, Dom.element("label", {
          children: [tr('یادداشت (اختیاری)', 'Note (optional)'), Dom.element("input", {
            value: note,
            onChange: e => setNote(e.target.value),
            maxLength: 120
          })]
        }), parsedAmount() > 0 && !savingAllowed && Dom.element("p", {
          className: "sb-guard",
          role: "alert",
          children: savingOut ? tr('این مبلغ از موجودی قلک بیشتر است', 'That is more than the piggy holds') : tr('این مبلغ از موجودی کارت بیشتر است', 'That is more than the card balance')
        }), Dom.element("div", {
          className: "sb-form-actions",
          children: [Dom.element("button", {
            type: "button",
            className: "primary-button",
            disabled: !savingAllowed || !date,
            onClick: () => saveFundEntry(savingKind),
            children: editingId ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت', 'Save')
          }), Dom.element("button", {
            type: "button",
            className: "soft-button",
            onClick: closeForm,
            children: tr('بستن', 'Close')
          })]
        })]
      }), openForm === 'fund-tithe' && Dom.element("div", {
        className: "sb-form sb-tithe-panel",
        children: [Dom.element("div", {
          className: "sb-tithe-head",
          children: [Dom.element(MoneyIcon, { kind: 'tithe', small: true }), Dom.element("b", {
            children: [tr('عشریه‌ی', 'Tithe of'), " ", monthName(currentMonthKey)]
          })]
        }), tithes.map(t => Dom.element("div", {
          className: "sb-stats sb-stats-tithe",
          children: [Dom.element("div", {
            children: [Dom.element("small", {
              children: [tr('مانده‌ی حساب', 'Account balance'), tithes.length > 1 ? ' · ' + t.currency : '']
            }), Dom.element("b", {
              children: money(t.balance, t.currency)
            })]
          }), Dom.element("div", {
            children: [Dom.element("small", {
              children: tr('عشریه‌ی این ماه (یک‌دهم)', 'This month’s tithe (one tenth)')
            }), Dom.element("b", {
              children: money(t.due, t.currency)
            })]
          }), Dom.element("div", {
            children: [Dom.element("small", {
              children: tr('پرداخت‌شده', 'Paid')
            }), Dom.element("b", {
              children: money(t.paid, t.currency)
            })]
          }), Dom.element("div", {
            children: [Dom.element("small", {
              children: tr('باقی‌مانده', 'Still to pay')
            }), Dom.element("b", {
              children: money(t.remaining, t.currency)
            })]
          })]
        }, t.currency)), amountFields, Dom.element("label", {
          children: [tr('گیرنده / یادداشت (اختیاری)', 'Recipient / note (optional)'), Dom.element("input", {
            value: note,
            onChange: e => setNote(e.target.value),
            maxLength: 120
          })]
        }), Dom.element("div", {
          className: "sb-form-actions",
          children: [Dom.element("button", {
            type: "button",
            className: "primary-button",
            disabled: !parsedAmount() || !date,
            onClick: () => saveFundEntry('tithe'),
            children: editingId ? tr('ذخیره‌ی ویرایش', 'Save edit') : tr('ثبت پرداخت عشریه', 'Record tithe payment')
          }), Dom.element("button", {
            type: "button",
            className: "soft-button",
            onClick: closeForm,
            children: tr('بستن', 'Close')
          })]
        }), pastTithes.length > 0 && Dom.element("div", {
          className: "sb-tithe-history",
          children: [Dom.element("b", {
            children: tr('ماه‌های گذشته', 'Past months')
          }), Dom.element("ul", {
            children: pastTithes.map(t => Dom.element("li", {
              children: [Dom.element("span", {
                children: monthName(t.monthKey)
              }), Dom.element("small", {
                children: [tr('مانده', 'Balance'), ": ", money(t.basis, t.currency), " \xB7 ", tr('عشریه', 'Tithe'), ": ", money(t.due, t.currency), " \xB7 ", tr('پرداخت‌شده', 'Paid'), ": ", money(t.paid, t.currency)]
              })]
            }, t.monthKey + t.currency))
          })]
        })]
      }), summaries.map(sm => Dom.element("div", {
        className: "sb-fund-summary",
        children: Dom.element("div", {
          className: "sb-stats sb-stats-two",
          children: [Dom.element("div", {
            children: [Dom.element("small", {
              className: "sb-total-label",
              children: [Dom.element("svg", {
                width: "14",
                height: "14",
                viewBox: "0 0 24 24",
                "aria-hidden": "true",
                children: Dom.element("path", {
                  d: "M12 20V6M6 11l6-6 6 6",
                  fill: "none",
                  stroke: "#d97706",
                  strokeWidth: "2.6",
                  strokeLinecap: "round",
                  strokeLinejoin: "round"
                })
              }), tr('کل واریزها', 'Total deposits')]
            }), Dom.element("b", {
              children: money(sm.received, sm.currency)
            })]
          }), Dom.element("div", {
            children: [Dom.element("small", {
              className: "sb-total-label",
              children: [Dom.element("svg", {
                width: "14",
                height: "14",
                viewBox: "0 0 24 24",
                "aria-hidden": "true",
                children: Dom.element("path", {
                  d: "M12 4v14M6 13l6 6 6-6",
                  fill: "none",
                  stroke: "#6366f1",
                  strokeWidth: "2.6",
                  strokeLinecap: "round",
                  strokeLinejoin: "round"
                })
              }), tr('کل برداشت‌ها', 'Total withdrawals')]
            }), Dom.element("b", {
              children: money(sm.spent, sm.currency)
            })]
          })]
        })
      }, sm.currency)), fundEntries.length === 0 ? Dom.element("p", {
        className: "sb-empty sb-empty-flower",
        children: [Dom.element(FlowerIcon, {}), tr('هنوز چیزی ثبت نشده', 'Nothing recorded yet')]
      }) : Dom.element("details", {
        className: "sb-history",
        open: true,
        children: [Dom.element("summary", {
          children: [tr('تاریخچه‌ی کارت', 'Card history'), " (", num(fundEntries.length), ")"]
        }), Dom.element("ul", {
          children: fundEntries.map(e => Dom.element("li", {
            className: e.kind === 'deposit' || e.kind === 'saving-withdrawal' ? 'is-deposit' : e.kind === 'saving' ? 'is-saving' : e.kind === 'tithe' ? 'is-tithe' : 'is-expense',
            children: [Dom.element("span", {
              children: [entryLabel(e), Dom.element("small", {
                children: [dateText(e.date), e.note ? ' · ' + e.note : '']
              })]
            }), Dom.element("b", {
              children: [e.kind === 'deposit' || e.kind === 'saving-withdrawal' ? '+' : '−', money(e.amount, e.currency)]
            }), Dom.element(OverflowMenu, {
              id: 'fund-' + e.id,
              label: tr('گزینه‌های این ثبت کارت', 'Card entry options'),
              wrapClassName: "sb-menu",
              buttonClassName: "sb-menu-button",
              iconSize: 16,
              children: close => Dom.element(Dom.group, {
                children: [Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  onClick: () => {
                    close();
                    editFundEntry(e);
                  },
                  children: [Dom.element(Pencil, {
                    size: 15
                  }), tr('ویرایش', 'Edit')]
                }), Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  className: "danger",
                  onClick: () => {
                    close();
                    deleteFundEntry(e);
                  },
                  children: [Dom.element(Trash2, {
                    size: 15
                  }), tr('حذف', 'Delete')]
                })]
              })
            })]
          }, e.id))
        })]
      })]
    }), part === 'home' && Dom.element("article", {
      className: "sb-card sb-home",
      children: [Dom.element("h5", {
        children: ["\uD83C\uDFE1 ", tr('خانه‌ی آینده‌ی ما', 'Our future home')]
      }), Dom.element("p", {
        className: "sb-home-sub",
        children: tr(("پیشرفت FHSA "+(globalThis.Couple?.man??'مرد')+" 🩵"), ((globalThis.Couple?.man??'Man')+"’s FHSA progress 🩵"))
      }), goal <= 0 && fhsaEntries.length === 0 ? Dom.element("p", {
        className: "sb-empty",
        children: tr(("هنوز هدفی تنظیم نشده؛ مبلغ هدف FHSA "+(globalThis.Couple?.man??'مرد')+" را وارد کنید تا پیشرفت خانه‌مان دیده شود 🏡"), ("No goal set yet; enter "+(globalThis.Couple?.man??'Man')+"’s FHSA goal to see our home progress 🏡"))
      }) : Dom.element(Dom.group, {
        children: [Dom.element("div", {
          className: "sb-progress",
          role: "progressbar",
          "aria-valuenow": fhsa.percent,
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          "aria-label": tr(("پیشرفت FHSA "+(globalThis.Couple?.man??'مرد')), ((globalThis.Couple?.man??'Man')+" FHSA progress")),
          children: Dom.element("span", {
            style: {
              width: fhsa.percent + '%'
            }
          })
        }), Dom.element("p", {
          className: "sb-home-percent",
          children: [Dom.element("strong", {
            children: [num(fhsa.percent), "\u066A"]
          }), " ", tr('از هدف', 'of the goal')]
        }), Dom.element("div", {
          className: "sb-stats",
          children: [Dom.element("div", {
            children: [Dom.element("small", {
              children: tr('واریزشده', 'Contributed')
            }), Dom.element("b", {
              children: money(fhsa.contributed, fhsaCurrency)
            })]
          }), Dom.element("div", {
            children: [Dom.element("small", {
              children: tr('هدف', 'Goal')
            }), Dom.element("b", {
              children: goal > 0 ? money(goal, fhsaCurrency) : '—'
            })]
          }), Dom.element("div", {
            children: [Dom.element("small", {
              children: tr('مانده تا هدف', 'Left to goal')
            }), Dom.element("b", {
              children: goal > 0 ? money(fhsa.remaining, fhsaCurrency) : '—'
            })]
          })]
        }), fhsa.otherCurrencyCount > 0 && Dom.element("p", {
          className: "sb-other",
          children: [num(fhsa.otherCurrencyCount), " ", tr('واریزی با ارز دیگر در تاریخچه هست و در این جمع نیامده است.', 'contribution(s) in another currency are in the history and not counted here.')]
        })]
      }), Dom.element("div", {
        className: "sb-actions",
        children: [Dom.element("button", {
          type: "button",
          className: "primary-button",
          onClick: () => startForm('fhsa-entry', {
            currency: fhsaCurrency
          }),
          children: ["\uFF0B ", tr('ثبت واریزی FHSA', 'Add FHSA contribution')]
        }), goal > 0 ? Dom.element(OverflowMenu, {
          id: "fhsa-goal-menu",
          label: tr('گزینه‌های هدف خانه', 'Home goal options'),
          wrapClassName: "sb-menu",
          buttonClassName: "sb-menu-button",
          iconSize: 16,
          children: close => Dom.element("button", {
            type: "button",
            role: "menuitem",
            onClick: () => {
              close();
              setOpenForm(openForm === 'fhsa-goal' ? null : 'fhsa-goal');
              setGoalDraft(String(goal));
              setGoalCurrency(fhsaCurrency);
            },
            children: [Dom.element(Pencil, {
              size: 15
            }), tr('ویرایش هدف', 'Edit goal')]
          })
        }) : Dom.element("button", {
          type: "button",
          className: "soft-button",
          onClick: () => {
            setOpenForm(openForm === 'fhsa-goal' ? null : 'fhsa-goal');
            setGoalDraft('');
            setGoalCurrency(fhsaCurrency);
          },
          children: tr('تنظیم هدف', 'Set goal')
        })]
      }), openForm === 'fhsa-entry' && Dom.element("div", {
        className: "sb-form",
        children: [amountFields, Dom.element("label", {
          children: [tr('یادداشت (اختیاری)', 'Note (optional)'), Dom.element("input", {
            value: note,
            onChange: e => setNote(e.target.value),
            maxLength: 120
          })]
        }), formActions(saveFhsaEntry)]
      }), openForm === 'fhsa-goal' && Dom.element("div", {
        className: "sb-form",
        children: [Dom.element("div", {
          className: "sb-form-row",
          children: [Dom.element("label", {
            children: [tr(("مبلغ هدف FHSA "+(globalThis.Couple?.man??'مرد')), ((globalThis.Couple?.man??'Man')+"’s FHSA goal amount")), Dom.element("input", {
              type: "number",
              min: "0",
              inputMode: "decimal",
              value: goalDraft,
              onChange: e => setGoalDraft(e.target.value),
              placeholder: tr('مبلغ واقعی هدف', 'Actual goal amount')
            })]
          }), Dom.element("label", {
            children: [tr('ارز', 'Currency'), Dom.element("select", {
              value: goalCurrency,
              onChange: e => setGoalCurrency(e.target.value),
              children: CURRENCIES.map(c => Dom.element("option", {
                value: c,
                children: c
              }, c))
            })]
          })]
        }), Dom.element("div", {
          className: "sb-form-actions",
          children: [Dom.element("button", {
            type: "button",
            className: "primary-button",
            disabled: !Number(goalDraft.replace(/[,٬\s]/g, '')),
            onClick: saveGoal,
            children: tr('ذخیره‌ی هدف', 'Save goal')
          }), Dom.element("button", {
            type: "button",
            className: "soft-button",
            onClick: () => setOpenForm(null),
            children: tr('بستن', 'Close')
          })]
        })]
      }), fhsaEntries.length > 0 && Dom.element("details", {
        className: "sb-history",
        children: [Dom.element("summary", {
          children: [tr('تاریخچه‌ی واریزی‌های FHSA', 'FHSA contributions history'), " (", num(fhsaEntries.length), ")"]
        }), Dom.element("ul", {
          children: fhsaEntries.map(e => Dom.element("li", {
            className: "is-deposit",
            children: [Dom.element("span", {
              children: ["\uD83C\uDFE1 ", tr('واریزی', 'Contribution'), Dom.element("small", {
                children: [dateText(e.date), e.note ? ' · ' + e.note : '']
              })]
            }), Dom.element("b", {
              children: money(e.amount, e.currency)
            }), Dom.element(OverflowMenu, {
              id: 'fhsa-' + e.id,
              label: tr('گزینه‌های این واریزی', 'Contribution options'),
              wrapClassName: "sb-menu",
              buttonClassName: "sb-menu-button",
              iconSize: 16,
              children: close => Dom.element(Dom.group, {
                children: [Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  onClick: () => {
                    var _e$note2;
                    close();
                    startForm('fhsa-entry', {
                      amount: String(e.amount),
                      currency: e.currency,
                      date: e.date,
                      note: (_e$note2 = e.note) !== null && _e$note2 !== void 0 ? _e$note2 : '',
                      editingId: e.id
                    });
                  },
                  children: [Dom.element(Pencil, {
                    size: 15
                  }), tr('ویرایش', 'Edit')]
                }), Dom.element("button", {
                  type: "button",
                  role: "menuitem",
                  className: "danger",
                  onClick: () => {
                    close();
                    deleteFhsaEntry(e);
                  },
                  children: [Dom.element(Trash2, {
                    size: 15
                  }), tr('حذف', 'Delete')]
                })]
              })
            })]
          }, e.id))
        })]
      })]
    })]
  });
}

Object.assign(exports, { FUND_CATEGORIES, fundSummaries, fundActionAllowed, jalaliMonthKey, titheSummaries, titheHistory, fhsaSummary, HeartIcon, DepositIcon, WithdrawIcon, SavingJarIcon, TitheIcon, default: SharedBudgets })
})
