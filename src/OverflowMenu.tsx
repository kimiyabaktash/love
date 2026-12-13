import { useEffect, useRef, useState, type ReactNode } from 'react'
import { MoreVertical } from 'lucide-react'

/* Shared three-dot menu for the whole app (Kimia, 2026-12-14).
 * Root cause of the clipped menus: each section anchored its panel with
 * inset-inline-end/left inside RTL cards, so panels near the physical
 * left edge opened out of the viewport and ancestors with overflow-x
 * clip cut the labels. This component renders one fixed panel clamped
 * inside the viewport, flips upward near the bottom nav, and closes on
 * outside tap, Escape, scroll or resize. Only one menu opens at a time. */

import { clampMenuPosition } from './overflow-menu-position'

let openMenuId: string | null = null
const menuListeners = new Set<(id: string | null) => void>()
function claimMenu(id: string | null) {
  openMenuId = id
  menuListeners.forEach((fn) => fn(id))
}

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
  const [pos, setPos] = useState<{ left: number; top: number; up: boolean } | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)

  const close = () => { setOpen(false); if (openMenuId === id) claimMenu(null); onClose?.() }

  useEffect(() => {
    const onClaim = (claimed: string | null) => { if (claimed !== id) setOpen(false) }
    menuListeners.add(onClaim)
    return () => { menuListeners.delete(onClaim) }
  }, [id])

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
      close()
    }
    const onResize = () => close()
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    panelRef.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus()
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, id])

  const toggle = () => {
    if (open) { close(); return }
    const rect = buttonRef.current?.getBoundingClientRect()
    if (rect) {
      setPos(clampMenuPosition(rect, 230, 240, window.innerWidth, window.innerHeight))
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
          style={{ left: pos.left, top: pos.top }}
          onClick={(event) => event.stopPropagation()}
        >
          {children(close)}
        </div>
      )}
    </div>
  )
}
