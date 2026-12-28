import fs from 'fs'
import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only: every provider headshot re-cropped to the same framing (4:5, eyes about a third
 * of the way down, similar head size) so the provider cards and profiles look consistent.
 * Each specialist gets public/uploads/specialist-<slug>-framed.jpg as its photo.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { docs } = await payload.find({ collection: 'specialists', depth: 0, limit: 500, pagination: false, req })
  for (const doc of docs) {
    const file = path.resolve(process.cwd(), `public/uploads/specialist-${doc.slug}-framed.jpg`)
    if (!fs.existsSync(file)) continue
    const photo = await payload.create({ collection: 'media', data: { alt: doc.name }, filePath: file, req })
    await payload.update({ collection: 'specialists', id: doc.id, data: { photo: photo.id }, req })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
