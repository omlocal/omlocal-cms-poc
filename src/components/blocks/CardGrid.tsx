import s from './CardGrid.module.css'
import cs from './CardCarousel.module.css'
import type { CSSProperties } from 'react'
import { CardCarousel } from './CardCarousel'
import { Heading } from './Heading'
import { LinkOrA } from './LinkOrA'
import { BlockImage } from './media'
import { imageDimsFromUrl } from '@/lib/images'
import type { ButtonBlockT, HeadingBlockT, ImageBlockT } from './types'
import { normalizeHref } from './url'

/**
 * CardGrid: Loop-Karten aus Bild+Button-Laeufen (block-renderer-spec §2.4 Nr. 7).
 * Statisch auf den Hub-Seiten (`/branchen/`, `/use-cases/`): 3 Spalten, Karten ohne
 * Rahmen/Schatten, Titel zentriert, Branchen-Sektion auf hellgrauem Band (#F6F6F6).
 * Auf `/` als Karussell (fix/p1rest, Swiper-Ersatz): 3 sichtbar, Pfeile, Autoplay.
 */
export function CardGrid({
  cards,
  labelledBy,
  carousel = false,
  framed = false,
  headingBlock,
  headingId,
}: {
  cards: { image: ImageBlockT; button: ButtonBlockT }[]
  labelledBy?: string
  carousel?: boolean
  /** Gerahmte Kacheln (453x342, Bild 280, 1-px-Rahmen, Titel linksbuendig) auch unter 7 Karten. */
  framed?: boolean
  headingBlock?: HeadingBlockT | null
  headingId?: string
}) {
  const usable = cards.filter((c) => normalizeHref(c.button.url) && c.button.label?.trim())
  if (!usable.length) return null

  // fix/services2: statisches Raster ohne <ul>/<li> (Original: div.elementor-loop-container >
  // div.e-loop-item, Titel als p.elementor-heading-title > a); Listen-Semantik via role.
  const Item = carousel ? 'li' : 'div'
  const items = usable.map(({ image, button }) => {
    // Seitenverhaeltnis der Kachel = Verhaeltnis des EIGENEN Bildes (fix/bilder, B6):
    // frueher fix 768/597 + object-fit:cover -> 3:2-Bilder wurden beschnitten.
    // Fallback bleibt 768/466 (fix/sektionen), wenn keine Masse bekannt sind.
    const media = image.image && typeof image.image === 'object' ? image.image : null
    const dims =
      media?.width && media?.height
        ? { width: media.width, height: media.height }
        : imageDimsFromUrl(image.externalUrl ?? '')
    const ratio = dims ? `${dims.width} / ${dims.height}` : undefined
    if (carousel) {
      // Original-Karussell (/): die ganze Karte ist ein <a class="elementor-cta"> (458x343),
      // der Titel darin ein <h2> (elementor-cta__title) -> Gliederung + Linkflaeche wie live.
      return (
        <li key={button.id ?? image.id ?? button.url} className={`${s.card} ${cs.slide}`}>
          <LinkOrA href={normalizeHref(button.url)!} className={cs.slideLink}>
            <figure className={s.figure}>
              <BlockImage
                media={image.image}
                externalUrl={image.externalUrl}
                alt={image.alt}
                sizes="(max-width:767px) 100vw, (max-width:1024px) 50vw, 33vw"
                className={s.img}
              />
              <figcaption className={s.caption}>
                <h2 className={cs.slideTitle}>{button.label?.trim()}</h2>
              </figcaption>
            </figure>
          </LinkOrA>
        </li>
      )
    }
    return (
      <Item
        key={button.id ?? image.id ?? button.url}
        className={carousel ? `${s.card} ${cs.slide}` : s.card}
        {...(carousel ? {} : { role: 'listitem' })}
      >
        <figure className={s.figure}>
          <BlockImage
            media={image.image}
            externalUrl={image.externalUrl}
            alt={image.alt}
            sizes={
              carousel
                ? '(max-width:767px) 100vw, (max-width:1024px) 50vw, 33vw'
                : '(max-width:767px) 100vw, (max-width:1024px) 50vw, 33vw'
            }
            className={s.img}
            style={ratio ? ({ ['--card-ratio' as string]: ratio } as CSSProperties) : undefined}
          />
          <figcaption className={s.caption}>
            {carousel ? (
              <LinkOrA href={normalizeHref(button.url)!} className={s.cardBtn}>
                {button.label?.trim()}
              </LinkOrA>
            ) : (
              <p className={s.cardTitle}>
                <LinkOrA href={normalizeHref(button.url)!} className={s.cardBtn}>
                  {button.label?.trim()}
                </LinkOrA>
              </p>
            )}
          </figcaption>
        </figure>
      </Item>
    )
  })

  if (carousel) {
    const head = headingBlock?.text?.trim() ? (
      <Heading block={headingBlock} level={2} id={headingId} dualHeader={carousel} />
    ) : undefined
    return (
      <CardCarousel count={usable.length} labelledBy={headingId ?? labelledBy} head={head}>
        {items}
      </CardCarousel>
    )
  }

  // Statisches Loop-Raster (Hub-Seiten /branchen/, /features/, /services/, /use-cases/):
  // das Original nutzt fuer ALLE vier dasselbe Loop-Template (elementor-2717, ece6b44):
  // Karte 342 px hoch, Bild 280 px (object-fit cover), Rahmen/Schatten, gap 30,
  // Sektion padding 80/10. fix/usecases hat dasselbe Ziel (>= 5 Karten) erreicht, indem
  // es die Schwelle ganz fallen liess; fix/integration behaelt die generelle Regel.
  // Live-Messung: _context/parity/orig-hubs-cards-1440.json.
  // fix/servimpl ergaenzt die Prop `framed` (u. a. /services/ mit 4 Karten): die Optik ist
  // hier ohnehin immer aktiv, die Prop bleibt als expliziter Schalter in der API.
  void framed
  return (
    <section
      className={`${s.section} ${s.branchen}`}
      data-block="cards"
      data-group="cards"
      data-count={usable.length}
      {...(labelledBy ? { 'aria-labelledby': labelledBy } : { 'aria-label': 'Übersicht' })}
    >
      <div className={s.grid} role="list">
        {items}
      </div>
    </section>
  )
}
