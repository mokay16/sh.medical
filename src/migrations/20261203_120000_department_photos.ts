import fs from 'fs'
import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

// Content only: photos on every department's treatment and condition cards, plus a banner over each section
// (the same as Facial Plastics). Taken from the seed content, so a fresh site and the live site match.
const DEPARTMENTS = ["allergy", "audiology", "balance", "dermatology", "ent", "sleep", "surgery", "voice", "wellness"]

type Item = { id?: string | null; title: string; description: string; image?: unknown; imagePosition?: string | null }
type Section = { image?: unknown; imagePosition?: string | null; items?: Item[] | null } & Record<string, unknown>
type Seed = { image?: string; imageAlt?: string; imagePosition?: string; items?: string[][] }

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const content = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/seed/content.json'), 'utf8'))
  const uploads = path.resolve(process.cwd(), 'public/uploads')
  const files = fs.readdirSync(uploads)
  const cache = new Map<string, number>()
  const upload = async (name: string, alt: string) => {
    if (cache.has(name)) return cache.get(name)
    const file = files.find((f) => f.startsWith(name + '.'))
    if (!file) return undefined
    const id = (await payload.create({ collection: 'media', data: { alt }, filePath: path.join(uploads, file), req })).id
    cache.set(name, id)
    return id
  }

  for (const slug of DEPARTMENTS) {
    const { docs } = await payload.find({ collection: 'departments', where: { slug: { equals: slug } }, depth: 0, limit: 1, req })
    const live = docs[0]
    const seed = content.departments.find((d: { slug: string }) => d.slug === slug)
    if (!live || !seed) continue
    const data: Record<string, Section> = {}
    for (const key of ['treatments', 'conditions'] as const) {
      const now = live[key] as Section | undefined
      const want = seed[key] as Seed | undefined
      if (!now || !want) continue
      const photos = new Map((want.items || []).filter((it) => it[2]).map((it) => [it[0], it]))
      const items: Item[] = []
      for (const it of now.items || []) {
        const p = photos.get(it.title)
        items.push(p && !it.image ? { ...it, image: await upload(p[2], p[4] || p[0]), imagePosition: p[3] || 'center' } : it)
      }
      // cards the seed has that the live page doesn't yet (e.g. Voice: Vocal tremor)
      for (const it of want.items || []) {
        if (!(now.items || []).some((x) => x.title === it[0])) {
          items.push({ title: it[0], description: it[1], ...(it[2] ? { image: await upload(it[2], it[4] || it[0]), imagePosition: it[3] || 'center' } : {}) })
        }
      }
      const banner = want.image && !now.image ? await upload(want.image, want.imageAlt || '') : undefined
      data[key] = { ...now, items, ...(banner ? { image: banner, imagePosition: want.imagePosition || 'center' } : {}) }
    }
    if (Object.keys(data).length) await payload.update({ collection: 'departments', id: live.id, data, req })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content only; photos can be changed per card in the admin.
}
