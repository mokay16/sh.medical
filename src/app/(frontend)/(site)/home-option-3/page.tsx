import type { Metadata } from 'next'
import Link from 'next/link'
import { HomePage, type Pillar } from '@/components/HomePage'
import { CountUp } from '@/components/home-preview/CountUp'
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
          title: 'Specialists for you.',
          text: 'We care for how you hear, breathe, speak, sleep & more. Every department has its own specialists, and they all work as one team. Start anywhere and we’ll connect the rest.',
        }}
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
