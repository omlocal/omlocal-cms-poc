import type { Block } from 'payload'

/**
 * Block-Bibliothek des POC.
 * 1:1-Abbildung der Elementor-Widgets aus website/migration-plan.md (Abschnitt 1a/1b).
 * Jeder Block ist ein eigener `blocks`-Eintrag im Feld `blocks` der Collection `pages`.
 */

export const HeroBlock: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heros' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'H1' },
    { name: 'subheading', type: 'textarea', label: 'Text unter der H1' },
    {
      name: 'ctas',
      type: 'array',
      label: 'Buttons',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        {
          name: 'variant',
          type: 'select',
          defaultValue: 'primary',
          options: [
            { label: 'Primär (rot)', value: 'primary' },
            { label: 'Sekundär (schwarz)', value: 'secondary' },
          ],
        },
      ],
    },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Bild rechts' },
    {
      name: 'imageExternalUrl',
      type: 'text',
      label: 'Bild rechts (externe URL, POC solange Medien nicht migriert sind)',
      admin: {
        description:
          'Altbestand von omlocal.de (z. B. Mockup/Hero-Foto der Unterseiten). Renderer: an BlockImage als externalUrl geben.',
      },
    },
    { name: 'imageAlt', type: 'text', label: 'Alt-Text des Bildes' },
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'home',
      options: [
        { label: 'Startseite (H1 48px, 65% Verlauf)', value: 'home' },
        { label: 'Unterseite (Verlauf 60%)', value: 'page' },
      ],
    },
  ],
}

export const HeadingBlock: Block = {
  slug: 'heading',
  labels: { singular: 'Heading', plural: 'Headings' },
  fields: [
    { name: 'text', type: 'text', required: true },
    {
      name: 'level',
      type: 'select',
      defaultValue: 'h2',
      options: ['h1', 'h2', 'h3', 'h4'].map((v) => ({ label: v.toUpperCase(), value: v })),
    },
  ],
}

export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'RichText', plural: 'RichText' },
  fields: [{ name: 'content', type: 'richText', required: true }],
}

export const ImageBlock: Block = {
  slug: 'image',
  labels: { singular: 'Bild', plural: 'Bilder' },
  fields: [
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Bild (Media)' },
    {
      name: 'externalUrl',
      type: 'text',
      label: 'Externe URL (nur POC, solange Medien nicht migriert sind)',
    },
    { name: 'alt', type: 'text', label: 'Alt-Text' },
    { name: 'caption', type: 'text', label: 'Bildunterschrift' },
  ],
}

export const IconBoxGridBlock: Block = {
  slug: 'iconBoxGrid',
  labels: { singular: 'IconBox-Grid', plural: 'IconBox-Grids' },
  fields: [
    { name: 'title', type: 'text', label: 'Sektions-Titel' },
    { name: 'intro', type: 'textarea', label: 'Einleitung' },
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      options: ['2', '3', '4'].map((v) => ({ label: `${v} Spalten`, value: v })),
    },
    {
      name: 'items',
      type: 'array',
      label: 'Icon-Boxen',
      minRows: 1,
      fields: [
        { name: 'icon', type: 'text', label: 'Icon-Name (Icon-Font, z. B. icon-LocaAds--black)' },
        {
          name: 'iconSvg',
          type: 'textarea',
          label: 'Icon (inline SVG aus dem Original)',
          admin: {
            description:
              'Rohes <svg>...</svg> aus dem Elementor-Icon-Widget. Hat Vorrang vor "icon"; leer, wenn das Original ein Icon-Font-<i> nutzt.',
          },
        },
        { name: 'title', type: 'text', required: true, label: 'Titel' },
        { name: 'text', type: 'textarea', label: 'Beschreibung' },
        { name: 'linkLabel', type: 'text', label: 'Link-Text' },
        { name: 'linkUrl', type: 'text', label: 'Link-Ziel' },
      ],
    },
  ],
}

export const ButtonBlock: Block = {
  slug: 'button',
  labels: { singular: 'Button', plural: 'Buttons' },
  fields: [
    { name: 'label', type: 'text', required: true },
    { name: 'url', type: 'text', required: true },
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'primary',
      options: [
        { label: 'Primär (rot)', value: 'primary' },
        { label: 'Sekundär (schwarz)', value: 'secondary' },
      ],
    },
  ],
}

export const CtaBannerBlock: Block = {
  slug: 'ctaBanner',
  labels: { singular: 'CTA-Band', plural: 'CTA-Bänder' },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'text', type: 'textarea' },
    { name: 'buttonLabel', type: 'text', label: 'Button-Text' },
    { name: 'buttonUrl', type: 'text', label: 'Button-Ziel' },
    {
      name: 'background',
      type: 'select',
      defaultValue: 'dark',
      options: [
        { label: 'Dunkel (#292929)', value: 'dark' },
        { label: 'Hell (#F6F6F6)', value: 'light' },
      ],
    },
  ],
}

export const AccordionBlock: Block = {
  slug: 'accordion',
  labels: { singular: 'Akkordeon', plural: 'Akkordeons' },
  fields: [
    { name: 'title', type: 'text', label: 'Sektions-Titel (H2)' },
    { name: 'intro', type: 'textarea', label: 'Einleitung' },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'content', type: 'textarea', required: true },
      ],
    },
  ],
}

export const PriceTableBlock: Block = {
  slug: 'priceTable',
  labels: { singular: 'Preis-Tabelle', plural: 'Preis-Tabellen' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'price', type: 'text', required: true, label: 'Preis (z. B. "ab 99 €")' },
    { name: 'period', type: 'text', label: 'Zeitraum (z. B. "/ Monat")' },
    { name: 'features', type: 'array', fields: [{ name: 'feature', type: 'text', required: true }] },
    { name: 'buttonLabel', type: 'text' },
    { name: 'buttonUrl', type: 'text' },
    { name: 'highlighted', type: 'checkbox', defaultValue: false, label: 'Hervorgehoben' },
  ],
}

export const TestimonialBlock: Block = {
  slug: 'testimonial',
  labels: { singular: 'Testimonial', plural: 'Testimonials' },
  fields: [
    { name: 'quote', type: 'textarea', required: true },
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'text' },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
    {
      name: 'avatarExternalUrl',
      type: 'text',
      label: 'Avatar (externe URL, POC)',
      admin: { description: 'Altbestand von omlocal.de (z. B. /ueber-uns/, Startseite). Renderer: an BlockImage als externalUrl geben.' },
    },
  ],
}

export const LogoStripBlock: Block = {
  slug: 'logoStrip',
  labels: { singular: 'Logo-Leiste', plural: 'Logo-Leisten' },
  fields: [
    { name: 'title', type: 'text', label: 'Titel (optional)' },
    {
      name: 'logos',
      type: 'array',
      label: 'Logos',
      minRows: 1,
      fields: [
        { name: 'externalUrl', type: 'text', required: true, label: 'Logo-URL (extern)' },
        { name: 'alt', type: 'text', label: 'Alt-Text' },
        { name: 'url', type: 'text', label: 'Link-Ziel (optional)' },
      ],
    },
  ],
}

export const allBlocks: Block[] = [
  HeroBlock,
  HeadingBlock,
  RichTextBlock,
  ImageBlock,
  IconBoxGridBlock,
  ButtonBlock,
  CtaBannerBlock,
  AccordionBlock,
  PriceTableBlock,
  TestimonialBlock,
  LogoStripBlock,
]

export const blockSlugs = allBlocks.map((b) => b.slug)
