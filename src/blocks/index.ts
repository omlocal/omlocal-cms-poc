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
        { label: 'Uebersicht/Hub (Verlauf 60%, Bild 90% rechts, Text 20% eingerueckt)', value: 'hub' },
        {
          label: 'Detailseite 21e02e0 (wie Hub: Text 20% eingerueckt, Bild 90% mit Radius)',
          value: 'detail',
        },
        {
          label: 'Detailseite 2272 (boxed, Text links, Bild 100% rechts, 45/55)',
          value: 'detailBoxed',
        },
        { label: 'Hell (weisser Grund, dunkle Schrift)', value: 'light' },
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
      name: 'highlight',
      type: 'text',
      label: 'Hervorgehobener Textteil (Akzentfarbe)',
      admin: {
        description:
          'Optionaler Teilstring von "text", der farbig (Akzent-Rot) gerendert wird. Fuer zweifarbige Ueberschriften (z. B. "Alle Branchen" -> highlight "Branchen").',
      },
    },
    {
      name: 'level',
      type: 'select',
      defaultValue: 'h2',
      options: [
        { label: 'H1', value: 'h1' },
        { label: 'H2 (Abschnitt, 32/32)', value: 'h2' },
        { label: 'H2 Token 30 (Logo-Leiste, 30/30)', value: 'h2-30' },
        { label: 'H3', value: 'h3' },
        { label: 'H4', value: 'h4' },
        { label: 'Kicker (20/20/600, rot, kein h*)', value: 'kicker' },
        { label: 'Kicker ink (20/20/600, #292929, kein h*)', value: 'kicker-ink' },
      ],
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
        { label: 'Inline-CTA (schwarz #181818)', value: 'dark' },
      ],
    },
  ],
}

export const CtaBannerBlock: Block = {
  slug: 'ctaBanner',
  labels: { singular: 'CTA-Band', plural: 'CTA-Bänder' },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'highlight',
      type: 'text',
      label: 'Hervorgehobener Titelteil (Akzentfarbe)',
      admin: {
        description:
          'Optionaler Teilstring von "title", der im Akzent-Rot gerendert wird (z. B. "OMlocal!" in "Fazit: ... mit OMlocal!").',
      },
    },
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
    { name: 'subheading', type: 'text', label: 'Untertitel (z. B. "All-In-One Local-Marketing-Loesung")' },
    { name: 'price', type: 'text', required: true, label: 'Preis (z. B. "ab 99 €")' },
    {
      name: 'priceId',
      type: 'text',
      label: 'ID des Preis-Elements (JS-Rechner)',
      admin: {
        description:
          'Nur fuer den Preisrechner: DOM-ID (z. B. "listingPrice"), die das Inline-Script aktualisiert. Die Zahl steht dann in <span id>, das "€" separat daneben.',
      },
    },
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
    { name: 'heading', type: 'text', label: 'Überschrift über dem Zitat (z. B. "Wichtiger Partner")' },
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
        {
          name: 'media',
          type: 'upload',
          relationTo: 'media',
          label: 'Logo (Media, hat Vorrang vor der externen URL)',
        },
        { name: 'alt', type: 'text', label: 'Alt-Text' },
        { name: 'url', type: 'text', label: 'Link-Ziel (optional)' },
      ],
    },
  ],
}

/**
 * iconList: freistehende Icon-Widgets (Elementor `icon.default`).
 * Original: 128 Widgets auf 16 Branchen-Seiten = 1 Scroll-Anker (Pfeil, Link
 * "#weiterlesen") + 7 Modul-Icons (Custom-Icon-Font) ueber den Modul-Bloecken.
 * Die Icons standen bisher nur als "Icon-Widget ohne Label verworfen" in der
 * Gap-Liste. Die zugehoerigen Texte/Ueberschriften bleiben eigene Bloecke.
 */
export const IconListBlock: Block = {
  slug: 'iconList',
  labels: { singular: 'Icon-Liste', plural: 'Icon-Listen' },
  fields: [
    {
      name: 'align',
      type: 'select',
      defaultValue: 'center',
      options: [
        { label: 'Zentriert', value: 'center' },
        { label: 'Links', value: 'left' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Icons',
      minRows: 1,
      fields: [
        {
          name: 'iconSvg',
          type: 'textarea',
          label: 'Icon (inline SVG aus dem Original)',
          admin: {
            description:
              'Rohes <svg>...</svg> aus dem Elementor-Icon-Widget. Hat Vorrang vor "icon".',
          },
        },
        {
          name: 'icon',
          type: 'text',
          label: 'Icon-Font-Klasse (z. B. icon-Listings--black)',
          admin: {
            description:
              'Nur die 10 Klassen der Original-Icon-Font (icomoon) werden gerendert (Whitelist iconFont.ts).',
          },
        },
        { name: 'text', type: 'text', label: 'Label (z. B. Link-Titel, optional)' },
        { name: 'url', type: 'text', label: 'Link-Ziel (optional)' },
      ],
    },
  ],
}

/**
 * embed: Elementor `html.default` (4 Widgets auf 2 Seiten).
 * Original: JS-Preisrechner (pricing-rechner, 2 Widgets: Slider + Script) und
 * Terminbuchung (terminbuchen, 1 Widget Filial-Auswahl mit Inline-JS, 1 Widget
 * Microsoft-Bookings-iframe hinter Borlabs-Consent).
 *
 * SICHERHEIT (siehe Embed.tsx):
 *  - `html` sind ausschliesslich eigene Original-Inhalte. Inline-<script> wird nur
 *    gerendert, wenn es keinen fremden Host referenziert.
 *  - `<script src>` wird nur gerendert, wenn die URL eigene Domain ist oder exakt
 *    in `scriptSrc` steht (explizite Freigabe). Alles andere -> Platzhalter-Hinweis.
 *  - `iframeSrc` (Drittanbieter) laedt nie automatisch, sondern erst per Klick
 *    (EmbedFrame, kein Consent-Bypass).
 */
export const EmbedBlock: Block = {
  slug: 'embed',
  labels: { singular: 'Embed (HTML/JS)', plural: 'Embeds' },
  fields: [
    {
      name: 'html',
      type: 'textarea',
      label: 'HTML/JS (eigener Original-Inhalt)',
      admin: {
        description:
          'Rohes Markup aus dem Elementor-html-Widget des Originals (z. B. Preisrechner-Slider, Filial-Auswahl). Wird ungefiltert gerendert, Scripts nur nach Policy in Embed.tsx.',
      },
    },
    {
      name: 'scriptSrc',
      type: 'text',
      label: 'Erlaubte externe Skript-URL (explizite Freigabe)',
      admin: { description: 'Nur diese eine externe Skript-URL wird zusaetzlich ausgefuehrt. Leer = nur eigene Domain.' },
    },
    {
      name: 'iframeSrc',
      type: 'text',
      label: 'Third-Party-iframe (laedt erst nach Klick)',
      admin: {
        description:
          'z. B. Microsoft Bookings (outlook.office365.com). Wird als Platzhalter mit Klick-zum-Laden gerendert, nie automatisch.',
      },
    },
    { name: 'provider', type: 'text', label: 'Anbieter-Label fuer den Platzhalter' },
    { name: 'iframeHeight', type: 'number', label: 'iframe-Hoehe in px (optional, Standard 1200)' },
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
  IconListBlock,
  EmbedBlock,
]

export const blockSlugs = allBlocks.map((b) => b.slug)
