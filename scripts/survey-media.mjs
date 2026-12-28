/**
 * Bestandsaufnahme: welche externen Bild-URLs stecken noch in logoStrip-Logos,
 * richText-Bildknoten und den Header/Footer-Globals, und welche davon haben
 * schon ein Media-Doc?
 * Aufruf: node scripts/survey-media.mjs [db]
 */
import { createClient } from '@libsql/client'
import fs from 'node:fs'

const dbFile = process.argv[2] || 'omlocal-cms.db'
const client = createClient({ url: `file:${dbFile}` })

const media = await client.execute(
  'select id, filename, source_url, mime_type, width, height from media order by id',
)
const bySource = new Map()
const byFile = new Map()
for (const r of media.rows) {
  if (r.source_url) bySource.set(String(r.source_url), r)
  byFile.set(String(r.filename), r)
}

const pageRows = await client.execute('select id, slug from pages')
const slugById = new Map(pageRows.rows.map((r) => [String(r.id), r.slug]))

const logoRes = await client.execute(`
  select l.external_url, l.alt, l.url as link, s._parent_id as page
  from pages_blocks_logo_strip_logos l
  join pages_blocks_logo_strip s on s.id = l._parent_id
`)

const rtRes = await client.execute('select _parent_id as page, content from pages_blocks_rich_text')

const rt = new Map()
for (const row of rtRes.rows) {
  const s = String(row.content || '')
  for (const m of s.matchAll(/"src":\s*"([^"]+)"/g)) {
    if (!rt.has(m[1])) rt.set(m[1], slugById.get(String(row.page)) || String(row.page))
  }
}

const hdr = await client.execute('select logo_id from header')
const ftr = await client.execute('select logo_id from footer')

function status(url) {
  if (bySource.has(url)) return 'HAS_MEDIA(sourceUrl)'
  const base = url.split('/').pop().split('?')[0]
  const stripped = base.replace(/-\d+x\d+(\.[A-Za-z0-9]+)$/, '$1')
  if (byFile.has(base)) return 'HAS_MEDIA(filename)'
  if (byFile.has(stripped)) return 'HAS_MEDIA(filename-stripped)'
  return 'MISSING'
}

console.log('media docs:', media.rows.length)
console.log('header.logo_id:', hdr.rows[0]?.logo_id, ' footer.logo_id:', ftr.rows[0]?.logo_id)
console.log('\n-- logoStrip logos --')
for (const r of logoRes.rows) {
  console.log(
    status(r.external_url).padEnd(26),
    r.external_url,
    ' @',
    slugById.get(String(r.page)) || String(r.page),
  )
}
console.log('\n-- richText image srcs --')
for (const [u, slug] of rt) console.log(status(u).padEnd(26), u, ' @', slug)

const out = {
  generatedAt: new Date().toISOString(),
  media: media.rows.length,
  headerLogoId: hdr.rows[0]?.logo_id ?? null,
  footerLogoId: ftr.rows[0]?.logo_id ?? null,
  logoStrip: logoRes.rows.map((r) => ({
    url: r.external_url,
    alt: r.alt,
    link: r.link ?? null,
    slug: slugById.get(String(r.page)) || String(r.page),
    status: status(r.external_url),
  })),
  richText: [...rt].map(([url, slug]) => ({ url, slug, status: status(url) })),
}
fs.writeFileSync('data/media/survey-media.json', JSON.stringify(out, null, 2))
console.log('\nsurvey -> data/media/survey-media.json')
