import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Content only, from the practice's website review:
 * - (415) 415-5443 is the only phone number on the site (its AI agent routes calls) and (415) 415-5444 the only fax.
 *   Every number in stored text is rewritten; outside hospitals and surgery centres keep their address only.
 * - Meritage Medical Network is no longer listed as accepted, and the prior authorization sentence is clearer.
 * - Mountain View is in the South Bay.
 * - Balance testing is offered at Walnut Creek and 3000 California Street only.
 */
const lit = (s: string) => `'${s.replace(/'/g, "''")}'`

/** Same rewrite as the seed (src/seed/content.json), as a SQL expression on one column. */
const fix = (col: string) => {
  let e = col
  const replace = (from: string, to: string) => (e = `replace(${e}, ${lit(from)}, ${lit(to)})`)
  const regex = (from: string, to: string) => (e = `regexp_replace(${e}, ${lit(from)}, ${lit(to)}, 'g')`)
  replace(' [Dermatology phone line to confirm.]', '')
  replace(' [Program phone line to confirm.]', '')
  replace('the Brown & Toland, Hill Physicians and Meritage medical groups', 'the Brown & Toland and Hill Physicians medical groups')
  replace('Brown & Toland, Hill and Meritage HMOs', 'Brown & Toland and Hill HMOs')
  replace(
    'We seek prior authorization for any tests your physician orders, though authorization doesn’t guarantee payment. Your Explanation of Benefits will name “UCSF Clinical Integrated Partners”.',
    'Before you have a test your physician orders, we ask your insurance plan to approve it. Even with that approval, your plan may not cover the full cost. When your plan sends you an Explanation of Benefits, it will list “UCSF Clinical Integrated Partners”.',
  )
  regex(String.raw` · \(\d{3}\) \d{3}-\d{4}`, '')
  regex(String.raw`\(415\) (362-5444|839-6677|362-2615|839-8669|808-5444)`, '(415) 415-5444')
  regex(String.raw`\(\d{3}\) (?!415-5444)\d{3}-\d{4}`, '(415) 415-5443')
  return e
}

const MATCH = String.raw`\(\d{3}\) \d{3}-\d{4}|Meritage|We seek prior authorization|phone line to confirm`
const SKIP = ['payload_migrations', 'users', 'users_sessions', 'payload_preferences', 'payload_preferences_rels', 'payload_locked_documents', 'payload_locked_documents_rels']

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  const res = await db.execute(sql`
    SELECT c.table_name, c.column_name, c.data_type
    FROM information_schema.columns c
    JOIN information_schema.tables t ON t.table_schema = c.table_schema AND t.table_name = c.table_name
    WHERE c.table_schema = 'public' AND t.table_type = 'BASE TABLE' AND c.data_type IN ('character varying', 'text', 'jsonb')
  `)
  const cols = ((res as { rows?: unknown[] }).rows ?? (res as unknown as unknown[])) as { table_name: string; column_name: string; data_type: string }[]
  for (const { table_name, column_name, data_type } of cols) {
    if (SKIP.includes(table_name)) continue
    const c = `"${column_name.replace(/"/g, '""')}"`
    const t = `"${table_name.replace(/"/g, '""')}"`
    const value = data_type === 'jsonb' ? `(${fix(`${c}::text`)})::jsonb` : fix(c)
    await db.execute(sql.raw(`UPDATE ${t} SET ${c} = ${value} WHERE ${c}::text ~ ${lit(MATCH)}`))
  }

  // Mountain View is in the South Bay
  const mv = await payload.find({ collection: 'offices', where: { slug: { equals: 'mtnview' } }, depth: 0, limit: 1, req })
  if (mv.docs[0]) await payload.update({ collection: 'offices', id: mv.docs[0].id, data: { region: 'South Bay' }, req })

  // Balance testing: Walnut Creek and 3000 California Street only
  const { docs: offices } = await payload.find({ collection: 'offices', where: { slug: { in: ['walnut', 'calst'] } }, depth: 0, limit: 10, req })
  const { docs } = await payload.find({ collection: 'departments', where: { slug: { equals: 'balance' } }, depth: 0, limit: 1, req })
  const balance = docs[0]
  if (balance && offices.length) {
    await payload.update({
      collection: 'departments',
      id: balance.id,
      data: {
        offices: ['walnut', 'calst'].map((s) => offices.find((o) => o.slug === s)?.id).filter((id): id is number => typeof id === 'number'),
        facts: (balance.facts || []).map((f) =>
          f.big === 'Union Square' ? { ...f, big: 'Walnut Creek & SF', small: '365 Lennon Lane and 3000 California Street' } : f,
        ),
        whereHeading: 'Balance testing in Walnut Creek and San Francisco',
        whereNote:
          'At our Walnut Creek office and at 3000 California Street, San Francisco, Monday to Friday, 8am to 5pm. Balance testing and consultations are also offered with SH Audiology, including by telehealth.',
      },
      req,
    })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content change; earlier versions stay in the admin's version history.
}
