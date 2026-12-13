/* Viewport clamping for the shared three-dot menu panel. */
export function clampMenuPosition(
  rect: { left: number; right: number; top: number; bottom: number },
  menuWidth: number,
  menuHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): { left: number; top: number; up: boolean } {
  const margin = 12
  const width = Math.min(menuWidth, viewportWidth - margin * 2)
  // Trigger on the left half: open rightward into the page.
  // Trigger on the right half: align the panel's right edge to it.
  const preferred = rect.left + width <= viewportWidth - margin
    ? rect.left
    : rect.right - width
  const left = Math.max(margin, Math.min(preferred, viewportWidth - width - margin))
  const spaceBelow = viewportHeight - rect.bottom
  const up = spaceBelow < menuHeight + 90 && rect.top > menuHeight + margin
  const top = up
    ? Math.max(margin, rect.top - menuHeight - 6)
    : Math.min(rect.bottom + 6, viewportHeight - menuHeight - margin)
  return { left, top: Math.max(margin, top), up }
}

