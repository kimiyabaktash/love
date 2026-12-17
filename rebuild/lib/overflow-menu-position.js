Kimia.define("lib/overflow-menu-position", (exports, get, session) => {
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.clampMenuPosition = clampMenuPosition;
/* Viewport clamping for the shared three-dot menu panel.
 *
 * The panel is anchored to its trigger with a small gap. Callers must pass
 * the panel's measured height: assuming a tall fixed height made short
 * two-item menus flip upward far away from their button. The bottom inset
 * reserves room for the home heart / bottom navigation, so the menu only
 * flips upward when it genuinely cannot fit below the trigger. */

function clampMenuPosition(rect, menuWidth, menuHeight, viewportWidth, viewportHeight, viewport = {}) {
  var _viewport$left, _viewport$top, _viewport$width, _viewport$height, _viewport$bottomInset;
  const margin = 12;
  const gap = 6;
  const viewLeft = (_viewport$left = viewport.left) !== null && _viewport$left !== void 0 ? _viewport$left : 0;
  const viewTop = (_viewport$top = viewport.top) !== null && _viewport$top !== void 0 ? _viewport$top : 0;
  const viewWidth = (_viewport$width = viewport.width) !== null && _viewport$width !== void 0 ? _viewport$width : viewportWidth;
  const viewHeight = (_viewport$height = viewport.height) !== null && _viewport$height !== void 0 ? _viewport$height : viewportHeight;
  const bottomInset = Math.max(0, (_viewport$bottomInset = viewport.bottomInset) !== null && _viewport$bottomInset !== void 0 ? _viewport$bottomInset : 92);
  const width = Math.min(menuWidth, Math.max(0, viewWidth - margin * 2));
  // Trigger on the left half: open rightward into the page.
  // Trigger on the right half: align the panel's right edge to it.
  const preferred = rect.left + width <= viewLeft + viewWidth - margin ? rect.left : rect.right - width;
  const left = Math.max(viewLeft + margin, Math.min(preferred, viewLeft + viewWidth - width - margin));
  const safeTop = viewTop + margin;
  const safeBottom = viewTop + viewHeight - bottomInset;
  const belowTop = rect.bottom + gap;
  const aboveBottom = rect.top - gap;
  const spaceBelow = Math.max(0, safeBottom - belowTop);
  const spaceAbove = Math.max(0, aboveBottom - safeTop);
  let up;
  let top;
  let maxHeight;
  if (menuHeight <= spaceBelow) {
    up = false;
    top = belowTop;
    maxHeight = menuHeight;
  } else if (menuHeight <= spaceAbove) {
    up = true;
    top = aboveBottom - menuHeight;
    maxHeight = menuHeight;
  } else {
    // Neither side can show the whole panel: use the roomier side, keep the
    // panel edge next to the trigger, and let the panel scroll internally.
    up = spaceAbove > spaceBelow;
    maxHeight = Math.max(0, up ? spaceAbove : spaceBelow);
    top = up ? aboveBottom - maxHeight : belowTop;
  }
  const clampedTop = Math.max(safeTop, Math.min(top, Math.max(safeTop, safeBottom - maxHeight)));
  return {
    left,
    top: clampedTop,
    up,
    maxHeight
  };
}

})
