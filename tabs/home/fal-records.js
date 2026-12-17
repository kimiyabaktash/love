Kimia.define("tabs/home/fal-records", (exports, get, session) => {
"use strict";
// 1.0.354.0 — «فال امروز ما» records, kept OUT of letters at Kimiya's
// request («داخل نامه نره»). Before this version the home fal card saved
// the day's poem as a letter titled «فال حافظ» / "Hafez fortune"; those
// legacy letters migrate here during normalization, deduped by
// date+poem, so nothing is lost and no fal stays inside the mailboxes.
// A record's id is deterministic (fal-<date>-<poemIndex>) so both phones
// recording the same day merge into one record instead of duplicating.
const { HAFEZ_FALS } = get("poems")
const falRecordId = (date, poemIndex) => `fal-${date}-${poemIndex}`;
const makeFalRecord = (date, poemIndex, author, createdAt) => {
  const poem = HAFEZ_FALS[poemIndex];
  return {
    id: falRecordId(date, poemIndex),
    date,
    poemIndex,
    poemFa: poem.fa,
    poemEn: poem.en,
    reflectionFa: poem.reflectionFa,
    reflectionEn: poem.reflectionEn,
    author,
    createdAt
  };
};
const falKey = r => r.date + '|' + (r.poemIndex !== undefined ? 'i' + r.poemIndex : r.poemFa.trim());

/** One record per date+poem (earliest kept), newest day first. */
function dedupeFalRecords(records) {
  const byKey = new Map();
  for (const r of records) {
    if (!r.date || !r.poemFa.trim()) continue;
    const key = falKey(r);
    const prev = byKey.get(key);
    if (!prev || r.createdAt && (!prev.createdAt || r.createdAt < prev.createdAt)) byKey.set(key, r);
  }
  return [...byKey.values()].sort((a, b) => {
    var _b$createdAt, _a$createdAt;
    return b.date.localeCompare(a.date) || ((_b$createdAt = b.createdAt) !== null && _b$createdAt !== void 0 ? _b$createdAt : '').localeCompare((_a$createdAt = a.createdAt) !== null && _a$createdAt !== void 0 ? _a$createdAt : '');
  });
}

/**
 * A legacy letter is a saved fal only when its title is exactly the old
 * save-button title AND its body starts with a known fal poem — a
 * personal letter that merely mentions Hafez stays a letter.
 */
function falRecordFromLetter(letter) {
  var _letter$title, _letter$body;
  const title = ((_letter$title = letter.title) !== null && _letter$title !== void 0 ? _letter$title : '').trim();
  if (title !== 'فال حافظ' && title !== 'Hafez fortune') return null;
  const body = ((_letter$body = letter.body) !== null && _letter$body !== void 0 ? _letter$body : '').trim();
  const poemIndex = HAFEZ_FALS.findIndex(p => body.startsWith(p.fa) || body.startsWith(p.en));
  if (poemIndex < 0) return null;
  const date = (letter.date || letter.createdAt || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return makeFalRecord(date, poemIndex, letter.author === 'Ramin' ? 'Ramin' : 'Kimia', letter.createdAt || date + 'T12:00:00.000Z');
}

/** Split letters into kept letters + migrated fal records (merged/deduped). */
function migrateFalLetters(letters, existing) {
  const kept = [];
  const migrated = [];
  for (const letter of letters) {
    const fal = falRecordFromLetter(letter);
    if (fal) migrated.push(fal);else kept.push(letter);
  }
  return {
    letters: kept,
    falRecords: dedupeFalRecords([...existing, ...migrated])
  };
}

Object.assign(exports, { falRecordId, makeFalRecord, dedupeFalRecords, falRecordFromLetter, migrateFalLetters })
})
