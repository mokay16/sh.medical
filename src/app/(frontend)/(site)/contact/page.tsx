import type { Metadata } from 'next'
import Link from 'next/link'
import { MAIN_EMAIL, MAIN_FAX, MAIN_PHONE, MYCHART_URL, getDepartments, tel } from '@/lib/content'

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Call, fax or email SH Medical, see our hours, and message your care team.',
}

export default async function Contact() {
  const departments = await getDepartments()
  return (
    <>
      <section className="page-heading">
        <div className="wrap">
          <p className="eyebrow">Contact</p>
          <h1 className="h1">Contact us</h1>
          <p className="lede">
            Call <a href={tel(MAIN_PHONE)}>{MAIN_PHONE}</a>, Monday to Friday, 8am to 5pm. If this is a medical emergency, call 911.
          </p>
          <div className="btn-row" style={{ marginTop: 24 }}>
            <Link className="btn btn--clay" href="/book">
              Book an appointment
            </Link>
            <a className="btn btn--outline" href={MYCHART_URL}>
              Message your care team in MyChart
            </a>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2 className="h2" style={{ marginBottom: 24 }}>
            Reach us
          </h2>
          <div className="grid">
            <div className="card">
              <h3 className="h3">Phone</h3>
              <p style={{ margin: 0 }}>
                <a href={tel(MAIN_PHONE)}>{MAIN_PHONE}</a>
              </p>
              <p className="muted" style={{ margin: 0 }}>
                One number for every department and office. We’ll connect you to the right team.
              </p>
            </div>
            <div className="card">
              <h3 className="h3">Fax</h3>
              <p style={{ margin: 0 }}>{MAIN_FAX}</p>
              <p className="muted" style={{ margin: 0 }}>
                For referrals, records and forms.
              </p>
            </div>
            <div className="card">
              <h3 className="h3">Email</h3>
              <p style={{ margin: 0 }}>
                <a href={`mailto:${MAIN_EMAIL}`}>{MAIN_EMAIL}</a>
              </p>
              <p className="muted" style={{ margin: 0 }}>
                For general questions. Please don’t email medical details; message your care team in MyChart instead.
              </p>
            </div>
          </div>
          <h2 className="h2" style={{ margin: '48px 0 24px' }}>
            Our departments
          </h2>
          <div className="grid">
            {departments.map((d) => (
              <div key={d.slug} className="card">
                <h3 className="h3">{d.name}</h3>
                <Link className="more" href={`/care/${d.slug}`}>
                  About {d.home?.short || d.name}
                </Link>
              </div>
            ))}
          </div>
          <p className="muted" style={{ marginTop: 32 }}>
            Looking for an address or directions? See all <Link href="/locations">locations</Link>. For records and forms, see{' '}
            <Link href="/patients">Patients</Link>.
          </p>
        </div>
      </section>
    </>
  )
}
