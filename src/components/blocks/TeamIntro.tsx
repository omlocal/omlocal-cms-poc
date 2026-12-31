import s from './TeamIntro.module.css'
import { Heading } from './Heading'
import { RichTextBlock } from './RichText'
import { BlockImage, resolveImage } from './media'
import type { HeadingBlockT, ImageBlockT, RichTextBlockT } from './types'

/**
 * teamIntro (/ueber-uns/): zentrierte Ueberschrift + rote Unterzeile + Absatz in einer
 * 1030er-Spalte, darunter das Teamfoto ueber die volle Inhaltsbreite (1420).
 * Original (orig-Mirror 1440 + 390): Padding 80/10/0, H2 32/32 zentriert, Unterzeile
 * 20/20 600 rot, Absatz 20/30 zentriert, Abstaende 20, Bild 2050x238.
 */
export function TeamIntro({
  heading,
  subheading,
  text,
  image,
}: {
  heading: HeadingBlockT
  subheading: HeadingBlockT | null
  text: RichTextBlockT
  image: ImageBlockT
}) {
  const img = resolveImage(image.image, image.externalUrl)
  const sub = subheading?.text?.trim()
  return (
    <section className={s.sec} data-block="teamIntro">
      <div className={s.inner}>
        <div className={s.copy}>
          <Heading block={heading} level={2} styleLevel={2} />
          {/* fix/color333: live Widget-Container (400, #292929) + heading-title (600, rot) */}
          {sub ? (
            <div className={s.subWrap}>
              <div className={s.sub}>{sub}</div>
            </div>
          ) : null}
          <div className={s.text}>
            <RichTextBlock block={text} bare />
          </div>
        </div>
      </div>
      {img ? (
        <div className={s.media}>
          <BlockImage
            media={image.image}
            externalUrl={image.externalUrl}
            alt={image.alt?.trim() || 'OMx Team'}
            sizes="(max-width: 1440px) 100vw, 1420px"
            className={s.img}
          />
        </div>
      ) : null}
    </section>
  )
}
