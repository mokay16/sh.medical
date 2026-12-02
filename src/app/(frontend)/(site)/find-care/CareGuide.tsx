'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

export type DeptInfo = { slug: string; name: string; summary: string; phone: string }

/** Common concerns, grouped the way patients describe them, each pointing to the departments that treat it. */
const GROUPS: { title: string; concerns: [string, string[]][] }[] = [
  {
    title: 'Ears & hearing',
    concerns: [
      ['Trouble hearing or following conversations', ['audiology', 'ent']],
      ['Ringing or buzzing in the ears', ['audiology', 'ent']],
      ['Ear pain, fluid or infections', ['ent']],
      ['My child keeps getting ear infections', ['ent']],
      ['I’d like to try hearing aids', ['audiology']],
    ],
  },
  {
    title: 'Nose & sinuses',
    concerns: [
      ['Blocked nose or sinus pressure', ['ent', 'allergy']],
      ['Sneezing, itchy eyes or seasonal allergies', ['allergy']],
      ['Frequent nosebleeds', ['ent']],
      ['Loss of smell or taste', ['ent']],
    ],
  },
  {
    title: 'Throat, voice & neck',
    concerns: [
      ['Hoarse or changed voice', ['voice', 'ent']],
      ['Trouble swallowing', ['voice']],
      ['A lump in the neck, or thyroid concerns', ['ent']],
    ],
  },
  {
    title: 'Breathing, allergies & skin',
    concerns: [
      ['Asthma, wheezing or a lasting cough', ['allergy']],
      ['A reaction to a food', ['allergy']],
      ['Hives, eczema or itchy skin', ['allergy', 'dermatology']],
      ['A reaction to an insect sting', ['allergy']],
      ['A mole or spot that has changed', ['dermatology']],
    ],
  },
  {
    title: 'Sleep',
    concerns: [
      ['Loud snoring', ['sleep']],
      ['Stopping breathing at night, or very tired by day', ['sleep']],
      ['Struggling with my CPAP', ['sleep']],
    ],
  },
  {
    title: 'Dizziness & balance',
    concerns: [
      ['Dizziness or the room spinning', ['balance', 'ent']],
      ['Unsteady on my feet, or worried about falling', ['balance']],
      ['Recovering from a concussion', ['balance']],
    ],
  },
  {
    title: 'Face & surgery',
    concerns: [
      ['Cosmetic concerns for my face or skin', ['facial-plastics', 'dermatology']],
      ['The shape of my nose, or breathing through it', ['facial-plastics', 'ent']],
      ['I’ve been told I need surgery', ['surgery']],
    ],
  },
]

/** Pick what's bothering you; see which departments treat it, with their specialists, booking and phone. */
export function CareGuide({ departments, mainPhone }: { departments: DeptInfo[]; mainPhone: string }) {
  const [picked, setPicked] = useState<string[]>([])
  const bySlug = useMemo(() => new Map(departments.map((d) => [d.slug, d])), [departments])
  const toggle = (c: string) => setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]))

  const results = useMemo(() => {
    const score = new Map<string, string[]>()
    for (const g of GROUPS)
      for (const [c, slugs] of g.concerns)
        if (picked.includes(c))
          slugs.forEach((s, i) => {
            if (!bySlug.has(s)) return
            score.set(s, [...(score.get(s) || []), i === 0 ? c : `${c} (also)`])
          })
    // most matches first; a department named first for a concern ranks above one named second
    return [...score.entries()]
      .map(([slug, why]) => ({ d: bySlug.get(slug)!, why: why.map((w) => w.replace(/ \(also\)$/, '')), primary: why.filter((w) => !w.endsWith('(also)')).length }))
      .sort((a, b) => b.primary - a.primary || b.why.length - a.why.length)
  }, [picked, bySlug])

  const tel = (p: string) => `tel:${p.replace(/\D/g, '')}`

  return (
    <div className="guide">
      <div className="guide-pick">
        {GROUPS.map((g) => (
          <fieldset key={g.title} className="guide-group">
            <legend>{g.title}</legend>
            <div className="chips">
              {g.concerns.map(([c]) => (
                <button key={c} type="button" className="chip" aria-pressed={picked.includes(c)} onClick={() => toggle(c)}>
                  {c}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="guide-results" aria-live="polite">
        {!picked.length ? (
          <div className="guide-empty">
            <p className="serif" style={{ fontSize: 26, margin: 0 }}>
              Choose one or more of the concerns above.
            </p>
            <p className="muted" style={{ margin: '8px 0 0' }}>
              We’ll show you which of our departments treats them, and how to see someone.
            </p>
          </div>
        ) : (
          <>
            <div className="section-head" style={{ marginBottom: 0 }}>
              <h2 className="h2" style={{ fontSize: 'clamp(28px, 2.6vw, 38px)' }}>
                {results.length === 1 ? 'The right place for you' : 'Where we can help'}
              </h2>
              <button type="button" className="link-arrow guide-clear" onClick={() => setPicked([])}>
                Start again
              </button>
            </div>
            <div className="guide-cards">
              {results.map(({ d, why }, i) => (
                <article key={d.slug} className={`guide-card${i === 0 ? ' is-top' : ''}`}>
                  <p className="eyebrow" style={{ margin: 0 }}>
                    {i === 0 ? 'Best match' : 'Also treats this'}
                  </p>
                  <h3 className="h3" style={{ margin: '6px 0 0', fontSize: 28 }}>
                    {d.name}
                  </h3>
                  <p className="muted" style={{ margin: '10px 0 0' }}>
                    {d.summary}
                  </p>
                  <p className="guide-why">For: {why.join(' · ')}</p>
                  <div className="btn-row">
                    <Link className="btn btn--clay" href={`/book?care=${d.slug}`}>
                      Book a visit
                    </Link>
                    <Link className="btn btn--outline" href={`/specialists?care=${d.slug}`}>
                      See specialists
                    </Link>
                  </div>
                  <div className="guide-links">
                    <Link href={`/care/${d.slug}`}>About {d.name.toLowerCase()} →</Link>
                    <a href={tel(d.phone)}>Call {d.phone}</a>
                  </div>
                </article>
              ))}
            </div>
            {results.length > 2 ? (
              <p className="muted" style={{ margin: 0 }}>
                Not sure where to start? <Link href="/book?care=not-sure">Let our care team match you</Link>, or call{' '}
                <a href={tel(mainPhone)}>{mainPhone}</a>.
              </p>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
