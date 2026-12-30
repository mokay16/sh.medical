'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Icon } from './ui'

/** Longer than the slide-out in globals.css, in case the browser never reports the transition ending. */
const CLOSE_FALLBACK = 400

/**
 * The menu button and side panel used on phones and tablets in place of the row of links.
 * `data-shown` drives the slide: it is set just after opening, and removed before the dialog really closes.
 * A native modal dialog: it keeps focus inside, closes with Escape and returns focus to the button.
 */
export function MobileMenu({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const show = () => {
    const el = ref.current
    if (!el) return
    clearTimeout(timer.current)
    if (!el.open) el.showModal()
    void el.offsetWidth // start from the off-screen position, so the slide in is animated
    el.dataset.shown = 'true'
    setOpen(true)
  }
  const close = () => {
    const el = ref.current
    if (!el?.open) return
    delete el.dataset.shown
    clearTimeout(timer.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) el.close()
    else timer.current = setTimeout(() => el.close(), CLOSE_FALLBACK)
  }

  // Close after moving to another page, and when the window grows to the size that shows the full links
  useEffect(() => {
    close()
  }, [pathname])
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 961px)')
    const onChange = () => wide.matches && ref.current?.close()
    wide.addEventListener('change', onChange)
    return () => wide.removeEventListener('change', onChange)
  }, [])

  return (
    <>
      <button
        type="button"
        className="menu-toggle"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
      >
        <Icon name="menu" size={30} />
      </button>
      <dialog
        ref={ref}
        className="mobile-menu"
        aria-label={label}
        data-lenis-prevent
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
        onClose={(e) => {
          // This event arrives a moment late; ignore it if the menu has already been opened again
          if (e.currentTarget.open) return
          clearTimeout(timer.current)
          delete e.currentTarget.dataset.shown
          setOpen(false)
        }}
        onClick={(e) => {
          // A tap on the dimmed page, or on any link inside, closes the menu
          if (e.target === e.currentTarget || (e.target as Element).closest('a')) close()
        }}
      >
        <div
          className="mobile-menu-panel"
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget && ref.current?.open && !ref.current.dataset.shown) ref.current.close()
          }}
        >
          <div className="mobile-menu-top">
            <p>Menu</p>
            <button type="button" className="mobile-menu-close" aria-label="Close menu" onClick={close}>
              <Icon name="close" size={28} />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  )
}
