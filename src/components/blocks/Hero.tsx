import s from './Hero.module.css'
import { renderInlineMarkup } from './inlineMarkup'
import { LinkOrA } from './LinkOrA'
import { BlockImage, resolveImage } from './media'
import type { HeroBlockT } from './types'
import { normalizeHref } from './url'

/**
 * hero (block-renderer-spec §2.5): ein <section> mit aria-labelledby, H1 (bzw. H2 beim
 * zweiten Hero), Sub, CTAs, optionales Bild (next/image mit priority).
 *
 * Ton: das Original hat zwei Hero-Optiken.
 *  - "dark": roter Verlauf (Kit-Farben), H1 weiss, Mockup rechts -> Startseite und alle
 *    Detailseiten (features/*, branchen/*, use-cases/*, pricing, services/*)
 *  - "light": weisser Grund, dunkle Schrift -> /kontakt/, /terminbuchen/, /impressum/,
 *    /datenschutz/ (dort steht im Original nur eine grosse Ueberschrift ohne Bild/Sub/CTA)
 * Der Ton kommt aus `variant` ('home' | 'light' | 'white' = hell, sonst dunkel) und sonst
 * aus dem Inhalt: ein Seiten-Hero ohne Bild, ohne Subheading und ohne CTA ist im Bestand
 * immer hell (4 Seiten), alles andere traegt den roten Verlauf.
 */
export function Hero({ block, level }: { block: HeroBlockT; level: 1 | 2 }) {
  const heading = block.heading?.trim()
  if (!heading) return null

  const variant: string = block.variant ?? 'page'
  const ctas = (block.ctas ?? [])
    .map((c) => ({ label: c.label?.trim() ?? '', href: normalizeHref(c.url), variant: c.variant }))
    .filter((c) => c.label && c.href)
  const img = resolveImage(block.image)
  const sub = block.subheading?.trim()
  // Hero-Lead mit Inline-Markup (z. B. /ueber-uns/: "<b>Thorsten Loth</b>"): Whitelist-
  // Sanitizer statt React-Text, sonst wuerden die Tags sichtbar (escaped) stehen.
  const subHtml = renderInlineMarkup(sub)
  const Tag = (level === 1 ? 'h1' : 'h2') as 'h1' | 'h2'
  const titleId = level === 1 ? 'hero-title' : undefined

  const tone: 'light' | 'dark' =
    variant === 'home'
      ? 'dark'
      : variant === 'light' || variant === 'white' || (!img && !sub && ctas.length === 0)
        ? 'light'
        : 'dark'

  const toneClass = tone === 'light' ? s.light : variant === 'home' ? s.home : s.page

  return (
    <section
      className={`${s.hero} ${toneClass} ${img ? s.withImage : ''}`}
      data-block="hero"
      data-variant={variant}
      data-tone={tone}
      aria-labelledby={titleId ?? 'hero-title-2'}
    >
      <div className={s.inner}>
        <div className={s.copy}>
          <Tag id={titleId ?? 'hero-title-2'} className={level === 1 ? s.h1 : s.h2}>
            {heading}
          </Tag>
          {sub ? (
            subHtml !== null ? (
              <p className={s.sub} dangerouslySetInnerHTML={{ __html: subHtml }} />
            ) : (
              <p className={s.sub}>{sub}</p>
            )
          ) : null}
          {ctas.length ? (
            <div className={s.ctas}>
              {ctas.map((c, i) => (
                <LinkOrA
                  key={i}
                  href={c.href!}
                  className={`${s.btn} ${c.variant === 'secondary' ? s.btnSecondary : ''}`}
                >
                  {c.label}
                </LinkOrA>
              ))}
            </div>
          ) : null}
        </div>
        {img ? (
          <div className={s.media}>
            <BlockImage
              media={block.image}
              alt={block.image && typeof block.image === 'object' ? block.image.alt : ''}
              sizes="(max-width:1024px) 100vw, 50vw"
              priority
              className={s.img}
            />
          </div>
        ) : null}
      </div>
    </section>
  )
}
