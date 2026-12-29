import type { Story } from '@/components/StoryCarousel'
import { MYCHART_URL, getDepartments, getSpecialists } from '@/lib/content'

/** Same wording and data as the live home page, for the two shorter layouts under review (/home-option-1 and /home-option-2). */
export const CONCERNS: [string, string][] = [
  ['audiology', 'Hearing loss or tinnitus'],
  ['ent', 'Sinus & nasal problems'],
  ['allergy', 'Allergies & asthma'],
  ['sleep', 'Snoring & sleep'],
  ['voice', 'Voice & swallowing'],
  ['balance', 'Dizziness & balance'],
  ['', 'I’m not sure yet'],
]
export const NEAR: [string, string][] = [
  ['San Francisco', 'San Francisco'],
  ['Peninsula', 'Peninsula'],
  ['South Bay', 'South Bay'],
  ['East Bay', 'East Bay'],
  ['North Bay', 'North Bay'],
]
export const PILLARS: [title: string, text: string, quote?: string][] = [
  ['One team around you', 'ENT physicians, audiologists and allergists practice together, so a hearing test, a sinus scan and an allergy plan become one connected plan.'],
  ['Time to understand your options', 'We walk you through every treatment choice, so you decide with confidence.', '“I felt that I was given all the time I needed.”'],
  ['Close to home', 'Ten offices across San Francisco, the Peninsula, the South Bay, the East Bay and the North Bay, open weekdays 8am–5pm.'],
  ['Always advancing', 'As a clinical research affiliate, we bring emerging diagnostics and treatments in hearing and ENT care to our patients, and we pair the latest technology with integrated wellness care for the whole person.'],
]
export const REGIONS: [string, string][] = [
  ['San Francisco', 'Union Square · Pacific Heights · California Street · Castro'],
  ['Peninsula', 'San Mateo'],
  ['South Bay', 'Mountain View'],
  ['East Bay', 'Walnut Creek · Pleasant Hill · Brentwood'],
  ['North Bay', 'San Rafael · Sonoma'],
]
export const RESOURCES: [string, string, string, string][] = [
  ['description', 'New patients', 'What to bring, forms to complete and what to expect.', '/patients#new'],
  ['verified_user', 'Insurance', 'In-network plans and what to check before you come in.', '/patients#insurance'],
  ['folder_open', 'Medical records', 'Release forms to send records to us, or from us.', '/patients#records'],
  ['lock', 'Patient portal', 'Messages, results and appointments in MyChart.', MYCHART_URL],
]

export async function getHomeData() {
  const [departments, specialists] = await Promise.all([getDepartments(), getSpecialists()])
  // Featured stories first, then every department's patient reviews (skipping repeats).
  const featured: Story[] = [
    { id: 'yeung', quote: 'One week later, after my splints were removed, I can breathe so well through both nostrils now.', who: 'Patient of Dr. Andrea Yeung · deviated septum surgery · May 2025' },
    { id: 'gupta', quote: 'I love the office staff and Dr. Gupta’s care team… With her wisdom and care, my lungs are at a happy place. I have never breathed better!', who: 'Allergy & asthma patient · April 2025' },
    { id: 'best-ent', quote: 'Best ENT in SF! Very thorough and takes great care in explaining everything.', who: 'ENT patient · February 2025' },
  ]
  const key = (q: string) => q.replace(/[^a-z]/gi, '').toLowerCase().slice(0, 40)
  const seen = new Set(featured.map((f) => key(f.quote)))
  const stories: Story[] = [...featured]
  for (const d of departments) {
    for (const r of d.reviews || []) {
      if (seen.has(key(r.quote))) continue
      seen.add(key(r.quote))
      stories.push({ id: r.id || `${d.slug}-${stories.length}`, quote: r.quote, who: [r.attribution, d.name].filter(Boolean).join(' · ') })
    }
  }
  const lead = specialists.find((s) => s.slug === 'jacob-johnson-md')
  const portraits = ['terri-gallagher-au-d', 'angela-smith-pt-mspt', 'carey-philliposian-au-d', 'jeffrey-lampert-au-d', 'jenna-cullinan-au-d']
    .map((slug) => specialists.find((s) => s.slug === slug))
    .filter((s) => s && s.photo)

  return { departments, specialists, stories, lead, portraits }
}
