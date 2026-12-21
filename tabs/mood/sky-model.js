Kimia.define("tabs/mood/sky-model", (exports, get, session) => {
"use strict";

// 1.1.0.32 — «آسمان حال ما» pure helpers: the shared sentence under the
// two heart-stars, the week constellation and the nightly couple
// question. No DOM, no storage; the screen passes plain records in.

const MISSING = ['دلتنگِ آغوشتم', 'همش تو فکرم هستی', 'دلم می‌خواد حرف بزنیم'];
const JOY = ['دلم پر از عشق توئه', 'خوشحال و خندانم', 'شیطون و بازیگوشم', 'ذوق دارم', 'سرحال و پرانرژی‌ام'];
const CALM = ['دلم آرومه شکر', 'خوبم', 'دارم بهتر می‌شم'];
const LOW = ['خسته و خواب‌آلودم', 'یه کم بی‌حوصله‌ام', 'حالم خوب نیست', 'دلم گرفته', 'کلافه و استرسی‌ام', 'عصبانی‌ام'];
const hasAny = (labels, group) => (labels || []).some(label => group.includes(label));

// labelsA/labelsB are today's feeling labels per partner (empty when that
// partner has not checked in today). Returns a stable key plus fa/en text.
const sharedSkySentence = (labelsA, labelsB) => {
  const a = labelsA || [], b = labelsB || [];
  if (!a.length && !b.length) return { key: 'empty', fa: 'امشب هنوز ستاره‌ای روشن نشده؛ اولین ستاره آسمان ما را تو روشن کن ✨', en: 'No star is lit yet tonight; light the first star of our sky ✨' };
  if (!a.length || !b.length) return { key: 'waiting', fa: 'یک ستاره روشن است و آسمان ما منتظر ستاره دیگر است ✨', en: 'One star is lit and our sky is waiting for the other ✨' };
  if (hasAny(a, MISSING) && hasAny(b, MISSING)) return { key: 'missing', fa: 'امشب هر دو ستاره دلتنگ هم‌اند', en: 'Tonight both stars miss each other' };
  if (hasAny(a, JOY) && hasAny(b, JOY)) return { key: 'joy', fa: 'امشب هر دو ستاره شادند و آسمان ما شفق گرفته است', en: 'Tonight both stars are joyful and our sky is glowing' };
  if (hasAny(a, LOW) && hasAny(b, LOW)) return { key: 'care', fa: 'امشب هر دو ستاره آرام‌تر می‌تابند؛ مراقب هم باشید', en: 'Tonight both stars shine more softly; take care of each other' };
  if (hasAny(a, LOW) || hasAny(b, LOW)) return { key: 'support', fa: 'امشب یک ستاره کم‌نورتر است و ستاره دیگر مراقبش است', en: 'Tonight one star is dimmer and the other is watching over it' };
  if (hasAny(a, MISSING) || hasAny(b, MISSING)) return { key: 'longing', fa: 'امشب یک ستاره دلتنگ ستاره دیگر است', en: 'Tonight one star longs for the other' };
  if (hasAny(a, CALM) && hasAny(b, CALM)) return { key: 'calm', fa: 'امشب آسمان ما آرام و پرستاره است', en: 'Tonight our sky is calm and full of stars' };
  return { key: 'together', fa: 'امشب دو ستاره کنار هم در آسمان ما می‌درخشند', en: 'Tonight two stars shine side by side in our sky' };
};

// Heart-star size/glow from today's energy (1..5). Unknown energy uses a
// medium star; no check-in today dims it.
const starScale = (energyLevel, checkedInToday) => {
  const level = energyLevel >= 1 && energyLevel <= 5 ? energyLevel : 3;
  return { level, size: 34 + level * 9, glow: 10 + level * 9, dim: !checkedInToday };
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

const NIGHT_QUESTIONS = [
  { fa: 'امروز کی بیشتر بهم فکر کردی؟', en: 'When did you think of me most today?' },
  { fa: 'امروز چه چیزی تو را یاد من انداخت؟', en: 'What reminded you of me today?' },
  { fa: 'اگر الان کنار هم بودیم، اول چه کار می‌کردیم؟', en: 'If we were together right now, what would we do first?' },
  { fa: 'امروز برای کدام لحظه‌مان دلتنگ شدی؟', en: 'Which of our moments did you miss today?' },
  { fa: 'یک آرزوی کوچک برای فردای ما بگو.', en: 'Tell me one small wish for our tomorrow.' },
  { fa: 'امروز چه چیزی حالت را بهتر کرد؟', en: 'What made your day better today?' },
  { fa: 'دوست داری امشب قبل از خواب چه چیزی از من بشنوی؟', en: 'What would you love to hear from me before sleep tonight?' },
  { fa: 'کدام خاطره‌مان امشب بیشتر در ذهنت است؟', en: 'Which of our memories is on your mind tonight?' },
  { fa: 'اگر یک ستاره به نام ما بود، اسمش چه بود؟', en: 'If a star were named after us, what would it be called?' },
  { fa: 'امروز از چه چیزی در من ممنونی؟', en: 'What are you grateful for in me today?' }
];
// Deterministic by calendar date so both phones show the same question.
const nightQuestionOf = dateKey => {
  const seed = String(dateKey).split('').reduce((sum, ch) => sum * 31 + ch.charCodeAt(0), 7);
  return NIGHT_QUESTIONS[Math.abs(seed) % NIGHT_QUESTIONS.length];
};

Object.assign(exports, { sharedSkySentence, starScale, weekConstellation, nightQuestionOf, NIGHT_QUESTIONS })
})
