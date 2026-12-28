import type { GlobalConfig } from 'payload'
import { revalidateGlobalAfterChange } from '../hooks/revalidate'

export const Header: GlobalConfig = {
  slug: 'header',
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  label: 'Header (Navigation)',
  admin: { group: 'Globals' },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'logo', type: 'upload', relationTo: 'media' },
    {
      name: 'logoWidth',
      type: 'number',
      defaultValue: 165,
      admin: { description: 'IST-Wert Desktop: 165 px' },
    },
    {
      name: 'nav',
      type: 'array',
      label: 'Hauptnavigation',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        { name: 'highlight', type: 'checkbox', defaultValue: false, label: 'Pill-Button (schwarz)' },
        {
          name: 'children',
          type: 'array',
          label: 'Mega-Panel-Einträge',
          admin: { description: 'Einträge des Mega-Panels (IST: Templates 105/1447/1459/1463)' },
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'ctaLabel',
      type: 'text',
      defaultValue: 'Kontakt',
      label: 'CTA-Label (Pill)',
    },
    {
      name: 'ctaUrl',
      type: 'text',
      defaultValue: '/kontakt/',
      label: 'CTA-Ziel',
    },
  ],
}
