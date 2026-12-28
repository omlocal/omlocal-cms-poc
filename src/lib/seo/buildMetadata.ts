import type { Metadata } from 'next'
import type { Media, Page, Setting } from '@/payload-types'
import { pathFromSlug } from '@/lib/routing/slug'
import { mediaUrl } from './media'
import { BREADCRUMBS, ORIGINAL_OG_IMAGE } from './originalData'

const SITE_URL = 'https://omlocal.de'

/** meta robots wie im Original (Yoast) - Zeichen fuer Zeichen, damit die Paritaet messbar bleibt. */
export const ROBOTS_DEFAULT = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
/** Die 6 Seiten ohne Yoast-OG im Original fuehren nur max-image-preview:large. */
export const ROBOTS_IMAGE_PREVIEW_ONLY = 'max-image-preview:large'
export const ROBOTS_NOINDEX = 'noindex, follow'

/**
 * Seiten-Metadata ausschliesslich aus pages.seo (+ settings-Defaults).
 * Regeln: frontend-routes.md §6.1 – kein Titel-Suffix (Ist-Titles sind fertig),
 * canonical self-referencing mit Slash, robots nie global noindex.
 *
 * Paritaet zum Original (_context/parity/seo-meta.md):
 *  - Titel werden NICHT gekuerzt (Original-Titel sind bis 73 Zeichen lang).
 *  - robots/max-* exakt wie im Original.
 *  - og:type article (Original-Yoast), og:image = Original-URL;
 *    die 6 Seiten ohne Original-OG bekommen gar keine OG-/Twitter-Tags.
 */
export function buildMetadata(page: Page, settings: Setting, opts: { draft?: boolean } = {}): Metadata {
  const siteUrl = new URL(settings.siteUrl || SITE_URL)
  const path = pathFromSlug(page.slug)
  const seo = page.seo ?? {}

  const title = seo.title?.trim() || page.title
  const description = seo.description?.trim() || settings.defaultMetaDescription?.trim() || undefined

  const originalOg = ORIGINAL_OG_IMAGE[path]
  const hasOriginalOg = Boolean(originalOg)
  // Seiten, die das Original kennt (alle 41 + die 3 noindex-Seiten): dort gilt die
  // Original-Tabelle, auch wenn sie kein og:image hat. Unbekannte (neue) Seiten
  // fallen auf CMS-Bild/Settings-Default zurueck.
  const knownInOriginal = path === '/' || Boolean(BREADCRUMBS[path])

  const canonical = seo.canonical?.trim() || path

  const robots = opts.draft
    ? 'noindex, nofollow'
    : seo.noindex
      ? ROBOTS_NOINDEX
      : hasOriginalOg
        ? ROBOTS_DEFAULT
        : ROBOTS_IMAGE_PREVIEW_ONLY

  const metadata: Metadata = {
    metadataBase: siteUrl,
    title,
    description,
    alternates: { canonical },
    robots,
  }

  if (!hasOriginalOg && knownInOriginal) return metadata

  const seoOgImage = seo.ogImage && typeof seo.ogImage === 'object' ? (seo.ogImage as Media) : null
  const settingOgImage =
    settings.defaultOgImage && typeof settings.defaultOgImage === 'object'
      ? (settings.defaultOgImage as Media)
      : null

  const images = originalOg
    ? [
        {
          url: originalOg.url,
          width: originalOg.width ?? undefined,
          height: originalOg.height ?? undefined,
          type: (originalOg.type as 'image/jpeg' | 'image/png' | 'image/webp' | undefined) ?? undefined,
        },
      ]
    : (() => {
        const media = seoOgImage ?? settingOgImage
        const url = mediaUrl(media, { size: 'card' })
        if (!url) return undefined
        return [
          {
            url,
            width: media?.width ?? undefined,
            height: media?.height ?? undefined,
            alt: media?.alt ?? '',
          },
        ]
      })()

  metadata.openGraph = {
    type: 'article',
    locale: 'de_DE',
    siteName: settings.siteName || 'OMlocal!',
    url: new URL(path, siteUrl).toString(),
    title,
    description,
    images,
  }
  metadata.twitter = { card: 'summary_large_image' }

  return metadata
}
