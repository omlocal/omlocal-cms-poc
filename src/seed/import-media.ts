/* eslint-disable no-console */
/**
 * Nachimport: Bilder der BESTEHENDEN Seiten in die Media-Collection holen und die
 * Bloecke auf die Media-Relation umstellen (externalUrl bleibt Fallback).
 *
 * Idempotent: laeuft mehrfach ohne neue Media-Docs (Abgleich ueber filename),
 * Bloecke mit gesetzter Relation bleiben unberuehrt.
 *
 * Aufruf:  npx tsx src/seed/import-media.ts   (bzw. npm run seed:media)
 */
import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import config from '../payload.config'
import {
  applyBlockMedia,
  collectBlockImageRefs,
  importMediaForUrls,
  CACHE_DIR,
} from './media-import'

const PROJECT = process.cwd()
const REPORT_FILE = process.env.MEDIA_IMPORT_REPORT || path.join(CACHE_DIR, 'import-media-report.json')

async function main() {
  const payload = await getPayload({ config })
  const pages = await payload.find({
    collection: 'pages',
    limit: 500,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  const refs = pages.docs.flatMap((p: any) => collectBlockImageRefs(p.blocks as any[]))
  const { map, results } = await importMediaForUrls(payload, refs)

  const created = results.filter((r) => r.status === 'created')
  const exists = results.filter((r) => r.status === 'exists')
  const failed = results.filter((r) => r.status === 'failed')

  let pagesUpdated = 0
  const totals = { imageBlocks: 0, converted: 0, heroConverted: 0, avatarConverted: 0 }
  const perPage: any[] = []
  for (const p of pages.docs as any[]) {
    const blocks = (p.blocks ?? []) as any[]
    const r = applyBlockMedia(blocks, map)
    totals.imageBlocks += r.imageBlocks
    totals.converted += r.converted
    totals.heroConverted += r.heroConverted
    totals.avatarConverted += r.avatarConverted
    if (r.converted || r.heroConverted || r.avatarConverted) {
      // payload.update validiert ALLE Felder der Seite. Aeltere Seiten haben seo.title >
      // 70 Zeichen (maxLength im Schema) -> Update wuerde sonst scheitern, obwohl nur die
      // Bild-Relation gemeint ist. Overlaenge auf das Schema-Limit kuerzen.
      const seo: Record<string, any> = { ...(p.seo || {}) }
      if (typeof seo.title === 'string' && seo.title.length > 70) seo.title = seo.title.slice(0, 70).trim()
      if (typeof seo.description === 'string' && seo.description.length > 200) {
        seo.description = seo.description.slice(0, 200).trim()
      }
      await payload.update({
        collection: 'pages',
        id: p.id,
        data: { blocks, ...(p.seo ? { seo } : {}) } as any,
        depth: 0,
        overrideAccess: true,
        context: { disableRevalidate: true },
      })
      pagesUpdated++
      perPage.push({ slug: p.slug, ...r })
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    target: process.env.DATABASE_URI || '(default)',
    pages: pages.totalDocs,
    refs: refs.length,
    distinctUrls: new Set(refs.map((r) => r.url)).size,
    media: {
      created: created.length,
      exists: exists.length,
      failed: failed.length,
      sources: {
        cache: created.filter((r) => r.source === 'cache').length,
        download: created.filter((r) => r.source === 'download').length,
        mirror: created.filter((r) => r.source === 'mirror').length,
      },
      failures: failed,
    },
    blocks: { ...totals, pagesUpdated },
    createdMedia: created.map((r) => ({ id: r.mediaId, filename: r.filename, bytes: r.bytes, source: r.source })),
    perPage,
  }
  fs.mkdirSync(path.dirname(REPORT_FILE), { recursive: true })
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2))
  console.log(
    JSON.stringify(
      {
        pages: report.pages,
        distinctUrls: report.distinctUrls,
        mediaCreated: report.media.created,
        mediaExists: report.media.exists,
        mediaFailed: report.media.failed,
        sources: report.media.sources,
        blocks: report.blocks,
        report: REPORT_FILE,
      },
      null,
      2,
    ),
  )
  console.log('IMPORT_MEDIA_OK')
  process.exit(failed.length ? 2 : 0)
}

main().catch((err) => {
  console.error('IMPORT_MEDIA_FAILED', err)
  process.exit(1)
})
