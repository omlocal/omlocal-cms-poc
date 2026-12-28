/* eslint-disable no-console */
/**
 * Seed-Skript: legt Admin-Nutzer, 3 Seiten aus website/content/*.md, Redirects und
 * die Globals header/footer/settings an. Idempotent (bestehende Dokumente werden ersetzt).
 *
 * Aufruf:  npm run seed
 */
import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import config from '../payload.config'
import { markdownToBlocks } from './markdown'

const CONTENT_DIR =
  process.env.CONTENT_DIR ||
  path.resolve(process.cwd(), '..', 'omlocal-operativ', 'website', 'content')

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@omlocal-poc.test'
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'PocAdmin!2026'

const PAGES = [
  {
    file: 'startseite.md',
    slug: 'startseite',
    parentPath: '/',
    seoTitle: 'OMlocal! – Die All-in-One-Lösung für erfolgreiches Multi-Location-Marketing',
  },
  {
    file: 'storefinder.md',
    slug: 'features/storefinder',
    parentPath: '/features/',
    seoTitle: 'Dein interaktiver Store Finder für mehr Kundennähe',
  },
  {
    file: 'apotheken.md',
    slug: 'branchen/apotheken',
    parentPath: '/branchen/',
    seoTitle: 'Erfolgreiches lokales Marketing für Apotheken',
  },
]

const REDIRECTS = [
  { from: '/terminbuchen', to: '/terminbuchen/', status: '301', note: 'Pfad ohne Slash (IST: 301)' },
  { from: '/features/storefinder', to: '/features/storefinder/', status: '301', note: 'Duplikat-Pfad ohne Slash' },
  { from: '/test-formular/', to: '', status: '410', note: 'Gestrichen (Testseite)' },
  { from: '/standorte-nachschreiben-zum-drucken/', to: '', status: '410', note: 'Gestrichen (Druckseite)' },
  { from: '/standorte-seiten-zum-drucken/', to: '', status: '410', note: 'Gestrichen (Druckseite)' },
  { from: '/standorte-seiten-zum-drucken-ohne-text/', to: '', status: '410', note: 'Gestrichen (Druckseite)' },
  { from: '/terminbuchen-omlocal/', to: '/terminbuchen/', status: '301', note: 'Platzhalter-Seite, Entscheidung Owner offen' },
]

const HERO_IMAGE_URLS = [
  'https://omlocal.de/wp-content/uploads/2024_OMlocal_Website_Hero_v3-1024x619.png',
]

async function fetchToFile(url: string, dest: string): Promise<string | null> {
  try {
    const res = await fetch(url)
    if (!res.ok) {
      console.warn(`Bild nicht ladbar (${res.status}): ${url}`)
      return null
    }
    const buf = Buffer.from(await res.arrayBuffer())
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, buf)
    return dest
  } catch (e) {
    console.warn(`Bild-Download fehlgeschlagen: ${url} (${(e as Error).message})`)
    return null
  }
}

