import s from './LogoStrip.module.css'
import { LinkOrA } from './LinkOrA'
import { normalizeHref } from './url'
import { imageDimsFromUrl, imgproxySrcSet, imgproxyUrl, isSvgSource } from '@/lib/images'
import type { LogoStripBlockT } from './types'

/**
 * logoStrip (Referenzen-/Kunden-Leiste, Original: 6 Logos x 34 Seiten):
 * { title?: string, logos: [{ externalUrl, alt?, url? }] }
 *
 * - Graues Band (#f6f6f6, Padding 50/50) wie im Original (sektions-layout-spec §4),
 *   der vorangehende Claim-heading-Block wird per CSS in dasselbe Band gezogen.
 * - Titel als <h2> nur, wenn vorhanden (Heading-Guard: h2, siehe planHeadings)
 * - <ul>/<li>, flex + wrap, zentriert, Logo 128 px hoch (mobil 101 px, 2x3-Raster), Gap 20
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
        const dims = imageDimsFromUrl(logo.src)
        const srcSet = svg ? undefined : imgproxySrcSet(logo.src, LOGO_WIDTHS)
        const img = (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={dims || svg ? s.logo : `${s.logo} ${s.logoAuto}`}
            src={imgproxyUrl(logo.src, 480)}
            srcSet={srcSet}
            sizes={srcSet ? '(max-width:767px) 45vw, 240px' : undefined}
            width={dims?.width}
            height={dims?.height}
            alt={logo.alt}
            loading="lazy"
            decoding="async"
            data-img-retry=""
            data-img-fallback={logo.src}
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
