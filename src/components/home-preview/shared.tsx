import Image from 'next/image'
import Link from 'next/link'
import { HeroPhoto } from '@/components/HeroPhoto'
import { Icon } from '@/components/ui'
import { MAIN_PHONE, tel } from '@/lib/content'
import { CONCERNS, NEAR, PILLARS, REGIONS, RESOURCES } from './data'

/** Hero, unchanged from the live home page. */
export function Hero() {
  return (
      <section className="home-hero home-hero--full">
        <div className="wrap home-hero-copy">
          <h1 className="h1 home-h1">
            Care for the senses that <em>connect you</em> to life.
          </h1>
          <p className="lede" style={{ fontSize: 22, maxWidth: 500 }}>
            Hearing, breathing, speaking, sleeping &amp; feeling steady. Since 1940, SH Medical’s Bay Area specialists have worked side by side to help
            patients of every age live fully.
          </p>
          <div className="btn-row">
            <Link className="btn btn--clay" href="/book">
              Book an appointment
            </Link>
            <Link className="btn btn--outline" href="/specialists">
              Find a specialist
            </Link>
          </div>
        </div>
        <div className="home-hero-photo">
          {/* Art-directed: a wide crop with the pair right of the headline on desktop, a centred crop on phones */}
          <HeroPhoto
            desktop="/images/home-hero.jpg"
            mobile="/images/home-hero-mobile-tall.jpg"
            alt="A smiling grandfather in a green T-shirt with his young grandson hugging him from behind, outdoors in the sun"
          />
        </div>
        <div className="wrap">
          <form action="/specialists" className="finder">
            <p className="serif finder-title">What can we help with?</p>
            <div className="finder-field">
              <label htmlFor="hero-concern">Concern or specialty</label>
              <select id="hero-concern" name="care" defaultValue="audiology">
                {CONCERNS.map(([v, l]) => (
                  <option key={l} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="finder-field finder-near">
              <label htmlFor="hero-near">Near</label>
              <select id="hero-near" name="region" defaultValue="San Francisco">
                {NEAR.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn btn--teal finder-go" type="submit">
              Find care <Icon name="arrow_forward" size={18} className="ms--sm" />
            </button>
          </form>
        </div>
      </section>
  )
}

export function Stats({ departments }: { departments: number }) {
  return (
    <div className="hp-stats">
      {(
        [
          ['1940', '', 'Founded in San Francisco by Dr. Meyer Schindler'],
          [String(departments), '', 'Specialties, from ENT to dermatology'],
          ['10', '', 'Offices from Sonoma to Mountain View'],
          ['4.9', ' / 5', 'Average rating from patient reviews'],
        ] as const
      ).map(([big, suffix, small]) => (
        <div key={small}>
          <div className="serif hp-stat">
            {big}
            {suffix ? <span>{suffix}</span> : null}
          </div>
          <p>{small}</p>
        </div>
      ))}
    </div>
  )
}

export function WhoText() {
  return (
    <p className="serif hp-who-text">
      We began as a family ENT practice in San Francisco in 1940. Today our ENT doctors, audiologists, allergists and therapists care for you{' '}
      <em>as one team</em>, so every part of your care connects.
    </p>
  )
}

/** The four "how we care" points; one opens at a time. */
export function Pillars() {
  return (
    <div className="hp-pillars">
      {PILLARS.map(([t, d, quote], i) => (
        <details key={t} name="hp-pillars" open={i === 0}>
          <summary>
            <span className="serif hp-num">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="h3">{t}</h3>
            <Icon name="expand_more" size={26} />
          </summary>
          <div className="hp-pillar-body">
            <p>{d}</p>
            {quote ? (
              <figure>
                <blockquote className="serif">{quote}</blockquote>
                <figcaption>SH Medical patient</figcaption>
              </figure>
            ) : null}
          </div>
        </details>
      ))}
    </div>
  )
}

export function CarePhoto() {
  return (
    <Image
      src="/images/how-we-care.jpg"
      alt="A woman walks along a fallen log in a redwood forest, arms outstretched"
      width={891}
      height={594}
      sizes="(max-width: 960px) 100vw, 560px"
      className="hp-care-photo"
    />
  )
}

export function NotSure() {
  return (
    <div className="hp-notsure">
      <div>
        <p className="serif">Not sure where to start?</p>
        <p className="muted">Tell us what’s going on and our care team will match you with the right specialist.</p>
      </div>
      <div className="btn-row">
        <Link className="btn btn--clay" href="/book?care=not-sure">
          Get matched
        </Link>
        <a className="btn btn--outline" href={tel(MAIN_PHONE)}>
          Call {MAIN_PHONE}
        </a>
      </div>
    </div>
  )
}

export function Regions() {
  return (
    <dl className="loc-regions">
      {REGIONS.map(([r, list]) => (
        <div key={r}>
          <dt>{r}</dt>
          <dd>{list}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ZipSearch() {
  return (
    <form action="/locations" className="loc-search">
      <label htmlFor="home-zip" className="visually-hidden">
        ZIP code or city
      </label>
      <input id="home-zip" name="q" inputMode="text" placeholder="Enter your ZIP code or city" />
      <button className="btn btn--clay" type="submit">
        Find nearest
      </button>
    </form>
  )
}

export function Resources() {
  return (
    <div className="hp-resources">
      {RESOURCES.map(([icon, t, d, href]) => (
        <a key={t} href={href} className="hp-resource">
          <Icon name={icon} size={28} />
          <span>
            <strong className="serif">{t}</strong>
            <span>{d}</span>
          </span>
        </a>
      ))}
    </div>
  )
}

/** Review aid only: jump between the live home page, the one before it and the two other options. */
export function PreviewSwitch({ current }: { current: 0 | 1 | 2 }) {
  return (
    <nav className="hp-switch" aria-label="Home page previews">
      <Link href="/">Live</Link>
      <Link href="/home-previous" aria-current={current === 0 ? 'page' : undefined}>
        Previous
      </Link>
      <Link href="/home-option-1" aria-current={current === 1 ? 'page' : undefined}>
        Option 1
      </Link>
      <Link href="/home-option-2" aria-current={current === 2 ? 'page' : undefined}>
        Option 2
      </Link>
    </nav>
  )
}
