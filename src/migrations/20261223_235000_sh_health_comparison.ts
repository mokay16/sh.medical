import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only, from a comparison with the live sh.health provider pages (scraped December 23, 2026):
 * - Michelle Weaver, Au.D. added (audiology), with her photo and bio from sh.health.
 * - Julie Austin gets her photo and bio from sh.health.
 * - Dr. Douglas Mann's publications, presentations, speaking engagements and research, as listed on sh.health.
 * - Emily Mathiesen removed: she is no longer on sh.health or on the organization chart.
 */
const MANN_SECTIONS: { heading: string; items: string[] }[] = [
  {
    "heading": "Key Publications",
    "items": [
      "Mann, D.G., et al. Tonsillectomy: Some Like It Hot. Laryngoscope 94:677, 1984",
      "Mann, D.G. “Upper Lid Crease Approach to the Ethmoid Sinus” Am J. of Rhinology Aug-Sept 1991",
      "Mann, D.G. “Alloplastic or Homograft Implantation for Nasal Reconstruction” in Controversies in Otolaryngology, M. Pensak, ed. Thieme Medical Publishers New York, 2001"
    ]
  },
  {
    "heading": "Presentations",
    "items": [
      "Mann, D.G., “Supratarsal Approach to the Medial Orbit and Ethmoid Sinus”, Eighth International Symposium on Infection and Allergy in the Nose, Baltimore, MD, June 1989",
      "Mann, D.G., “Transhelical Otoplasty” Presented to Eastern Section of American Academy of Facial Plastic and Reconstructive Surgery, Boca Raton, Fla. January 1992.",
      "Mann, D.G., “Browpexy via Upper Lid Blepharoplasty”, Sixth International Symposium on Facial Plastic Surgery, June, 1992.",
      "Mann, D.G. “Tip-Belt Concept in Aesthetic Rhinoplasty,” Seventh international symposium on infection and allergy in the nose, March, 1997"
    ]
  },
  {
    "heading": "Visiting Professorships",
    "items": [
      "Lecture series “Otolaryngology, Hearing, Balance, and Surgical Practices” Hahnemann University Masters Program in Audiology. 1981-1983"
    ]
  },
  {
    "heading": "Invited Speaking Engagements",
    "items": [
      "“Orbital Cellulitis” University of Pennsylvania Alumni Ophthalmological Association Scheie Eye Institute Philadelphia, PA. 1986",
      "“Vertigo: Diagnosis and Management” Medical Grand Rounds Riddle Memorial Hospital, 1987 Media, PA",
      "“Otitis Media in Children” Conference on Otolaryngology for Family Practitioners Philadelphia College of Osteopathic Medicine, 1984. Monthly to medical students and pediatric residents, Crozer-Chester Medical Center, Chester, PA",
      "“Rational Therapy of Head and Neck infections” Crozer-Chester Medical Center, 1988.",
      "“Sinusitis: The Endoscopic Approach” Riddle Memorial Hospital, 1989. Taylor Hospital, 1990 Crozer-Chester, 1991",
      "“Facial Plastic Surgery Today” Taylor Hospital 1990",
      "“The Natural Look in Facial Plastic Surgery” Media Rotary Club, 1991",
      "“Facial Rejuvenation” Riddle Memorial Hospital Community Center, May 1996",
      "“Pediatric Sinusitis” Pediatric Grand Rounds, Crozer-Chester Medical Center, March 1997",
      "“What I Learned From 99 Noses: Rhinoplasty for the 90’s” Riddle Community Center, Nov 1996",
      "“Not Just Another Pretty Nose” to weekly physician CME luncheon, Taylor Hospital, Jan 1997",
      "“Erbium-YAG Laser Treatment for Facial Resurfacing” Riddle Memorial Hospital Community Education Center 1997",
      "“Snoring and Sleep Apnea” Taylor Hospital 1998",
      "“What Every Doctor Should Know About Hearing Loss” Paoli Memorial Hospital CME conference 1999",
      "“Sinusitis-Diagnosis and Management” Paoli Memorial Hospital CME conference 2000",
      "“Management of the Stuffy, Runny Nose” Schering pharmaceutical sponsored meeting 2000",
      "“Doctor, I Have Sinus…Now what?” Riddle Medical Staff Grand Rounds 2000",
      "“Minimally invasive Facial Plastic Surgery” Riddle Community Education Center 2000",
      "“Antibiotic Usage in Sinusitis” 2000 Grand Rounds, Mercy Community Hospital 2000",
      "“New Considerations in Antibiotic Resistance in Treatment of Sinusitis” 2001",
      "“Antibiotics in Sinusitis: New Considerations” 2001",
      "“Coping with Hearing Loss” Riddle Community Education Center 2003",
      "“My Face Hurts” Falmouth Hospital Education Center 2004",
      "“Management of Common ENT Emergencies” Falmouth Hospital ER staff 2004",
      "“Vertigo, Diagnosis and Treatment” Falmouth Hospital Medical Staff 2007",
      "“Acute Otitis Externa for Pediatricians” 2005",
      "“Update on Pediatric Ear Disease” Falmouth Hospital Pediatrics 2009",
      "“What we need to know about the care of the tracheotomy patient” Respiratory therapy Department, Falmouth Hospital 2019"
    ]
  },
  {
    "heading": "Research",
    "items": [
      "L-Floxacin in Sinusitis, 1995, RW Johnson Pharmaceutical Research Institute",
      "Use of Floxin Otic for Treatment of Acute Otitis Externa, PPD Research and Daiichi Pharmaceuticals",
      "Use of Once Daily Floxin Otic for Acute Otitis Externa, PPD Research and Daiichi Pharmaceuticals"
    ]
  }
]

