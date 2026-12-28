import type { MetadataRoute } from 'next'
import { sitemapEntries } from '@/lib/seo/sitemapXml'

export const revalidate = 3600

/**
 * /sitemap.xml: 44 Slug-Dokumente minus 2 noindex-Seiten (impressum, datenschutz) = 42 URLs.
 * /pricing-rechner/ ist zwar noindex (wie im Original), steht aber wie im Original in der
 * Sitemap (Parity-Fix P-5, fix/rechner) - die Liste kommt aus sitemapXml.ts, damit die
 * Original-Aliase /sitemap_index.xml und /page-sitemap.xml dieselben URLs ausliefern (main).
 * Alle mit Trailing Slash.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries()
}
