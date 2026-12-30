import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

const VNG = 'Videonystagmography (VNG)'
const VNG_WHO = 'Our technician, Luis Fernandez, performs the test, and Michelle Weaver, Au.D., handles the report.'

/**
 * Content only, from the practice's corrections:
 * - Rosana Amaro sees patients at Walnut Creek and Pleasant Hill (not San Rafael).
 * - Michelle Weaver is the vestibular provider: role line and the balance team.
 * - The VNG card says who performs the test and who handles the report.
 */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const specialist = async (slug: string) =>
    (await payload.find({ collection: 'specialists', where: { slug: { equals: slug } }, depth: 0, limit: 1, req })).docs[0]

  const { docs: offices } = await payload.find({ collection: 'offices', where: { slug: { in: ['walnut', 'phill'] } }, depth: 0, limit: 10, req })
  const officeIds = ['walnut', 'phill'].map((s) => offices.find((o) => o.slug === s)?.id).filter((id): id is number => typeof id === 'number')
  const rosana = await specialist('rosana-amaro-au-d')
  if (rosana && officeIds.length === 2) await payload.update({ collection: 'specialists', id: rosana.id, data: { offices: officeIds }, req })

  const weaver = await specialist('michelle-weaver-au-d')
  if (weaver) await payload.update({ collection: 'specialists', id: weaver.id, data: { role: 'Doctor of audiology · Vestibular provider' }, req })

  const balance = (await payload.find({ collection: 'departments', where: { slug: { equals: 'balance' } }, depth: 0, limit: 1, req })).docs[0]
  if (!balance) return
  const members = (balance.team?.members || []).map((m) => (typeof m === 'number' ? m : m.id))
  if (weaver && !members.includes(weaver.id)) members.push(weaver.id)
  await payload.update({
    collection: 'departments',
    id: balance.id,
    data: {
      team: { ...balance.team, members },
      treatments: {
        ...balance.treatments,
        items: (balance.treatments?.items || []).map((t) =>
          t.title === VNG && !t.description?.includes('Luis Fernandez') ? { ...t, description: `${t.description || ''} ${VNG_WHO}`.trim() } : t,
        ),
      },
    },
    req,
  })
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
