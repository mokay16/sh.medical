import { refreshHooks } from '../lib/revalidate'
import type { CollectionConfig, Field } from 'payload'

/** Text fields accept *italic* and **bold** markers, rendered on the site. */
const formattingHint = 'Use *asterisks* for italic and **double asterisks** for bold.'

const titleDescription = (name: string, label?: string, withImage = false): Field => ({
  name,
  type: 'array',
  labels: label ? { singular: label, plural: `${label}s` } : undefined,
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    ...(withImage
      ? ([
          { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Optional photo shown on the card' } },
          { name: 'imagePosition', type: 'text', defaultValue: 'center' },
        ] as Field[])
      : []),
  ],
})

const paragraphs = (name: string): Field => ({
  name,
  type: 'array',
  labels: { singular: 'Paragraph', plural: 'Paragraphs' },
  fields: [{ name: 'text', type: 'textarea', required: true }],
})

const navLabel = (defaultValue: string): Field => ({
  name: 'navLabel',
  type: 'text',
  defaultValue,
  admin: { description: 'Name of this page in the department menu; the page address is made from it.' },
})

export const Departments: CollectionConfig = {
  slug: 'departments',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'brand', 'phone', 'order'],
  },
  hooks: refreshHooks,
  access: {
    read: () => true,
  },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'e.g. Allergy, asthma & immunology' } },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, admin: { position: 'sidebar', description: 'Page address: /care/<slug>' } },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar' } },
    { name: 'tag', type: 'text', required: true, admin: { position: 'sidebar', description: 'Short label for office cards and filters, e.g. ENT' } },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Brand & hero',
          fields: [
            { name: 'brand', type: 'text', required: true, admin: { description: 'e.g. SH Allergy, Asthma & Immunology' } },
            { name: 'shortBrand', type: 'text', required: true, admin: { description: 'Shown in the department header, e.g. SH Allergy' } },
            { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'White logo on transparent background. Without one, a placeholder badge is shown.' } },
            {
              type: 'row',
              fields: [
                { name: 'phone', type: 'text', required: true },
                { name: 'fax', type: 'text', admin: { description: 'Shown in the department footer, e.g. (415) 362-2615' } },
                { name: 'phoneLabel', type: 'text', required: true, admin: { description: 'e.g. Allergy' } },
                { name: 'bookLabel', type: 'text', required: true, admin: { description: 'e.g. Book an allergy appointment' } },
              ],
            },
            { name: 'eyebrow', type: 'text', required: true },
            { name: 'headline', type: 'text', required: true, admin: { description: formattingHint } },
            { name: 'intro', type: 'textarea', required: true },
            { name: 'photo', type: 'upload', relationTo: 'media', admin: { description: 'Hero photo (recommended)' } },
            { name: 'photoPosition', type: 'text', defaultValue: 'center', admin: { description: 'CSS object-position, e.g. center 30%' } },
            {
              name: 'originalImages',
              type: 'checkbox',
              defaultValue: false,
              admin: { description: 'Serve this department’s photos, logo and team portraits as the original files (e.g. full-quality JPEG) instead of converting them to WebP. Pages load more slowly.' },
            },
            {
              type: 'row',
              fields: [
                { name: 'heroSecondaryLabel', type: 'text', admin: { description: 'Second hero button; defaults to calling the department' } },
                { name: 'heroSecondaryHref', type: 'text' },
              ],
            },
            {
              name: 'facts',
              type: 'array',
              maxRows: 3,
              fields: [
                { name: 'big', type: 'text', required: true },
                { name: 'small', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Home page card',
          fields: [
            {
              name: 'home',
              type: 'group',
              fields: [
                { name: 'short', type: 'text', required: true, admin: { description: 'Used in “Explore …” on the home page' } },
                { name: 'summary', type: 'textarea', required: true },
                { name: 'chips', type: 'text', hasMany: true },
                { name: 'photo', type: 'upload', relationTo: 'media' },
                { name: 'photoPosition', type: 'text', defaultValue: 'center' },
              ],
            },
          ],
        },
        {
          label: 'Overview',
          fields: [
            {
              name: 'overview',
              type: 'group',
              fields: [
                { name: 'eyebrow', type: 'text' },
                { name: 'heading', type: 'text', required: true },
                paragraphs('paras'),
                { name: 'glanceTitle', type: 'text' },
                { name: 'glance', type: 'text', hasMany: true },
                { name: 'note', type: 'textarea' },
              ],
            },
            {
              name: 'gallery',
              type: 'group',
              admin: { description: 'Optional photo mosaic on the overview (the first photo is shown largest)' },
              fields: [
                { name: 'eyebrow', type: 'text' },
                { name: 'heading', type: 'text' },
                {
                  name: 'photos',
                  type: 'array',
                  maxRows: 5,
                  fields: [
                    { name: 'image', type: 'upload', relationTo: 'media', required: true },
                    { name: 'caption', type: 'text' },
                    { name: 'position', type: 'text', defaultValue: 'center' },
                  ],
                },
              ],
            },
            {
              name: 'reviews',
              type: 'array',
              fields: [
                { name: 'quote', type: 'textarea', required: true },
                { name: 'attribution', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Conditions',
          fields: [
            {
              name: 'conditions',
              type: 'group',
              fields: [
                navLabel('Conditions'),
                { name: 'eyebrow', type: 'text' },
                { name: 'heading', type: 'text', required: true },
                { name: 'lede', type: 'textarea' },
                { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Optional wide photo shown under the page heading' } },
                { name: 'imagePosition', type: 'text', defaultValue: 'center', admin: { description: 'CSS object-position, e.g. center 30%' } },
                titleDescription('items', 'Condition', true),
                {
                  name: 'categories',
                  type: 'array',
                  admin: {
                    description: 'Optional: image cards at the top of the page (e.g. Voice & Swallowing, Airway), each leading to a full write-up. Replaces the simple condition cards.',
                  },
                  fields: [
                    { name: 'title', type: 'text', required: true, admin: { description: 'Shown on the image card, e.g. Airway' } },
                    { name: 'image', type: 'upload', relationTo: 'media' },
                    { name: 'heading', type: 'text', admin: { description: 'Section heading, e.g. Airway Stenosis & Laryngeal Conditions' } },
                    { name: 'intro', type: 'textarea' },
                    {
                      name: 'groups',
                      type: 'array',
                      fields: [
                        { name: 'heading', type: 'text', admin: { description: 'e.g. Voice Conditions (optional)' } },
                        {
                          name: 'items',
                          type: 'array',
                          fields: [
                            { name: 'title', type: 'text', required: true },
                            { name: 'body', type: 'textarea', required: true, admin: { description: 'Separate paragraphs with a blank line.' } },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  name: 'programs',
                  type: 'array',
                  admin: { description: 'Optional sub-specialty panels (used by ENT and Surgery) instead of simple cards' },
                  fields: [
                    { name: 'title', type: 'text', required: true },
                    { name: 'summary', type: 'textarea', required: true },
                    { name: 'conditions', type: 'text', hasMany: true },
                    { name: 'procedures', type: 'text', hasMany: true },
                    { name: 'procLabel', type: 'text', defaultValue: 'Treatments and procedures' },
                    { name: 'more', type: 'text' },
                    { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Photo at the top of the panel' } },
                    { name: 'imagePosition', type: 'text', defaultValue: 'center', admin: { description: 'Which part of the photo to keep, e.g. center 30%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Treatments',
          fields: [
            {
              name: 'treatments',
              type: 'group',
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: false },
                {
                  name: 'onConditionsPage',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: { description: 'Show treatments on the Conditions page (one menu link, e.g. “Conditions & treatment”) instead of as their own page' },
                },
                navLabel('Treatments'),
                { name: 'eyebrow', type: 'text' },
                { name: 'heading', type: 'text' },
                { name: 'lede', type: 'textarea' },
                { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Optional wide photo shown under the page heading' } },
                { name: 'imagePosition', type: 'text', defaultValue: 'center', admin: { description: 'CSS object-position, e.g. center 30%' } },
                titleDescription('items', 'Treatment', true),
              ],
            },
          ],
        },
        {
          label: 'Feature page',
          fields: [
            {
              name: 'feature',
              type: 'group',
              admin: { description: 'A page of its own, such as Shot clinic or Hearing aids' },
              fields: [
                { name: 'enabled', type: 'checkbox', defaultValue: false },
                { name: 'onPatientsPage', type: 'checkbox', defaultValue: false, admin: { description: 'Show on the Patients page instead of as its own page' } },
                navLabel(''),
                { name: 'eyebrow', type: 'text' },
                { name: 'heading', type: 'text' },
                paragraphs('paras'),
                { name: 'chips', type: 'text', hasMany: true },
                { name: 'bullets', type: 'array', fields: [{ name: 'text', type: 'textarea', required: true }] },
                { name: 'links', type: 'text', hasMany: true },
                { name: 'image', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
        {
          label: 'Patients',
          fields: [
            {
              name: 'visit',
              type: 'group',
              fields: [
                { name: 'eyebrow', type: 'text', defaultValue: 'Your care, step by step' },
                { name: 'heading', type: 'text', required: true },
                titleDescription('steps', 'Step'),
                { name: 'note', type: 'textarea' },
                { name: 'linkLabel', type: 'text' },
              ],
            },
            {
              name: 'resources',
              type: 'array',
              fields: [
                { name: 'icon', type: 'text', admin: { description: 'Material Symbols icon name, e.g. description' } },
                { name: 'title', type: 'text', required: true },
                { name: 'description', type: 'textarea' },
                { name: 'href', type: 'text' },
              ],
            },
            {
              name: 'faq',
              type: 'array',
              labels: { singular: 'Question', plural: 'Questions' },
              fields: [
                { name: 'question', type: 'text', required: true },
                { name: 'answer', type: 'textarea', required: true, admin: { description: 'Start lines with “- ” for a bulleted list.' } },
              ],
            },
            { name: 'faqOpen', type: 'number', defaultValue: 2, admin: { description: 'How many answers start open' } },
          ],
        },
        {
          label: 'Team & locations',
          fields: [
            {
              name: 'team',
              type: 'group',
              fields: [
                { name: 'eyebrow', type: 'text', defaultValue: 'Your care team' },
                { name: 'heading', type: 'text', defaultValue: 'Meet the team' },
                { name: 'members', type: 'relationship', relationTo: 'specialists', hasMany: true },
                { name: 'emptyNote', type: 'textarea' },
              ],
            },
            { name: 'offices', type: 'relationship', relationTo: 'offices', hasMany: true },
            { name: 'officePhone', type: 'text', admin: { description: 'Phone shown for every office on the department pages' } },
            {
              name: 'officeStreet',
              type: 'text',
              admin: { description: 'Street line for this department’s first office, when it differs from the shared office address (e.g. 450 Sutter Street, Suite 1404)' },
            },
            {
              name: 'teamOnOverview',
              type: 'checkbox',
              defaultValue: false,
              admin: { description: 'Show the team (photos, names and their offices) on the overview page' },
            },
            {
              name: 'results',
              type: 'group',
              admin: { description: 'Before-and-after section on the overview. Use only real patients’ photos, with their written consent.' },
              fields: [
                { name: 'eyebrow', type: 'text' },
                { name: 'heading', type: 'text' },
                { name: 'intro', type: 'textarea' },
                {
                  name: 'pairs',
                  type: 'array',
                  fields: [
                    {
                      name: 'image',
                      type: 'upload',
                      relationTo: 'media',
                      admin: { description: 'One photo that already shows before and after side by side. Or leave empty and use the two below for a drag-to-compare slider.' },
                    },
                    { name: 'before', type: 'upload', relationTo: 'media' },
                    { name: 'after', type: 'upload', relationTo: 'media' },
                    { name: 'caption', type: 'text', admin: { description: 'e.g. Rhinoplasty · 6 months after' } },
                  ],
                },
                { name: 'pendingNote', type: 'textarea', admin: { description: 'Shown while there are no photo pairs yet' } },
              ],
            },
            {
              name: 'reviewsPage',
              type: 'checkbox',
              defaultValue: false,
              admin: { description: 'Add a Reviews page (published reviews and a “Leave a review” form) to this department’s menu' },
            },
            {
              name: 'locationsOnTeamPage',
              type: 'checkbox',
              defaultValue: false,
              admin: { description: 'Show the offices on the team page (one menu link, “Team & location”) instead of a separate Locations page' },
            },
            { name: 'whereHeading', type: 'text', required: true },
            { name: 'whereNote', type: 'textarea' },
            { name: 'ctaHeading', type: 'text', required: true },
          ],
        },
      ],
    },
  ],
}
