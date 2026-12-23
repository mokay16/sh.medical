import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CtaBand } from '@/components/sections'
import { JsonLd } from '@/components/JsonLd'
import { SITE_URL } from '@/lib/site'
import { Img, Initials } from '@/components/ui'
import { MAIN_EMAIL, MAIN_PHONE, getStaff, media, tel } from '@/lib/content'

/** Administrative staff profile: portrait with the bio beside it, and contact details in place of booking. */

type Props = { params: Promise<{ slug: string }> }

async function load(slug: string) {
  return (await getStaff()).find((x) => x.slug === slug) || null
}

export async function generateStaticParams() {
  return (await getStaff()).map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await load((await params).slug)
  return s ? { title: s.name, description: s.bio?.[0]?.text || s.jobTitle || undefined } : {}
}

export default async function StaffProfile({ params }: Props) {
  const s = await load((await params).slug)
  if (!s) notFound()
  const photo = media(s.photo)

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: s.name,
          url: `${SITE_URL}/staff/${s.slug}`,
          jobTitle: s.jobTitle || undefined,
          description: s.bio?.[0]?.text || undefined,
          image: photo?.url ? `${SITE_URL}${photo.url}` : undefined,
          worksFor: { '@type': 'MedicalOrganization', name: 'SH Medical', url: SITE_URL },
        }}
      />
      <section className="section" style={{ paddingTop: 32 }}>
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="breadcrumb" style={{ marginBottom: 32 }}>
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/specialists?care=staff">Administrative staff</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{s.name}</span>
          </nav>
          <div className="profile-hero staff-hero">
            <div className="portrait-frame">
              {photo ? (
                <Img media={photo} alt={`Portrait of ${s.name}`} quality={90} sizes="(max-width: 900px) 100vw, 400px" priority />
              ) : (
                <div className="person">
                  <Initials name={s.name} />
                </div>
              )}
            </div>
            <div className="stack" style={{ gap: 20 }}>
              <p className="eyebrow">Administrative team</p>
              <h1 className="h1">{s.name}</h1>
              {s.jobTitle ? <p className="lede">{s.jobTitle}</p> : null}
              <div className="staff-bio-text">
                {s.bio?.length ? s.bio.map((p) => <p key={p.id}>{p.text}</p>) : <p>[Biography to be supplied by SH Medical.]</p>}
              </div>
              <div className="btn-row">
                <a className="btn btn--clay" href={tel(MAIN_PHONE)}>
                  Call {MAIN_PHONE}
                </a>
                <a className="btn btn--outline" href={`mailto:${MAIN_EMAIL}`}>
                  Email {MAIN_EMAIL}
                </a>
              </div>
            </div>
          </div>
          <p style={{ marginTop: 40 }}>
            <Link className="link-arrow" href="/specialists?care=staff">
              ← All administrative staff
            </Link>
          </p>
        </div>
      </section>

      <CtaBand heading="Ready to book a visit?" text={`Book online, or call ${MAIN_PHONE}, Monday to Friday, 8am to 5pm.`} primary={{ label: 'Book an appointment', href: '/book' }} />
    </>
  )
}
