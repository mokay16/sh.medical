import path from 'path'
import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

/**
 * Content only: Dr. Challapalli's feedback on the Facial Plastics site (12/2026).
 * 1. She is board certified: her title and bio say so.
 * 2. Head & neck oncology, skull base and thyroid surgery are separate fields from facial plastics:
 *    they come off the Facial Plastics pages and are listed on Dr. Kazi's profile instead.
 * 3. Lip augmentation, fat injections and the skin-care regimen cards are removed.
 * 4. A Hair Restoration card is added: medical therapy and FUE/FUT hair transplantation.
 */
const ONCOLOGY = ['Head & Neck Oncology', 'Skull Base Surgery', 'Thyroid & Parathyroid Surgery']
const AESTHETIC_GONE = ['Lip Augmentation', 'Fat Injections', 'Medical-grade skin & hair care']
const HAIR = {
  title: 'Hair Restoration',
  description: 'Medical therapy for hair loss, and FUE and FUT hair transplantation for natural-looking density. Cosmetic · Dr. Challapalli.',
  imagePosition: 'center 30%',
}
const KAZI_SECTION = {
  heading: 'Head & Neck Oncology and Skull Base Surgery',
  items: [
    'Head and neck oncology: surgical management of head and neck cancers, including thyroid, salivary gland and sino-nasal tumors, and other malignant conditions.',
    'Skull base surgery: endoscopic surgery for skull base tumors and complex lesions, with advanced fellowship training at Loma Linda University.',
    'Thyroid and parathyroid surgery: thyroid nodules, thyroid cancer and parathyroid disorders.',
  ],
}
const TEXT: [string, string][] = [
  [
    'Facial plastic & reconstructive surgery, head & neck oncology, and advanced cosmetic procedures, led by fellowship-trained surgeons at SH Medical.',
    'Facial plastic & reconstructive surgery and advanced cosmetic procedures, led by fellowship-trained surgeons at SH Medical.',
  ],
  [
    'Our fellowship-trained surgeons perform a full spectrum of facial plastic, reconstructive, head & neck oncologic, and skull base procedures.',
    'Our fellowship-trained surgeons perform a full spectrum of cosmetic and reconstructive facial plastic surgery, from rhinoplasty and facelifts to facial reconstruction and hair restoration.',
  ],
  [
    'Fellowship-trained surgeons performing cosmetic, reconstructive, oncologic, and skull base procedures across San Francisco and the Bay Area.',
    'Fellowship-trained surgeons performing cosmetic and reconstructive procedures across San Francisco and the Bay Area.',
  ],
  [
    'Rejuvenation without surgery, from neuromodulators and fillers to laser, microneedling and medical-grade skin care.',
    'Rejuvenation without surgery, from neuromodulators and fillers to laser and microneedling.',
  ],
]

type Item = { title?: string | null; [k: string]: unknown }
const without = <T extends Item>(items: T[] | null | undefined, titles: string[]) => (items || []).filter((i) => !titles.includes(i.title || ''))
const swap = (text: string | null | undefined) => TEXT.find(([from]) => from === text)?.[1] ?? text ?? undefined

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  // 1 · Dr. Challapalli is board certified, and hair restoration is among her interests
  const { docs: ch } = await payload.find({ collection: 'specialists', where: { slug: { equals: 'sai-challapalli-md' } }, depth: 0, limit: 1, req })
  if (ch[0]) {
    const bio = (ch[0].bio || []).map((b) => ({
      text: b.text
        .replace('is an Otolaryngology/Head and Neck Surgeon and fellowship-trained', 'is a board-certified Otolaryngology/Head and Neck Surgeon and fellowship-trained')
        .replace('facial reconstruction of skin cancer defects, and facial trauma.', 'facial reconstruction of skin cancer defects, facial trauma, and hair restoration.'),
    }))
    await payload.update({
      collection: 'specialists',
      id: ch[0].id,
      data: { title: 'Board-Certified Otolaryngologist – Head and Neck Surgeon · Fellowship-Trained Facial Plastic and Reconstructive Surgeon', bio },
      req,
    })
  }

  // 2 · Oncology and skull base surgery are listed on Dr. Kazi's profile
  const { docs: kazi } = await payload.find({ collection: 'specialists', where: { slug: { equals: 'aasif-kazi-md-pharm-d' } }, depth: 0, limit: 1, req })
  if (kazi[0] && !(kazi[0].sections || []).some((s) => s.heading === KAZI_SECTION.heading)) {
    const sections = (kazi[0].sections || []).map((s) => ({ heading: s.heading, items: s.items }))
    await payload.update({ collection: 'specialists', id: kazi[0].id, data: { sections: [KAZI_SECTION, ...sections] }, req })
  }

  // Facial Plastics pages
  const { docs } = await payload.find({ collection: 'departments', where: { slug: { equals: 'facial-plastics' } }, depth: 0, limit: 1, req })
  const d = docs[0]
  if (d) {
    const photo = await payload.create({
      collection: 'media',
      data: { alt: 'A clinician examines a smiling man’s hairline during a hair restoration consultation' },
      filePath: path.resolve(process.cwd(), 'public/uploads/fp-sx-hair.jpg'),
      req,
    })
    let items = without(d.conditions?.items, [...ONCOLOGY, HAIR.title])
    const at = items.findIndex((i) => i.title === 'Free Flap Reconstruction')
    const hair = { ...HAIR, image: photo.id }
    items = at < 0 ? [...items, hair] : [...items.slice(0, at), hair, ...items.slice(at)]
    const glance = (d.overview?.glance || []).filter((g) => !['Head & Neck Oncology', 'Skull Base Surgery'].includes(g))
    if (!glance.includes('Hair Restoration')) glance.splice(Math.min(3, glance.length), 0, 'Hair Restoration')

    await payload.update({
      collection: 'departments',
      id: d.id,
      data: {
        intro: swap(d.intro),
        overview: { ...d.overview, glance, paras: (d.overview?.paras || []).map((p) => ({ ...p, text: swap(p.text) || '' })) },
        conditions: { ...d.conditions, lede: swap(d.conditions?.lede), items },
        treatments: { ...d.treatments, lede: swap(d.treatments?.lede), items: without(d.treatments?.items, AESTHETIC_GONE) },
        gallery: d.gallery
          ? { ...d.gallery, photos: (d.gallery.photos || []).map((p) => (p.caption === 'Medical-grade skin care' ? { ...p, caption: 'Skin rejuvenation' } : p)) }
          : d.gallery,
        feature: d.feature ? { ...d.feature, chips: (d.feature.chips || []).filter((c) => c !== 'Lip augmentation') } : d.feature,
        results: d.results ? { ...d.results, pairs: (d.results.pairs || []).filter((p) => p.caption !== 'Lips') } : d.results,
      },
      req,
    })
  }

  // Dermatology no longer promises skin-care regimens from the facial plastics team
  const { docs: derm } = await payload.find({ collection: 'departments', where: { slug: { equals: 'dermatology' } }, depth: 0, limit: 1, req })
  const de = derm[0]
  if (de?.conditions?.items) {
    const items = de.conditions.items.map((i) =>
      i.title === 'Injectables and skin care' ? { ...i, title: 'Injectables', description: 'Botox®, Dysport® and dermal fillers with our facial plastics team.' } : i,
    )
    await payload.update({ collection: 'departments', id: de.id, data: { conditions: { ...de.conditions, items } }, req })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Content changes; earlier versions stay in the admin's version history.
}
