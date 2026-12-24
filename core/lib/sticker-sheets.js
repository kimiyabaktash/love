Kimia.define("lib/sticker-sheets", (exports, get, session) => {
"use strict";

// 1.1.0.46 — shared sticker album (Kimiya: like the memories album, no
// private vault, no pack import per phone). One sheet image (3 columns ×
// 6 rows = 18 stickers) is stored once in the shared couple state, the
// same way memory photos are (data URL in the encrypted synced state);
// every sticker is just a CSS crop of its cell.
// 1.1.0.133 — a sheet may carry its own grid (cols × rows): Kimiya's
// blue Ramin set for gift cards is 4×4 = 16 romantic stickers and her
// red Ramin set is 6×3 = 18, already in the app's 18-feeling order.
// Both ship inside the app like her envelope/album artwork (base64
// text, fetched only when a sticker is actually shown), so they reach
// both phones with the update and never enter the synced state.

const SHEET_COLS = 3;
const SHEET_ROWS = 6;
const SHEET_CELLS = SHEET_COLS * SHEET_ROWS;
const gridPart = (v, fallback) =>
  Number.isInteger(v) && v >= 1 && v <= 8 ? v : fallback;
const sheetGrid = sheet => ({
  cols: gridPart(sheet && sheet.cols, SHEET_COLS),
  rows: gridPart(sheet && sheet.rows, SHEET_ROWS)
});
const sheetCells = sheet => {
  const { cols, rows } = sheetGrid(sheet);
  return cols * rows;
};
const isRec = v => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
const instant = v => {
  const d = new Date(v);
  return typeof v === 'string' && Number.isFinite(d.getTime()) ? d.toISOString() : '';
};
// Only inline images the backup/sync layer already understands; anything
// else (remote URLs, scripts) is dropped so a record can never point the
// couple's album at an outside file.
const sheetImage = v => typeof v === 'string' && /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length <= 2400000 ? v : '';

const normalizeStickerSheet = (x, i) => {
  if (!isRec(x)) return null;
  const image = sheetImage(x.image);
  if (!image) return null;
  return {
    id: text(x.id, 120) || 'recovered-sheet-' + i,
    owner: x.owner === 'Ramin' ? 'Ramin' : 'Kimia',
    kind: x.kind === 'romantic' ? 'romantic' : 'mood',
    name: text(x.name, 60).trim() || 'ست استیکر',
    image,
    cols: gridPart(x.cols, SHEET_COLS),
    rows: gridPart(x.rows, SHEET_ROWS),
    createdAt: instant(x.createdAt),
    updatedAt: instant(x.updatedAt) || undefined
  };
};
const normalizeStickerSheets = value => {
  const seen = new Set();
  return (Array.isArray(value) ? value : [])
    .map(normalizeStickerSheet)
    .filter(sheet => sheet && !seen.has(sheet.id) && seen.add(sheet.id));
};

// Each partner's chosen mood outfit, one record per person so the
// generic record merge keeps both choices.
const normalizeMoodStickerChoices = value => (Array.isArray(value) ? value : [])
  .filter(isRec)
  .filter(x => x.id === 'Kimia' || x.id === 'Ramin')
  .map(x => ({
    id: x.id,
    sheetId: text(x.sheetId, 120) || undefined,
    createdAt: instant(x.createdAt),
    updatedAt: instant(x.updatedAt) || undefined
  }));

const moodSheetsOf = (sheets, owner) => (sheets || []).filter(s => s.owner === owner && s.kind === 'mood');
// The chosen outfit when it still exists, otherwise the first mood set
// the partner added; null means "no set yet" and callers keep the emoji.
const pickMoodSheet = (sheets, choices, owner) => {
  const own = moodSheetsOf(sheets, owner);
  if (!own.length) return null;
  const chosenId = (choices || []).find(c => c.id === owner)?.sheetId;
  return own.find(s => s.id === chosenId) || own[0];
};

// Sheet cells are left-to-right, row by row, in exactly the app's
// 18-feeling order (MOOD_OPTIONS), so feeling i is cell i.
const cellOfFeeling = index => Number.isInteger(index) && index >= 0 && index < SHEET_CELLS ? index : -1;
const cellPosition = (cell, sheet) => {
  const { cols, rows } = sheetGrid(sheet);
  const safe = Math.min(cols * rows - 1, Math.max(0, Math.round(Number(cell) || 0)));
  const col = safe % cols, row = Math.floor(safe / cols);
  return {
    col, row,
    backgroundSize: (cols * 100) + '% ' + (rows * 100) + '%',
    backgroundPosition: (cols > 1 ? col / (cols - 1) * 100 : 0) + '% ' +
      (rows > 1 ? row / (rows - 1) * 100 : 0) + '%'
  };
};

// 1.1.0.55 — set numbering is per owner (Kimiya): Kimiya's sets are
// «ست ۱ کیمیا، ست ۲ کیمیا…» and Ramin's start again from ۱. The
// number is display-only, derived from each owner's creation order,
// so deleting a set renumbers the rest and stored ids never change.
const sheetsByCreation = sheets => (sheets || [])
  .map((sheet, index) => ({ sheet, index }))
  .sort((a, b) =>
    String(a.sheet.createdAt || '').localeCompare(String(b.sheet.createdAt || '')) ||
    a.index - b.index)
  .map(entry => entry.sheet);
const ownSheetsInOrder = (sheets, owner) =>
  sheetsByCreation(sheets).filter(sheet => sheet.owner === owner);
// 1.1.0.56 — Kimiya: «ست استیکرهای رامین از ست استیکرهای من جدا
// باشه». Sets are always shown in two separate owner sections
// («ست‌های کیمیا» / «ست‌های رامین»), never one mixed list. Both
// groups are always returned (empty included) so each section can
// show its own gentle empty state; the album stays shared — both
// partners see and can use both sections. Input order is kept
// inside each group, so callers choose their own ordering first.
const groupSheetsByOwner = sheets => ['Kimia', 'Ramin'].map(owner => ({
  owner,
  sheets: (sheets || []).filter(sheet => sheet.owner === owner)
}));
const sheetNumber = (sheets, sheet) => {
  if (!sheet) return 0;
  const own = ownSheetsInOrder(sheets, sheet.owner);
  const at = own.findIndex(item => item.id === sheet.id);
  return at < 0 ? own.length + 1 : at + 1;
};
// 1.1.0.58 — Kimiya: «فقط شماره بزنه اینا چیه نوشته». A set's
// display label is only its number («ست ۱», «ست ۲»…): no owner
// name (the «ست‌های کیمیا» / «ست‌های رامین» section header already
// says whose it is), no generic auto name («ست تازه ۵») and no
// outfit name. Numbering stays per owner; the stored name and its
// ⋮ edit are untouched — this is display only, everywhere the
// label appears (Settings rows, love-card set chips, mood outfit
// chips).
const sheetDisplayName = (sheets, sheet, ownerName, language) => {
  const number = sheetNumber(sheets, sheet);
  return language === 'fa'
    ? 'ست ' + number.toLocaleString('fa-IR')
    : 'Set ' + number;
};

// Smart defaults for the one-page add flow: the uploader's own sets,
// mood kind, and a ready name counted within that owner's sets, so
// most sheets need only a glance.
const defaultSheetMeta = (index, profile, ownerExistingCount = 0) => ({
  owner: profile === 'Ramin' ? 'Ramin' : 'Kimia',
  kind: 'mood',
  name: 'لباس تازه ' + (ownerExistingCount + index + 1).toLocaleString('fa-IR')
});

// 1.1.0.133 — Kimiya sent two Ramin sheets and asked for them in the
// app, the blue one for gift cards («ست آبی برای کارت هدیه اضافه
// بشه»): blue 4×4 romantic, red 6×3 feelings in MOOD_OPTIONS order.
// They are built in (artwork files, not synced records), merged into
// every list the views read, and numbered after Ramin's own set.
// Settings shows them without edit/delete; removing one is a code
// change, like her envelope and album models.
const BUILTIN_STICKER_SHEETS = [
  {
    id: 'builtin-ramin-blue', owner: 'Ramin', kind: 'romantic',
    name: 'آبی کارت هدیه', art: 'ramin-blue', cols: 4, rows: 4,
    builtin: true, createdAt: '2026-12-24T19:05:00.000Z'
  },
  {
    id: 'builtin-ramin-red', owner: 'Ramin', kind: 'mood',
    name: 'قرمز حس‌ها', art: 'ramin-red', cols: 6, rows: 3,
    builtin: true, createdAt: '2026-12-24T19:05:01.000Z'
  },
  // 1.1.0.134 — yellow-polo sheet made from Ramin's photo at
  // Kimiya's request («استیکر بساز»), approved by her for the app.
  {
    id: 'builtin-ramin-yellow', owner: 'Ramin', kind: 'mood',
    name: 'زرد حس‌ها', art: 'ramin-yellow', cols: 6, rows: 3,
    builtin: true, createdAt: '2026-12-24T19:10:00.000Z'
  },
  // 1.1.0.135 — blue-puffer feelings sheet Kimiya sent («اینم بزار»).
  {
    id: 'builtin-ramin-blue-mood', owner: 'Ramin', kind: 'mood',
    name: 'آبی حس‌ها', art: 'ramin-blue-mood', cols: 6, rows: 3,
    builtin: true, createdAt: '2026-12-24T19:12:00.000Z'
  },
  // 1.1.0.136 — striped-polo sheets made from Ramin's photos, both
  // approved by Kimiya («هر دو رو به اپ اضافه کن»).
  {
    id: 'builtin-ramin-striped', owner: 'Ramin', kind: 'mood',
    name: 'راه‌راه حس‌ها', art: 'ramin-striped', cols: 6, rows: 3,
    builtin: true, createdAt: '2026-12-24T19:24:00.000Z'
  },
  {
    id: 'builtin-ramin-striped-romantic', owner: 'Ramin', kind: 'romantic',
    name: 'راه‌راه عاشقانه', art: 'ramin-striped-romantic', cols: 4, rows: 4,
    builtin: true, createdAt: '2026-12-24T19:25:00.000Z'
  }
];
const withBuiltinSheets = sheets => {
  const stored = Array.isArray(sheets) ? sheets : [];
  const ids = new Set(stored.map(sheet => sheet && sheet.id));
  return [...stored, ...BUILTIN_STICKER_SHEETS.filter(sheet => !ids.has(sheet.id))];
};
// Built-in artwork ships as base64 text like the letter sheets
// (binary cannot ride the snapshot publish path); fetch it only when
// a sticker from that set is first shown, decode into its CSS
// variable, and let every cell of the set light up together.
const loadingArt = new Set();
const loadStickerArt = art => {
  if (!/^[a-z-]+$/.test(art || '') || loadingArt.has(art)) return;
  if (typeof document === 'undefined' || typeof fetch === 'undefined') return;
  loadingArt.add(art);
  fetch('./core/public/assets/sticker-' + art + '.webp.b64.txt', { cache: 'force-cache' })
    .then(r => r.ok ? r.text() : Promise.reject(new Error(r.status)))
    .then(text => {
      const bin = atob(text.trim());
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }));
      document.documentElement.style.setProperty('--sticker-' + art, 'url("' + url + '")');
    })
    .catch(() => { loadingArt.delete(art); });
};

Object.assign(exports, {
  SHEET_COLS, SHEET_ROWS, SHEET_CELLS,
  normalizeStickerSheets, normalizeMoodStickerChoices,
  moodSheetsOf, pickMoodSheet, cellOfFeeling, cellPosition, defaultSheetMeta,
  sheetsByCreation, ownSheetsInOrder, groupSheetsByOwner, sheetNumber, sheetDisplayName,
  sheetGrid, sheetCells, BUILTIN_STICKER_SHEETS, withBuiltinSheets, loadStickerArt
})
})
