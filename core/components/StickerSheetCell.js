Kimia.define("components/StickerSheetCell", (exports, get, session) => {
"use strict";

// One sticker cropped from a sheet with pure CSS: the sheet image is
// the background, scaled to the sheet's own grid (3×6 for uploaded
// sets, 4×4 / 6×3 for the built-in Ramin sets) and positioned on the
// cell. The same image is reused by every cell, so the browser
// decodes the sheet once and scrolling stays light. Built-in sets
// carry artwork instead of a stored data URL: their CSS variable is
// filled on first use (lib/sticker-sheets loadStickerArt).
const { cellPosition, loadStickerArt } = get("lib/sticker-sheets")

function StickerSheetCell({ sheet, cell, className = '', label = '' }) {
  if (!sheet || (!sheet.image && !sheet.art)) return null;
  if (sheet.art) loadStickerArt(sheet.art);
  const pos = cellPosition(cell, sheet);
  return Dom.element("span", {
    className: "sticker-sheet-cell " + className,
    role: label ? "img" : undefined,
    "aria-label": label || undefined,
    "aria-hidden": label ? undefined : "true",
    style: {
      backgroundImage: sheet.art ? 'var(--sticker-' + sheet.art + ')' : 'url("' + sheet.image + '")',
      backgroundSize: pos.backgroundSize,
      backgroundPosition: pos.backgroundPosition
    }
  });
}

Object.assign(exports, { default: StickerSheetCell })
})
