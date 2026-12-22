import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only:
 * - Union Square shows the real 450 Sutter Street entrance (Wikimedia Commons, BrokenSphere, CC BY 3.0;
 *   credited on the Locations page) instead of a general view of the city.
 * - Departments are described as a division of SH Medical, not "part of" it.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { docs: offices } = await payload.find({ collection: 'offices', where: { slug: { equals: 'union' } }, depth: 0, limit: 1, req })
  if (offices[0]) {
    const photo = await payload.create({
      collection: 'media',
      data: { alt: 'The gold Art Deco entrance canopy of 450 Sutter Street, marked “Four Fifty Sutter”' },
      filePath: path.resolve(process.cwd(), 'public/uploads/office-union-450-sutter.jpg'),
      req,
    })
    await payload.update({ collection: 'offices', id: offices[0].id, data: { photo: photo.id }, req })
  }

  const { docs: depts } = await payload.find({ collection: 'departments', where: { slug: { equals: 'audiology' } }, depth: 0, limit: 1, req })
  const d = depts[0]
  if (d?.overview?.paras) {
    const paras = d.overview.paras.map((p) => ({ ...p, text: (p.text || '').replace('As part of SH Medical,', 'As a division of SH Medical,') }))
    await payload.update({ collection: 'departments', id: d.id, data: { overview: { ...d.overview, paras } }, req })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content changes; earlier versions stay in the admin's version history.
}
