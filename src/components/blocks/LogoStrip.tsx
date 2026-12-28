import s from './LogoStrip.module.css'
import { LinkOrA } from './LinkOrA'
import { normalizeHref } from './url'
import {
  imgproxySrcSet,
  imgproxySrcWidth,
  imgproxyUrl,
  isSvgSource,
  sourceDimsFromUrl,
} from '@/lib/images'
import type { LogoStripBlockT } from './types'

/**
 * logoStrip (Referenzen-/Kunden-Leiste, Original: 6 Logos x 34 Seiten):
 * { title?: string, logos: [{ externalUrl, alt?, url? }] }
 *
 * - Titel als <h2> nur, wenn vorhanden (Heading-Guard: h2, siehe planHeadings)
 * - <ul>/<li>, flex + wrap, zentriert, Logo max. 50 px hoch, kein Uberdehnen
 * - SVG ueber imgproxy-Passthrough (/unsafe/plain/...), Raster mit srcSet
 * - optionaler Link je Logo (extern -> <a rel="noopener noreferrer">)
 */
const LOGO_WIDTHS = [240, 480, 960] as const

export function LogoStrip({ block }: { block: LogoStripBlockT }) {
  const title = block.title?.trim()
  const logos = (block.logos ?? [])
    .map((l) => ({
      src: (l.externalUrl ?? '').trim(),
      alt: (l.alt ?? '').trim(),
      href: normalizeHref(l.url),
      id: l.id ?? undefined,
    }))
    .filter((l) => l.src !== '')
  if (!logos.length) return null

  const titleId = title ? `ls-${block.id ?? 'x'}` : undefined

  const list = (
    <ul className={s.list} data-count={logos.length}>
      {logos.map((logo, i) => {
        const svg = isSvgSource(logo.src)
        const dims = sourceDimsFromUrl(logo.src)
        const srcSet = svg ? undefined : imgproxySrcSet(logo.src, LOGO_WIDTHS, {}, dims?.width)
        const img = (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={s.logo}
            src={imgproxyUrl(logo.src, imgproxySrcWidth(logo.src, LOGO_WIDTHS, dims?.width))}
            srcSet={srcSet}
            sizes={srcSet ? '(max-width:767px) 33vw, 16vw' : undefined}
            width={dims?.width}
            height={dims?.height}
            alt={logo.alt}
            loading="lazy"
            decoding="async"
          />
        )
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
