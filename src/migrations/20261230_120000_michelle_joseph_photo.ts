import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/** Content only: new headshot for Michelle Joseph (administrative team). */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { docs } = await payload.find({ collection: 'staff', where: { slug: { equals: 'michelle-joseph' } }, depth: 0, limit: 1, req })
  if (!docs[0]) return
  const photo = await payload.create({
    collection: 'media',
    data: { alt: docs[0].name },
    filePath: path.resolve(process.cwd(), 'public/uploads/staff-michelle-joseph-2026.jpg'),
    req,
  })
  await payload.update({ collection: 'staff', id: docs[0].id, data: { photo: photo.id }, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
