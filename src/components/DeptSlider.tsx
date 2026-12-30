'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * The home page's department cards. On wider screens it is a plain grid; on phones (see globals.css) the list becomes
 * a row to swipe through one card at a time, with dots that show the place and jump to a card.
 */
export function DeptSlider({ names, children }: { names: string[]; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null)
  const [at, setAt] = useState(0)

  useEffect(() => {
    const el = list.current
    if (!el) return
    const update = () => {
      const [a, b] = el.children as unknown as HTMLElement[]
      const step = b ? b.offsetLeft - a.offsetLeft : 0
      if (step > 0) setAt(Math.min(el.children.length - 1, Math.max(0, Math.round(el.scrollLeft / step))))
    }
    el.addEventListener('scroll', update, { passive: true })
    // Photos of the cards still to come would otherwise load only as they are swiped in
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.querySelectorAll('img').forEach((img) => (img.loading = 'eager'))
        near.disconnect()
      },
      { rootMargin: '400px 0px' },
    )
    near.observe(el)
    return () => {
      el.removeEventListener('scroll', update)
      near.disconnect()
    }
  }, [])

  const go = (i: number) => {
    const el = list.current
    if (!el) return
    const cards = el.children as unknown as HTMLElement[]
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: still ? 'instant' : 'smooth' })
  }

  return (
    <div className="dept-slider">
      <ul ref={list} className="pop-cards">
        {children}
      </ul>
      <div className="dept-dots" role="group" aria-label="Choose a department">
        {names.map((name, i) => (
          <button key={name} type="button" aria-label={name} aria-current={i === at || undefined} onClick={() => go(i)}>
            <span />
          </button>
        ))}
      </div>
    </div>
  )
}
