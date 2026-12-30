'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Icon } from './ui'

/**
 * The menu button and panel used on phones and tablets in place of the row of links.
 * A native modal dialog: it keeps focus inside, closes with Escape and returns focus to the button.
 */
export function MobileMenu({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const close = () => ref.current?.close()

  // Close after moving to another page, and when the window grows to the size that shows the full links
  useEffect(() => {
    ref.current?.close()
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
        onClick={() => {
          ref.current?.showModal()
          setOpen(true)
        }}
      >
        <Icon name="menu" size={30} />
      </button>
      <dialog
        ref={ref}
        className="mobile-menu"
        aria-label={label}
        data-lenis-prevent
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // A tap on the dimmed page, or on any link inside, closes the menu
          if (e.target === e.currentTarget || (e.target as Element).closest('a')) close()
        }}
      >
        <div className="mobile-menu-panel">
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
