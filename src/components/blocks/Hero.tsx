import s from './Hero.module.css'
import { renderInlineMarkup } from './inlineMarkup'
import { LinkOrA } from './LinkOrA'
import { CalendarCheckIcon } from '@/components/layout/navIcons'
import { BlockImage, resolveImage } from './media'
import type { HeroBlockT } from './types'
import { normalizeHref } from './url'
import { imageDimsFromUrl } from '@/lib/images'

/**
 * hero (block-renderer-spec §2.5): ein <section> mit aria-labelledby, H1 (bzw. H2 beim
 * zweiten Hero), Sub, CTAs, optionales Bild (next/image mit priority).
 *
 * Ton: das Original hat zwei Hero-Optiken.
 *  - "dark": roter Verlauf (Kit-Farben), H1 weiss, Mockup rechts -> Startseite, alle
 *    Detailseiten (features/*, branchen/*, use-cases/*, pricing, services/*) UND /kontakt/
 *  - "light": weisser Grund, dunkle Schrift -> /terminbuchen/, /impressum/, /datenschutz/
 *    (dort steht im Original nur eine grosse Ueberschrift ohne Bild/Sub/CTA)
 * Der Ton kommt AUSSCHLIESSLICH aus dem expliziten `variant`-Feld ('light' | 'white' = hell,
 * sonst dunkel). Keine Heuristik aus Bild/Sub/CTA: /kontakt/ hat keinen Bild/Sub/CTA und
 * muss trotzdem den roten Block behalten. Die hellen Seiten setzt der Import explizit
 * (src/seed/import-all.ts, LIGHT_HERO_SLUGS).
 */
export function Hero({ block, level }: { block: HeroBlockT; level: 1 | 2 }) {
  const heading = block.heading?.trim()
  if (!heading) {
    console.warn('[cms] hero-Block ohne heading -> nicht gerendert', block.id ?? '')
    return null
  }

  const variant: string = block.variant ?? 'page'
  const ctas = (block.ctas ?? [])
    .map((c) => ({ label: c.label?.trim() ?? '', href: normalizeHref(c.url), variant: c.variant }))
    .filter((c) => c.label && c.href)
  const img = resolveImage(block.image, block.imageExternalUrl)
  // Masse fuer die Platzreservierung (fix/bilder): aus dem Medium, sonst aus der URL-Tabelle.
  const heroDims =
    block.image && typeof block.image === 'object' && block.image.width && block.image.height
      ? { width: block.image.width, height: block.image.height }
      : imageDimsFromUrl(block.imageExternalUrl ?? '')
  const sub = block.subheading?.trim()
  // Hero-Lead mit Inline-Markup (z. B. /ueber-uns/: "<b>Thorsten Loth</b>"): Whitelist-
  // Sanitizer statt React-Text, sonst wuerden die Tags sichtbar (escaped) stehen.
  const subHtml = renderInlineMarkup(sub)
  const Tag = (level === 1 ? 'h1' : 'h2') as 'h1' | 'h2'
  const titleId = level === 1 ? 'hero-title' : undefined

  const tone: 'light' | 'dark' = variant === 'light' || variant === 'white' ? 'light' : 'dark'

  const toneClass =
    tone === 'light'
      ? s.light
      : variant === 'home'
        ? s.home
        : variant === 'hub'
          ? s.hub
          : variant === 'detail'
            ? s.detail
            : variant === 'detailBoxed'
              ? s.detailBoxed
              : s.page

  return (
    <section
      className={`${s.hero} ${toneClass} ${img ? s.withImage : ''} ${img && sub ? s.withSub : ''}`}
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
                  <CalendarCheckIcon className={s.btnIcon} />
                  {c.label}
                </LinkOrA>
              ))}
            </div>
          ) : null}
        </div>
        {img ? (
          <div className={s.media}>
            <BlockImage
              media={block.image && typeof block.image === 'object' ? block.image : undefined}
              externalUrl={
                block.image && typeof block.image === 'object' ? undefined : block.imageExternalUrl
              }
              alt={
                block.imageAlt?.trim() ||
                (block.image && typeof block.image === 'object' ? block.image.alt : '') ||
                ''
              }
              sizes={
                variant === 'home'
                  ? '(max-width:1024px) 100vw, 43vw'
                  : '(max-width:1024px) 100vw, 49vw'
              }
              priority
              className={heroDims ? `${s.img} ${s.imgSized}` : s.img}
            />
          </div>
        ) : null}
      </div>
    </section>
  )
}
