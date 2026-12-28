import type { GlobalConfig } from 'payload'
import { revalidateGlobalAfterChange } from '../hooks/revalidate'

export const Settings: GlobalConfig = {
  slug: 'settings',
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  label: 'Website-Einstellungen',
  admin: { group: 'Globals' },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'siteName', type: 'text', defaultValue: 'OMlocal! GmbH' },
    { name: 'siteUrl', type: 'text', defaultValue: 'https://omlocal.de' },
    { name: 'defaultMetaTitle', type: 'text' },
    { name: 'defaultMetaDescription', type: 'textarea' },
    { name: 'defaultOgImage', type: 'upload', relationTo: 'media' },
    {
      name: 'brand',
      type: 'group',
      label: 'Marken-Tokens (design-system.md)',
      fields: [
        { name: 'accent', type: 'text', defaultValue: '#E50812' },
        { name: 'primary', type: 'text', defaultValue: '#292929' },
        { name: 'surface', type: 'text', defaultValue: '#F6F6F6' },
        { name: 'font', type: 'text', defaultValue: 'Hanken Grotesk' },
        { name: 'radius', type: 'text', defaultValue: '50px (Buttons) / 20px (Karten)' },
        { name: 'containerWidth', type: 'text', defaultValue: '1420px' },
      ],
    },
  ],
}
