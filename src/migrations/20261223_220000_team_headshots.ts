import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only: new headshots from the practice for seven providers and six administrative staff,
 * plus Emily Mathiesen (Healthcare Department Manager, ENT and Voice & Swallowing) added to the administrative team.
 * The new files have new names so Blob and image caches can't serve the old pictures.
 */
const SPECIALISTS = [
  'carey-philliposian-au-d',
  'terri-gallagher-au-d',
  'brooke-leonard-au-d',
  'ana-tejeda-au-d',
  'jenna-cullinan-au-d',
  'william-huson-au-d',
  'lauren-luk-md-fars',
]

const STAFF = ['jennifer-frank', 'anita-kirubakaran', 'navnit-kaur', 'zuzanna-zapiorkowska', 'caroline-jesudoss', 'wendy-zhu']

const EMILY_BIO = [
  'Emily Mathiesen is a strategic and results-driven healthcare leader with a passion for operational excellence and improving patient outcomes. She holds a Bachelor’s degree in Public Health from Central Washington University and has built a career dedicated to advancing healthcare services across diverse clinical environments.',
  'With a strong background in public health nonprofits, oncology care, and chronic weight management, Emily brings over 5 years of hands-on experience in multidisciplinary healthcare settings. She currently serves as the Healthcare Department Manager at SH Medical, where she oversees the ENT and Voice & Swallowing departments. In this role, she manages the day-to-day operations and strategic growth of seven clinical locations, ensuring high standards of patient care and organizational performance.',
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const upload = (alt: string, file: string) =>
    payload.create({ collection: 'media', data: { alt }, filePath: path.resolve(process.cwd(), `public/uploads/${file}`), req })

  for (const slug of SPECIALISTS) {
    const { docs } = await payload.find({ collection: 'specialists', where: { slug: { equals: slug } }, depth: 0, limit: 1, req })
    if (!docs[0]) continue
    const photo = await upload(docs[0].name, `specialist-${slug}-2026.jpg`)
    await payload.update({ collection: 'specialists', id: docs[0].id, data: { photo: photo.id }, req })
  }

  for (const slug of STAFF) {
    const { docs } = await payload.find({ collection: 'staff', where: { slug: { equals: slug } }, depth: 0, limit: 1, req })
    if (!docs[0]) continue
    const photo = await upload(docs[0].name, `staff-${slug}-2026.jpg`)
    await payload.update({ collection: 'staff', id: docs[0].id, data: { photo: photo.id }, req })
  }

  const existing = await payload.find({ collection: 'staff', where: { slug: { equals: 'emily-mathiesen' } }, depth: 0, limit: 1, req })
  if (!existing.docs[0]) {
    const photo = await upload('Emily Mathiesen', 'staff-emily-mathiesen-2026.jpg')
    await payload.create({
      collection: 'staff',
      data: {
        name: 'Emily Mathiesen',
        slug: 'emily-mathiesen',
        jobTitle: 'Healthcare Department Manager, ENT and Voice & Swallowing',
        photo: photo.id,
        bio: EMILY_BIO.map((text) => ({ text })),
        order: 7.5,
      },
      req,
    })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
