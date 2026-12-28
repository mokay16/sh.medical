import fs from 'fs'
import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only: provider headshots re-cropped to match Jacob Johnson's framing
 * (eyes 34% from the top, eye-to-chin 26% of the frame height, 4:5).
 * Each specialist gets public/uploads/specialist-<slug>-headshot.jpg as its photo.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { docs } = await payload.find({ collection: 'specialists', depth: 0, limit: 500, pagination: false, req })
  for (const doc of docs) {
    const file = path.resolve(process.cwd(), `public/uploads/specialist-${doc.slug}-headshot.jpg`)
    if (!fs.existsSync(file)) continue
    const photo = await payload.create({ collection: 'media', data: { alt: doc.name }, filePath: file, req })
    await payload.update({ collection: 'specialists', id: doc.id, data: { photo: photo.id }, req })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
