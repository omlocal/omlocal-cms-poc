import s from './Hero.module.css'
import { LinkOrA } from './LinkOrA'
import { BlockImage, resolveImage } from './media'
import type { HeroBlockT } from './types'
import { normalizeHref } from './url'

/**
 * hero (block-renderer-spec §2.5): ein <section> mit aria-labelledby, H1 (bzw. H2 beim
 * zweiten Hero), Sub, CTAs, optionales Bild (next/image mit priority).
 */
export function Hero({ block, level }: { block: HeroBlockT; level: 1 | 2 }) {
  const heading = block.heading?.trim()
  if (!heading) return null

  const variant = block.variant ?? 'page'
  const ctas = (block.ctas ?? [])
    .map((c) => ({ label: c.label?.trim() ?? '', href: normalizeHref(c.url), variant: c.variant }))
    .filter((c) => c.label && c.href)
  const img = resolveImage(block.image)
  const sub = block.subheading?.trim()
  const Tag = (level === 1 ? 'h1' : 'h2') as 'h1' | 'h2'
  const titleId = level === 1 ? 'hero-title' : undefined

  return (
    <section
      className={`${s.hero} ${variant === 'home' ? s.home : s.page} ${img ? s.withImage : ''}`}
      data-block="hero"
      data-variant={variant}
      aria-labelledby={titleId ?? 'hero-title-2'}
    >
      <div className={s.inner}>
        <div className={s.copy}>
          <Tag id={titleId ?? 'hero-title-2'} className={level === 1 ? s.h1 : s.h2}>
            {heading}
          </Tag>
          {sub ? <p className={s.sub}>{sub}</p> : null}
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
