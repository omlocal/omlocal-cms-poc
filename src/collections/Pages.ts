import type { CollectionConfig } from 'payload'

import { allBlocks } from '../blocks'
import { revalidatePageAfterChange, revalidatePageAfterDelete } from '../hooks/revalidate'

export const Pages: CollectionConfig = {
  slug: 'pages',
  hooks: {
    afterChange: [revalidatePageAfterChange],
    afterDelete: [revalidatePageAfterDelete],
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'parentPath', 'updatedAt'],
    group: 'Inhalte',
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'URL-Pfad ohne fuehrenden Slash, z. B. "features/storefinder"' },
    },
    {
      name: 'parentPath',
      type: 'text',
      admin: {
        description: 'Optionaler Elternpfad aus WordPress (z. B. /features/). Nur Dokumentation, kein Router.',
      },
    },
    {
      name: 'wpId',
      type: 'number',
      admin: { description: 'Alte WordPress-ID (ist-aufnahme.json)' },
    },
    {
      name: 'blocks',
      type: 'blocks',
      label: 'Seiteninhalt (Sections)',
      blocks: allBlocks,
      admin: { initCollapsed: false },
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO',
      fields: [
        // Kein 70-Zeichen-Limit: die Original-Titles sind bis 77 Zeichen lang und werden
        // 1:1 gebraucht (fix/hero-lead: 120, fix/struktur: 90, fix/titel: 80 -> hoechster Wert).
        { name: 'title', type: 'text', maxLength: 120 },
        { name: 'description', type: 'textarea', maxLength: 200 },
        { name: 'ogImage', type: 'upload', relationTo: 'media' },
        { name: 'noindex', type: 'checkbox', defaultValue: false },
        { name: 'canonical', type: 'text' },
      ],
    },
  ],
}
