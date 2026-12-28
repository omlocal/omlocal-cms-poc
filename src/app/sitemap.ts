import type { MetadataRoute } from 'next'
import { getAllPages } from '@/lib/cms/getPage'
import { pathFromSlug } from '@/lib/routing/slug'

const SITE = 'https://omlocal.de'

export const revalidate = 3600

/**
 * 44 Slug-Dokumente minus 3 noindex-Seiten (pricing-rechner, impressum, datenschutz)
 * = 41 URLs (Ist-Zahl, website/url-varianten.md §4). Alle mit Trailing Slash.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getAllPages()

  return pages
    .filter((p) => !p.seo?.noindex)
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
