import fs from 'fs'
import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only: bring providers and department pages in line with the practice's provider directory (12/8/2026).
 * Removes a provider who has left, corrects offices, languages and credentials, marks active providers as accepting
 * new patients, adds who each provider sees, rebalances department teams, and takes out procedures no provider offers.
 * The changes are listed in the JSON file beside this one, which the seed content also follows.
 */
type TeamChange = { heading?: string; add?: string[]; remove?: string[]; addFirst?: boolean }
type DeptChange = { remove?: string[]; replace?: [string, string][]; team?: TeamChange; addConditionItem?: { title: string; description: string } }
type Plan = {
  removeSpecialists: string[]
  newPatientsYes: string[]
  specialists: Record<string, { name?: string; offices?: string[]; languages?: string[]; bioReplace?: [string, string][]; bioAppend?: string[] }>
  offices: Record<string, { street?: string }>
  departments: Record<string, DeptChange>
}

const plan = (): Plan => JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/migrations/20261218_120000_provider_directory.json'), 'utf8'))

/** Drop array entries that are, or are titled, one of `gone`; swap exact strings in `swaps`. Ids and other fields are kept. */
function clean(value: unknown, gone: Set<string>, swaps: Map<string, string>): unknown {
  if (typeof value === 'string') return swaps.get(value) ?? replaceWithin(value, swaps)
  if (Array.isArray(value)) {
    return value
      .filter((v) => {
        if (typeof v === 'string') return !gone.has(v)
        if (v && typeof v === 'object') {
          const o = v as Record<string, unknown>
          return ![o.title, o.question, o.text].some((t) => typeof t === 'string' && gone.has(t))
        }
        return true
      })
      .map((v) => clean(v, gone, swaps))
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, clean(v, gone, swaps)]))
  }
  return value
}
function replaceWithin(text: string, swaps: Map<string, string>) {
  let out = text
  for (const [from, to] of swaps) if (from.length > 40 && out.includes(from)) out = out.replace(from, to)
  return out
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const p = plan()
  const { docs: officeDocs } = await payload.find({ collection: 'offices', depth: 0, limit: 100, req })
  const officeId = new Map(officeDocs.map((o) => [o.slug, o.id]))
  const { docs: people } = await payload.find({ collection: 'specialists', depth: 0, limit: 500, req })
  const personId = new Map(people.map((s) => [s.slug, s.id]))

  // Providers who have left: off every team, then removed
  const goneIds = new Set(p.removeSpecialists.map((s) => personId.get(s)).filter((id): id is number => id != null))
  const { docs: depts } = await payload.find({ collection: 'departments', depth: 0, limit: 50, req })
  for (const d of depts) {
    const members = (d.team?.members || []).map((m) => (typeof m === 'object' ? m.id : m))
    if (members.some((id) => goneIds.has(id))) {
      await payload.update({ collection: 'departments', id: d.id, data: { team: { ...d.team, members: members.filter((id) => !goneIds.has(id)) } }, req })
    }
  }
  for (const id of goneIds) await payload.delete({ collection: 'specialists', id, req })

  // Profiles
  for (const s of people) {
    if (goneIds.has(s.id)) continue
    const f = p.specialists[s.slug]
    const yes = p.newPatientsYes.includes(s.slug)
    if (!f && !yes) continue
    let bio = (s.bio || []).map((b) => ({ text: b.text }))
    for (const [from, to] of f?.bioReplace || []) bio = bio.map((b) => ({ text: b.text.replace(from, to) }))
    for (const text of f?.bioAppend || []) if (!bio.some((b) => b.text === text)) bio.push({ text })
    await payload.update({
      collection: 'specialists',
      id: s.id,
      data: {
        ...(yes ? { newPatients: 'yes' as const } : {}),
        ...(f?.name ? { name: f.name } : {}),
        ...(f?.languages ? { languages: f.languages } : {}),
        ...(f?.offices ? { offices: f.offices.map((o) => officeId.get(o)).filter((id): id is number => id != null) } : {}),
        ...(f?.bioReplace || f?.bioAppend ? { bio } : {}),
      },
      req,
    })
  }

  // Offices
  for (const [slug, data] of Object.entries(p.offices)) {
    const id = officeId.get(slug)
    if (id != null) await payload.update({ collection: 'offices', id, data, req })
  }

  // Department pages and teams
  for (const d of depts) {
    const c = p.departments[d.slug]
    if (!c) continue
    const gone = new Set(c.remove || [])
    const swaps = new Map(c.replace || [])
    const data: Record<string, unknown> = {}
    for (const key of ['overview', 'conditions', 'treatments', 'feature', 'faq'] as const) {
      const before = d[key as keyof typeof d]
      if (before == null) continue
      const after = clean(before, gone, swaps)
      if (JSON.stringify(after) !== JSON.stringify(before)) data[key] = after
    }
    if (c.addConditionItem && d.conditions) {
      const conditions = (data.conditions as typeof d.conditions) || d.conditions
      const items = conditions.items || []
      if (!items.some((i) => i.title === c.addConditionItem!.title)) data.conditions = { ...conditions, items: [...items, c.addConditionItem] }
    }
    if (c.team) {
      const latest = (await payload.findByID({ collection: 'departments', id: d.id, depth: 0, req })).team
      let members = (latest?.members || []).map((m) => (typeof m === 'object' ? m.id : m))
      const drop = new Set((c.team.remove || []).map((s) => personId.get(s)))
      members = members.filter((id) => !drop.has(id))
      const add = (c.team.add || []).map((s) => personId.get(s)).filter((id): id is number => id != null && !members.includes(id))
      members = c.team.addFirst ? [...add, ...members] : [...members, ...add]
      data.team = { ...latest, members, ...(c.team.heading ? { heading: c.team.heading } : {}) }
    }
    if (Object.keys(data).length) await payload.update({ collection: 'departments', id: d.id, data, req })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content changes; earlier versions stay in the admin's version history.
}
