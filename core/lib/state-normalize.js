Kimia.define("lib/state-normalize", (exports, get, session) => {
"use strict";
const { albumCoverOf } = get("tabs/memories/album-covers")
const { migrateFalLetters } = get("tabs/home/fal-records")
const { energyLabelOfLevel, energyLevelOfLabel } = get("tabs/mood/mood-unified")
const { DEFAULT_CARE_IDEAS } = get("tabs/calendar/care-support")
const { normalizeMoodOptions } = get("tabs/mood/mood-options")
const { normalizeStickerSheets, normalizeMoodStickerChoices } = get("lib/sticker-sheets")

// Legacy / synced / restored records can contain almost any shape (numbers as
// strings, null entries, objects where text belongs, epoch numbers instead of
// ISO dates...). Rendering must never throw because of one such record, so
// every collection is coerced to its declared shape here while preserving the
// record itself and any extra fields it carries.

const isRec = v => !!v && typeof v === 'object' && !Array.isArray(v);
const safeText = (v, fallback = '') => typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : typeof v === 'boolean' ? String(v) : fallback;
const safeNumber = (v, fallback = 0) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v.replace(/[,\s]/g, '')) : NaN;
  return Number.isFinite(n) ? n : fallback;
};
const safeBool = v => v === true || v === 'true' || v === 1;
const safeInstant = v => {
  if (typeof v === 'number' && Number.isFinite(v)) {
    const d = new Date(v);
    return Number.isFinite(d.getTime()) ? d.toISOString() : '';
  }
  if (typeof v !== 'string' || !v.trim()) return '';
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? d.toISOString() : '';
};
const safeDateKey = v => {
  const s = safeText(v).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return '';
  const d = new Date(s + 'T12:00:00');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) !== '' ? s : '';
};
const safeTime = (v, fallback = '') => {
  const s = safeText(v);
  return /^\d{1,2}:\d{2}/.test(s) ? s.slice(0, 5).padStart(5, '0') : fallback;
};
const ownerOf = x => x.owner === 'Ramin' || x.creator === 'Ramin' || x.userId === 'Ramin' || x.author === 'Ramin' ? 'Ramin' : 'Kimia';
const currencyOf = v => v === 'CAD' || v === 'USD' ? v : 'تومان';
const textArray = v => Array.isArray(v) ? v.map(x => safeText(x)).filter(x => x !== '') : [];
const records = v => Array.isArray(v) ? v.filter(isRec) : [];
const base = (x, i) => ({
  ...x,
  id: safeText(x.id) || 'recovered-' + i,
  createdAt: safeInstant(x.createdAt) || safeInstant(x.date) || ''
});

// ---- Mood catalog: one list, ordered by score (high to low), related feelings together ----

