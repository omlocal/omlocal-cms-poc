import s from './CardGrid.module.css'
import cs from './CardCarousel.module.css'
import { CardCarousel } from './CardCarousel'
import { Heading } from './Heading'
import { LinkOrA } from './LinkOrA'
import { BlockImage } from './media'
import type { ButtonBlockT, HeadingBlockT, ImageBlockT } from './types'
import { normalizeHref } from './url'

/**
 * CardGrid: Loop-Karten aus Bild+Button-Laeufen (block-renderer-spec §2.4 Nr. 7).
 * Statisch auf den Hub-Seiten (`/branchen/`, `/use-cases/`); auf `/` als Karussell
 * (Swiper-Ersatz, P1-4): 3 sichtbar, Pfeile, Autoplay, graues Band.
 */
export function CardGrid({
  cards,
  labelledBy,
  carousel = false,
  headingBlock,
  headingId,
}: {
  cards: { image: ImageBlockT; button: ButtonBlockT }[]
  labelledBy?: string
  carousel?: boolean
  headingBlock?: HeadingBlockT | null
  headingId?: string
}) {
  const usable = cards.filter((c) => normalizeHref(c.button.url) && c.button.label?.trim())
  if (!usable.length) return null

  const items = usable.map(({ image, button }) => (
    <li key={button.id ?? image.id ?? button.url} className={carousel ? `${s.card} ${cs.slide}` : s.card}>
      <figure className={s.figure}>
        <BlockImage
          media={image.image}
          externalUrl={image.externalUrl}
          alt={image.alt}
          sizes={
            carousel
              ? '(max-width:767px) 100vw, (max-width:1024px) 50vw, 33vw'
              : '(max-width:767px) 100vw, (max-width:1024px) 33vw, 25vw'
          }
          className={s.img}
        />
        <figcaption className={s.caption}>
          <LinkOrA href={normalizeHref(button.url)!} className={s.cardBtn}>
            {button.label?.trim()}
          </LinkOrA>
        </figcaption>
      </figure>
    </li>
  ))

  if (carousel) {
    const head = headingBlock?.text?.trim() ? (
      <Heading block={headingBlock} level={2} id={headingId} />
    ) : undefined
    return (
      <CardCarousel count={usable.length} labelledBy={headingId ?? labelledBy} head={head}>
        {items}
      </CardCarousel>
    )
  }

  return (
    <section
      className={s.section}
      data-block="cards"
      data-group="cards"
      data-count={usable.length}
      {...(labelledBy ? { 'aria-labelledby': labelledBy } : { 'aria-label': 'Übersicht' })}
    >
      <ul className={s.grid}>{items}</ul>
    </section>
  )
}
