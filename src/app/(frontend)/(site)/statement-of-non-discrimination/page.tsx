import type { Metadata } from 'next'
import { LANGUAGES, RTL } from './languages'

export const metadata: Metadata = {
  title: 'Statement of Non-Discrimination',
  description: 'SH Medical’s non-discrimination notice, free aids and language services, and how to file a grievance or civil rights complaint.',
}

/** The practice's own notice. Change it only when SH Medical supplies new text. */
export default function NonDiscrimination() {
  return (
    <>
      <section className="page-heading">
        <div className="wrap">
          <p className="eyebrow">Policies</p>
          <h1 className="h1">Statement of Non-Discrimination</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="prose">
            <h2>Non-Discrimination Notice</h2>
            <p>
              SH Medical complies with applicable Federal civil rights laws and does not discriminate on the basis of race, color, national origin, age,
              disability, or sex. SH Medical does not exclude people or treat them differently because of race, color, national origin, age, disability,
              or sex.
            </p>
            <p>SH Medical provides free aids and services to people with disabilities to communicate effectively with us, such as:</p>
            <ul>
              <li>Qualified sign language interpreters</li>
              <li>Written information in other formats (large print, audio, accessible electronic formats, other formats)</li>
            </ul>
            <p>SH Medical provides free language services to people whose primary language is not English, such as:</p>
            <ul>
              <li>Qualified interpreters</li>
              <li>Information written in other languages</li>
            </ul>
            <p>If you need these services, contact our office administrator.</p>
            <p>
              If you believe that our office administrator has failed to provide these services or discriminated in another way on the basis of race, color,
              national origin, age, disability, or sex, you can file a grievance with:
            </p>
            <p>
              Phone: <a href="tel:+14153625443">(415) 362-5443</a>
              <br />
              Fax: (415) 362-5444
            </p>
            <p>
              You can file a grievance in person or by mail, fax, or email. If you need help filing a grievance, our office administrator is available to
              help you.
            </p>
            <p>
              You can also file a civil rights complaint with the U.S. Department of Health and Human Services, Office for Civil Rights, electronically
              through the Office for Civil Rights Complaint Portal, available at{' '}
              <a href="https://ocrportal.hhs.gov/ocr/smartscreen/main.jsf" style={{ overflowWrap: 'anywhere' }}>
                https://ocrportal.hhs.gov/ocr/smartscreen/main.jsf
              </a>
              , or by mail or phone at:
            </p>
            <p>
              U.S. Department of Health and Human Services
              <br />
              200 Independence Avenue, SW
              <br />
              Room 509F, HHH Building
              <br />
              Washington, D.C. 20201
              <br />
              <a href="tel:+18003681019">1-800-368-1019</a>, <a href="tel:+18005377697">800-537-7697</a> (TDD)
            </p>
            <p>
              <a href="https://www.hhs.gov/civil-rights/filing-a-complaint/complaint-process/index.html">Download complaint forms</a>
            </p>
          </div>
          <div className="languages">
            {LANGUAGES.map(([code, name, text]) => (
              <div key={code} lang={code} dir={RTL.has(code) ? 'rtl' : undefined}>
                <h3>{name}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