const MOOD_OPTIONS = [{
  emoji: '😍',
  label: 'دلم پر از عشق توئه',
  en: 'My heart is full of your love',
  score: 5
}, {
  emoji: '😄',
  label: 'خوشحال و خندانم',
  en: 'Happy and laughing',
  score: 5
}, {
  emoji: '🤪',
  label: 'شیطون و بازیگوشم',
  en: 'Playful and mischievous',
  score: 5
}, {
  emoji: '✨',
  label: 'ذوق دارم',
  en: 'Excited',
  score: 5
}, {
  emoji: '🤩',
  label: 'سرحال و پرانرژی‌ام',
  en: 'Fresh and full of energy',
  score: 5
}, {
  emoji: '😌',
  label: 'دلم آرومه شکر',
  en: 'My heart is calm, grateful',
  score: 5
}, {
  emoji: '😘',
  label: 'همش تو فکرم هستی',
  en: 'You are always on my mind',
  score: 4
}, {
  emoji: '🥺',
  label: 'دلتنگِ آغوشتم',
  en: 'Missing your hug',
  score: 4
}, {
  emoji: '😊',
  label: 'خوبم',
  en: 'Feeling good',
  score: 4
}, {
  emoji: '🫂',
  label: 'دلم می‌خواد حرف بزنیم',
  en: 'I want us to talk',
  score: 3
}, {
  emoji: '🌱',
  label: 'دارم بهتر می‌شم',
  en: 'Getting better',
  score: 3
}, {
  emoji: '💻',
  label: 'درگیر کارم',
  en: 'Busy with work',
  score: 3
}, {
  emoji: '😴',
  label: 'خسته و خواب‌آلودم',
  en: 'Tired and sleepy',
  score: 2
}, {
  emoji: '😑',
  label: 'یه کم بی‌حوصله‌ام',
  en: 'A little listless',
  score: 2
}, {
  emoji: '🤒',
  label: 'حالم خوب نیست',
  en: 'Not feeling well',
  score: 2
}, {
  emoji: '😢',
  label: 'دلم گرفته',
  en: 'Feeling down',
  score: 1
}, {
  emoji: '🤯',
  label: 'کلافه و استرسی‌ام',
  en: 'Overwhelmed and stressed',
  score: 1
}, {
  emoji: '😠',
  label: 'عصبانی‌ام',
  en: 'Angry',
  score: 1
}];
// Old labels map onto the new wording; no record is dropped.
const LEGACY_MOOD_LABELS = {
  'عاشق و خوشحال': 'دلم پر از عشق توئه',
  'خنده و شیطنت و بازیگوشی': 'شیطون و بازیگوشم',
  'شیطنت و بازیگوشی': 'شیطون و بازیگوشم',
  'خوشحال و خندان و بازیگوشم': 'خوشحال و خندانم',
  'خوشحال و خندان و شیطنت و بازیگوشی': 'خوشحال و خندانم',
  'پرانرژی / ذوق‌زده': 'ذوق دارم',
  'ذوق دارم و پرانرژی‌ام': 'ذوق دارم',
  'آرام / شکرگزار': 'دلم آرومه شکر',
  'دلم آرومه، شکر': 'دلم آرومه شکر',
  'در فکر تو': 'همش تو فکرم هستی',
  'دلتنگ': 'دلتنگِ آغوشتم',
  'نیاز به آغوش / توجه': 'دلتنگِ آغوشتم',
  'خوب و سرحال': 'خوبم',
  'خوبم و سرحالم': 'خوبم',
  'بیا حرف بزنیم': 'دلم می‌خواد حرف بزنیم',
  'در حال بهتر شدن': 'دارم بهتر می‌شم',
  'مشغول / درگیر کار': 'درگیر کارم',
  'خوابم میاد': 'خسته و خواب‌آلودم',
  'خواب‌آلود': 'خسته و خواب‌آلودم',
  'خسته‌ام، انرژی ندارم': 'خسته و خواب‌آلودم',
  'خسته / بی‌حال': 'خسته و خواب‌آلودم',
  'بیمار': 'حالم خوب نیست',
  'ناراحت / غمگین': 'دلم گرفته',
  'کلافه / استرسی': 'کلافه و استرسی‌ام',
  'عصبانی': 'عصبانی‌ام'
};
const canonicalMoodLabel = label => {
  var _LEGACY_MOOD_LABELS$t;
  const text = safeText(label);
  return (_LEGACY_MOOD_LABELS$t = LEGACY_MOOD_LABELS[text]) !== null && _LEGACY_MOOD_LABELS$t !== void 0 ? _LEGACY_MOOD_LABELS$t : text;
};
const moodOptionOf = label => MOOD_OPTIONS.find(o => o.label === canonicalMoodLabel(label));
const moodLabelsOf = value => {
  const raw = isRec(value) ? value : {};
  const listed = Array.isArray(raw.labels) ? raw.labels.map(label => canonicalMoodLabel(label)).filter(Boolean) : [];
  const labels = [...new Set(listed.length ? listed : [canonicalMoodLabel(raw.label)].filter(Boolean))];
  return labels.length ? labels : ['ثبت حال'];
};
const normalizeMoods = value => records(value).map((x, i) => {
  const labels = moodLabelsOf(x);
  const emojis = labels.map(label => {
    var _moodOptionOf;
    return (_moodOptionOf = moodOptionOf(label)) === null || _moodOptionOf === void 0 ? void 0 : _moodOptionOf.emoji;
  }).filter(Boolean);
  return {
    ...base(x, i),
    owner: ownerOf(x),
    creator: ownerOf(x),
    userId: ownerOf(x),
    // Emoji is re-derived from the label catalog, so icon changes
    // (1.0.356.0: 🤩 / 😑) reach old history records too.
    emoji: emojis.length ? emojis.join('') : safeText(x.emoji, '💗') || '💗',
    label: labels.join('، '),
    labels,
    note: safeText(x.note),
    updatedAt: safeInstant(x.updatedAt) || undefined,
    energyLevel: (() => {
      const n = Math.round(safeNumber(x.energyLevel, 0));
      return n >= 1 && n <= 5 ? n : energyLevelOfLabel(x.energy);
    })(),
    energy: safeText(x.energy) || energyLabelOfLevel(Math.round(safeNumber(x.energyLevel, 0))) || undefined,
    needs: textArray(x.needs).length ? textArray(x.needs) : undefined,
    helps: textArray(x.helps).length ? textArray(x.helps) : undefined,
    careFeelings: textArray(x.careFeelings).length ? textArray(x.careFeelings) : undefined,
    wish: safeText(x.wish) || undefined,
    // 1.1.0.32 «آسمان حال ما»: partner marked today's need as done.
    needDoneAt: safeInstant(x.needDoneAt) || undefined,
    needDoneBy: x.needDoneBy === 'Kimia' || x.needDoneBy === 'Ramin' ? x.needDoneBy : undefined
  };
});
const normalizePeriodCycles = value => records(value).map((x, i) => ({
  ...x,
  id: safeText(x.id) || 'recovered-cycle-' + i,
  startDate: safeDateKey(x.startDate),
  endDate: safeDateKey(x.endDate) || safeDateKey(x.startDate),
  pmsDays: Math.min(14, Math.max(0, Math.round(safeNumber(x.pmsDays, 5)))),
  createdAt: safeInstant(x.createdAt)
})).filter(c => c.startDate !== '').sort((a, b) => a.startDate.localeCompare(b.startDate));
const task = (x, i) => ({
  ...base(x, i),
  text: safeText(x.text),
  done: safeBool(x.done),
  ...(x.amount === undefined ? {} : {
    amount: safeNumber(x.amount)
  }),
  ...(x.currency === undefined ? {} : {
    currency: currencyOf(x.currency)
  })
});
function normalizeSyncMeta(v) {
  if (!isRec(v)) return undefined;
  const nested = o => {
    if (!isRec(o)) return undefined;
    const out = {};
    for (const [k, ids] of Object.entries(o)) {
      if (!isRec(ids)) continue;
      out[k] = {};
      for (const [id, t] of Object.entries(ids)) if (Number.isFinite(safeNumber(t, NaN))) out[k][id] = safeNumber(t);
    }
    return out;
  };
  const flat = o => {
    if (!isRec(o)) return undefined;
    const out = {};
    for (const [k, t] of Object.entries(o)) if (Number.isFinite(safeNumber(t, NaN))) out[k] = safeNumber(t);
    return out;
  };
  return {
    modified: nested(v.modified),
    deleted: nested(v.deleted),
    fields: flat(v.fields)
  };
}
function normalizeState(value, fallbackWheel = []) {
  const raw = isRec(value) ? value : {};
  const out = {
    ...raw
  };
  out.moods = normalizeMoods(raw.moods);
  out.dreams = records(raw.dreams).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title),
    done: safeBool(x.done),
    author: ownerOf(x),
    doneAt: safeInstant(x.doneAt) || undefined
  }));
  out.memories = records(raw.memories).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title),
    note: safeText(x.note),
    author: ownerOf(x),
    albumId: safeText(x.albumId) || undefined,
    photos: Array.isArray(x.photos) ? x.photos.filter(y => typeof y === 'string' && y !== '') : []
  }));
  out.deletedAlbumIds = textArray(raw.deletedAlbumIds);
  out.albums = records(raw.albums).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title),
    cover: albumCoverOf(x.cover),
    kind: x.kind === 'seasonal' || x.kind === 'food' ? x.kind : 'album'
  }));
  // Seasonal moments and the love table are registered exactly like every
  // other album (same record shape, edit/delete/cover/sync), seeded once
  // with stable ids and never resurrected after the user deletes them.
  for (const sys of [{
    id: 'album-seasonal',
    title: 'لحظه‌های فصلی',
    cover: 'scene-aurora',
    kind: 'seasonal'
  }, {
    id: 'album-food',
    title: 'سفره‌ی عاشقانه',
    cover: 'scene-haft-seen',
    kind: 'food'
  }]) if (!out.albums.some(a => a.id === sys.id) && !out.deletedAlbumIds.includes(sys.id)) out.albums.push({
    ...sys,
    createdAt: '2026-01-01T00:00:00.000Z'
  });
  out.music = records(raw.music).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title),
    artist: safeText(x.artist),
    mood: safeText(x.mood),
    memory: safeText(x.memory),
    link: safeText(x.link) || undefined,
    lyrics: safeText(x.lyrics).trim() ? safeText(x.lyrics) : undefined,
    sentDate: safeDateKey(x.sentDate) || undefined,
    author: x.author === 'Ramin' || x.author === 'Kimia' ? x.author : undefined,
    favorite: safeBool(x.favorite) || undefined
  }));
  out.events = records(raw.events).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title),
    note: safeText(x.note),
    date: safeDateKey(x.date) || safeInstant(x.startAt).slice(0, 10),
    startAt: safeInstant(x.startAt) || undefined,
    timeZone: safeText(x.timeZone) || undefined
  }));
  out.workEvents = records(raw.workEvents).map((x, i) => ({
    ...base(x, i),
    date: safeDateKey(x.date) || safeInstant(x.startAt).slice(0, 10),
    owner: ownerOf(x),
    startTime: safeTime(x.startTime, '09:00'),
    endTime: safeTime(x.endTime, '10:00'),
    startAt: safeInstant(x.startAt) || undefined,
    endAt: safeInstant(x.endAt) || undefined,
    timeZone: safeText(x.timeZone) || undefined,
    note: safeText(x.note),
    recurrence: isRec(x.recurrence) ? {
      weekdays: (() => {
        const days = [...new Set((Array.isArray(x.recurrence.weekdays) ? x.recurrence.weekdays : []).map(d => Math.round(safeNumber(d, -1))).filter(d => d >= 0 && d <= 6))];
        const start = safeDateKey(x.date) || safeInstant(x.startAt).slice(0, 10);
        return days.length ? days : start ? [new Date(start + 'T12:00:00Z').getUTCDay()] : [];
      })(),
      until: safeDateKey(x.recurrence.until) && safeDateKey(x.recurrence.until) >= (safeDateKey(x.date) || safeInstant(x.startAt).slice(0, 10)) ? safeDateKey(x.recurrence.until) : undefined,
      exceptions: isRec(x.recurrence.exceptions) ? Object.fromEntries(Object.entries(x.recurrence.exceptions).filter(([k, v]) => safeDateKey(k) && isRec(v)).map(([k, v]) => [k, {
        skipped: safeBool(v.skipped) || undefined,
        startTime: safeTime(v.startTime) || undefined,
        endTime: safeTime(v.endTime) || undefined,
        note: safeText(v.note) || undefined,
        movedTo: safeDateKey(v.movedTo) || undefined,
        timeZone: safeText(v.timeZone) || undefined
      }])) : undefined
    } : undefined
  }));
  out.letters = records(raw.letters).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title),
    body: safeText(x.body),
    author: ownerOf(x),
    date: safeDateKey(x.date) || safeInstant(x.writtenAt).slice(0, 10) || safeInstant(x.createdAt).slice(0, 10),
    unlockDate: safeDateKey(x.unlockDate) || undefined,
    writtenAt: safeInstant(x.writtenAt) || undefined,
    unlockAt: safeInstant(x.unlockAt) || undefined,
    photo: safeText(x.photo) || undefined,
    voiceNoteUrl: safeText(x.voiceNoteUrl) || undefined,
    envelopeModel: safeText(x.envelopeModel) || undefined,
    sheetModel: ['rose', 'golomorgh', 'pastel', 'night'].includes(safeText(x.sheetModel)) ? safeText(x.sheetModel) : 'rose',
    signature: safeText(x.signature) || undefined,
    signatureModel: {
      gold: 'gold',
      rose: 'rose',
      wax: 'rose',
      satin: 'rose',
      ribbon: 'rose',
      minimal: 'heart',
      golomorgh: 'golomorgh',
      heart: 'heart',
      blossom: 'blossom'
    }[safeText(x.signatureModel)] || 'rose'
  }));
  out.timeCapsules = records(raw.timeCapsules).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title),
    body: safeText(x.body),
    unlockDate: safeDateKey(x.unlockDate)
  }));
  out.stickerSends = records(raw.stickerSends).map((x, i) => ({
    ...base(x, i),
    stickerId: safeText(x.stickerId),
    caption: safeText(x.caption),
    author: ownerOf(x),
    gift: safeBool(x.gift),
    artId: safeText(x.artId) || undefined,
    owner: x.owner === 'Kimia' || x.owner === 'Ramin' || x.owner === 'both' ? x.owner : undefined,
    background: safeText(x.background) || undefined,
    imageHash: /^[a-f0-9]{64}$/.test(safeText(x.imageHash)) ? safeText(x.imageHash) : undefined,
    imageMime: /^image\/[a-z0-9.+-]+$/.test(safeText(x.imageMime)) ? safeText(x.imageMime) : undefined,
    imageSize: safeNumber(x.imageSize) > 0 ? Math.round(safeNumber(x.imageSize)) : undefined,
    // 1.1.0.46 card sent from a shared sticker sheet: set + cell.
    sheetId: safeText(x.sheetId) || undefined,
    cell: Number.isInteger(x.cell) && x.cell >= 0 && x.cell < 18 ? x.cell : undefined,
    // 1.1.0.51 «فانوس دلتنگی»: new cards arrive sealed on the
    // recipient's home; opening stamps seenAt/seenBy and syncs back.
    // Legacy cards have no lantern flag and stay visible as before.
    lantern: safeBool(x.lantern) || undefined,
    hidden: safeBool(x.hidden) || undefined,
    seenAt: safeInstant(x.seenAt) || undefined,
    seenBy: x.seenBy === 'Kimia' || x.seenBy === 'Ramin' ? x.seenBy : undefined,
    stickerDef: isRec(x.stickerDef) && safeText(x.stickerDef.id) ? {
      id: safeText(x.stickerDef.id),
      owner: x.stickerDef.owner === 'Kimia' || x.stickerDef.owner === 'Ramin' || x.stickerDef.owner === 'both' ? x.stickerDef.owner : 'both',
      category: safeText(x.stickerDef.category) || 'romantic',
      emoji: safeText(x.stickerDef.emoji) || '💗',
      labelFa: safeText(x.stickerDef.labelFa),
      labelEn: safeText(x.stickerDef.labelEn),
      captionFa: safeText(x.stickerDef.captionFa),
      captionEn: safeText(x.stickerDef.captionEn)
    } : undefined
  }));
  out.customLoveCards = records(raw.customLoveCards).map((x, i) => ({
    ...base(x, i),
    owner: x.owner === 'Kimia' || x.owner === 'Ramin' || x.owner === 'both' ? x.owner : 'both',
    mood: safeText(x.mood) || 'heart',
    artId: safeText(x.artId) || undefined,
    captionFa: safeText(x.captionFa),
    captionEn: safeText(x.captionEn) || safeText(x.captionFa),
    background: safeText(x.background) || 'both-love',
    author: ownerOf(x),
    updatedAt: safeInstant(x.updatedAt) || safeInstant(x.createdAt) || new Date(0).toISOString()
  }));
  out.savedCardTexts = records(raw.savedCardTexts).map((x, i) => ({
    ...base(x, i),
    text: safeText(x.text),
    author: ownerOf(x)
  })).filter(x => x.text);
  out.giftOptions = records(raw.giftOptions).map((x, i) => ({
    ...base(x, i),
    emoji: safeText(x.emoji) || undefined,
    labelFa: safeText(x.labelFa) || undefined,
    labelEn: safeText(x.labelEn) || undefined,
    captionFa: safeText(x.captionFa) || undefined,
    captionEn: safeText(x.captionEn) || undefined,
    hidden: safeBool(x.hidden),
    custom: safeBool(x.custom)
  }));
  out.stickerTexts = records(raw.stickerTexts).map((x, i) => ({
    ...base(x, i),
    cardId: safeText(x.cardId),
    captionFa: safeText(x.captionFa) || undefined,
    captionEn: safeText(x.captionEn) || undefined,
    reset: safeBool(x.reset),
    author: ownerOf(x),
    updatedAt: safeInstant(x.updatedAt) || safeInstant(x.createdAt) || new Date(0).toISOString()
  })).filter(x => x.cardId);
  out.relationshipLogs = records(raw.relationshipLogs).map((x, i) => ({
    ...base(x, i),
    feeling: safeText(x.feeling),
    gratitude: safeText(x.gratitude),
    plan: safeText(x.plan)
  }));
  out.disputes = records(raw.disputes).map((x, i) => ({
    ...base(x, i),
    topic: safeText(x.topic),
    kimia: safeText(x.kimia),
    ramin: safeText(x.ramin),
    status: x.status === 'solved' || x.status === 'turns' ? x.status : 'talking'
  }));
  out.wheelItems = records(raw.wheelItems).map((x, i) => ({
    ...x,
    id: safeText(x.id) || 'recovered-wheel-' + i,
    category: x.category === 'decision' ? 'decision' : 'surprise',
    text: safeText(x.text)
  }));
  if (raw.wheelItems === undefined) out.wheelItems = fallbackWheel.filter(item=>!raw.syncMeta?.deleted?.wheelItems?.[item.id]);
  out.quizCustomQuestions = records(raw.quizCustomQuestions).map((x, i) => ({
    ...x,
    id: safeText(x.id) || 'recovered-quiz-' + i,
    packId: safeText(x.packId, 'custom'),
    fa: safeText(x.fa),
    en: safeText(x.en),
    optionsFa: textArray(x.optionsFa),
    optionsEn: textArray(x.optionsEn),
    hidden: safeBool(x.hidden)
  }));
  out.accountExpenses = records(raw.accountExpenses).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title),
    amount: safeNumber(x.amount),
    currency: currencyOf(x.currency),
    date: safeDateKey(x.date) || safeInstant(x.createdAt).slice(0, 10),
    note: safeText(x.note) || undefined,
    sourceType: ['shopping', 'trip', 'trip-task', 'manual'].includes(x.sourceType) ? x.sourceType : 'manual',
    sourceId: safeText(x.sourceId) || safeText(x.id) || 'recovered-' + i,
    sourceLabel: safeText(x.sourceLabel)
  }));
  out.shoppingItems = records(raw.shoppingItems).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title),
    category: safeText(x.category),
    priority: x.priority === 'nice' ? 'nice' : 'necessary',
    price: safeNumber(x.price),
    currency: currencyOf(x.currency),
    note: safeText(x.note),
    bought: safeBool(x.bought)
  }));
  out.trips = records(raw.trips).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title),
    destination: safeText(x.destination),
    dateRange: safeText(x.dateRange),
    sourceDreamId: safeText(x.sourceDreamId) || undefined,
    checklist: records(x.checklist).map(task),
    experiences: records(x.experiences).map(task),
    budget: safeNumber(x.budget),
    currency: currencyOf(x.currency),
    completed: safeBool(x.completed)
  }));
  out.sharedMedia = records(raw.sharedMedia).map((x, i) => ({
    ...base(x, i),
    kind: ['فیلم', 'سریال', 'کتاب'].includes(x.kind) ? x.kind : 'فیلم',
    title: safeText(x.title),
    note: safeText(x.note) || undefined,
    status: ['در نوبت', 'در حال تجربه', 'در حال دیدن یا خواندن', 'تمام‌شده'].includes(x.status) ? x.status : 'در نوبت',
    kimiaRating: Math.min(5, Math.max(0, safeNumber(x.kimiaRating))),
    kimiaNote: safeText(x.kimiaNote),
    raminRating: Math.min(5, Math.max(0, safeNumber(x.raminRating))),
    raminNote: safeText(x.raminNote)
  }));
  if (isRec(raw.careShare)) {
    const c = raw.careShare;
    const log = isRec(c.log) ? {
      date: safeDateKey(c.log.date),
      feelings: textArray(c.log.feelings),
      customFeeling: safeText(c.log.customFeeling).slice(0, 120),
      energy: safeText(c.log.energy),
      helps: textArray(c.log.helps),
      customHelp: safeText(c.log.customHelp).slice(0, 120),
      wish: safeText(c.log.wish),
      needs: textArray(c.log.needs),
      updatedAt: safeInstant(c.log.updatedAt)
    } : undefined;
    out.careShare = {
      shareCycle: safeBool(c.shareCycle),
      shareMood: safeBool(c.shareMood),
      shareHistory: safeBool(c.shareHistory),
      shareOvulation: safeBool(c.shareOvulation),
      ovulationWindows: safeBool(c.shareOvulation) && Array.isArray(c.ovulationWindows) ? c.ovulationWindows.filter(isRec).map(w => ({
        start: safeDateKey(w.start),
        end: safeDateKey(w.end)
      })).filter(w => w.start && w.end) : undefined,
      history: safeBool(c.shareHistory) && Array.isArray(c.history) ? c.history.filter(isRec).map(h => ({
        startDate: safeDateKey(h.startDate),
        endDate: safeDateKey(h.endDate),
        pmsDays: Math.max(0, Math.min(14, Number(h.pmsDays) || 0))
      })).filter(h => h.startDate && h.endDate) : undefined,
      phase: ['approaching-pms', 'pms', 'period'].includes(safeText(c.phase)) ? safeText(c.phase) : 'none',
      predicted: safeBool(c.predicted),
      log: c.shareMood && log ? log : undefined,
      updatedAt: safeInstant(c.updatedAt)
    };
    if (!out.careShare.shareCycle) {
      out.careShare.phase = 'none';
      out.careShare.predicted = false;
    }
  }
  out.dailyTasks = records(raw.dailyTasks).map((x, i) => ({
    ...base(x, i),
    text: safeText(x.text).slice(0, 160),
    owner: x.owner === 'Kimia' || x.owner === 'Ramin' || x.owner === 'both' ? x.owner : 'both',
    date: safeDateKey(x.date) || safeInstant(x.createdAt).slice(0, 10),
    done: safeBool(x.done),
    important: safeBool(x.important) || undefined,
    updatedAt: safeInstant(x.updatedAt) || undefined,
    doneAt: safeInstant(x.doneAt) || undefined
  })).filter(x => x.text && x.date);
  out.mealRecords = records(raw.mealRecords).map((x, i) => ({
    ...base(x, i),
    date: safeDateKey(x.date),
    person: x.person === 'Ramin' ? 'Ramin' : 'Kimia',
    meal: ['breakfast', 'lunch', 'dinner'].includes(x.meal) ? x.meal : 'lunch',
    status: x.status === 'eaten' || x.status === 'skipped' ? x.status : undefined,
    snoozeUntil: safeInstant(x.snoozeUntil) || undefined,
    updatedAt: safeInstant(x.updatedAt) || undefined
  })).filter(x => x.date);
  // Unified fund (1.0.351.0): legacy two-budget session records become
  // expenses in their old category; deposits stay deposits. The old
  // per-session budgetSettings are dropped — nothing else is lost.
  // 1.0.353.0 last-seen presence: keep only valid ISO stamps per person.
  if (raw.presence && typeof raw.presence === 'object') {
    const presence = {};
    for (const person of ['Kimia', 'Ramin']) {
      const v = raw.presence[person];
      if (typeof v === 'string' && Number.isFinite(new Date(v).getTime())) presence[person] = v;
    }
    if (Object.keys(presence).length) out.presence = presence;
  }
  out.budgetEntries = records(raw.budgetEntries).map((x, i) => {
    const legacySession = x.kind === 'session';
    const kind = x.kind === 'saving' || x.kind === 'saving-withdrawal' || x.kind === 'tithe' ? x.kind : x.kind === 'expense' || legacySession ? 'expense' : 'deposit';
    const category = kind === 'expense' ? x.category === 'counseling' || x.category === 'other' ? x.category : x.category === 'language' ? 'language' : x.budget === 'counseling' ? 'counseling' : 'language' : undefined;
    return {
      ...base(x, i),
      kind,
      category,
      categoryLabel: category === 'other' ? safeText(x.categoryLabel).slice(0, 60) || undefined : undefined,
      amount: Math.max(0, safeNumber(x.amount)),
      currency: currencyOf(x.currency),
      date: safeDateKey(x.date) || safeInstant(x.createdAt).slice(0, 10),
      by: x.by === 'Kimia' || x.by === 'Ramin' ? x.by : undefined,
      note: safeText(x.note) || undefined,
      updatedAt: safeInstant(x.updatedAt) || undefined
    };
  }).filter(x => x.amount > 0 && x.date);
  delete out.budgetSettings;
  out.fhsaEntries = records(raw.fhsaEntries).map((x, i) => ({
    ...base(x, i),
    amount: Math.max(0, safeNumber(x.amount)),
    currency: currencyOf(x.currency),
    date: safeDateKey(x.date) || safeInstant(x.createdAt).slice(0, 10),
    note: safeText(x.note) || undefined,
    updatedAt: safeInstant(x.updatedAt) || undefined
  })).filter(x => x.amount > 0 && x.date);
  if (isRec(raw.fhsaGoal)) out.fhsaGoal = {
    goal: Math.max(0, safeNumber(raw.fhsaGoal.goal)),
    currency: currencyOf(raw.fhsaGoal.currency),
    updatedAt: safeInstant(raw.fhsaGoal.updatedAt) || undefined
  };
  delete out.silentMoments; // removed feature (1.0.348.0): old records are ignored safely
  out.longingEnvelopes = records(raw.longingEnvelopes).map((x, i) => ({
    ...base(x, i),
    title: safeText(x.title).slice(0, 120),
    body: safeText(x.body).slice(0, 2000),
    author: ownerOf(x),
    openedAt: safeInstant(x.openedAt) || undefined,
    openedBy: x.openedBy === 'Kimia' || x.openedBy === 'Ramin' ? x.openedBy : undefined
  })).filter(x => x.title && x.body);
  // 1.0.354.0 — «فال امروز ما» lives outside letters: coerce fal records,
  // then migrate legacy fal letters (title «فال حافظ» + known poem) into
  // them, deduped by date+poem. Runs on every normalize, so an old phone
  // re-syncing a fal letter is migrated again instead of resurrecting it
  // inside the mailboxes.
  const falExisting = records(raw.falRecords).map((x, i) => ({
    ...base(x, i),
    date: safeDateKey(x.date),
    poemIndex: Number.isInteger(x.poemIndex) && x.poemIndex >= 0 ? x.poemIndex : undefined,
    poemFa: safeText(x.poemFa),
    poemEn: safeText(x.poemEn) || undefined,
    reflectionFa: safeText(x.reflectionFa) || undefined,
    reflectionEn: safeText(x.reflectionEn) || undefined,
    author: x.author === 'Kimia' || x.author === 'Ramin' ? x.author : undefined
  }));
  const falSplit = migrateFalLetters(out.letters, falExisting);
  out.letters = falSplit.letters;
  out.falRecords = falSplit.falRecords;
  // 1.0.356.0 editable «ایده‌های مهربانانه»: seed defaults once (only when
  // the field never existed); an empty stored list stays empty.
  out.careIdeas = raw.careIdeas === undefined ? DEFAULT_CARE_IDEAS.map(x => ({
    ...x
  })) : records(raw.careIdeas).map((x, i) => ({
    ...base(x, i),
    text: safeText(x.text).slice(0, 200),
    updatedAt: safeInstant(x.updatedAt) || undefined
  })).filter(x => x.text);
  // 1.1.0.36 editable need/help chip options, per person; a stored list
  // (even empty) is kept so deleted presets stay deleted.
  out.moodOptions = normalizeMoodOptions(raw.moodOptions);
  out.supportMessages = records(raw.supportMessages).map((x, i) => ({
    ...base(x, i),
    text: safeText(x.text).slice(0, 300),
    author: 'Ramin'
  })).filter(x => x.text);
  // 1.1.0.32 «آسمان حال ما»: heart-meteor reactions between partners,
  // newest first, capped so the shared state stays small.
  out.moodMeteors = records(raw.moodMeteors).map((x, i) => ({
    ...base(x, i),
    from: x.from === 'Ramin' ? 'Ramin' : 'Kimia',
    to: x.to === 'Ramin' ? 'Ramin' : 'Kimia'
  })).filter(x => x.from !== x.to && x.createdAt)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 20);
  // 1.1.0.32 nightly couple question: one answer per partner per day,
  // latest edit wins on duplicates.
  const nightByKey = new Map();
  for (const [i, x] of records(raw.moodNightAnswers).entries()) {
    const answer = {
      ...base(x, i),
      date: safeDateKey(x.date),
      owner: x.owner === 'Ramin' ? 'Ramin' : 'Kimia',
      text: safeText(x.text).slice(0, 500),
      updatedAt: safeInstant(x.updatedAt) || safeInstant(x.createdAt) || undefined
    };
    if (!answer.date || !answer.text) continue;
    const key = answer.date + ':' + answer.owner;
    const prev = nightByKey.get(key);
    if (!prev || String(prev.updatedAt || '') <= String(answer.updatedAt || '')) nightByKey.set(key, answer);
  }
  out.moodNightAnswers = [...nightByKey.values()].sort((a, b) => b.date.localeCompare(a.date));
  out.mealTimeSettings = records(raw.mealTimeSettings).filter(x => x.id === 'Kimia' || x.id === 'Ramin').map(x => ({
    ...x,
    breakfast: safeTime(x.breakfast, '08:30'),
    lunch: safeTime(x.lunch, '13:00'),
    dinner: safeTime(x.dinner, '20:30'),
    createdAt: safeInstant(x.createdAt),
    updatedAt: safeInstant(x.updatedAt) || undefined
  }));
  for (const k of ['deletedMusicIds', 'deletedEventIds', 'deletedDreamIds', 'deletedMemoryIds', 'deletedAlbumIds']) out[k] = textArray(raw[k]);
  if (isRec(raw.quizResponses)) {
    const quiz = {};
    for (const [pack, questions] of Object.entries(raw.quizResponses)) {
      if (!isRec(questions)) continue;
      quiz[pack] = {};
      for (const [q, answers] of Object.entries(questions)) {
        if (!isRec(answers)) continue;
        quiz[pack][q] = {};
        for (const who of ['Kimia', 'Ramin']) if (answers[who] !== undefined) quiz[pack][q][who] = safeNumber(answers[who]);
      }
    }
    out.quizResponses = quiz;
  } else delete out.quizResponses;
  // 1.1.0.46 shared sticker album + each partner's mood outfit choice.
  // 1.1.0.74 — shared album photo size (small/medium/large).
  out.albumPhotoSize = ['small', 'large'].includes(raw.albumPhotoSize) ? raw.albumPhotoSize : 'medium';
  // 1.1.0.132 — shared chosen album set; unknown/removed sets fall back whole.
  out.albumSet = albumCoverOf(raw.albumSet);
  out.stickerSheets = normalizeStickerSheets(raw.stickerSheets);
  out.moodStickerChoices = normalizeMoodStickerChoices(raw.moodStickerChoices);
  out.syncMeta = normalizeSyncMeta(raw.syncMeta);
  out.lastSyncedAt = safeInstant(raw.lastSyncedAt) || undefined;
  return out;
}

