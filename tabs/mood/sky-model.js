Kimia.define("tabs/mood/sky-model", (exports, get, session) => {
"use strict";

// Mood pure helpers: the shared sentence for today's two hearts and the week constellation. No DOM, no storage; the screen
// passes plain records in.

const MISSING = ['دلتنگِ آغوشتم', 'همش تو فکرم هستی', 'دلم می‌خواد حرف بزنیم'];
const JOY = ['دلم پر از عشق توئه', 'خوشحال و خندانم', 'شیطون و بازیگوشم', 'ذوق دارم', 'سرحال و پرانرژی‌ام'];
const CALM = ['دلم آرومه شکر', 'خوبم', 'دارم بهتر می‌شم'];
const LOW = ['خسته و خواب‌آلودم', 'یه کم بی‌حوصله‌ام', 'حالم خوب نیست', 'دلم گرفته', 'کلافه و استرسی‌ام', 'عصبانی‌ام'];
const hasAny = (labels, group) => (labels || []).some(label => group.includes(label));

// labelsA/labelsB are today's feeling labels per partner (empty when that
// partner has not checked in today). Returns a stable key plus fa/en text.
const sharedSkySentence = (labelsA, labelsB) => {
  const a = labelsA || [], b = labelsB || [];
  if (!a.length && !b.length) return { key: 'empty', fa: 'امروز هنوز حالی ثبت نشده؛ اولین حال دل ما را تو ثبت کن 💗', en: 'No mood saved yet today; be the first to share your heart 💗' };
  if (!a.length || !b.length) return { key: 'waiting', fa: 'یک نفر حالش را ثبت کرده و دل ما منتظر نفر دیگر است ✨', en: 'One of you has checked in; our hearts wait for the other ✨' };
  if (hasAny(a, MISSING) && hasAny(b, MISSING)) return { key: 'missing', fa: 'امروز هر دو نفر دلتنگ هم‌اند', en: 'Today both of you long for each other' };
  if (hasAny(a, JOY) && hasAny(b, JOY)) return { key: 'joy', fa: 'امروز هر دو نفر شادند و دل ما پر از نور است', en: 'Today both of you are joyful and our hearts are full of light' };
  if (hasAny(a, LOW) && hasAny(b, LOW)) return { key: 'care', fa: 'امروز هر دو نفر آرام‌ترند؛ در مسیر مراقب هم باشید', en: 'Today both of you are softer; take care of each other on the way' };
  if (hasAny(a, LOW) || hasAny(b, LOW)) return { key: 'support', fa: 'امروز یک نفر خسته‌تر است و نفر دیگر مراقبش است', en: 'Today one of you is more tired and the other is watching over them' };
  if (hasAny(a, MISSING) || hasAny(b, MISSING)) return { key: 'longing', fa: 'امروز یک نفر دلتنگ نفر دیگر است', en: 'Today one of you longs for the other' };
  if (hasAny(a, CALM) && hasAny(b, CALM)) return { key: 'calm', fa: 'امروز مسیر ما آرام و دلنشین است', en: 'Today our journey is calm and lovely' };
  return { key: 'together', fa: 'امروز دو قلب کنار هم می‌درخشند', en: 'Today two hearts shine side by side' };
};

// 1.1.0.50 — one feeling per check-in (Kimiya: «هر بار یه حس انتخاب
// کنیم»): tapping another feeling replaces the previous one, tapping
// the same one clears it. Legacy multi-feeling records stay readable;
// only the form selection is single.
const nextMoodSelection = (selected, label) =>
  (selected || []).includes(label) ? [] : [label];

const dateKeyOf = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const shiftKey = (key, days) => {
  const [y, m, d] = String(key).split('-').map(Number);
  return dateKeyOf(new Date(y, m - 1, d + days, 12));
};

// Last 7 days ending todayKey. records: mood records (owner, labels,
// energyLevel, createdAt). scoreOf(record) -> 1..5 mood score.
// A day's value averages each present partner's (energy + score); the
// best day (highest value, latest on a tie) is gold, other days take the
// colour of the partner who shone brighter that day.
const weekConstellation = (records, todayKey, scoreOf) => {
  // 1.1.0.49: several check-ins a day all count; a day's value averages
  // every entry of that day per partner, not only the latest one.
  const byDayOwner = new Map();
  for (const record of records || []) {
    const at = new Date(record.createdAt);
    if (!Number.isFinite(at.getTime())) continue;
    const key = record.owner + ':' + dateKeyOf(at);
    if (!byDayOwner.has(key)) byDayOwner.set(key, []);
    byDayOwner.get(key).push(record);
  }
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const date = shiftKey(todayKey, -i);
    const per = {};
    for (const owner of ['Kimia', 'Ramin']) {
      const entries = byDayOwner.get(owner + ':' + date);
      if (!entries || !entries.length) continue;
      const values = entries.map(record => {
        const energy = record.energyLevel >= 1 && record.energyLevel <= 5 ? record.energyLevel : 3;
        return energy + (typeof scoreOf === 'function' ? scoreOf(record) : 3);
      });
      per[owner] = values.reduce((sum, v) => sum + v, 0) / values.length;
    }
    const values = Object.values(per);
    days.push({
      date,
      value: values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null,
      owner: per.Kimia === undefined ? 'Ramin' : per.Ramin === undefined || per.Kimia >= per.Ramin ? 'Kimia' : 'Ramin',
      both: values.length === 2
    });
  }
  let best = null;
  for (const day of days) if (day.value !== null && (!best || day.value >= best.value)) best = day;
  for (const day of days) day.best = !!best && day.date === best.date;
  return { days, bestDate: best ? best.date : null, hasData: !!best };
};

// 1.1.0.49 — one day may hold several check-ins per partner (Kimiya:
// «حسم عوض شد، دوباره ثبت می‌کنم»). Pure summary of a day's entries:
// latest entry, dominant feelings (most frequent; ties go to the most
// recent), average energy and the union of needs. Records are read as
// visible to the viewer, so Kimiya's private energy/needs only enter
// when the caller merged them under her shareMood consent.
const stampOf = r => String(r.createdAt || '');
const dominantLabelsOf = entries => {
  const stats = new Map();
  for (const entry of entries || []) {
    for (const label of entry.labels || []) {
      const prev = stats.get(label) || { label, count: 0, last: '' };
      prev.count += 1;
      if (stampOf(entry) > prev.last) prev.last = stampOf(entry);
      stats.set(label, prev);
    }
  }
  return [...stats.values()]
    .sort((a, b) => b.count - a.count || b.last.localeCompare(a.last))
    .slice(0, 2)
    .map(item => item.label);
};
const summarizeEntries = entries => {
  const list = [...(entries || [])].sort((a, b) => stampOf(a).localeCompare(stampOf(b)));
  const energies = list.map(r => r.energyLevel).filter(n => n >= 1 && n <= 5);
  const needs = [];
  for (const entry of [...list].reverse()) {
    for (const need of [...(entry.needs || []), entry.wish].filter(Boolean)) {
      if (!needs.includes(need)) needs.push(need);
    }
  }
  return {
    entries: list,
    count: list.length,
    latest: list[list.length - 1] || null,
    dominantLabels: dominantLabelsOf(list),
    avgEnergy: energies.length ? Math.round((energies.reduce((a, b) => a + b, 0) / energies.length) * 10) / 10 : 0,
    needs
  };
};
const summarizeMoodDay = (records, todayKey) => {
  const of = owner => summarizeEntries((records || []).filter(r => {
    if (!r || r.owner !== owner) return false;
    const at = new Date(r.createdAt);
    return Number.isFinite(at.getTime()) && dateKeyOf(at) === todayKey;
  }));
  const Kimia = of('Kimia');
  const Ramin = of('Ramin');
  const both = summarizeEntries([...Kimia.entries, ...Ramin.entries]);
  return { Kimia, Ramin, dominantLabels: both.dominantLabels, avgEnergy: both.avgEnergy, needs: both.needs, count: both.count };
};

// 1.1.0.39 — history grouped by local day, newest day first, each
// partner's records newest first (usually one per day; legacy days may
// hold several and all stay reachable for ⋮ delete / bulk select).
const groupMoodHistory = records => {
  const byDay = new Map();
  for (const record of records || []) {
    if (!record || (record.owner !== 'Kimia' && record.owner !== 'Ramin')) continue;
    const at = new Date(record.createdAt);
    if (!Number.isFinite(at.getTime())) continue;
    const date = dateKeyOf(at);
    if (!byDay.has(date)) byDay.set(date, { date, Kimia: [], Ramin: [] });
    byDay.get(date)[record.owner].push(record);
  }
  const stamp = r => String(r.updatedAt || r.createdAt);
  return [...byDay.values()]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(day => ({
      date: day.date,
      Kimia: day.Kimia.sort((a, b) => stamp(b).localeCompare(stamp(a))),
      Ramin: day.Ramin.sort((a, b) => stamp(b).localeCompare(stamp(a)))
    }));
};

Object.assign(exports, { sharedSkySentence, weekConstellation, groupMoodHistory, dominantLabelsOf, summarizeEntries, summarizeMoodDay, nextMoodSelection })
})
