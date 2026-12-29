import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { StoryCarousel } from '@/components/StoryCarousel'
import { CtaBand } from '@/components/sections'
import { Icon, Img } from '@/components/ui'
import { Tabs } from '@/components/home-preview/client'
import { getHomeData } from '@/components/home-preview/data'
import { CarePhoto, Hero, NotSure, Pillars, PreviewSwitch, Regions, Resources, Stats, WhoText, ZipSearch } from '@/components/home-preview/shared'
import { INSURERS } from '@/lib/insurance'
import { MAIN_PHONE, media, tel } from '@/lib/content'
import '@/components/home-preview/preview.css'

export const metadata: Metadata = { title: 'Home page preview, option 1', robots: { index: false, follow: false } }

/** Shorter home page, option 1 "Explorer": pick a department from a list; practical details sit in tabs. */
export default async function HomeOption1() {
  const { departments, specialists, stories, lead, portraits } = await getHomeData()
  return (
    <div className="home-short">
      <Hero />

      <section className="hp-sec">
        <div className="wrap hp-who">
          <div>
            <p className="eyebrow">Who we are</p>
            <WhoText />
          </div>
          <Stats departments={departments.length} />
        </div>
      </section>

      <section className="hp-sec hp-sec--flush" id="care">
        <div className="wrap">
          <div className="hp-head">
            <div>
              <p className="eyebrow">Our care</p>
              <h2 className="h2">Specialists for how you hear, breathe, speak, sleep &amp; more.</h2>
            </div>
            <p className="lede">Every department has its own specialists, and they all work as one team. Start anywhere and we’ll connect the rest.</p>
          </div>
          <Tabs
            vertical
            label="Departments"
            className="hp-explorer"
            items={departments.map((d) => ({
              id: d.slug,
              label: d.name,
              panel: (
                <>
                  <Img media={media(d.home?.photo)} sizes="(max-width: 900px) 100vw, 860px" position={d.home?.photoPosition} />
                  <div className="hp-explorer-copy">
                    <h3 className="h2">{d.name}</h3>
                    <p>{d.home?.summary}</p>
                    <ul className="dchips">
                      {d.home?.chips?.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                    <Link className="btn btn--light" href={`/care/${d.slug}`}>
                      Explore {d.home?.short} <Icon name="arrow_forward" size={18} />
                    </Link>
                  </div>
                </>
              ),
            }))}
          />
          <NotSure />
        </div>
      </section>

      <section className="hp-sec section--dark">
        <div className="wrap hp-why">
          <CarePhoto />
          <div>
            <p className="eyebrow">How we care for you</p>
            <h2 className="h2">
              Specialist care that feels <em style={{ color: 'var(--sea)' }}>personal.</em>
            </h2>
            <Pillars />
          </div>
        </div>
      </section>

      <section className="hp-sec">
        <StoryCarousel stories={stories} allHref="/about#reviews" />
      </section>

      <section className="hp-sec hp-sec--paper">
        <div className="wrap">
          <div className="hp-head">
            <div>
              <p className="eyebrow">Meet your specialists</p>
              <h2 className="h2">Deep expertise. People you’ll be glad to see again.</h2>
            </div>
            <Link className="btn btn--outline" href="/specialists">
              Find a specialist
            </Link>
          </div>
          <div className="hp-team">
            {lead ? (
              <Link href={`/specialists/${lead.slug}`} className="hp-lead">
                <Img media={media(lead.photo)} alt={lead.name} quality={90} sizes="(max-width: 900px) 100vw, 300px" />
                <div>
                  <p className="eyebrow">ENT · Head &amp; neck surgery</p>
                  <p className="serif hp-lead-name">{lead.name}</p>
                  <p className="muted">
                    Adult and pediatric ENT with a focus on sinus, ear and thyroid care. With the practice since 2001; Assistant Clinical Professor at UCSF.
                  </p>
                  <blockquote className="serif">“Dr. Jacob Johnson has been my ENT for over a decade, and there’s nobody better.”</blockquote>
                  <span className="hp-more">
                    View profile <Icon name="arrow_forward" size={18} />
                  </span>
                </div>
              </Link>
            ) : null}
            <div className="hp-people">
              {portraits.map((s) => (
                <Link key={s!.id} href={`/specialists/${s!.slug}`}>
                  <Img media={media(s!.photo)} alt="" quality={90} sizes="96px" />
                  <span>
                    <span className="serif">{s!.name}</span>
                    <span className="muted">{s!.role}</span>
                  </span>
                </Link>
              ))}
              <Link href="/specialists" className="hp-people-all">
                <b className="serif">{specialists.length}</b>
                <span>
                  <span className="muted">ENT physicians, audiologists, allergists, therapists and speech-language pathologists</span>
                  <strong>See everyone →</strong>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="hp-sec hp-sec--last" id="resources">
        <div className="wrap">
          <Tabs
            label="Plan your visit"
            className="hp-plan"
            items={[
              {
                id: 'locations',
                label: 'Locations',
                panel: (
                  <div className="hp-loc">
                    <div>
                      <h2 className="h2">Ten offices, close to home.</h2>
                      <Regions />
                      <ZipSearch />
                    </div>
                    <Image src="/images/golden-gate.jpg" alt="The Golden Gate Bridge over the blue bay, with San Francisco beyond" width={1568} height={1046} sizes="(max-width: 960px) 100vw, 560px" />
                  </div>
                ),
              },
              {
                id: 'insurance',
                label: 'Insurance',
                panel: (
                  <div className="hp-ins">
                    <div className="hp-head">
                      <h2 className="h2">In network with the plans you know.</h2>
                      <Link className="link-arrow" href="/patients#insurance">
                        Check your plan →
                      </Link>
                    </div>
                    <ul>
                      {INSURERS.filter((i) => i.logo).map((i) => (
                        <li key={i.slug}>
                          <Link href={`/patients?plan=${i.slug}#insurance`}>
                            <Image src={i.logo!.src} alt={`${i.name}: in network`} width={i.logo!.width} height={i.logo!.height} unoptimized />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ),
              },
              {
                id: 'visit',
                label: 'Your visit',
                panel: (
                  <div className="hp-visit">
                    <h2 className="h2">Everything you need before and after your visit</h2>
                    <Resources />
                  </div>
                ),
              },
            ]}
          />
        </div>
      </section>

      <CtaBand
        heading="Ready when *you* are."
        text="Request an appointment online, or call us Monday to Friday, 8am to 5pm."
        primary={{ label: 'Book an appointment', href: '/book' }}
        secondary={{ label: `Call ${MAIN_PHONE}`, href: tel(MAIN_PHONE)! }}
      />
      <PreviewSwitch current={1} />
    </div>
  )
}
