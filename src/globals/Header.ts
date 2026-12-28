import type { GlobalConfig } from 'payload'

export const Header: GlobalConfig = {
  slug: 'header',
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
