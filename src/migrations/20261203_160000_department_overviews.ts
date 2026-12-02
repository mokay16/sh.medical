import fs from 'fs'
import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

// Content only: every department overview gets a photo mosaic and its team, like Facial Plastics;
// ENT and Surgery panels and the feature pages get photos. Taken from the seed content.
const SLUGS = ["allergy", "audiology", "balance", "dermatology", "ent", "sleep", "surgery", "voice", "wellness"]

type Seed = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const content = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'src/seed/content.json'), 'utf8'))
  const uploads = path.resolve(process.cwd(), 'public/uploads')
  const files = fs.readdirSync(uploads)
  const ids = new Map<string, number>()
  // reuse a photo already in the library (the cards' photos), otherwise upload it once
  const photo = async (name?: string, alt?: string) => {
    if (!name) return undefined
    if (ids.has(name)) return ids.get(name)
    const { docs } = await payload.find({ collection: 'media', where: { filename: { like: name } }, depth: 0, limit: 5, req })
    const hit = docs.find((m) => (m.filename || '').startsWith(name + '.') || (m.filename || '').startsWith(name + '-'))
    let id = hit?.id
    if (!id) {
      const file = files.find((f) => f.startsWith(name + '.'))
      if (!file) return undefined
      id = (await payload.create({ collection: 'media', data: { alt: alt || name }, filePath: path.join(uploads, file), req })).id
    }
    ids.set(name, id)
    return id
  }

  for (const slug of SLUGS) {
    const { docs } = await payload.find({ collection: 'departments', where: { slug: { equals: slug } }, depth: 0, limit: 1, req })
    const live = docs[0] as Seed | undefined
    const seed = content.departments.find((x: Seed) => x.slug === slug) as Seed | undefined
    if (!live || !seed) continue
    const data: Seed = {}

    if (seed.gallery?.photos?.length && !live.gallery?.photos?.length) {
      const photos = []
      for (const g of seed.gallery.photos) {
        const image = await photo(g.image, g.alt)
        if (image) photos.push({ image, caption: g.caption, position: g.position })
      }
      data.gallery = { eyebrow: seed.gallery.eyebrow, heading: seed.gallery.heading, photos }
    }
    if (seed.teamOnOverview && !live.teamOnOverview) data.teamOnOverview = true

    const programs = live.conditions?.programs || []
    if (programs.length && (seed.conditions?.programs || []).some((p: Seed) => p.image)) {
      const byTitle = new Map((seed.conditions.programs as Seed[]).map((p) => [p.title, p]))
      const next = []
      for (const p of programs) {
        const s = byTitle.get(p.title)
        next.push(s?.image && !p.image ? { ...p, image: await photo(s.image, s.imageAlt), imagePosition: s.imagePosition || 'center' } : p)
      }
      data.conditions = { ...live.conditions, programs: next }
    }

    if (seed.feature?.image && live.feature && !live.feature.image) {
      data.feature = { ...live.feature, image: await photo(seed.feature.image, seed.feature.img_alt) }
    }

    if (Object.keys(data).length) await payload.update({ collection: 'departments', id: live.id, data, req })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content only.
}
