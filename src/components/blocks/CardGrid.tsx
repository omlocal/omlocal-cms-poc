import s from './CardGrid.module.css'
import type { CSSProperties } from 'react'
import { LinkOrA } from './LinkOrA'
import { BlockImage } from './media'
import { imageDimsFromUrl } from '@/lib/images'
import type { ButtonBlockT, ImageBlockT } from './types'
import { normalizeHref } from './url'

/**
 * CardGrid: Loop-Karten aus Bild+Button-Laeufen (block-renderer-spec §2.4 Nr. 7).
 * Kein Slider – das IST-Karussell ist als image/button-Lauf importiert.
 * Original: 3 Spalten, Karten ohne Rahmen/Schatten, Titel 23/600 zentriert;
 * die Branchen-Sektion liegt auf einem hellgrauen Band (#F6F6F6, Padding 90).
 */
export function CardGrid({
  cards,
  labelledBy,
}: {
  cards: { image: ImageBlockT; button: ButtonBlockT }[]
  labelledBy?: string
}) {
  const usable = cards.filter((c) => normalizeHref(c.button.url) && c.button.label?.trim())
  if (!usable.length) return null
  const branchen = usable.length > 6
  return (
    <section
      className={branchen ? `${s.section} ${s.branchen}` : s.section}
      data-block="cards"
      data-group="cards"
      data-count={usable.length}
      {...(labelledBy ? { 'aria-labelledby': labelledBy } : { 'aria-label': 'Übersicht' })}
    >
      <ul className={s.grid}>
        {usable.map(({ image, button }) => {
          // Seitenverhaeltnis der Kachel = Verhaeltnis des EIGENEN Bildes (bildauszeichnung B6):
          // frueher stand hier fix 768/597 + object-fit:cover -> 3:2-Bilder (hotels-gaeste-768x512)
          // wurden um ~14 % beschnitten. Fallback bleibt 768/597, wenn keine Masse bekannt sind.
          const media = image.image && typeof image.image === 'object' ? image.image : null
          const dims =
            media?.width && media?.height
              ? { width: media.width, height: media.height }
              : imageDimsFromUrl(image.externalUrl ?? '')
          const ratio = dims ? `${dims.width} / ${dims.height}` : undefined
          return (
            <li key={button.id ?? image.id ?? button.url} className={s.card}>
              <figure className={s.figure}>
                <BlockImage
                  media={image.image}
                  externalUrl={image.externalUrl}
                  alt={image.alt}
                  sizes="(max-width:767px) 100vw, (max-width:1024px) 50vw, 33vw"
                  className={s.img}
                  style={ratio ? ({ ['--card-ratio' as string]: ratio } as CSSProperties) : undefined}
                />
                <figcaption className={s.caption}>
                  <LinkOrA href={normalizeHref(button.url)!} className={s.cardBtn}>
                    {button.label?.trim()}
                  </LinkOrA>
                </figcaption>
              </figure>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