const WEAVER_BIO: string[] = [
  "Michelle Weaver received her B.A. in Speech, Language, and Hearing Sciences from San Diego State University in 2017 and went on to earn her Doctor of Audiology degree from the University of the Pacific in 2020. Dr. Weaver practiced in the San Francisco Bay Area at UCSF Medical Center/San Francisco General Hospital and Kaiser Permanente Vallejo. She also served as an adjunct professor at the University of the Pacific, where she taught graduate-level coursework in vestibular assessment and management.",
  "Dr. Weaver’s clinical interests include vestibular disorders, diagnostic audiology, hearing technology, and patient education. She is passionate about providing compassionate, individualized care and empowering patients through education to better understand and manage their hearing and balance health."
]

const AUSTIN_BIO: string[] = [
  "Julie Austin joins SH Medical as Healthcare Department Manager for ENT. She grew up in San Luis Obispo and attended Cal Poly, where she earned her degree in Human Development.",
  "After college, Julie spent 20 years building a career in healthcare management. She began by overseeing operations at a skilled nursing facility and later managed a chiropractic and physical therapy practice. She then took a 10-year break to stay home and raise her daughters, a time she will always be grateful for. When she was ready to return to the workforce, Julie found her way back to healthcare management, overseeing primary care, urgent care, and pediatric offices. She truly enjoys working with people, supporting teams, and helping create an environment where both patients and staff feel cared for and supported.",
  "Julie is a proud mom of two daughters, both now in college, and says being a mom has been one of the most rewarding chapters of her life. In her younger years, she was part of a belly dancing troupe, and she has recently rediscovered her love for dancing. Outside of work, she enjoys spending time with her family and embracing new opportunities to reconnect with the things she loves. Julie is excited for this next chapter and looks forward to getting to know everyone at SH Medical!"
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const upload = (alt: string, file: string) =>
    payload.create({ collection: 'media', data: { alt }, filePath: path.resolve(process.cwd(), `public/uploads/${file}`), req })
  const one = async (collection: 'specialists' | 'staff' | 'departments', slug: string) =>
    (await payload.find({ collection, where: { slug: { equals: slug } }, depth: 0, limit: 1, req })).docs[0]

  // Dr. Mann: the sections sh.health lists that the new profile didn't have yet
  const mann = await one('specialists', 'douglas-mann-md-mba')
  if (mann && 'sections' in mann) {
    const have = new Set((mann.sections || []).map((s) => s.heading))
    const add = MANN_SECTIONS.filter((s) => !have.has(s.heading))
    if (add.length) await payload.update({ collection: 'specialists', id: mann.id, data: { sections: [...(mann.sections || []), ...add] }, req })
  }

  // Michelle Weaver, Au.D.
  let weaver = await one('specialists', 'michelle-weaver-au-d')
  if (!weaver) {
    const photo = await upload('Michelle Weaver, Au.D.', 'specialist-michelle-weaver-au-d-2026.jpg')
    weaver = await payload.create({
      collection: 'specialists',
      data: {
        name: 'Michelle Weaver, Au.D.',
        slug: 'michelle-weaver-au-d',
        role: 'Doctor of audiology',
        photo: photo.id,
        bio: WEAVER_BIO.map((text) => ({ text })),
      },
      req,
    })
  }
  const audiology = await one('departments', 'audiology')
  if (audiology && weaver && 'team' in audiology) {
    const ids = ((audiology.team?.members || []) as (number | { id: number })[]).map((m) => (typeof m === 'number' ? m : m.id))
    if (!ids.includes(weaver.id as number)) {
      const brooke = await one('specialists', 'brooke-leonard-au-d')
      const at = brooke ? ids.indexOf(brooke.id as number) : -1
      const members = at >= 0 ? [...ids.slice(0, at + 1), weaver.id as number, ...ids.slice(at + 1)] : [...ids, weaver.id as number]
      await payload.update({ collection: 'departments', id: audiology.id, data: { team: { ...audiology.team, members } }, req })
    }
  }

  // Julie Austin: photo and bio
  const julie = await one('staff', 'julie-austin')
  if (julie) {
    const photo = await upload('Julie Austin', 'staff-julie-austin-2026.jpg')
    await payload.update({ collection: 'staff', id: julie.id, data: { photo: photo.id, bio: AUSTIN_BIO.map((text) => ({ text })) }, req })
  }

  // Emily Mathiesen is no longer with SH Medical
  const emily = await one('staff', 'emily-mathiesen')
  if (emily) await payload.delete({ collection: 'staff', id: emily.id, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
