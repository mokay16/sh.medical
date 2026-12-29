'use client'

import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Icon } from '@/components/ui'

export type TabItem = { id: string; label: string; panel: ReactNode }

/** Accessible tabs: arrow keys, Home and End move between them. Every panel stays in the page's HTML. */
export function Tabs({ items, label, className, vertical }: { items: TabItem[]; label: string; className: string; vertical?: boolean }) {
  const [active, setActive] = useState(items[0].id)
  const refs = useRef<Record<string, HTMLButtonElement | null>>({})

  const onKeyDown = (e: KeyboardEvent) => {
    const i = items.findIndex((t) => t.id === active)
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    const next = items[(to + items.length) % items.length].id
    setActive(next)
    refs.current[next]?.focus()
  }

  return (
    <div className={className}>
      <div role="tablist" aria-label={label} aria-orientation={vertical ? 'vertical' : 'horizontal'} className="hp-tablist" onKeyDown={onKeyDown}>
        {items.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el
            }}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={active === t.id ? 0 : -1}
            onClick={() => setActive(t.id)}
          >
            <span>{t.label}</span>
            {vertical ? <Icon name="arrow_forward" size={18} /> : null}
          </button>
        ))}
      </div>
      <div className="hp-panels">
        {items.map((t) => (
          <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} data-active={active === t.id || undefined} className="hp-panel">
            {t.panel}
          </div>
        ))}
      </div>
    </div>
  )
}

/** A tile that opens its details in a native dialog (Esc, the close button or a click outside closes it). */
export function TileDialog({ label, tile, children }: { label: string; tile: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className="hp-tile" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        {tile}
      </button>
      <dialog
        ref={ref}
        className="hp-dialog"
        aria-label={label}
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close()
        }}
      >
        <div className="hp-dialog-box">
          <button type="button" className="hp-close" aria-label="Close" onClick={() => ref.current?.close()}>
            <Icon name="close" size={24} />
          </button>
          {children}
        </div>
      </dialog>
    </>
  )
}

/** A sideways row with previous / next buttons. */
export function Scroller({ label, head, children }: { label: string; head: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const move = (dir: number) => {
    const el = ref.current
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el?.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: smooth ? 'smooth' : 'auto' })
  }
  return (
    <>
      <div className="hp-head">
        {head}
        <div className="hp-arrows">
          <button type="button" aria-label="Previous specialists" onClick={() => move(-1)}>
            <Icon name="arrow_forward" size={22} />
          </button>
          <button type="button" aria-label="Next specialists" onClick={() => move(1)}>
            <Icon name="arrow_forward" size={22} />
          </button>
        </div>
      </div>
      <div ref={ref} className="hp-scroller" role="group" aria-label={label} tabIndex={0}>
        {children}
      </div>
    </>
  )
}
