import type { Metadata } from 'next'
import Link from 'next/link'
import { HomePage, type Pillar } from '@/components/HomePage'
import { CountUp } from '@/components/home-preview/CountUp'
import { TeamRow } from '@/components/home-preview/TeamRow'
import { PreviewSwitch } from '@/components/home-preview/shared'
import { Icon, Img } from '@/components/ui'
import { media } from '@/lib/content'
import '@/components/home-preview/preview.css'

export const metadata: Metadata = { title: 'Home page preview, option 3', robots: { index: false, follow: false } }

/** One short line per department, cut down from the fuller summaries in the CMS. */
const SHORT: Record<string, string> = {
  ent: 'Adult and pediatric ENT care, from sinus trouble to thyroid and ear surgery.',
  audiology: 'Hearing tests, personalized hearing aids and care that continues after your fitting.',
  allergy: 'Testing and treatment for allergies, asthma and eczema, for children and adults.',
  sleep: 'Simple sleep testing, even at home, and treatment for snoring and sleep apnea.',
  voice: 'Therapy and surgery for voice, swallowing and airway conditions.',
  balance: 'Testing and specialized therapy for dizziness, vertigo and imbalance.',
  'facial-plastics': 'Natural-looking results, from reconstructive surgery to injectables.',
  dermatology: 'Expert care for medical skin conditions and cosmetic concerns.',
  surgery: 'Safe, personal surgical care, from your first consultation through recovery.',
  wellness: 'Wearable sensors and medical guidance that turn your data into lasting changes.',
}

/** The home page's "How we care" points, in fewer words. */
const PILLARS: Pillar[] = [
  ['One team around you', 'ENT, audiology and allergy specialists build one connected plan.'],
  ['Time to understand your options', 'We walk you through every choice.', '“I felt that I was given all the time I needed.”'],
  ['Close to home', 'Ten offices across the Bay Area, open weekdays 8am–5pm.'],
  ['Always advancing', 'New diagnostics and treatments through clinical research, plus whole-person wellness care.'],
]

/** The featured specialists, in order: a line about each, from their own bios. */
const TEAM: { slug: string; text: string; quote?: string }[] = [
  {
    slug: 'jacob-johnson-md',
    text: 'Focuses on sinus, ear and thyroid care. With the practice since 2001; Assistant Clinical Professor at UCSF.',
    quote: 'Dr. Jacob Johnson has been my ENT for over a decade, and there’s nobody better.',
  },
  { slug: 'terri-gallagher-au-d', text: 'Specializes in diagnostic hearing evaluations and the full range of hearing aids. With San Francisco Audiology since 1994.' },
  { slug: 'angela-smith-pt-mspt', text: 'Specializes in treating dizziness, vertigo and imbalance. A physical therapist since 1996.' },
  { slug: 'carey-philliposian-au-d', text: 'Cares for children and adults, with more than 20 years in audiology.' },
  { slug: 'jeffrey-lampert-au-d', text: 'More than 30 years of experience in hearing healthcare.' },
]

/** Option 3: the live home page with short, teal department cards whose photo stands out past the card's edge. */
export default function HomeOption3() {
  return (
    <div className="home-2col">
      <HomePage
        pillars={PILLARS}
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
            <div className="wrap">
              <div className="section-head">
                <div>
                  <p className="eyebrow">Meet your specialists</p>
                  <h2 id="team-h" className="h2">
                    Deep expertise. People you’ll be glad to see again.
                  </h2>
                </div>
                <Link className="btn btn--outline" href="/specialists">
                  See all {specialists.length} specialists
                </Link>
              </div>
              <TeamRow
                people={TEAM.flatMap((t) => {
                  const s = specialists.find((x) => x.slug === t.slug)
                  return s?.photo ? [{ ...t, name: s.name, role: s.role || '', photo: <Img media={media(s.photo)} alt="" quality={90} sizes="340px" /> }] : []
                })}
              />
            </div>
          </section>
        )}
        departmentCards={(departments) => (
          <ul className="pop-cards">
            {departments.map((d) => (
              <li key={d.slug} id={`dept-${d.slug}`} className="pop-card">
                <Img media={media(d.home?.photo)} sizes="(max-width: 600px) 200px, 420px" position={d.home?.photoPosition} />
                <div>
                  <p className="pop-label">{d.brand}</p>
                  <h3 className="h3">{d.name}</h3>
                  <p>{SHORT[d.slug] || d.home?.summary}</p>
                  <Link href={`/care/${d.slug}`} className="dept-btn">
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
          </ul>
        )}
      />
      <PreviewSwitch current={3} />
    </div>
  )
}
