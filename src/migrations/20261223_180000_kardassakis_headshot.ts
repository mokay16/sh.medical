import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/** Content only: new headshot from the practice for Dr. Dean Kardassakis. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const slug = 'dean-kardassakis-ms-md-facaai-faaaai'
  const { docs } = await payload.find({ collection: 'specialists', where: { slug: { equals: slug } }, depth: 0, limit: 1, req })
  if (!docs[0]) return
  const photo = await payload.create({
    collection: 'media',
    data: { alt: docs[0].name },
    filePath: path.resolve(process.cwd(), `public/uploads/specialist-${slug}-2026.jpg`),
    req,
  })
  await payload.update({ collection: 'specialists', id: docs[0].id, data: { photo: photo.id }, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
