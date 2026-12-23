import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only: new, higher-resolution headshots from the practice for eight providers.
 * The new files have new names so Blob and image caches can't serve the old pictures.
 */
const HEADSHOTS = [
  'jennifer-bock-hughes-md',
  'douglas-mann-md-mba',
  'opal-gupta-md-facaai-faaaai',
  'steven-machtinger-md',
  'mike-main-md',
  'michael-roberts-md',
  'stephanie-johannes-md',
  'conny-lu-md',
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const slug of HEADSHOTS) {
    const { docs } = await payload.find({ collection: 'specialists', where: { slug: { equals: slug } }, depth: 0, limit: 1, req })
    const specialist = docs[0]
    if (!specialist) continue
    const photo = await payload.create({
      collection: 'media',
      data: { alt: specialist.name },
      filePath: path.resolve(process.cwd(), `public/uploads/specialist-${slug}-2026.jpg`),
      req,
    })
    await payload.update({ collection: 'specialists', id: specialist.id, data: { photo: photo.id }, req })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