// ---- Mood helpers (pure; unit-tested with malformed fixtures) ----
const localDateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const formatMoodDate = (v, language) => {
  const iso = safeInstant(v);
  if (!iso) return language === 'fa' ? 'بدون تاریخ' : 'No date';
  try {
    return new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-CA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
};
const moodScore = label => {
  var _moodOptionOf$score, _moodOptionOf2;
  return (_moodOptionOf$score = (_moodOptionOf2 = moodOptionOf(label)) === null || _moodOptionOf2 === void 0 ? void 0 : _moodOptionOf2.score) !== null && _moodOptionOf$score !== void 0 ? _moodOptionOf$score : 3;
};
// A check-in can carry several feelings; its score is their average.
// Legacy single-label records are a one-item list, so they keep their score.
const moodRecordScore = record => {
  const labels = moodLabelsOf(record);
  return labels.reduce((sum, label) => sum + moodScore(label), 0) / labels.length;
};
const moodPeriodRange = (view, offset = 0) => {
  const now = new Date();
  if (view === 'day') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    return {
      start,
      end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1)
    };
  }
  if (view === 'week') {
    const back = (now.getDay() + 6) % 7;
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back + offset * 7);
    return {
      start,
      end: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7)
    };
  }
  if (view === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    return {
      start,
      end: new Date(start.getFullYear(), start.getMonth() + 1, 1)
    };
  }
  const start = new Date(now.getFullYear() + offset, 0, 1);
  return {
    start,
    end: new Date(start.getFullYear() + 1, 0, 1)
  };
};
const buildMoodTrend = (value, view) => {
  const list = normalizeMoods(value);
  const range = moodPeriodRange(view);
  const buckets = [];
  const now = new Date();
  if (view === 'day') {
    for (let hour = 0; hour < 24; hour++) buckets.push({
      key: 'h:' + hour,
      label: String(hour).padStart(2, '0')
    });
  } else if (view === 'week') {
    for (let i = 0; i < 7; i++) {
      const d = new Date(range.start);
      d.setDate(d.getDate() + i);
      buckets.push({
        key: 'd:' + localDateKey(d),
        label: new Intl.DateTimeFormat('fa-IR', {
          weekday: 'short'
        }).format(d)
      });
    }
  } else if (view === 'month') {
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    for (let i = 1; i <= days; i++) buckets.push({
      key: 'd:' + localDateKey(new Date(now.getFullYear(), now.getMonth(), i)),
      label: String(i)
    });
  } else {
    for (let i = 0; i < 12; i++) buckets.push({
      key: 'm:' + i,
      label: new Intl.DateTimeFormat('fa-IR', {
        month: 'short'
      }).format(new Date(now.getFullYear(), i, 1))
    });
  }
  // Same rule as the score above the chart: only the latest check-in of each
  // day counts (for the day view, the latest within each hour).
  const latest = new Map();
  for (const item of list) {
    const d = new Date(item.createdAt);
    if (!Number.isFinite(d.getTime()) || d < range.start || d >= range.end) continue;
    const slot = view === 'day' ? 'h:' + d.getHours() : 'd:' + localDateKey(d);
    const key = item.owner + ':' + slot;
    const prev = latest.get(key);
    if (!prev || prev.createdAt < item.createdAt) latest.set(key, item);
  }
  const points = buckets.map(bucket => {
    const scores = {
      Kimia: [],
      Ramin: []
    };
    for (const item of latest.values()) {
      const d = new Date(item.createdAt);
      const key = view === 'day' ? 'h:' + d.getHours() : view === 'year' ? 'm:' + d.getMonth() : 'd:' + localDateKey(d);
      if (key === bucket.key) scores[item.owner === 'Ramin' ? 'Ramin' : 'Kimia'].push((moodRecordScore(item) - 1) * 25);
    }
    const avg = values => values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : null;
    return {
      label: bucket.label,
      kimia: avg(scores.Kimia),
      ramin: avg(scores.Ramin)
    };
  });
  // Only the stretch that actually has data; no empty whole-month frame.
  const first = points.findIndex(pt => pt.kimia !== null || pt.ramin !== null);
  if (first < 0) return [];
  let last = points.length - 1;
  while (last > first && points[last].kimia === null && points[last].ramin === null) last--;
  return points.slice(first, last + 1);
};
const summarizeMoodRange = (value, range) => {
  // 1.1.0.49: every check-in of a day counts; a day scores the average
  // of its entries, then days average together.
  const list = normalizeMoods(value);
  const byDay = new Map();
  for (const item of list) {
    const instant = new Date(item.createdAt);
    if (!Number.isFinite(instant.getTime()) || instant < range.start || instant >= range.end) continue;
    const key = item.owner + ':' + localDateKey(instant);
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key).push(item);
  }
  return ['Kimia', 'Ramin'].map(owner => {
    const days = [...byDay.entries()].filter(([key]) => key.startsWith(owner + ':')).map(([, entries]) => entries);
    const dayScores = days.map(entries => entries.reduce((sum, item) => sum + moodRecordScore(item), 0) / entries.length);
    const average = dayScores.length ? dayScores.reduce((sum, v) => sum + v, 0) / dayScores.length : null;
    return {
      owner,
      days: days.length,
      score: average === null ? null : Math.round((average - 1) * 25)
    };
  });
};

Object.assign(exports, { safeText, safeNumber, safeBool, safeInstant, safeDateKey, MOOD_OPTIONS, canonicalMoodLabel, moodLabelsOf, normalizeMoods, normalizePeriodCycles, normalizeState, localDateKey, formatMoodDate, moodScore, moodRecordScore, moodPeriodRange, buildMoodTrend, summarizeMoodRange })
})