async function main() {
  const payload = await getPayload({ config })

  // 1) Admin-Nutzer
  const existingUsers = await payload.find({ collection: 'users', limit: 1 })
  if (existingUsers.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: {
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        name: 'POC Admin',
        role: 'admin',
      },
    })
    console.log(`Admin angelegt: ${ADMIN_EMAIL}`)
  } else {
    console.log('Admin existiert bereits')
  }

  // 2) Hero-Bild als Media-Upload (zeigt, dass die Media-Collection funktioniert)
  let heroMediaId: number | string | null = null
  const mediaDir = path.resolve(process.cwd(), 'media', 'seed')
  for (const url of HERO_IMAGE_URLS) {
    const filename = url.split('/').pop() as string
    const file = await fetchToFile(url, path.join(mediaDir, filename))
    if (!file) continue
    const existing = await payload.find({
      collection: 'media',
      where: { filename: { equals: filename } },
      limit: 1,
    })
    if (existing.totalDocs > 0) {
      heroMediaId = existing.docs[0].id
    } else {
      const doc = await payload.create({
        collection: 'media',
        data: {
          alt: 'OMlocal! Software Filialen Ansicht',
          sourceUrl: url,
        },
        filePath: file,
      })
      heroMediaId = doc.id
    }
    break
  }

  // 3) Seiten aus Markdown
  const summary: Record<string, unknown>[] = []
  for (const p of PAGES) {
    const raw = fs.readFileSync(path.join(CONTENT_DIR, p.file), 'utf8')
    const parsed = markdownToBlocks(raw, { slug: p.slug })

    const blocks = parsed.blocks.map((b) => {
      const { _heroImageUrl, ...rest } = b
      if (rest.blockType === 'hero' && heroMediaId) rest.image = heroMediaId
      return rest
    })

    // Beispiel-CTA-Band mit IST-Text der Startseite (kein neuer Text)
    if (p.slug === 'startseite') {
      blocks.push({
        blockType: 'ctaBanner',
        title: 'Jetzt Demo-Termin buchen',
        text: '',
        buttonLabel: 'Jetzt Demo-Termin buchen',
        buttonUrl: '/terminbuchen/',
        background: 'dark',
      })
    }

    const firstPara = parsed.blocks.find((b) => b.blockType === 'richText')
    const description = firstPara?.content?.root?.children?.[0]?.children?.[0]?.text ?? ''

    const data: Record<string, unknown> = {
      title: p.seoTitle,
      slug: p.slug,
      parentPath: p.parentPath,
      wpId: Number(parsed.frontmatter.id || 0) || undefined,
      blocks,
      seo: {
        title: p.seoTitle.slice(0, 70),
        description: String(description).slice(0, 200),
        noindex: false,
        ...(heroMediaId ? { ogImage: heroMediaId } : {}),
      },
    }

    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: p.slug } },
      limit: 1,
    })
    if (existing.totalDocs > 0) {
      await payload.update({ collection: 'pages', id: existing.docs[0].id, data: data as any })
    } else {
      await payload.create({ collection: 'pages', data: data as any })
    }

    const stats: Record<string, number> = {}
    for (const b of blocks) stats[b.blockType] = (stats[b.blockType] || 0) + 1
    summary.push({ slug: p.slug, blocks: blocks.length, stats })
  }

  // 4) Redirects
  for (const r of REDIRECTS) {
    const existing = await payload.find({
      collection: 'redirects',
      where: { from: { equals: r.from } },
      limit: 1,
    })
    if (existing.totalDocs > 0) {
      await payload.update({ collection: 'redirects', id: existing.docs[0].id, data: r as any })
    } else {
      await payload.create({ collection: 'redirects', data: r as any })
    }
  }

  // 5) Globals
  await payload.updateGlobal({
    slug: 'header',
    data: {
      nav: [
        { label: 'Features', url: '/features/' },
        { label: 'Use cases', url: '/use-cases/' },
        { label: 'Branchen', url: '/branchen/' },
        { label: 'Services', url: '/services/' },
        { label: 'Pricing', url: '/pricing/' },
        { label: 'Über uns', url: '/ueber-uns/' },
      ],
      ctaLabel: 'Kontakt',
      ctaUrl: '/kontakt/',
      logoWidth: 165,
    },
  })

  await payload.updateGlobal({
    slug: 'footer',
    data: {
      columns: [
        {
          heading: 'Features',
          links: [
            { label: 'Store Finder', url: '/features/storefinder/' },
            { label: 'Local Listing Management', url: '/features/local-listing-management/' },
          ],
        },
      ],
      legalText: '© OMlocal! GmbH',
    },
  })

  await payload.updateGlobal({
    slug: 'settings',
    data: {
      siteName: 'OMlocal! GmbH',
      siteUrl: 'https://omlocal.de',
      defaultMetaTitle: 'OMlocal! – Die All-in-One-Lösung für erfolgreiches Multi-Location-Marketing',
    },
  })

  console.log(JSON.stringify({ pages: summary, heroMediaId }, null, 2))
  console.log('SEED_OK')
  process.exit(0)
}

main().catch((err) => {
  console.error('SEED_FAILED', err)
  process.exit(1)
})
