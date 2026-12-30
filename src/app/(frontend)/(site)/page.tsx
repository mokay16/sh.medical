import { DEPT_PHONE, DEPT_SHORT } from '@/lib/dept-short'
import Link from 'next/link'
import { DeptSlider } from '@/components/DeptSlider'
import { HomePage, type Pillar } from '@/components/HomePage'
import { CountUp } from '@/components/home-preview/CountUp'
import { TeamWheel } from '@/components/home-preview/TeamWheel'
import { Icon, Img } from '@/components/ui'
import { docs, getSpecialists, media } from '@/lib/content'
import type { Office } from '@/payload-types'
import '@/components/home-preview/preview.css'

/** The home page's "How we care" points, in fewer words. */
const PILLARS: Pillar[] = [
  ['One team around you', 'ENT, audiology and allergy specialists build one connected plan.'],
  ['Time to understand your options', 'We walk you through every choice.', '“I felt that I was given all the time I needed.”'],
  ['Close to home', 'Ten offices across the Bay Area, open weekdays 8am–5pm.'],
  ['Always advancing', 'New diagnostics and treatments through clinical research, plus whole-person wellness care.'],
]

type Specialist = Awaited<ReturnType<typeof getSpecialists>>[number]
/** Left off the home page on request; still on Find a specialist. */
const NOT_ON_HOME = ['jenna-cullinan-au-d']
const FIRST = 'jacob-johnson-md'

/** Long titles keep only their first part, so the label leaves the face clear. */
function shortRole(role: string) {
  const full = role.replace(/ · bio to come$/, '')
  return full.length > 34 ? full.split(' · ')[0] : full
}

/** Everyone with a photo, with the fields of care spread evenly so neighbors differ, starting from FIRST. */
function teamOrder(specialists: Specialist[]) {
  const groups = new Map<string, Specialist[]>()
  for (const s of specialists) {
    if (!s.photo || NOT_ON_HOME.includes(s.slug)) continue
    const role = s.role || ''
    const field = /audiolog|hearing/i.test(role) ? 'hearing' : /allerg/i.test(role) ? 'allergy' : /ENT|otolaryng|surg/i.test(role) ? 'ent' : 'other'
    groups.set(field, [...(groups.get(field) || []), s])
  }
  const spread = [...groups.values()].flatMap((g) => g.map((s, i) => ({ s, at: (i + 0.5) / g.length }))).sort((a, b) => a.at - b.at)
  const start = Math.max(0, spread.findIndex((x) => x.s.slug === FIRST))
  return [...spread.slice(start), ...spread.slice(0, start)].map((x) => x.s)
}

/** The home page: short, teal department cards whose photo stands out past the card's edge (chosen as option 3). */
export default function Home() {
  return (
    <div className="home-2col">
      <HomePage
        pillars={PILLARS}
        locationsFirst
        visitLinks={false}
        whoWeAre={(departments) => (
          <section className="who-calm" aria-labelledby="who-h">
            <div className="wrap">
              <p className="eyebrow">Who we are</p>
              <div>
                <h2 id="who-h" className="h2">
                  One team for your care, <em>since 1940.</em>
                </h2>
                <p className="who-lede">
                  Dr. Meyer Schindler founded us as a family ENT practice in San Francisco. Today our ENT doctors, audiologists, allergists and therapists care
                  for you together.
                </p>
                <ul className="who-facts">
                  <li>
                    <strong>
                      <CountUp value={departments.length} />
                    </strong>{' '}
                    specialties
                  </li>
                  <li>
                    <strong>
                      <CountUp value={10} />
                    </strong>{' '}
                    Bay Area offices
                  </li>
                  <li>
                    <strong>
                      <CountUp value={4.9} decimals={1} /> / 5
                    </strong>{' '}
                    patient rating
                  </li>
                </ul>
              </div>
            </div>
          </section>
        )}
        careIntro={{
          title: 'We’re here for you.',
          text: 'Trouble hearing, breathing, speaking or sleeping? Our departments work as one team to help you feel better.',
        }}
        team={(specialists) => (
          <section className="team-section" aria-labelledby="team-h">
            <TeamWheel
              head={
                <div>
                  <p className="eyebrow">Meet your specialists</p>
                  <h2 id="team-h" className="h2">
                    Deep expertise. People you’ll be glad to see again.
                  </h2>
                </div>
              }
              all={
                <Link className="btn btn--outline" href="/specialists">
                  See all {specialists.length} specialists
                </Link>
              }
              people={teamOrder(specialists).map((s) => ({
                slug: s.slug,
                name: s.name,
                role: shortRole(s.role || ''),
                fullRole: (s.role || '').replace(/ · bio to come$/, ''),
                offices: docs<Office>(s.offices).map((o) => o.name),
                photo: <Img media={media(s.photo)} alt="" quality={90} sizes="240px" />,
              }))}
            />
          </section>
        )}
        departmentCards={(departments) => (
          <DeptSlider names={departments.map((d) => d.name)}>
            {departments.map((d) => (
              <li key={d.slug} id={`dept-${d.slug}`} className="pop-card">
                <Img media={media(d.home?.photo)} sizes="(max-width: 640px) 85vw, 420px" position={d.home?.photoPosition} />
                <div>
                  <p className="pop-label">{d.brand}</p>
                  <h3 className="h3">{d.name}</h3>
                  {/* Phones: a few words and one short button label */}
                  <p className={DEPT_PHONE[d.slug] ? 'dept-long' : undefined}>{DEPT_SHORT[d.slug] || d.home?.summary}</p>
                  {DEPT_PHONE[d.slug] ? <p className="dept-short">{DEPT_PHONE[d.slug]}</p> : null}
                  <Link href={`/care/${d.slug}`} className="dept-btn">
                    <span className="btn-phone">
                      Explore more<span className="visually-hidden">: {d.name}</span>
                    </span>
                    <span className="btn-swap">
                      <span>Explore {d.home?.short}</span>
                      <span aria-hidden="true">See more</span>
                    </span>
                    <span className="arrow-dot">
                      <Icon name="arrow_forward" />
                    </span>
                  </Link>
                </div>
              </li>
            ))}
          </DeptSlider>
        )}
      />
    </div>
  )
}
