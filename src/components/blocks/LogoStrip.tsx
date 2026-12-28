import s from './LogoStrip.module.css'
import { LinkOrA } from './LinkOrA'
import { normalizeHref } from './url'
import { resolveImage } from './media'
import { mediaUrl } from '@/lib/seo/media'
import { imageDimsFromUrl, imgproxySrcSet, imgproxyUrl, isSvgSource } from '@/lib/images'
import type { LogoStripBlockT } from './types'

/**
 * logoStrip (Referenzen-/Kunden-Leiste, Original: 6 Logos x 34 Seiten):
 * { title?: string, logos: [{ externalUrl, media?, alt?, url? }] }
 *
 * - Titel als <h2> nur, wenn vorhanden (Heading-Guard: h2, siehe planHeadings)
 * - <ul>/<li>, flex + wrap, zentriert, Logo max. 50 px hoch, kein Uberdehnen
 * - Logo: Media-Relation zuerst (same-origin /api/media/file/..., kein imgproxy),
 *   externalUrl nur noch Fallback (SVG via imgproxy /unsafe/plain, Raster mit srcSet)
 * - optionaler Link je Logo (extern -> <a rel="noopener noreferrer">)
 */
const LOGO_WIDTHS = [240, 480, 960] as const

export function LogoStrip({ block }: { block: LogoStripBlockT }) {
  const title = block.title?.trim()
  const logos = (block.logos ?? [])
    .map((l) => ({
      media: l.media,
      src: (l.externalUrl ?? '').trim(),
      alt: (l.alt ?? '').trim(),
      href: normalizeHref(l.url),
      id: l.id ?? undefined,
    }))
    .filter((l) => l.src !== '' || resolveImage(l.media))
  if (!logos.length) return null

  const titleId = title ? `ls-${block.id ?? 'x'}` : undefined

  const list = (
    <ul className={s.list} data-count={logos.length}>
      {logos.map((logo, i) => {
        const resolved = resolveImage(logo.media, logo.src)
        if (!resolved) return null
        let img
        if (resolved.kind === 'media') {
          const src = mediaUrl(resolved.media, { size: 'original' })
          const w = Number(resolved.media.width) || undefined
          const h = Number(resolved.media.height) || undefined
          img = (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className={s.logo}
              src={src ?? ''}
              width={w}
              height={h}
              alt={logo.alt}
              loading="lazy"
              decoding="async"
            />
          )
        } else {
          const svg = isSvgSource(resolved.src)
          const dims = imageDimsFromUrl(resolved.src)
          const srcSet = svg ? undefined : imgproxySrcSet(resolved.src, LOGO_WIDTHS)
          img = (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className={s.logo}
              src={imgproxyUrl(resolved.src, 480)}
              srcSet={srcSet}
              sizes={srcSet ? '(max-width:767px) 45vw, 240px' : undefined}
              width={dims?.width}
              height={dims?.height}
              alt={logo.alt}
              loading="lazy"
              decoding="async"
            />
          )
        }
        return (
          <li key={logo.id ?? `${logo.src}-${i}`} className={s.item}>
            {logo.href ? (
              <LinkOrA href={logo.href} className={s.link}>
                {img}
              </LinkOrA>
            ) : (
              img
            )}
          </li>
        )
      })}
    </ul>
  )

  if (!title) {
    return (
      <div className={s.section} data-block="logoStrip">
        {list}
      </div>
    )
  }

  return (
    <section className={s.section} data-block="logoStrip" aria-labelledby={titleId}>
      <h2 id={titleId} className={s.heading}>
        {title}
      </h2>
      {list}
    </section>
  )
}
