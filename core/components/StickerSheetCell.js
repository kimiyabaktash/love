Kimia.define("components/StickerSheetCell", (exports, get, session) => {
"use strict";

// One sticker cropped from a shared 3×6 sheet with pure CSS: the sheet
// image is the background, scaled to 300%×600% and positioned on the
// cell. The same data URL is reused by every cell, so the browser
// decodes the sheet once and scrolling stays light.
const { cellPosition } = get("lib/sticker-sheets")

function StickerSheetCell({ sheet, cell, className = '', label = '' }) {
  if (!sheet || !sheet.image) return null;
  const pos = cellPosition(cell);
  return Dom.element("span", {
    className: "sticker-sheet-cell " + className,
    role: label ? "img" : undefined,
    "aria-label": label || undefined,
    "aria-hidden": label ? undefined : "true",
    style: {
      backgroundImage: 'url("' + sheet.image + '")',
      backgroundSize: pos.backgroundSize,
      backgroundPosition: pos.backgroundPosition
    }
  });
}

Object.assign(exports, { default: StickerSheetCell })
})
