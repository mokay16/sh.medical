import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only: administrative staff titles now match the organization chart (updated December 14, 2026),
 * bios that named an old title say the new one, and Julie Austin (Healthcare Department Manager, ENT) is added.
 */
const TITLES: Record<string, string> = {
  'wendy-zhu': 'Healthcare Operations Administrator',
  'sally-weiss': 'Healthcare Department Manager',
  'joyce-carter-zeigler': 'Healthcare Department Manager, Audiology',
  'jason-gomes': 'Billing & Surgery Manager',
  'heather-olk': 'Healthcare Department Manager',
  'jaymie-zimmerman': 'Healthcare Administration Liaison',
  'jesus-mejia': 'IT Support Technician',
  'hawi-awash': 'Healthcare & Outreach Coordinator',
}

const BIO: [slug: string, from: string, to: string][] = [
  ['sally-weiss', 'works daily as the Patient Care Concierge of our audiology department.', 'works daily as a Healthcare Department Manager at SH Medical.'],
  ['jason-gomes', 'He is the Billing and EHR Manager for the practice,', 'He is the Billing & Surgery Manager for the practice,'],
  ['jaymie-zimmerman', 'serves as the Business Manager at SH Medical,', 'serves as the Healthcare Administration Liaison at SH Medical,'],
  ['jesus-mejia', 'and now our Facilities & IT Coordinator.', 'and now our IT Support Technician.'],
  ['hawi-awash', 'Hawi Awash is a Branding and Marketing Strategist at SH Medical,', 'Hawi Awash is the Healthcare & Outreach Coordinator at SH Medical,'],
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const [slug, jobTitle] of Object.entries(TITLES)) {
    const { docs } = await payload.find({ collection: 'staff', where: { slug: { equals: slug } }, depth: 0, limit: 1, req })
    const person = docs[0]
    if (!person) continue
    const edits = BIO.filter(([s]) => s === slug)
    const bio = (person.bio || []).map((b) => ({ ...b, text: edits.reduce((t, [, from, to]) => t.replace(from, to), b.text) }))
    await payload.update({ collection: 'staff', id: person.id, data: { jobTitle, bio }, req })
  }

  const julie = await payload.find({ collection: 'staff', where: { slug: { equals: 'julie-austin' } }, depth: 0, limit: 1, req })
  if (!julie.docs[0]) {
    await payload.create({
      collection: 'staff',
      data: { name: 'Julie Austin', slug: 'julie-austin', jobTitle: 'Healthcare Department Manager, ENT', order: 4.5 },
      req,
    })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
