Kimia.define("components/OverflowMenu", (exports, get, session) => {
"use strict";
const { MoreVertical } = get("icons")

/* Shared three-dot menu for the whole app (Kimia, 2026-12-14).
 * Root cause of the clipped menus: each section anchored its panel with
 * inset-inline-end/left inside RTL cards, so panels near the physical
 * left edge opened out of the viewport and ancestors with overflow-x
 * clip cut the labels. This component renders one fixed panel clamped
 * inside the visual viewport.
 *
 * Root cause of the later "menu floats far above the button" bug: the
 * position math assumed every panel was 240px tall. A two-item menu is
 * only about 110px, so it flipped upward unnecessarily and its top was
 * calculated from the imaginary 240px height. The panel is now measured
 * after render (and whenever its content changes, e.g. the recurrence
 * scope step), anchored with a 6px gap, and only flips upward when the
 * measured panel cannot fit above the home heart / bottom navigation.
 * Scroll and visual-viewport changes re-anchor it instead of leaving it
 * behind. Only one menu opens at a time. */

const { clampMenuPosition } = get("lib/overflow-menu-position")
let openMenuId = null;
const menuListeners = new Set();
function claimMenu(id) {
  openMenuId = id;
  menuListeners.forEach(fn => fn(id));
}
// A button hidden behind the home heart / bottom navigation would get a
// panel squeezed above the heart, far from the button. Scroll it into the
// free area first (instantly, so the panel is placed from the final spot).
function revealAboveHeart(button) {
  const heart = document.querySelector('.nav-heart-toggle');
  if (!button || !heart) return;
  const heartTop = heart.getBoundingClientRect().top;
  const overlap = button.getBoundingClientRect().bottom - (heartTop - 12);
  if (heartTop > 0 && overlap > 0) window.scrollBy({ top: overlap, behavior: 'instant' });
}
// position:fixed is relative to the viewport unless an ancestor has a
// transform/filter/contain (e.g. the slightly rotated album chips); then it
// is relative to that ancestor. Return that ancestor's viewport origin so
// the panel can be shifted back to the intended viewport position.
const topLayer = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;
function fixedOrigin(el) {
  // In the browser's top layer the panel is always relative to the viewport.
  if (topLayer) return { x: 0, y: 0 };
  for (let node = el && el.parentElement; node && node !== document.body; node = node.parentElement) {
    const s = getComputedStyle(node);
    if (s.transform !== 'none' || s.filter !== 'none' || s.perspective !== 'none' || /paint|layout|strict|content/.test(s.contain) || /transform|filter/.test(s.willChange)) {
      const r = node.getBoundingClientRect();
      return { x: r.left + node.clientLeft, y: r.top + node.clientTop };
    }
  }
  return { x: 0, y: 0 };
}
function OverflowMenu({
  id,
  label,
  wrapClassName = '',
  buttonClassName = '',
  panelClassName = '',
  iconSize = 18,
  onClose,
  children
}) {
  const [open, setOpen] = ViewState.state(false);
  const [pos, setPos] = ViewState.state(null);
  const buttonRef = ViewState.ref(null);
  const panelRef = ViewState.ref(null);
  const posRef = ViewState.ref(null);
  const close = ViewState.callback(() => {
    setOpen(false);
    if (openMenuId === id) claimMenu(null);
    onClose === null || onClose === void 0 || onClose();
  }, [id, onClose]);
  const measureAndPlace = ViewState.callback(() => {
    var _vv$offsetLeft, _vv$offsetTop, _vv$width, _vv$height;
    const button = buttonRef.current;
    const panel = panelRef.current;
    if (!button || !panel) return;
    const rect = button.getBoundingClientRect();
    const vv = window.visualViewport;
    const viewLeft = (_vv$offsetLeft = vv === null || vv === void 0 ? void 0 : vv.offsetLeft) !== null && _vv$offsetLeft !== void 0 ? _vv$offsetLeft : 0;
    const viewTop = (_vv$offsetTop = vv === null || vv === void 0 ? void 0 : vv.offsetTop) !== null && _vv$offsetTop !== void 0 ? _vv$offsetTop : 0;
    const viewWidth = (_vv$width = vv === null || vv === void 0 ? void 0 : vv.width) !== null && _vv$width !== void 0 ? _vv$width : window.innerWidth;
    const viewHeight = (_vv$height = vv === null || vv === void 0 ? void 0 : vv.height) !== null && _vv$height !== void 0 ? _vv$height : window.innerHeight;
    const viewBottom = viewTop + viewHeight;

    // Reserve the strip occupied by the home heart / bottom navigation.
    // Measure the real toggle when present; fall back to a safe inset.
    let bottomInset = 92;
    const heart = document.querySelector('.nav-heart-toggle');
    if (heart) {
      const heartRect = heart.getBoundingClientRect();
      if (heartRect.height > 0 && heartRect.top < viewBottom) {
        bottomInset = Math.max(0, viewBottom - heartRect.top + 8);
      }
    }

    // scrollHeight is the natural content height; the stylesheet caps the
    // panel's height, so only the position is set inline.
    const naturalHeight = Math.max(panel.scrollHeight, panel.offsetHeight);
    const next = clampMenuPosition(rect, panel.offsetWidth || 230, naturalHeight, window.innerWidth, window.innerHeight, {
      left: viewLeft,
      top: viewTop,
      width: viewWidth,
      height: viewHeight,
      bottomInset
    });
    const origin = fixedOrigin(panel);
    next.originX = origin.x;
    next.originY = origin.y;
    const prev = posRef.current;
    if (!prev || prev.left !== next.left || prev.top !== next.top || prev.up !== next.up || prev.originX !== next.originX || prev.originY !== next.originY) {
      posRef.current = next;
      setPos(next);
    }
  }, []);
  ViewState.watch(() => {
    const onClaim = claimed => {
      if (claimed !== id) setOpen(false);
    };
    menuListeners.add(onClaim);
    return () => {
      menuListeners.delete(onClaim);
    };
  }, [id]);

  // Place with the measured height before paint, and re-place whenever the
  // content height changes (edit/delete -> recurrence scope, etc.).
  ViewState.watch(() => {
    if (!open) return;
    const shown = panelRef.current;
    // Top layer: nothing in the page (rotated cards, sticky bars, z-index
    // stacks) can be painted above the panel.
    if (topLayer && shown && !shown.matches(':popover-open')) shown.showPopover();
    measureAndPlace();
    const panel = panelRef.current;
    if (!panel || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => measureAndPlace());
    observer.observe(panel);
    return () => observer.disconnect();
  });
  ViewState.watch(() => {
    var _window$visualViewpor, _window$visualViewpor2, _panelRef$current2;
    if (!open) return;
    const onPointer = event => {
      const target = event.target;
      if (!(target !== null && target !== void 0 && target.closest('[data-overflow-menu="' + id + '"]'))) close();
    };
    const onKey = event => {
      if (event.key === 'Escape') {
        var _buttonRef$current;
        close();
        (_buttonRef$current = buttonRef.current) === null || _buttonRef$current === void 0 || _buttonRef$current.focus();
      }
    };
    const onScroll = event => {
      var _panelRef$current;
      const target = event.target;
      if (target && (_panelRef$current = panelRef.current) !== null && _panelRef$current !== void 0 && _panelRef$current.contains(target)) return;
      // Keep the panel glued to its trigger while the page scrolls.
      measureAndPlace();
    };
    const onViewportChange = () => measureAndPlace();
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onViewportChange);
    (_window$visualViewpor = window.visualViewport) === null || _window$visualViewpor === void 0 || _window$visualViewpor.addEventListener('resize', onViewportChange);
    (_window$visualViewpor2 = window.visualViewport) === null || _window$visualViewpor2 === void 0 || _window$visualViewpor2.addEventListener('scroll', onViewportChange);
    (_panelRef$current2 = panelRef.current) === null || _panelRef$current2 === void 0 || (_panelRef$current2 = _panelRef$current2.querySelector('button:not(:disabled)')) === null || _panelRef$current2 === void 0 || _panelRef$current2.focus();
    return () => {
      var _window$visualViewpor3, _window$visualViewpor4;
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onViewportChange);
      (_window$visualViewpor3 = window.visualViewport) === null || _window$visualViewpor3 === void 0 || _window$visualViewpor3.removeEventListener('resize', onViewportChange);
      (_window$visualViewpor4 = window.visualViewport) === null || _window$visualViewpor4 === void 0 || _window$visualViewpor4.removeEventListener('scroll', onViewportChange);
    };
  }, [open, id, close, measureAndPlace]);
  const toggle = () => {
    var _buttonRef$current2;
    if (open) {
      close();
      return;
    }
    revealAboveHeart(buttonRef.current);
    const rect = (_buttonRef$current2 = buttonRef.current) === null || _buttonRef$current2 === void 0 ? void 0 : _buttonRef$current2.getBoundingClientRect();
    if (rect) {
      var _vv$offsetLeft2, _vv$offsetTop2, _vv$width2, _vv$height2;
      // Rough first paint only; the layout effect immediately re-places the
      // panel using its measured height before the user sees it settle.
      const vv = window.visualViewport;
      const initial = clampMenuPosition(rect, 230, 112, window.innerWidth, window.innerHeight, {
        left: (_vv$offsetLeft2 = vv === null || vv === void 0 ? void 0 : vv.offsetLeft) !== null && _vv$offsetLeft2 !== void 0 ? _vv$offsetLeft2 : 0,
        top: (_vv$offsetTop2 = vv === null || vv === void 0 ? void 0 : vv.offsetTop) !== null && _vv$offsetTop2 !== void 0 ? _vv$offsetTop2 : 0,
        width: (_vv$width2 = vv === null || vv === void 0 ? void 0 : vv.width) !== null && _vv$width2 !== void 0 ? _vv$width2 : window.innerWidth,
        height: (_vv$height2 = vv === null || vv === void 0 ? void 0 : vv.height) !== null && _vv$height2 !== void 0 ? _vv$height2 : window.innerHeight
      });
      const origin = fixedOrigin(buttonRef.current);
      initial.originX = origin.x;
      initial.originY = origin.y;
      posRef.current = initial;
      setPos(initial);
    }
    claimMenu(id);
    setOpen(true);
  };
  return Dom.element("div", {
    className: 'overflow-menu-wrap ' + wrapClassName,
    "data-overflow-menu": id,
    children: [Dom.element("button", {
      type: "button",
      ref: buttonRef,
      className: 'overflow-menu-button ' + buttonClassName,
      "aria-haspopup": "menu",
      "aria-expanded": open,
      "aria-label": label,
      onClick: event => {
        event.stopPropagation();
        toggle();
      },
      onPointerDown: event => event.stopPropagation(),
      children: Dom.element(MoreVertical, {
        size: iconSize
      })
    }), open && pos && Dom.element("div", {
      ref: panelRef,
      className: 'overflow-menu-panel ' + panelClassName + (pos.up ? ' overflow-menu-up' : ''),
      role: "menu",
      popover: topLayer ? "manual" : undefined,
      "aria-label": label,
      style: {
        left: pos.left - pos.originX,
        top: pos.top - pos.originY
      },
      onClick: event => event.stopPropagation(),
      children: children(close)
    })]
  });
}

Object.assign(exports, { default: OverflowMenu })
})
