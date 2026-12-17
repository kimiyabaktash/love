import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { MoreVertical } from 'lucide-react'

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

import { clampMenuPosition } from '../lib/overflow-menu-position'

let openMenuId: string | null = null
const menuListeners = new Set<(id: string | null) => void>()
function claimMenu(id: string | null) {
  openMenuId = id
  menuListeners.forEach((fn) => fn(id))
}

type MenuPos = { left: number; top: number; up: boolean; maxHeight: number }

type Props = {
  id: string
  label: string
  wrapClassName?: string
  buttonClassName?: string
  panelClassName?: string
  iconSize?: number
  onClose?: () => void
  children: (close: () => void) => ReactNode
}

export default function OverflowMenu({
  id, label, wrapClassName = '', buttonClassName = '', panelClassName = '', iconSize = 18, onClose, children,
}: Props) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<MenuPos | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const posRef = useRef<MenuPos | null>(null)

  const close = useCallback(() => {
    setOpen(false)
    if (openMenuId === id) claimMenu(null)
    onClose?.()
  }, [id, onClose])

  const measureAndPlace = useCallback(() => {
    const button = buttonRef.current
    const panel = panelRef.current
    if (!button || !panel) return
    const rect = button.getBoundingClientRect()
    const vv = window.visualViewport
    const viewLeft = vv?.offsetLeft ?? 0
    const viewTop = vv?.offsetTop ?? 0
    const viewWidth = vv?.width ?? window.innerWidth
    const viewHeight = vv?.height ?? window.innerHeight
    const viewBottom = viewTop + viewHeight

    // Reserve the strip occupied by the home heart / bottom navigation.
    // Measure the real toggle when present; fall back to a safe inset.
    let bottomInset = 92
    const heart = document.querySelector<HTMLElement>('.nav-heart-toggle')
    if (heart) {
      const heartRect = heart.getBoundingClientRect()
      if (heartRect.height > 0 && heartRect.top < viewBottom) {
        bottomInset = Math.max(0, viewBottom - heartRect.top + 8)
      }
    }

    // scrollHeight is the natural content height even while maxHeight from
    // a previous placement is constraining the visible box.
    const naturalHeight = Math.max(panel.scrollHeight, panel.offsetHeight)
    const next = clampMenuPosition(
      rect,
      panel.offsetWidth || 230,
      naturalHeight,
      window.innerWidth,
      window.innerHeight,
      { left: viewLeft, top: viewTop, width: viewWidth, height: viewHeight, bottomInset },
    )
    const prev = posRef.current
    if (!prev || prev.left !== next.left || prev.top !== next.top || prev.up !== next.up || prev.maxHeight !== next.maxHeight) {
      posRef.current = next
      setPos(next)
    }
  }, [])

  useEffect(() => {
    const onClaim = (claimed: string | null) => { if (claimed !== id) setOpen(false) }
    menuListeners.add(onClaim)
    return () => { menuListeners.delete(onClaim) }
  }, [id])

  // Place with the measured height before paint, and re-place whenever the
  // content height changes (edit/delete -> recurrence scope, etc.).
  useLayoutEffect(() => {
    if (!open) return
    measureAndPlace()
    const panel = panelRef.current
    if (!panel || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => measureAndPlace())
    observer.observe(panel)
    return () => observer.disconnect()
  })

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null
      if (!target?.closest('[data-overflow-menu="' + id + '"]')) close()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { close(); buttonRef.current?.focus() }
    }
    const onScroll = (event: Event) => {
      const target = event.target as HTMLElement | null
      if (target && panelRef.current?.contains(target)) return
      // Keep the panel glued to its trigger while the page scrolls.
      measureAndPlace()
    }
    const onViewportChange = () => measureAndPlace()
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onViewportChange)
    window.visualViewport?.addEventListener('resize', onViewportChange)
    window.visualViewport?.addEventListener('scroll', onViewportChange)
    panelRef.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus()
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onViewportChange)
      window.visualViewport?.removeEventListener('resize', onViewportChange)
      window.visualViewport?.removeEventListener('scroll', onViewportChange)
    }
  }, [open, id, close, measureAndPlace])

  const toggle = () => {
    if (open) { close(); return }
    const rect = buttonRef.current?.getBoundingClientRect()
    if (rect) {
      // Rough first paint only; the layout effect immediately re-places the
      // panel using its measured height before the user sees it settle.
      const vv = window.visualViewport
      const initial = clampMenuPosition(rect, 230, 112, window.innerWidth, window.innerHeight, {
        left: vv?.offsetLeft ?? 0,
        top: vv?.offsetTop ?? 0,
        width: vv?.width ?? window.innerWidth,
        height: vv?.height ?? window.innerHeight,
      })
      posRef.current = initial
      setPos(initial)
    }
    claimMenu(id)
    setOpen(true)
  }

  return (
    <div className={'overflow-menu-wrap ' + wrapClassName} data-overflow-menu={id}>
      <button
        type="button"
        ref={buttonRef}
        className={'overflow-menu-button ' + buttonClassName}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={(event) => { event.stopPropagation(); toggle() }}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <MoreVertical size={iconSize} />
      </button>
      {open && pos && (
        <div
          ref={panelRef}
          className={'overflow-menu-panel ' + panelClassName + (pos.up ? ' overflow-menu-up' : '')}
          role="menu"
          aria-label={label}
          style={{ left: pos.left, top: pos.top, maxHeight: pos.maxHeight }}
          onClick={(event) => event.stopPropagation()}
        >
          {children(close)}
        </div>
      )}
    </div>
  )
}
