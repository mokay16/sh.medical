'use client'

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { Icon } from '@/components/ui'

export type TeamMember = { slug: string; name: string; role: string; photo: ReactNode }

/** How long each person stays in the middle */
const PAUSE = 2600
/** Cards drawn on each side of the middle; the rest wait, hidden, for their turn */
const SIDE = 6

/**
 * An endless arc of portraits that moves along by itself, one person at a time. The one in the middle (or under the mouse) is in color.
 * It stops while someone points at it, is using it with the keyboard, has paused it, or prefers reduced motion.
 */
export function TeamWheel({ people, head, all }: { people: TeamMember[]; head: ReactNode; all: ReactNode }) {
  const n = people.length
  const root = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hold, setHold] = useState(false)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(false)
  const swipe = useRef<{ x: number; moved: boolean } | null>(null)

  const go = (by: number) => setPos((p) => (((p + by) % n) + n) % n)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const set = () => setReduced(mq.matches)
    set()
    mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [])

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    // Photos just outside the row would otherwise load only as they slide in.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.querySelectorAll('img').forEach((img) => (img.loading = 'eager'))
        near.disconnect()
      },
      { rootMargin: '500px 0px' },
    )
    near.observe(el)
    return () => {
      io.disconnect()
      near.disconnect()
    }
  }, [])

  useEffect(() => {
    if (paused || hold || !visible || reduced || n < 2) return
    const t = setTimeout(() => setPos((p) => (p + 1) % n), PAUSE)
    return () => clearTimeout(t)
  }, [pos, paused, hold, visible, reduced, n])

  /** Steps from the middle, going round the shorter way */
  const distance = (i: number) => {
    const d = (((i - pos) % n) + n) % n
    return d > n / 2 ? d - n : d
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!by) return
    e.preventDefault()
    const next = (((pos + by) % n) + n) % n
    setPos(next)
    root.current?.querySelectorAll<HTMLElement>('.wheel-card')[next]?.focus({ preventScroll: true })
  }
  const onPointerDown = (e: PointerEvent) => {
    swipe.current = { x: e.clientX, moved: false }
  }
  const onPointerMove = (e: PointerEvent) => {
    const s = swipe.current
    if (!s || Math.abs(e.clientX - s.x) < 48) return
    go(e.clientX < s.x ? 1 : -1)
    swipe.current = { x: e.clientX, moved: true }
  }

  return (
    <div
      ref={root}
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) setHold(true)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false)
      }}
    >
      <div className="wrap section-head">
        {head}
        <div className="wheel-side">
          <div className="wheel-controls">
            <button type="button" aria-label="Previous specialist" onClick={() => go(-1)}>
              <Icon name="arrow_forward" size={20} />
            </button>
            {reduced ? null : (
              <button type="button" aria-label={paused ? 'Play' : 'Pause'} onClick={() => setPaused((p) => !p)}>
                <Icon name={paused ? 'play_arrow' : 'pause'} size={20} />
              </button>
            )}
            <button type="button" aria-label="Next specialist" onClick={() => go(1)}>
              <Icon name="arrow_forward" size={20} />
            </button>
          </div>
          {all}
        </div>
      </div>
      <div
        className="wheel"
        role="group"
        aria-label="Specialists"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)}
        onPointerLeave={(e) => {
          swipe.current = null
          if (e.pointerType === 'mouse') setHold(false)
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => {
          if (!swipe.current?.moved) swipe.current = null
        }}
        onPointerCancel={() => (swipe.current = null)}
        onClickCapture={(e) => {
          // The end of a swipe is not a click on the person underneath.
          if (swipe.current?.moved) e.preventDefault()
          swipe.current = null
        }}
        onKeyDown={onKeyDown}
      >
        <ul>
          {people.map((p, i) => {
            const d = distance(i)
            return (
              <li key={p.slug} data-mid={d === 0 || undefined} data-far={Math.abs(d) > SIDE || undefined} style={{ '--d': d, '--rise': Math.min(Math.abs(d), 4) } as CSSProperties}>
                <Link href={`/specialists/${p.slug}`} className="wheel-card" tabIndex={d === 0 ? 0 : -1} draggable={false}>
                  {p.photo}
                  <span className="wheel-label">
                    <span className="wheel-name">{p.name}</span>
                    <span className="wheel-role">{p.role}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
