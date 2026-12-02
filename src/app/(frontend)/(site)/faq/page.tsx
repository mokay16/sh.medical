import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/JsonLd'
import { MAIN_PHONE, getDepartments, tel } from '@/lib/content'
import { FaqHub, type Faq } from './FaqHub'
import { faqId } from './faq-id'

export const metadata: Metadata = {
  title: 'Frequently asked questions',
  description: 'Answers to common questions about ENT, hearing, allergy, sleep, voice, balance and surgery care at SH Medical.',
}


/** Every department's FAQ, gathered from the CMS into one searchable page. */
export default async function FaqPage() {
  const departments = await getDepartments()
  const faqs: Faq[] = []
  for (const d of departments) {
    for (const f of d.faq || []) {
      faqs.push({ id: faqId(d.slug, f.question), question: f.question, answer: f.answer, dept: d.slug, deptName: d.name, deptHref: `/care/${d.slug}` })
    }
  }
  const withFaqs = departments.filter((d) => d.faq?.length).map((d) => ({ slug: d.slug, name: d.name, count: d.faq!.length }))

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
        }}
      />
      <section className="page-heading">
        <div className="wrap">
          <p className="eyebrow">Patients</p>
          <h1 className="h1">Questions, answered.</h1>
          <p className="lede" style={{ maxWidth: 640 }}>
            Common questions about our care, testing, treatment and insurance, from every SH Medical department. Can’t find yours?{' '}
            <a href={tel(MAIN_PHONE)}>Call {MAIN_PHONE}</a> or <Link href="/contact">send us a message</Link>.
          </p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 'clamp(32px, 4vw, 56px)' }}>
        <div className="wrap">
          <FaqHub faqs={faqs} departments={withFaqs} />
        </div>
      </section>
    </>
  )
}
