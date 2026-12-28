import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import type { Office, Specialist } from '@/payload-types'
import { StaffGrid, TeamGrid } from '@/components/sections'
import { CareDial, type CareStop } from '@/components/CareDial'
import { MAIN_PHONE, docs, getDepartments, getSpecialists, getStaff, tel } from '@/lib/content'

export const metadata: Metadata = { title: 'Find a specialist', description: 'Meet SH Medical’s physicians, surgeons, audiologists and therapists, and find the right specialist for you.' }

const REGIONS = ['San Francisco', 'Peninsula', 'South Bay', 'East Bay', 'North Bay']

type Props = { searchParams: Promise<{ care?: string; region?: string; q?: string }> }

export default async function Specialists({ searchParams }: Props) {
  const { care = '', region = '', q = '' } = await searchParams
  const [departments, all, staffAll] = await Promise.all([getDepartments(), getSpecialists(), getStaff()])

  const inRegion = (s: Specialist) => !region || docs<Office>(s.offices).some((o) => o.region === region)
  const matches = (s: Specialist) => !q || s.name.toLowerCase().includes(q.toLowerCase())
  const href = (params: Record<string, string>) => {
    const sp = new URLSearchParams(Object.entries({ care, region, q, ...params }).filter(([, v]) => v))
    return `/specialists${sp.size ? `?${sp}` : ''}`
  }

  // Administrative staff: shown with "Staff" picked, or after the clinicians when browsing; they have no office to filter by
  const staffMode = care === 'staff'
  const staff = !region && (staffMode || !care) ? staffAll.filter((s) => !q || s.name.toLowerCase().includes(q.toLowerCase())) : []

  // Stops on the care slider: everyone, each department with people, then administrative staff
  const SHORT: Record<string, string> = { ent: 'ENT', audiology: 'Audiology', allergy: 'Allergy', sleep: 'Sleep', voice: 'Voice', balance: 'Balance', 'facial-plastics': 'Facial', dermatology: 'Derm', surgery: 'Surgery', wellness: 'Wellness' }
  const stops: CareStop[] = [
    { key: 'all', label: 'All care', short: 'All', count: all.length, href: href({ care: '' }) },
    ...departments.map((d) => ({ key: d.slug, label: d.name, short: SHORT[d.slug] || d.name.split(' ')[0], count: d.team?.members?.length || 0, href: href({ care: d.slug }) })),
    ...(staffAll.length ? [{ key: 'staff', label: 'Administrative staff', short: 'Staff', count: staffAll.length, href: href({ care: 'staff', region: '' }) }] : []),
  ]

  const groups = departments
    .filter((d) => !staffMode && (!care || d.slug === care))
    .map((d) => ({ d, people: docs<Specialist>(d.team?.members).filter((s) => inRegion(s) && matches(s)) }))
    // Every department gets a section; one with nobody listed yet (Dermatology) shows a note unless a name or region filter is on
    .filter((g) => g.people.length || (!g.d.team?.members?.length && !region && !q))
  // With no filter, show a few people per department; filtering shows everyone.
  const browsing = !care && !region && !q
  const count = new Set(groups.flatMap((g) => g.people.map((p) => p.id))).size
  const shown = groups

  return (
    <>
      <section className="sp-banner">
        <Image
          src="/images/specialists-hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="sp-banner-img"
        />
        <div className="wrap sp-banner-text">
          <p className="eyebrow">Find a specialist</p>
          <h1 className="h1">
            The right specialist,
            <br /> <em>close to you.</em>
          </h1>
          <p className="lede">
            {all.length} ENT physicians, physician assistants, audiologists, allergists, therapists, speech-language pathologists and acupuncturists across 10 Bay Area offices.
          </p>
        </div>
      </section>
      <section className="page-heading sp-tools">
        <div className="wrap">
          <form className="finder sp-finder" action="/specialists" style={{ maxWidth: 'none' }}>
            <div className="finder-field" style={{ borderLeft: 0, paddingLeft: 0 }}>
              <label htmlFor="sp-q">Name</label>
              <input id="sp-q" name="q" defaultValue={q} placeholder="Search by name" className="finder-input" />
            </div>
            <div className="finder-field">
              <label htmlFor="sp-care">Care</label>
              <select id="sp-care" name="care" defaultValue={care}>
                <option value="">All care</option>
                {departments.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="finder-field">
              <label htmlFor="sp-region">Near</label>
              <select id="sp-region" name="region" defaultValue={region}>
                <option value="">Any office</option>
                {REGIONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <button className="btn btn--teal finder-go" type="submit">
              Search
            </button>
          </form>
          <CareDial stops={stops} current={care || 'all'} />
        </div>
      </section>
      <section className="section">
        <div className="wrap stack" style={{ gap: 72 }}>
          {staffMode || count || !groups.length ? (
            <p className="muted" style={{ margin: 0 }} aria-live="polite">
              {staffMode ? `${staff.length} staff member${staff.length === 1 ? '' : 's'}` : `${count} specialist${count === 1 ? '' : 's'} found`}
            </p>
          ) : null}
          {shown.map(({ d, people }) => (
            <div key={d.slug} className="stack" style={{ gap: 28 }}>
              <div className="section-head" style={{ marginBottom: 0 }}>
                <h2 className="h2" style={{ fontSize: 'clamp(28px, 2.6vw, 38px)' }}>
                  {d.name}
                </h2>
                {browsing && people.length > 4 ? (
                  <Link className="link-arrow" href={href({ care: d.slug })}>
                    See all {people.length} →
                  </Link>
                ) : (
                  <Link className="link-arrow" href={`/care/${d.slug}`}>
                    About {d.brand} →
                  </Link>
                )}
              </div>
              {people.length ? (
                <TeamGrid people={browsing ? people.slice(0, 4) : people} flip />
              ) : (
                <p className="lede" style={{ margin: 0 }}>
                  Our {d.name.toLowerCase()} providers aren’t listed online yet. Call {MAIN_PHONE} or <Link href={`/book?care=${d.slug}`}>request an appointment</Link> and our care team will book you in.
                </p>
              )}
            </div>
          ))}
          {staff.length ? (
            <div id="staff" className="stack" style={{ gap: 28 }}>
              <div className="section-head" style={{ marginBottom: 0 }}>
                <h2 className="h2" style={{ fontSize: 'clamp(28px, 2.6vw, 38px)' }}>
                  Administrative staff
                </h2>
                {browsing && staff.length > 4 ? (
                  <Link className="link-arrow" href={href({ care: 'staff' })}>
                    See all {staff.length} →
                  </Link>
                ) : null}
              </div>
              <StaffGrid people={browsing ? staff.slice(0, 4) : staff} />
            </div>
          ) : null}
          <div className="not-sure glance" style={{ background: 'var(--teal)', color: 'var(--linen)', border: 0 }}>
            <div className="stack" style={{ gap: 10 }}>
              <p className="serif" style={{ margin: 0, fontSize: 34, lineHeight: 1.1 }}>
                Not sure who to see?
              </p>
              <p style={{ margin: 0, color: 'var(--on-dark)' }}>Tell us what’s going on and our care team will match you with the right specialist and the office nearest you.</p>
            </div>
            <div className="btn-row">
              <Link className="btn btn--light" href="/find-care">
                Find the right care
              </Link>
              <Link className="btn btn--outline" href="/book?care=not-sure" style={{ color: 'var(--linen)', boxShadow: 'inset 0 0 0 1.5px var(--linen)' }}>
                Get matched
              </Link>
              <a className="btn btn--outline" href={tel(MAIN_PHONE)} style={{ color: 'var(--linen)', boxShadow: 'inset 0 0 0 1.5px var(--linen)' }}>
                {MAIN_PHONE}
              </a>
            </div>
          </div>
          {!groups.length && !staff.length ? (
            <p className="lede">
              No specialists match. <Link href="/specialists">Show everyone</Link>, or call {MAIN_PHONE} and we’ll match you with the right specialist.
            </p>
          ) : null}
        </div>
      </section>
    </>
  )
}
