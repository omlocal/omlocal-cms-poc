import type { MetadataRoute } from 'next'
import { getAllPages } from '@/lib/cms/getPage'
import { pathFromSlug } from '@/lib/routing/slug'

const SITE = 'https://omlocal.de'

export const revalidate = 3600

/**
 * 44 Slug-Dokumente minus 3 noindex-Seiten (impressum, datenschutz) = 42 URLs.
 * /pricing-rechner/ ist zwar noindex (wie im Original), wird aber wie im
 * Original-Sitemap aufgenommen (Parity-Fix P-5). Alle mit Trailing Slash.
 */
const SITEMAP_ALWAYS_INCLUDE = new Set(['pricing-rechner'])

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getAllPages()

  return pages
    .filter((p) => !p.seo?.noindex || SITEMAP_ALWAYS_INCLUDE.has((p.slug ?? '').replace(/^\/+|\/+$/g, '')))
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
