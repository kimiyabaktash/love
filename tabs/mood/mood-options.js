Kimia.define("tabs/mood/mood-options", (exports, get, session) => {
"use strict";
const { CARE_HELPS } = get("tabs/calendar/care-support")
const { NEED_OPTIONS } = get("tabs/mood/mood-unified")

// 1.1.0.36 — Kimiya: chip options are hers to edit («امکان ویرایش و
// اضافه کردن یا نوشتن و حذف کردن بده»). Needs + helps lists are stored
// per person in shared data (data.moodOptions[profile]) so they sync and
// survive reload; each partner edits only their own lists. Presets are
// editable/deletable too: a stored list (even empty) is kept as-is, so a
// deleted preset stays deleted; only a never-stored list seeds defaults.
// Feeling/sticker labels stay fixed: they carry emoji + score in the
// catalog (lib/state-normalize MOOD_OPTIONS) used by history and trends.

const MAX_OPTION_LENGTH = 60;
const MAX_OPTIONS = 30;
const cleanOptionText = value => typeof value === 'string' ? value.trim().slice(0, MAX_OPTION_LENGTH) : '';
const cleanOptionList = value => Array.isArray(value)
  ? [...new Set(value.map(cleanOptionText).filter(Boolean))].slice(0, MAX_OPTIONS)
  : null;
const defaultMoodOptions = () => ({
  needs: NEED_OPTIONS.map(option => option.fa),
  helps: [...CARE_HELPS]
});
const normalizeMoodOptions = raw => {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const person = value => {
    const rec = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const defaults = defaultMoodOptions();
    return {
      needs: cleanOptionList(rec.needs) ?? defaults.needs,
      helps: cleanOptionList(rec.helps) ?? defaults.helps,
      updatedAt: typeof rec.updatedAt === 'string' && Number.isFinite(Date.parse(rec.updatedAt)) ? rec.updatedAt : undefined
    };
  };
  return { Kimia: person(source.Kimia), Ramin: person(source.Ramin) };
};

// Pure list operations; each returns { list, error } with error one of
// 'empty' | 'duplicate' | 'missing' | null so the UI can explain gently.
const addMoodOption = (list, text) => {
  const clean = cleanOptionText(text);
  if (!clean) return { list, error: 'empty' };
  if (list.includes(clean)) return { list, error: 'duplicate' };
  return { list: [...list, clean].slice(0, MAX_OPTIONS), error: null };
};
const renameMoodOption = (list, oldText, newText) => {
  const clean = cleanOptionText(newText);
  if (!list.includes(oldText)) return { list, error: 'missing' };
  if (!clean) return { list, error: 'empty' };
  if (clean !== oldText && list.includes(clean)) return { list, error: 'duplicate' };
  return { list: list.map(item => item === oldText ? clean : item), error: null };
};
const deleteMoodOption = (list, text) => list.includes(text)
  ? { list: list.filter(item => item !== text), error: null }
  : { list, error: 'missing' };
// Today's selection follows a rename; a deleted option leaves the
// selection. Historical records are never touched.
const syncOptionSelection = (selection, oldText, newText) => {
  if (!selection.includes(oldText)) return selection;
  if (!newText) return selection.filter(item => item !== oldText);
  return [...new Set(selection.map(item => item === oldText ? newText : item))];
};

Object.assign(exports, {
  MAX_OPTION_LENGTH, MAX_OPTIONS, cleanOptionText, cleanOptionList,
  defaultMoodOptions, normalizeMoodOptions,
  addMoodOption, renameMoodOption, deleteMoodOption, syncOptionSelection
})
})
