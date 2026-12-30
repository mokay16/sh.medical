import type { Metadata } from 'next'
import Link from 'next/link'
import { NOTICE_INTRO, NOTICE_SECTIONS, NOTICE_WARNING } from './notice'

export const metadata: Metadata = {
  title: 'Privacy & policies',
  description: 'SH Medical’s privacy policy, Notice of Privacy Practices, accessibility, site disclaimer, photography and SMS texting policies.',
}

/** One paragraph of the notice. "1. Treatment. We use…" gets a bold title; "- " lines are list items. */
function NoticeText({ text }: { text: string }) {
  if (text.startsWith('- '))
    return (
      <ul>
        {text.split('\n').map((t) => (
          <li key={t}>{t.slice(2)}</li>
        ))}
      </ul>
    )
  const titled = text.match(/^(\d+\. [^.]+\.) ([\s\S]+)$/)
  if (titled)
    return (
      <p>
        <strong>{titled[1]}</strong> {titled[2]}
      </p>
    )
  return <p style={{ whiteSpace: 'pre-line' }}>{text}</p>
}

/** The practice's own policy wording. Change it only when SH Medical supplies new text. */
export default function Policies() {
  return (
    <>
      <section className="page-heading">
        <div className="wrap">
          <p className="eyebrow">Policies</p>
          <h1 className="h1">Privacy &amp; policies</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="prose">
            <h2 id="privacy">Privacy Policy</h2>
            <p>
              We are committed to the right to privacy for our patients and website visitors. When a person visits our web site we may collect and track
              data from our site’s server. This information helps us to improve upon the content provided on our site. Information collected may include
              how long you spend on our site, the pages you visit, your browser and operating system types and the name of your Internet service provider.
              Our web site provides the capability to request information online. To process your request, we may require that you provide us with personal
              identifying information. All information collected is held in complete confidence. It is our policy not to share the information with third
              parties for any reason, unless legally required to do so or as necessary to process your requests. If you have any questions about our
              privacy policy or our use of information gathered through our web site, please <Link href="/contact">contact us</Link>.
            </p>

            <h2 id="privacy-practices">Notice of Privacy Practices</h2>
            <p>
              <a href="/forms/notice-of-privacy-practices.pdf" download>
                Download our Notice of Privacy Practices (PDF)
              </a>
            </p>
            <p>
              <strong>{NOTICE_WARNING}</strong>
            </p>
            {NOTICE_INTRO.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <div className="faq-list">
              {NOTICE_SECTIONS.map((s) => (
                <details key={s.title}>
                  <summary>{s.title}</summary>
                  {s.text.map((t) => (
                    <NoticeText key={t} text={t} />
                  ))}
                </details>
              ))}
            </div>

            <h2 id="accessibility">Accessibility</h2>
            <p>
              SH Medical strives to make our website accessible for all users, regardless of their ability. In order to assure that our website is
              accessible, we follow the Web Content Accessibility Guidelines (WCAG 2.0), which provide website standards that are both user-friendly and
              accessible for individuals with disabilities. WCAG 2.0 guidelines include three tiers of accessibility: A, AA, and AAA. At launch, our
              website follows AA standards. On a continual basis, we monitor the changes on our website to maintain these standards. However if you
              experience any problems, please <Link href="/contact">contact our practice</Link>.
            </p>

            <h2 id="disclaimer">Site Disclaimer</h2>
            <p>
              Any use of this website or the information contained on the website is at your own risk. We will not be responsible for the consequences of
              your decision to utilize the information contained in this website. The medical information provided in this site is for educational purposes
              only, it is not intended nor implied to be a substitute for professional medical advice. Always consult your physician or healthcare
              provider prior to starting any new treatment or with any questions you may have regarding a medical condition. To view the forms listed
              below, you will need to download Adobe Reader. Please bring your completed forms with you to our office at the time of your visit.
            </p>
            <ul>
              <li>
                <a href="/forms/medical-records-release-from-sh.pdf">Release of records from SH Medical (PDF)</a>
              </li>
              <li>
                <a href="/forms/medical-records-release-to-sh.pdf">Request records be sent to SH Medical (PDF)</a>
              </li>
            </ul>

            <h2 id="photography">Stock Photography Models</h2>
            <p>
              The persons shown in photographs on this website are stock photography models (Models) and are not actual patients of, nor are they
              affiliated with, SH Medical, SH Medical’s direct and indirect parent companies, subsidiaries, or subsidiaries of its parent companies
              (“Affiliates”). SH Medical or SH Medical’s Affiliates, have obtained the rights to use the photographs via license agreements with certain
              third party stock photography companies, and SH Medical or SH Medical’s Affiliates use of the photographs is in compliance with the terms of
              those license agreements. The photographs showing the Models are used on this website for illustrative purposes only. The Models do not
              personally endorse SH Medical, or any products, services, causes, or endeavors associated with, or provided by, SH Medical or any of SH
              Medical’s Affiliates. The context in which the photographs are used on this website is not intended to reflect personally on any of the
              Models shown in the photographs. SH Medical, SH Medical’s Affiliates, their respective officers, directors, employees, agents and/or
              independent contractors assume no liability for any consequence relating directly or indirectly to the use of the photographs showing the
              Models on this website.
            </p>

            <h2 id="sms">SMS Texting</h2>
            <p>
              SH Medical Group protects your privacy and personal information. By providing your phone number to us to sign up for SMS notifications, you
              agree to the following:
            </p>
            <ul>
              <li>
                <strong>Data Collection:</strong> We collect your phone number and name as necessary for appointment reminders and notifications.
              </li>
              <li>
                <strong>Data Usage:</strong> We use your data to send appointment reminders and notifications.
              </li>
              <li>
                <strong>Data Security:</strong> We use industry-standard encryption and access controls to safeguard your information.
              </li>
              <li>
                <strong>Data Retention:</strong> Your data is kept only as long as required by healthcare regulations. After this period, it is deleted
                unless otherwise mandated by law.
              </li>
              <li>
                <strong>Opt-Out:</strong> To stop receiving messages, reply STOP to any SMS. We will process your request within 24 hours and discontinue
                sending messages.
              </li>
              <li>
                <strong>Non-Sharing Clause:</strong> We do not share your information with third parties for marketing. Information is shared only with our
                SMS provider for the secure delivery of messages.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
