import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { InsuranceMarquee } from '@/components/InsuranceNetwork'
import { StoryCarousel } from '@/components/StoryCarousel'
import { CtaBand } from '@/components/sections'
import { Icon, Img } from '@/components/ui'
import { Scroller, TileDialog } from '@/components/home-preview/client'
import { getHomeData } from '@/components/home-preview/data'
import { CarePhoto, Hero, NotSure, Pillars, PreviewSwitch, Regions, Resources, Stats, WhoText, ZipSearch } from '@/components/home-preview/shared'
import { MAIN_PHONE, media, tel } from '@/lib/content'
import '@/components/home-preview/preview.css'

export const metadata: Metadata = { title: 'Home page preview, option 2', robots: { index: false, follow: false } }

/** Shorter home page, option 2 "Tiles": department tiles open a pop-up; everything else is grouped into cards. */
export default async function HomeOption2() {
  const { departments, specialists, stories, lead, portraits } = await getHomeData()
  return (
    <div className="home-short">
      <Hero />

      <section className="hp-strip" aria-labelledby="ins-h">
        <div className="wrap">
          <div>
            <p className="eyebrow">Insurance</p>
            <h2 id="ins-h" className="serif">
              In network with the plans you know.
            </h2>
            <Link className="link-arrow" href="/patients#insurance">
              Check your plan →
            </Link>
          </div>
          <InsuranceMarquee />
        </div>
      </section>

      <section className="hp-sec" id="care">
        <div className="wrap">
          <div className="hp-head">
            <div>
              <p className="eyebrow">Our care</p>
              <h2 className="h2">Specialists for how you hear, breathe, speak, sleep &amp; more.</h2>
            </div>
            <p className="lede">Every department has its own specialists, and they all work as one team. Start anywhere and we’ll connect the rest.</p>
          </div>
          <ul className="hp-tiles">
            {departments.map((d) => (
              <li key={d.slug}>
                <TileDialog
                  label={d.name}
                  tile={
                    <>
                      <Img media={media(d.home?.photo)} alt="" sizes="(max-width: 700px) 50vw, 300px" position={d.home?.photoPosition} />
                      <span className="hp-tile-name serif">{d.name}</span>
                      <span className="hp-plus" aria-hidden="true" />
                    </>
                  }
                >
                  <Img media={media(d.home?.photo)} sizes="(max-width: 700px) 100vw, 460px" position={d.home?.photoPosition} />
                  <div className="hp-dialog-copy">
                    <h3 className="h2">{d.name}</h3>
                    <p>{d.home?.summary}</p>
                    <ul className="dchips">
                      {d.home?.chips?.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                    <div className="btn-row">
                      <Link className="btn btn--clay" href={`/care/${d.slug}`}>
                        Explore {d.home?.short} <Icon name="arrow_forward" size={18} />
                      </Link>
                    </div>
                  </div>
                </TileDialog>
              </li>
            ))}
          </ul>
          <NotSure />
        </div>
      </section>

      <section className="hp-sec hp-sec--paper">
        <div className="wrap">
          <div className="hp-who">
            <div>
              <p className="eyebrow">Who we are</p>
              <WhoText />
            </div>
            <Stats departments={departments.length} />
          </div>
          <div className="hp-bento">
            <div className="hp-card hp-card--teal">
              <p className="eyebrow">How we care for you</p>
              <h2 className="h2">
                Specialist care that feels <em style={{ color: 'var(--sea)' }}>personal.</em>
              </h2>
              <Pillars />
            </div>
            <div className="hp-bento-side">
              <CarePhoto />
              <div className="hp-card hp-card--white">
                <StoryCarousel stories={stories} allHref="/about#reviews" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="hp-sec">
        <div className="wrap">
          <Scroller
            label="Specialists"
            head={
              <div>
                <p className="eyebrow">Meet your specialists</p>
                <h2 className="h2">Deep expertise. People you’ll be glad to see again.</h2>
              </div>
            }
          >
            {lead ? (
              <Link href={`/specialists/${lead.slug}`} className="hp-lead">
                <Img media={media(lead.photo)} alt={lead.name} quality={90} sizes="(max-width: 900px) 80vw, 300px" />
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
            {portraits.map((s) => (
              <Link key={s!.id} href={`/specialists/${s!.slug}`} className="person">
                <Img media={media(s!.photo)} alt="" className="portrait" quality={90} sizes="240px" />
                <span className="name">{s!.name}</span>
                <span className="meta">{s!.role}</span>
              </Link>
            ))}
            <Link href="/specialists" className="spec-count">
              <span className="serif">{specialists.length}</span>
              <span>ENT physicians, audiologists, allergists, therapists and speech-language pathologists</span>
              <strong>Find a specialist →</strong>
            </Link>
          </Scroller>
        </div>
      </section>

      <section className="hp-sec hp-sec--flush hp-sec--last" id="resources">
        <div className="wrap hp-visit-bento">
          <div className="hp-locard">
            <Image src="/images/golden-gate.jpg" alt="The Golden Gate Bridge over the blue bay, with San Francisco beyond" width={1568} height={1046} sizes="(max-width: 960px) 100vw, 620px" />
            <div>
              <p className="eyebrow">Locations</p>
              <h2 className="h2">Ten offices, close to home.</h2>
              <details>
                <summary>
                  See offices by region <Icon name="expand_more" size={22} />
                </summary>
                <Regions />
              </details>
              <ZipSearch />
            </div>
          </div>
          <div className="hp-visit">
            <h2 className="h2">Everything you need before and after your visit</h2>
            <Resources />
          </div>
        </div>
      </section>

      <CtaBand
        heading="Ready when *you* are."
        text="Request an appointment online, or call us Monday to Friday, 8am to 5pm."
        primary={{ label: 'Book an appointment', href: '/book' }}
        secondary={{ label: `Call ${MAIN_PHONE}`, href: tel(MAIN_PHONE)! }}
      />
      <PreviewSwitch current={2} />
    </div>
  )
}
