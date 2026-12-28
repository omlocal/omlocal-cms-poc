import s from './Testimonials.module.css'
import { BlockImage } from './media'
import type { TestimonialBlockT } from './types'

/**
 * Testimonial-Gruppe (block-renderer-spec §2.10): eine Sektion, 3 Spalten,
 * <figure> + <blockquote> + <figcaption>. Avatar dekorativ (alt="").
 */
export function Testimonials({
  blocks,
  labelledBy,
}: {
  blocks: TestimonialBlockT[]
  labelledBy?: string
}) {
  const items = blocks.filter((b) => b.quote?.trim() && b.name?.trim())
  if (!items.length) return null

  return (
    <section
      className={s.section}
      data-block="testimonial"
      data-group="testimonials"
      data-count={items.length}
      {...(labelledBy ? { 'aria-labelledby': labelledBy } : { 'aria-label': 'Kundenstimmen' })}
    >
      <ul className={s.grid} data-count={items.length}>
        {items.map((b) => {
          // Avatar: Upload-Medium bevorzugt, sonst externer Altbestand (avatarExternalUrl).
          const avatarExt = (b as unknown as { avatarExternalUrl?: string | null }).avatarExternalUrl
          return (
          <li key={b.id}>
            <figure className={s.figure}>
              {b.avatar || avatarExt ? (
                <div className={s.avatar}>
                  <BlockImage
                    media={b.avatar ?? undefined}
                    externalUrl={b.avatar ? undefined : (avatarExt ?? undefined)}
                    alt=""
                    sizes="120px"
                    className={s.avatarImg}
                  />
                </div>
              ) : null}
              <blockquote className={s.quote}>
                {b.heading?.trim() ? <p className={s.heading}>{b.heading.trim()}</p> : null}
                <p>{b.quote.trim()}</p>
              </blockquote>
              <figcaption className={s.caption}>
                <span className={s.name}>{b.name.trim()}</span>
                {b.role?.trim() ? <span className={s.role}>{b.role.trim()}</span> : null}
              </figcaption>
            </figure>
          </li>
          )
        })}
      </ul>
    </section>
  )
}
