import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only: 3000 California Street shows California Street in Laurel Heights, where the office is
 * (Wikimedia Commons, Pi.1415926535, CC BY-SA 3.0; credited on the Locations page), instead of a playground lawn.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { docs } = await payload.find({ collection: 'offices', where: { slug: { equals: 'calst' } }, depth: 0, limit: 1, req })
  if (!docs[0]) return
  const photo = await payload.create({
    collection: 'media',
    data: { alt: 'California Street in Laurel Heights on a sunny day, with a Muni bus heading downtown' },
    filePath: path.resolve(process.cwd(), 'public/uploads/office-calst-street.jpg'),
    req,
  })
  await payload.update({ collection: 'offices', id: docs[0].id, data: { photo: photo.id }, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
