import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only: department logos. Wellness gets the SH Wellness logo; Dermatology and Surgery use the
 * SH Medical logo. White versions, like the other departments' logos.
 */
const LOGOS: [string, string][] = [
  ['wellness', 'dept-logo-sh-wellness.png'],
  ['dermatology', 'dept-logo-sh-medical.png'],
  ['surgery', 'dept-logo-sh-medical.png'],
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const created = new Map<string, number>()
  for (const [slug, file] of LOGOS) {
    const { docs } = await payload.find({ collection: 'departments', where: { slug: { equals: slug } }, depth: 0, limit: 1, req })
    if (!docs[0]) continue
    let logo = created.get(file)
    if (!logo) {
      const doc = await payload.create({
        collection: 'media',
        data: { alt: file.includes('wellness') ? 'SH Wellness logo' : 'SH Medical logo' },
        filePath: path.resolve(process.cwd(), `public/uploads/${file}`),
        req,
      })
      logo = doc.id
      created.set(file, logo)
    }
    await payload.update({ collection: 'departments', id: docs[0].id, data: { logo }, req })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change.
}
