/* eslint-disable no-console */
/**
 * Import ALLER zu uebernehmenden Seiten (44) nach Payload.
 *
 * Quellen:
 *   - ../omlocal-operativ/website/ist-aufnahme.json : Seitenliste (slug, link, title, id, meta[description/og:*])
 *   - data/wp-pages-raw.json                         : WP-REST content.rendered (Elementor-HTML) je Seite
 *   (kein Netz: reine lokale Dateien; Ziel = lokale SQLite-POC bzw. DATABASE_URI)
 *
 * Nicht importiert (5): test-formular, standorte-nachschreiben-zum-drucken,
 *   standorte-seiten-zum-drucken, standorte-seiten-zum-drucken-ohne-text (4x gestrichen),
 *   terminbuchen-omlocal (Owner-Entscheid offen).
 *
 * Idempotent: Upsert per slug. Aufruf: npm run seed:all
 */
import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import config from '../payload.config'
import { decodeEntities, elementorHtmlToBlocks, type Gap } from './html-blocks'

const PROJECT = process.cwd()
// Seitenliste (slug, link, title, meta[description/og:*]) + content.rendered-HTML liegen als Kopie im Repo,
// damit der Import auch im Container (Postgres/Deploy) ohne Nachbarordner laeuft.
const IST_FILE =
  process.env.IST_AUFNAHME ||
  (fs.existsSync(path.resolve(PROJECT, 'data', 'ist-aufnahme.json'))
    ? path.resolve(PROJECT, 'data', 'ist-aufnahme.json')
    : path.resolve(PROJECT, '..', 'omlocal-operativ', 'website', 'ist-aufnahme.json'))
const RAW_FILE = process.env.PAGES_RAW || path.resolve(PROJECT, 'data', 'wp-pages-raw.json')
const REPORT_FILE = path.resolve(PROJECT, 'import-all-report.json')

const EXCLUDED = new Set([
  'test-formular',
  'standorte-nachschreiben-zum-drucken',
  'standorte-seiten-zum-drucken',
  'standorte-seiten-zum-drucken-ohne-text',
  'terminbuchen-omlocal',
])

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@omlocal-poc.test'
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'PocAdmin!2026'

type IstPage = {
  id: number
  slug: string
  link: string
  parent: number
  title: string
  meta?: Record<string, string>
}
type RawPage = {
  id: number
  slug: string
  link: string
  title: { rendered: string }
  content: { rendered: string }
}

/** slug = originaler Pfad ohne fuehrende/abschliessende Slashes; Startseite = "startseite". */
function slugFromLink(link: string): string {
  const p = new URL(link).pathname.replace(/^\/+|\/+$/g, '')
  return p === '' ? 'startseite' : p
}

function parentPathFromLink(link: string, slug: string): string {
  if (slug === 'startseite') return '/'
  const p = new URL(link).pathname.replace(/^\/+|\/+$/g, '')
  const idx = p.lastIndexOf('/')
  return idx < 0 ? '/' : `/${p.slice(0, idx)}/`
}

const clean = (s: string) => decodeEntities(s || '').replace(/\s+/g, ' ').trim()

