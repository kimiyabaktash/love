Kimia.define("tabs/mood/sky-model", (exports, get, session) => {
"use strict";

// «قطار دلتنگی ما» pure helpers: the shared sentence for today's two
// tickets and the week constellation. No DOM, no storage; the screen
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
  if (!a.length && !b.length) return { key: 'empty', fa: 'قطار امروز هنوز حرکت نکرده؛ اولین بلیت حال ما را تو بگیر 🚂', en: 'Today’s train has not left yet; take the first ticket of our hearts 🚂' };
  if (!a.length || !b.length) return { key: 'waiting', fa: 'یک نفر سوار قطار شده و قطار ما منتظر نفر دیگر است ✨', en: 'One of you is on board; our train is waiting for the other ✨' };
  if (hasAny(a, MISSING) && hasAny(b, MISSING)) return { key: 'missing', fa: 'امروز هر دو نفر در قطار دلتنگی‌اند', en: 'Today both of you are riding the longing train' };
  if (hasAny(a, JOY) && hasAny(b, JOY)) return { key: 'joy', fa: 'امروز هر دو نفر شادند و قطار ما پر از نور است', en: 'Today both of you are joyful and our train is full of light' };
  if (hasAny(a, LOW) && hasAny(b, LOW)) return { key: 'care', fa: 'امروز هر دو نفر آرام‌ترند؛ در مسیر مراقب هم باشید', en: 'Today both of you are softer; take care of each other on the way' };
  if (hasAny(a, LOW) || hasAny(b, LOW)) return { key: 'support', fa: 'امروز یک نفر خسته‌تر است و نفر دیگر مراقبش است', en: 'Today one of you is more tired and the other is watching over them' };
  if (hasAny(a, MISSING) || hasAny(b, MISSING)) return { key: 'longing', fa: 'امروز یک نفر دلتنگ نفر دیگر است', en: 'Today one of you longs for the other' };
  if (hasAny(a, CALM) && hasAny(b, CALM)) return { key: 'calm', fa: 'امروز مسیر ما آرام و دلنشین است', en: 'Today our journey is calm and lovely' };
  return { key: 'together', fa: 'امروز دو نفر کنار هم در قطار دل ما می‌درخشند', en: 'Today two hearts shine side by side on our train' };
};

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
  const latest = new Map();
  for (const record of records || []) {
    const at = new Date(record.createdAt);
    if (!Number.isFinite(at.getTime())) continue;
    const key = record.owner + ':' + dateKeyOf(at);
    const prev = latest.get(key);
    if (!prev || String(prev.createdAt) < String(record.createdAt)) latest.set(key, record);
  }
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const date = shiftKey(todayKey, -i);
    const per = {};
    for (const owner of ['Kimia', 'Ramin']) {
      const record = latest.get(owner + ':' + date);
      if (!record) continue;
      const energy = record.energyLevel >= 1 && record.energyLevel <= 5 ? record.energyLevel : 3;
      per[owner] = energy + (typeof scoreOf === 'function' ? scoreOf(record) : 3);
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

Object.assign(exports, { sharedSkySentence, weekConstellation })
})
