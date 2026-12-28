import { getAllPages } from '@/lib/cms/getPage'
import { pathFromSlug } from '@/lib/routing/slug'

const SITE = 'https://omlocal.de'

export type SitemapEntry = {
  url: string
  lastModified?: Date
  changeFrequency: 'monthly'
  priority: number
}

/**
 * Gemeinsame URL-Liste fuer /sitemap.xml (Next-Metadata-Route) und
 * /page-sitemap.xml (Original-Pfad, Yoast-Verpackung).
 * 44 Slug-Dokumente minus noindex-Seiten (impressum, datenschutz) = 42 URLs, alle mit
 * Trailing Slash. /pricing-rechner/ ist noindex, steht aber wie im Original in der Sitemap.
 */
const SITEMAP_ALWAYS_INCLUDE = new Set(['pricing-rechner'])

export async function sitemapEntries(): Promise<SitemapEntry[]> {
  const pages = await getAllPages()
  return pages
    .filter(
      (p) =>
        !p.seo?.noindex ||
        SITEMAP_ALWAYS_INCLUDE.has((p.slug ?? '').replace(/^\/+|\/+$/g, '')),
    )
    .map((p) => {
      const path = pathFromSlug(p.slug)
      const depth = path === '/' ? 0 : path.replace(/^\/|\/$/g, '').split('/').length
      return {
        url: `${SITE}${path}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
        changeFrequency: 'monthly' as const,
        priority: depth === 0 ? 1 : depth === 1 ? 0.7 : 0.6,
      }
    })
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** <urlset> wie /sitemap.xml im POC, nur eben als XML-String (fuer die Original-Aliase). */
export async function pageSitemapXml(): Promise<string> {
  const entries = await sitemapEntries()
  const urls = entries
    .map((e) => {
      const parts = [`<loc>${esc(e.url)}</loc>`]
      if (e.lastModified) parts.push(`<lastmod>${e.lastModified.toISOString()}</lastmod>`)
      parts.push(`<changefreq>${e.changeFrequency}</changefreq>`)
      parts.push(`<priority>${e.priority}</priority>`)
      return `  <url>\n    ${parts.join('\n    ')}\n  </url>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

/** <sitemapindex> wie im Original: ein Child (page-sitemap.xml). */
export async function sitemapIndexXml(): Promise<string> {
  const entries = await sitemapEntries()
  const latest = entries
    .map((e) => e.lastModified)
    .filter((d): d is Date => Boolean(d))
    .sort((a, b) => b.getTime() - a.getTime())[0]
  const lastmod = latest ? `\n    <lastmod>${latest.toISOString()}</lastmod>` : ''
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${SITE}/page-sitemap.xml</loc>${lastmod}\n  </sitemap>\n</sitemapindex>\n`
}
