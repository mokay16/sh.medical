'use client'

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { Icon } from '@/components/ui'

export type TeamMember = { slug: string; name: string; role: string; photo: ReactNode; fullRole: string; offices: string[] }

/** Cards that pass the middle each second */
const SPEED = 0.19
/** Cards drawn on each side of the middle; the rest wait, hidden, for their turn */
const SIDE = 6

/** Where a card sits when it is `d` cards from the middle: how far along, how far down the arc, and how gray. */
const place = (d: number) => ({
  '--d': d.toFixed(4),
  '--rise': Math.min(4, Math.sqrt(d * d + 0.2) - Math.sqrt(0.2)).toFixed(4),
  '--gray': Math.min(1, Math.max(0, (Math.abs(d) - 1.2) / 0.55)).toFixed(3),
  visibility: Math.abs(d) > SIDE ? 'hidden' : 'visible',
})

/**
 * An endless arc of portraits that glides along by itself. The three in the middle (and any under the mouse) are in color.
 * Pointing at a card turns it over to show the person's role and offices.
 * It eases to a stop while someone points at it, drags it, or is using it with the keyboard, and never starts with reduced motion.
 */
export function TeamWheel({ people, head, all }: { people: TeamMember[]; head: ReactNode; all: ReactNode }) {
  const n = people.length
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [mid, setMid] = useState(0)
  // The moving parts live outside React: they change on every frame.
  const m = useRef({ at: 0, speed: 0, target: null as number | null, hover: false, focus: false, still: false })
  const drag = useRef<{ x: number; from: number; step: number; moved: boolean; lastX: number; lastT: number; v: number } | null>(null)

  /** Steps from the middle, going round the shorter way */
  const from = (i: number, at: number) => {
    const d = (((i - at) % n) + n) % n
    return d > n / 2 ? d - n : d
  }

  useEffect(() => {
    const el = root.current
    const cards = list.current ? ([...list.current.children] as HTMLElement[]) : []
    if (!el || !cards.length) return
    const s = m.current
    const n = cards.length
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const setMotion = () => {
      s.still = mq.matches
    }
    setMotion()
    mq.addEventListener('change', setMotion)

    let frame = 0
    let last = 0
    let drawn = NaN
    const draw = () => {
      if (s.at === drawn) return
      drawn = s.at
      cards.forEach((c, i) => {
        const raw = (((i - s.at) % n) + n) % n
        const d = raw > n / 2 ? raw - n : raw
        if (Math.abs(d) > SIDE && c.style.visibility === 'hidden') return
        for (const [k, v] of Object.entries(place(d))) c.style.setProperty(k, v)
      })
      setMid(((Math.round(s.at) % n) + n) % n)
    }
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (drag.current?.moved) s.speed = 0
      else if (s.target !== null) {
        s.at += (s.target - s.at) * (s.still ? 1 : 1 - Math.exp(-dt * 6))
        s.speed = 0
        if (Math.abs(s.target - s.at) < 0.002) {
          s.at = s.target
          s.target = null
        }
      } else {
        const want = s.still || s.hover || s.focus || drag.current ? 0 : SPEED
        s.speed += (want - s.speed) * (1 - Math.exp(-dt * 4))
        if (want === 0 && s.speed < 0.002) s.speed = 0
        s.at += s.speed * dt
      }
      draw()
      frame = requestAnimationFrame(tick)
    }
    // Only runs while the row is on screen.
    const onScreen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame)
      if (!e.isIntersecting) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    })
    onScreen.observe(el)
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
      cancelAnimationFrame(frame)
      mq.removeEventListener('change', setMotion)
      onScreen.disconnect()
      near.disconnect()
    }
  }, [])

  const onKeyDown = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!by || !list.current) return
    const cards = [...list.current.querySelectorAll<HTMLElement>('.wheel-card')]
    const i = cards.indexOf(document.activeElement as HTMLElement)
    if (i < 0) return
    e.preventDefault()
    cards[(i + by + n) % n].focus({ preventScroll: true })
  }
  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.button) return
    const step = parseFloat(getComputedStyle(e.currentTarget).getPropertyValue('--step')) || 238
    drag.current = { x: e.clientX, from: m.current.at, step, moved: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 }
  }
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const g = drag.current
    if (!g) return
    if (!g.moved) {
      if (Math.abs(e.clientX - g.x) < 8) return
      g.moved = true
      g.x = e.clientX
      g.from = m.current.at
      m.current.target = null
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const dt = Math.max(1, e.timeStamp - g.lastT)
    g.v = 0.6 * g.v + 0.4 * ((g.lastX - e.clientX) / g.step / dt)
    g.lastX = e.clientX
    g.lastT = e.timeStamp
    m.current.at = g.from + (g.x - e.clientX) / g.step
  }
  const swiped = useRef(false)
  const endDrag = () => {
    const g = drag.current
    drag.current = null
    swiped.current = !!g?.moved
    // Carry on a little in the direction of the flick, and settle on a person.
    if (g?.moved) m.current.target = Math.round(m.current.at + Math.max(-2, Math.min(2, g.v * 220)))
  }

  return (
    <div
      ref={root}
      onFocus={(e) => {
        if (e.target.matches(':focus-visible')) m.current.focus = true
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) m.current.focus = false
      }}
    >
      <div className="wrap section-head">
        {head}
        {all}
      </div>
      <div
        className="wheel"
        role="group"
        aria-label="Specialists"
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') m.current.hover = true
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') m.current.hover = false
          if (!drag.current?.moved) drag.current = null
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          // The end of a drag is not a click on the person underneath.
          if (swiped.current) e.preventDefault()
          swiped.current = false
        }}
        onKeyDown={onKeyDown}
      >
        <ul ref={list}>
          {people.map((p, i) => (
            <li key={p.slug} data-mid={i === mid || undefined} style={place(from(i, 0)) as CSSProperties}>
              <Link
                href={`/specialists/${p.slug}`}
                className="wheel-card"
                tabIndex={i === mid ? 0 : -1}
                draggable={false}
                onFocus={(e) => {
                  if (e.currentTarget.matches(':focus-visible')) m.current.target = Math.round(m.current.at + from(i, m.current.at))
                }}
              >
                <span className="wheel-flip">
                  <span className="wheel-front">
                    {p.photo}
                    <span className="wheel-label">
                      <span className="wheel-name">{p.name}</span>
                      <span className="wheel-role">{p.role}</span>
                    </span>
                  </span>
                  {/* Repeats the front with more detail; the link is already named by the front */}
                  <span className="wheel-back" aria-hidden="true">
                    <span className="wheel-back-name">{p.name}</span>
                    <span className="wheel-back-role">{p.fullRole}</span>
                    {p.offices.length ? (
                      <span className="wheel-back-where">
                        <Icon name="location_on" size={18} />
                        <span>{p.offices.join(' · ')}</span>
                      </span>
                    ) : null}
                    <span className="wheel-back-go">
                      View profile <Icon name="arrow_forward" size={18} />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <span className="wheel-edge" aria-hidden="true" />
        <span className="wheel-edge" aria-hidden="true" />
      </div>
    </div>
  )
}
