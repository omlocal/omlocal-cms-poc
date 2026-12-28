import type { MetadataRoute } from 'next'
import { sitemapEntries } from '@/lib/seo/sitemapXml'

export const revalidate = 3600

/**
 * 44 Slug-Dokumente minus 3 noindex-Seiten (pricing-rechner, impressum, datenschutz)
 * = 41 URLs (Ist-Zahl, website/url-varianten.md §4). Alle mit Trailing Slash.
 * Die URL-Liste liegt in src/lib/seo/sitemapXml.ts, weil die Original-Aliase
 * /sitemap_index.xml und /page-sitemap.xml dieselbe Liste ausliefern.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries()
}
