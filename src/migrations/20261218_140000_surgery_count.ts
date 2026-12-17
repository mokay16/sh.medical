import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

// Content only: the Surgery team has 10 surgeons after the provider-directory update, so the headline figure follows.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { docs } = await payload.find({ collection: 'departments', where: { slug: { equals: 'surgery' } }, depth: 0, limit: 1, req })
  const d = docs[0]
  if (!d?.facts) return
  const facts = d.facts.map((f) => (f.big === '11 surgeons' ? { ...f, big: '10 surgeons' } : f))
  await payload.update({ collection: 'departments', id: d.id, data: { facts }, req })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
