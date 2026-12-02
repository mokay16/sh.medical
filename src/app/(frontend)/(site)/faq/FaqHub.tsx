'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

export type Faq = { id: string; question: string; answer: string; dept: string; deptName: string; deptHref: string }

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

/** Answer text: blank lines split paragraphs; lines starting "- " become a list. */
function Answer({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/)
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split('\n')
        if (lines.every((l) => l.trim().startsWith('- '))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{l.trim().slice(2)}</li>
              ))}
            </ul>
          )
        }
        return <p key={i}>{b}</p>
      })}
    </>
  )
}

/** Every department's common questions in one place: search, filter by care, and link straight to an answer. */
export function FaqHub({ faqs, departments }: { faqs: Faq[]; departments: { slug: string; name: string; count: number }[] }) {
  const [q, setQ] = useState('')
  const [dept, setDept] = useState('all')
  const [open, setOpen] = useState<string | null>(null)

  // /faq#<id> opens that answer, on arrival and whenever the link target changes
  useEffect(() => {
    const read = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      if (!id || !faqs.some((f) => f.id === id)) return
      setOpen(id)
      setDept('all')
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }))
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [faqs])

  const words = norm(q).split(/\s+/).filter((w) => w.length > 1)
  const shown = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter((w) => w.length > 1)
    return faqs.filter((f) => (dept === 'all' || f.dept === dept) && terms.every((w) => norm(`${f.question} ${f.answer} ${f.deptName}`).includes(w)))
  }, [faqs, dept, q])

  return (
    <div className="faq-hub">
      <label className="ins-search faq-search">
        <span className="visually-hidden">Search questions</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
          <path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16a6.47 6.47 0 0 0 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5Zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14Z" />
        </svg>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions, e.g. hearing aids, insurance, CPAP" autoComplete="off" />
      </label>
      <div className="chips faq-filter" role="group" aria-label="Show questions about">
        <button type="button" className="chip" aria-pressed={dept === 'all'} onClick={() => setDept('all')}>
          All <span className="count">{faqs.length}</span>
        </button>
        {departments.map((d) => (
          <button key={d.slug} type="button" className="chip" aria-pressed={dept === d.slug} onClick={() => setDept(d.slug)}>
            {d.name} <span className="count">{d.count}</span>
          </button>
        ))}
      </div>
      <p className="muted" role="status" aria-live="polite" style={{ margin: 0 }}>
        {shown.length ? `${shown.length} question${shown.length === 1 ? '' : 's'}` : 'No questions match. Try another word, or call us and we’ll help.'}
      </p>
      <div className="faq-list">
        {shown.map((f) => (
          <details key={f.id} id={f.id} className="faq-item" open={open === f.id || (words.length > 0 && shown.length <= 3)} onToggle={(e) => (e.currentTarget.open ? setOpen(f.id) : open === f.id && setOpen(null))}>
            <summary>
              <span className="faq-dept">{f.deptName}</span>
              <span className="faq-q">{f.question}</span>
            </summary>
            <div className="faq-a">
              <Answer text={f.answer} />
              <Link className="link-arrow" href={f.deptHref}>
                More about {f.deptName} →
              </Link>
            </div>
          </details>
        ))}
      </div>
    </div>
  )
}
