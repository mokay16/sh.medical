import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/** Content only: new portraits for Anita Kirubakaran and Michelle Joseph (administrative team). */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const slug of ['anita-kirubakaran', 'michelle-joseph']) {
    const { docs } = await payload.find({ collection: 'staff', where: { slug: { equals: slug } }, depth: 0, limit: 1, req })
    if (!docs[0]) continue
    const photo = await payload.create({
      collection: 'media',
      data: { alt: docs[0].name },
      filePath: path.resolve(process.cwd(), `public/uploads/staff-${slug}-portrait.jpg`),
      req,
    })
    await payload.update({ collection: 'staff', id: docs[0].id, data: { photo: photo.id }, req })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
