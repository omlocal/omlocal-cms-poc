import type { CollectionConfig } from 'payload'
import { revalidateMediaAfterChange, revalidateMediaAfterDelete } from '../hooks/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  hooks: {
    afterChange: [revalidateMediaAfterChange],
    afterDelete: [revalidateMediaAfterDelete],
  },
  admin: {
    useAsTitle: 'filename',
    group: 'Inhalte',
  },
  access: {
    // Oeffentlich lesbar (Frontend/API), Schreiben nur angemeldet.
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  upload: {
    staticDir: 'media',
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 480, height: 320, position: 'centre' },
      { name: 'card', width: 1024, height: 819, position: 'centre' },
      { name: 'hero', width: 2048, position: 'centre' },
    ],
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/avif'],
  },
  fields: [
    { name: 'alt', type: 'text', required: true },
    { name: 'caption', type: 'text' },
    { name: 'sourceUrl', type: 'text', label: 'Quell-URL im Altbestand (wp-content)' },
  ],
}
