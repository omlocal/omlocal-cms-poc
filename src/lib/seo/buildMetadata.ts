import type { Metadata } from 'next'
import type { Media, Page, Setting } from '@/payload-types'
import { pathFromSlug } from '@/lib/routing/slug'
import { mediaUrl } from './media'

const SITE_URL = 'https://omlocal.de'

/**
 * Seiten-Metadata ausschliesslich aus pages.seo (+ settings-Defaults).
 * Regeln: frontend-routes.md §6.1 – kein Titel-Suffix (Ist-Titles sind fertig),
 * canonical self-referencing mit Slash, robots nie global noindex.
 */
export function buildMetadata(page: Page, settings: Setting, opts: { draft?: boolean } = {}): Metadata {
  const siteUrl = new URL(settings.siteUrl || SITE_URL)
  const path = pathFromSlug(page.slug)
  const seo = page.seo ?? {}

  const title = seo.title?.trim() || page.title
  const description = seo.description?.trim() || settings.defaultMetaDescription?.trim() || undefined
  const ogImageMedia =
    seo.ogImage && typeof seo.ogImage === 'object' ? (seo.ogImage as Media) : null
  const fallbackOg =
    settings.defaultOgImage && typeof settings.defaultOgImage === 'object'
      ? (settings.defaultOgImage as Media)
      : null
  const ogImage = ogImageMedia ?? fallbackOg
  const ogUrl = mediaUrl(ogImage, { size: 'card' })

  const canonical = seo.canonical?.trim() || path

  return {
    metadataBase: siteUrl,
    title,
    description,
    alternates: { canonical },
    robots: opts.draft
      ? { index: false, follow: false }
      : seo.noindex
        ? { index: false, follow: true }
        : { index: true, follow: true },
    openGraph: {
      type: 'website',
      locale: 'de_DE',
      siteName: settings.siteName || 'OMlocal!',
      url: new URL(path, siteUrl).toString(),
      title,
      description,
      images: ogUrl
        ? [
            {
              url: ogUrl,
              width: ogImage?.width ?? 1024,
              height: ogImage?.height ?? 819,
              alt: ogImage?.alt ?? '',
            },
          ]
        : undefined,
    },
    twitter: { card: 'summary_large_image' },
  }
}
