import type { GlobalConfig } from 'payload'
import { revalidateGlobalAfterChange } from '../hooks/revalidate'

export const Footer: GlobalConfig = {
  slug: 'footer',
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  label: 'Footer',
  admin: { group: 'Globals' },
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'logo', type: 'upload', relationTo: 'media' },
    {
      name: 'columns',
      type: 'array',
      label: 'Link-Spalten',
      fields: [
        { name: 'heading', type: 'text' },
        {
          name: 'links',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
    { name: 'legalText', type: 'textarea', label: 'Rechtstext / Copyright' },
    {
      name: 'ctaLabel',
      type: 'text',
      defaultValue: 'Jetzt Demo-Termin buchen',
      label: 'CTA-Label oben rechts',
    },
    { name: 'ctaUrl', type: 'text', defaultValue: '/terminbuchen/', label: 'CTA-Ziel' },
    { name: 'creditLabel', type: 'text', defaultValue: 'Mit ♥ im Pott fabriziert', label: 'Credit-Text' },
    { name: 'creditUrl', type: 'text', defaultValue: '/ueber-uns/', label: 'Credit-Ziel' },
    {
      name: 'legalLinks',
      type: 'array',
      label: 'Rechtslinks (Bottom-Bar)',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'cookieLabel',
      type: 'text',
      defaultValue: 'Cookie Einstellungen',
      label: 'Cookie-Button-Label',
    },
  ],
}