async function main() {
  const ist = JSON.parse(fs.readFileSync(IST_FILE, 'utf8')) as { pages: IstPage[] }
  const raw = JSON.parse(fs.readFileSync(RAW_FILE, 'utf8')) as RawPage[]

  const rawBySlug = new Map<string, RawPage>()
  const rawByLink = new Map<string, RawPage>()
  for (const r of raw) {
    rawBySlug.set(slugFromLink(r.link || `https://omlocal.de/${r.slug}/`), r)
    rawByLink.set(r.link, r)
  }

  const targets = ist.pages.filter((p) => !EXCLUDED.has(slugFromLink(p.link)))
  const skipped = ist.pages.filter((p) => EXCLUDED.has(slugFromLink(p.link))).map((p) => p.slug)

  const payload = await getPayload({ config })

  // Admin nur anlegen, wenn keiner existiert (wie seed.ts)
  const users = await payload.find({ collection: 'users', limit: 1 })
  if (users.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD, name: 'POC Admin', role: 'admin' },
    })
  }

  // Hero-Bild (bereits als Media-Doc vorhanden) fuer den hero-Block der Startseite
  let heroMediaId: number | string | null = null
  const heroMedia = await payload.find({
    collection: 'media',
    where: { filename: { contains: '2024_OMlocal_Website_Hero' } },
    limit: 1,
  })
  if (heroMedia.totalDocs > 0) heroMediaId = heroMedia.docs[0].id

  const pagesReport: any[] = []
  const errors: { slug: string; error: string }[] = []
  const allGaps: Gap[] = []
  const blockTotals: Record<string, number> = {}
  const widgetTotals: Record<string, number> = {}
  let created = 0
  let updated = 0
  let totalBlocks = 0

  for (const p of targets) {
    const slug = slugFromLink(p.link)
    try {
      const r = rawByLink.get(p.link) || rawBySlug.get(slug)
      if (!r) throw new Error('keine content.rendered Quelle in data/wp-pages-raw.json')
      const html = r.content?.rendered || ''

      const conv = elementorHtmlToBlocks(html, { slug, heroMediaId })

      const meta = p.meta || {}
      const title = clean(p.title)
      const seoTitle = clean(meta['og:title'] || title).slice(0, 70)
      const seoDescription = clean(meta['description'] || meta['og:description'] || '').slice(0, 200)

      const data: Record<string, any> = {
        title,
        slug,
        parentPath: parentPathFromLink(p.link, slug),
        wpId: p.id,
        blocks: conv.blocks,
        seo: {
          title: seoTitle || title.slice(0, 70),
          description: seoDescription,
          canonical: p.link,
          // Pflicht-noindex laut frontend-routes.md §6.2 (Ist: noindex, follow)
          noindex: ['pricing-rechner', 'impressum', 'datenschutz'].includes(slug),
        },
      }

      const existing = await payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        limit: 1,
      })
      if (existing.totalDocs > 0) {
        await payload.update({ collection: 'pages', id: existing.docs[0].id, data: data as any })
        updated++
      } else {
        await payload.create({ collection: 'pages', data: data as any })
        created++
      }

      const stats: Record<string, number> = {}
      for (const b of conv.blocks) {
        stats[b.blockType] = (stats[b.blockType] || 0) + 1
        blockTotals[b.blockType] = (blockTotals[b.blockType] || 0) + 1
      }
      for (const [k, v] of Object.entries(conv.widgetCounts)) {
        widgetTotals[k] = (widgetTotals[k] || 0) + v
      }
      allGaps.push(...conv.gaps)
      totalBlocks += conv.blocks.length

      pagesReport.push({
        slug,
        title,
        wpId: p.id,
        blocks: conv.blocks.length,
        blockStats: stats,
        widgetCounts: conv.widgetCounts,
        dropped: conv.dropped,
        gaps: conv.gaps,
        seo: { title: seoTitle, hasDescription: Boolean(seoDescription), ogImage: meta['og:image'] || null },
      })
      console.log(`OK  ${slug.padEnd(42)} blocks=${conv.blocks.length}`)
    } catch (e) {
      const msg = (e as Error).message || String(e)
      errors.push({ slug, error: msg })
      console.error(`ERR ${slug}: ${msg}`)
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    sources: { ist: IST_FILE, raw: RAW_FILE },
    target: process.env.DATABASE_URI || '(default)',
    pagesExpected: targets.length,
    pagesImported: pagesReport.length,
    created,
    updated,
    failed: errors.length,
    errorRate: targets.length ? `${((errors.length / targets.length) * 100).toFixed(1)} %` : '0 %',
    errors,
    excluded: skipped,
    totalBlocks,
    blockTotals,
    widgetTotals,
    gapSummary: summarizeGaps(allGaps),
    pages: pagesReport,
  }
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2))
  console.log(
    JSON.stringify(
      {
        expected: targets.length,
        imported: pagesReport.length,
        created,
        updated,
        failed: errors.length,
        errorRate: report.errorRate,
        totalBlocks,
        blockTotals,
        gaps: report.gapSummary,
        report: REPORT_FILE,
      },
      null,
      2,
    ),
  )
  console.log('IMPORT_ALL_OK')
  process.exit(errors.length ? 2 : 0)
}

function summarizeGaps(gaps: Gap[]) {
  const map = new Map<string, { widget: string; note: string; count: number; pages: Set<string> }>()
  for (const g of gaps) {
    const key = `${g.widget}|${g.note}`
    const cur = map.get(key) || { widget: g.widget, note: g.note, count: 0, pages: new Set<string>() }
    cur.count += g.count
    cur.pages.add(g.page)
    map.set(key, cur)
  }
  return [...map.values()]
    .map((v) => ({ widget: v.widget, note: v.note, count: v.count, pages: v.pages.size }))
    .sort((a, b) => b.count - a.count)
}

main().catch((err) => {
  console.error('IMPORT_ALL_FAILED', err)
  process.exit(1)
})
