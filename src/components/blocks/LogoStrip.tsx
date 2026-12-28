import s from './LogoStrip.module.css'
import { LinkOrA } from './LinkOrA'
import { normalizeHref } from './url'
import { imageDimsFromUrl, imgproxySrcSet, imgproxyUrl, isSvgSource } from '@/lib/images'
import type { LogoStripBlockT } from './types'

/**
 * logoStrip (Referenzen-/Kunden-Leiste, Original: 6 Logos x 34 Seiten):
 * { title?: string, logos: [{ externalUrl, alt?, url? }] }
 *
 * Original-Geometrie (stil-diff §9): hellgraues Band (#F6F6F6), 1425 x 298 px,
 * Innenabstand 50 px, zentrierte Ueberschrift (30 px, rotes Highlight) ueber
 * 6 Logos in einer Reihe (5 x 198 x 128, C&A 130 x 71), gap 20 px.
 *
 * - Der USP-Claim liegt als eigener heading-Block direkt VOR dem logoStrip.
 *   BlockRenderer reicht ihn als `heading` herein, damit er im grauen Band steht
 *   (wie im Original) und nicht auf weissem Grund darueber.
 * - Titel im Block selbst wird weiterhin als <h2> gerendert (Heading-Guard).
 * - Groesse (fix/bilder): feste Anzeigemasse je Logo aus KNOWN_DIMS
 *   (197/198 x 128, C&A 130 x 71; mobil 155 x 101, 2x3-Raster), width/height-Attribute
 *   -> kein Kollaps auf 0 px und kein CLS. SVG ueber imgproxy-Passthrough, Raster mit srcSet.
 */
const LOGO_WIDTHS = [480, 960] as const

/** Original-Referenzlogos: Anzeigemasse aus dem Bestand (198x128, CA 130x71). */
const REFERENCE_LOGO_DIMS: Record<string, { width: number; height: number }> = {
  'ref1.png': { width: 198, height: 128 },
  'ref2.png': { width: 198, height: 128 },
  'ref3.png': { width: 198, height: 128 },
  'ref4.png': { width: 198, height: 128 },
  'ref6.png': { width: 198, height: 128 },
  'ca_logo.png': { width: 130, height: 71 },
}

function logoDims(src: string): { width: number; height: number } | null {
  const base = (src.split(/[?#]/)[0].split('/').pop() ?? '').toLowerCase()
  if (REFERENCE_LOGO_DIMS[base]) return REFERENCE_LOGO_DIMS[base]
  return imageDimsFromUrl(src)
}

export type LogoStripHeading = {
  text: string
  highlight?: string | null
  level: 1 | 2 | 3 | 4
  id?: string
}

function HeadingText({ text, highlight }: { text: string; highlight?: string | null }) {
  const hl = highlight?.trim()
  const idx = hl ? text.indexOf(hl) : -1
  if (!hl || idx < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, idx)}
      <span className={s.hl} data-highlight>
        {hl}
      </span>
      {text.slice(idx + hl.length)}
    </>
  )
}

export function LogoStrip({
  block,
  heading,
}: {
  block: LogoStripBlockT
  heading?: LogoStripHeading | null
}) {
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

  const headingText = heading?.text?.trim()
  const titleId = headingText ? heading?.id ?? `ls-${block.id ?? 'x'}` : title ? `ls-${block.id ?? 'x'}` : undefined

  const list = (
    <ul className={s.list} data-count={logos.length}>
      {logos.map((logo, i) => {
        const svg = isSvgSource(logo.src)
        const dims = logoDims(logo.src)
        const srcSet = svg ? undefined : imgproxySrcSet(logo.src, LOGO_WIDTHS)
        const img = (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className={dims || svg ? s.logo : `${s.logo} ${s.logoAuto}`}
            src={imgproxyUrl(logo.src, 480)}
            srcSet={srcSet}
            sizes={srcSet ? '(max-width:767px) 45vw, 198px' : undefined}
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

  // Band mit USP-Claim (heading-Block davor, vom BlockRenderer hereingereicht)
  if (headingText && heading) {
    const Tag = `h${heading.level}` as 'h1' | 'h2' | 'h3' | 'h4'
    return (
      <section className={`${s.section} ${s.band}`} data-block="logoStrip" aria-labelledby={titleId}>
        <Tag id={titleId} className={s.bandHeading}>
          <HeadingText text={headingText} highlight={heading.highlight} />
        </Tag>
        {list}
      </section>
    )
  }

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
