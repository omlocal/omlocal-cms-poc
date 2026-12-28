import Image from 'next/image'
import type { CSSProperties } from 'react'
import type { Media } from '@/payload-types'
import { mediaUrl } from '@/lib/seo/media'
import {
  imageDimsFromUrl,
  imgproxySrcSet,
  imgproxyUrl,
  isSvgSource,
  IMGPROXY_WIDTHS,
} from '@/lib/images'
import type { MediaRef } from './types'

type Resolved = { kind: 'media'; media: Media } | { kind: 'external'; src: string }

/**
 * Aufloesungsreihenfolge (block-renderer-spec §1.5):
 * 1) Media-Objekt (depth 2 geladen)  2) externer Altbestand (externalUrl)  3) sonst null.
 */
export function resolveImage(media: MediaRef, externalUrl?: string | null): Resolved | null {
  if (media && typeof media === 'object' && media.url) return { kind: 'media', media }
  const ext = (externalUrl ?? '').trim()
  if (ext && /^https?:\/\//i.test(ext)) return { kind: 'external', src: ext }
  if (ext && ext.startsWith('/')) return { kind: 'external', src: ext }
  return null
}

type BlockImageProps = {
  media?: MediaRef
  externalUrl?: string | null
  alt?: string | null
  sizes?: string
  priority?: boolean
  className?: string
  /** Zusaetzliche Inline-Styles (z. B. `--card-ratio` fuer das Kachel-Verhaeltnis). */
  style?: CSSProperties
}

/**
 * ZENTRALE Bildkomponente fuer alle Bloecke (image, CardGrid, hero, testimonial).
 *
 * 1) Media-Relation (Regelfall, seit Medien-Import): next/image auf die eigene
 *    /api/media/file/...-URL (same-origin, next/image erzeugt AVIF/WebP-srcSet).
 *    SVG oder Media ohne Masse -> <img> (Vektor, kein Resize).
 * 2) externalUrl NUR noch Fallback, wenn (noch) keine Media-Relation am Block steht:
 *    Raster-Bilder ueber imgproxy (srcSet 480/960/1440, WebP q65), SVG via
 *    imgproxy /unsafe/plain (bleibt Vektor). Kein Hotlink auf omlocal.de im Browser.
 *
 * `data-img-retry` markiert imgproxy-Bilder fuer ImgRetry (Wiederholung bei 422/500, fix/bilder).
 */
export function BlockImage({ media, externalUrl, alt, sizes, priority, className, style }: BlockImageProps) {
  const img = resolveImage(media, externalUrl)
  if (!img) return null
  const altText =
    (alt ?? '').trim() || (img.kind === 'media' ? (img.media.alt ?? '').trim() : '')
  const finalAlt = altText || ''

  if (img.kind === 'media') {
    const { width, height } = img.media
    const src = mediaUrl(img.media, { size: 'original' })
    if (!src) return null
    if (img.media.mimeType === 'image/svg+xml' || !width || !height) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={finalAlt}
          width={width ?? undefined}
          height={height ?? undefined}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : undefined}
          className={className}
          style={style}
        />
      )
    }
    return (
      <Image
        src={src}
        alt={finalAlt}
        width={width}
        height={height}
        sizes={sizes}
        priority={priority}
        className={className}
        style={style}
      />
    )
  }

  // Altbestand (externalUrl): imgproxy-srcSet, Masse aus dem WP-Dateinamen (Aspekt).
  const dims = imageDimsFromUrl(img.src)
  // Kleine Quellen (z. B. 150x150-Portraits): eine Groesse genuegt, kein srcSet-Ballast.
  const small = !!dims && dims.width <= 480
  const srcSet = small ? undefined : imgproxySrcSet(img.src, IMGPROXY_WIDTHS)
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgproxyUrl(img.src, small && dims ? dims.width : 960)}
      srcSet={srcSet}
      sizes={srcSet ? (sizes ?? '100vw') : undefined}
      width={dims?.width}
      height={dims?.height}
      alt={finalAlt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      className={className}
      style={style}
      data-img-retry=""
      data-img-fallback={img.src}
    />
  )
}
