import type { CollectionConfig } from 'payload'
import { revalidateRedirectAfterChange, revalidateRedirectAfterDelete } from '../hooks/revalidate'

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  hooks: {
    afterChange: [revalidateRedirectAfterChange],
    afterDelete: [revalidateRedirectAfterDelete],
  },
  admin: {
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'status', 'updatedAt'],
    group: 'Administration',
  },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'from',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Quellpfad inkl. Slash, z. B. /terminbuchen' },
    },
    {
      name: 'to',
      type: 'text',
      admin: { description: 'Zielpfad oder absolute URL; leer bei Status 410' },
      validate: (value: string | null | undefined, { data }: { data?: Record<string, unknown> }) => {
        if (data?.status === '410') return true
        return value ? true : 'Ziel ist Pflicht (außer bei Status 410)'
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: '301',
      options: [
        { label: '301 permanent', value: '301' },
        { label: '302 temporär', value: '302' },
        { label: '410 gone', value: '410' },
      ],
    },
    { name: 'note', type: 'text', label: 'Notiz / Begründung' },
  ],
}
