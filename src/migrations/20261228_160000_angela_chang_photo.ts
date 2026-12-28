import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/** Content only: new headshot for Angela L. Chang, MD, cropped to the same framing as the other providers. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { docs } = await payload.find({ collection: 'specialists', where: { slug: { equals: 'angela-l-chang-md' } }, depth: 0, limit: 1, req })
  if (!docs[0]) return
  const photo = await payload.create({
    collection: 'media',
    data: { alt: docs[0].name },
    filePath: path.resolve(process.cwd(), 'public/uploads/specialist-angela-l-chang-md-photo.jpg'),
    req,
  })
  await payload.update({ collection: 'specialists', id: docs[0].id, data: { photo: photo.id }, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
