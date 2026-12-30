'use client'

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { Icon } from '@/components/ui'

export type TeamMember = { slug: string; name: string; role: string; text: string; quote?: string; photo: ReactNode }

/**
 * One row of portraits. Pointing at, tapping or pressing Enter on a person opens their card beside the photo; one is always open.
 * On phones the same people are a short list that opens in place.
 */
export function TeamRow({ people }: { people: TeamMember[] }) {
  const [open, setOpen] = useState(people[0]?.slug)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  // A short pause, so crossing the row with the mouse doesn't open everyone on the way.
  const onEnter = (slug: string) => (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !window.matchMedia('(min-width: 901px)').matches) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(slug), 110)
  }

  return (
    <ul className="team-row">
      {people.map((p) => (
        <li key={p.slug} data-open={p.slug === open || undefined} onPointerEnter={onEnter(p.slug)} onPointerLeave={() => clearTimeout(timer.current)}>
          <button type="button" aria-expanded={p.slug === open} aria-controls={`team-${p.slug}`} onClick={() => setOpen(p.slug)}>
            {p.photo}
            <span className="team-label">
              <span className="team-name">
                {p.name.split(', ')[0]}
                <span className="team-cred">{p.name.slice(p.name.split(', ')[0].length)}</span>
              </span>
              <span className="team-role">{p.role}</span>
            </span>
            <Icon name="expand_more" size={24} className="team-chevron" />
          </button>
          <div id={`team-${p.slug}`} className="team-info">
            <div>
              <p className="team-info-role">{p.role}</p>
              <p className="team-info-name serif">{p.name}</p>
              <p>{p.text}</p>
              {p.quote ? <blockquote className="serif">“{p.quote}”</blockquote> : null}
              <Link href={`/specialists/${p.slug}`}>
                <span>
                  View profile<span className="visually-hidden">: {p.name}</span>
                </span>
                <Icon name="arrow_forward" size={18} />
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
