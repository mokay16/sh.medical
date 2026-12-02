import type { Metadata } from 'next'
import { MAIN_PHONE, getDepartments, tel } from '@/lib/content'
import { CareGuide } from './CareGuide'

export const metadata: Metadata = {
  title: 'Find the right care',
  description: 'Tell us what’s bothering you and see which SH Medical department treats it, with specialists, booking and phone numbers.',
}

/** A simple guide from symptoms to the right department. General information only, never a diagnosis. */
export default async function FindCare() {
  const departments = await getDepartments()
  const info = departments.map((d) => ({ slug: d.slug, name: d.name, summary: d.home?.summary || '', phone: d.phone || MAIN_PHONE }))

  return (
    <>
      <section className="page-heading">
        <div className="wrap">
          <p className="eyebrow">Find the right care</p>
          <h1 className="h1">
            What’s bothering you? <em>We’ll point the way.</em>
          </h1>
          <p className="lede" style={{ maxWidth: 640 }}>
            Choose what you’re dealing with and we’ll show which of our departments treats it. This is a guide to finding the right specialist, not a
            diagnosis.
          </p>
          <aside className="guide-urgent" aria-label="Urgent symptoms">
            <strong>Call 911 or go to the nearest emergency room</strong> for trouble breathing; swelling of the lips, tongue or throat; sudden severe
            dizziness with weakness, numbness, slurred speech or a drooping face; or bleeding that won’t stop.
            <span>
              Sudden hearing loss in one ear needs prompt care: <a href={tel(MAIN_PHONE)}>call us the same day</a>.
            </span>
          </aside>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 'clamp(32px, 4vw, 56px)' }}>
        <div className="wrap">
          <CareGuide departments={info} mainPhone={MAIN_PHONE} />
        </div>
      </section>
    </>
  )
}
