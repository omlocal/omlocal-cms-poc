import s from './CtaBanner.module.css'
import { LinkOrA } from './LinkOrA'
import { BlockImage, resolveImage } from './media'
import type { CtaBannerBlockT, ImageBlockT } from './types'
import { normalizeHref, splitBullets } from './url'

/**
 * ctaBanner: Im Original eine helle Karte (#F9FAFA, Padding ~70/140) auf dunklem
 * Band (#666666), mit Bildspalte rechts (Elementor call-to-action classic, image-right)
 * und schwarzem Pill-Button. `background: 'light'` -> helles Band, weisse Karte.
 * Das Bild ist ein direkt davorstehendes image-Block (groupBlocks: kind 'cta').
 * "• "-Aufzaehlungen im Textfeld werden zu echten <ul>-Listen (splitBullets).
 */
export function CtaBanner({
  block,
  image,
  imageSide = 'right',
  link,
}: {
  block: CtaBannerBlockT
  image?: ImageBlockT
  imageSide?: 'left' | 'right'
  /** Textlink in der Beschreibung (Original: <a> unter dem Absatz, rot). */
  link?: { label: string; url: string }
}) {
  const title = block.title?.trim()
  // Akzentfarbener Titelteil (Original: <span style="color: var(--e-global-color-accent)">).
  const hl = block.highlight?.trim()
  const hlIdx = title && hl ? title.indexOf(hl) : -1
  // Original-Markup der Startseiten-Karten: "Sichtbarkeit optimieren: <br> <b accent>Effizientes
  // Local SEO</b>" - der Akzentteil steht in einer eigenen Zeile, wenn der Vortext auf ":" endet.
  const breaksBeforeHl = hlIdx > 0 && /:\s*$/.test(title.slice(0, hlIdx))
  const titleContent =
    title && hl && hlIdx >= 0 ? (
      <>
        {title.slice(0, hlIdx).trimEnd()}
        {breaksBeforeHl ? (
          <>
            {' '}
            <br className={s.titleBr} />
          </>
        ) : (
          ' '
        )}
        <span className={s.hl} data-highlight>
          {hl}
        </span>
        {title.slice(hlIdx + hl.length)}
      </>
    ) : (
      title
    )
  const raw = block.text?.trim()
  if (!title && !raw) return null

  const { lead, bullets } = splitBullets(raw)
  const href = normalizeHref(block.buttonUrl)
  const label = block.buttonLabel?.trim()
  const dark = (block.background ?? 'dark') === 'dark'
  const titleId = title ? `cta-${block.id ?? 'x'}` : undefined
  const hasImage = !!image && !!resolveImage(image.image, image.externalUrl)

  const body = (
    <div className={s.cardWrap}>
      <div className={s.card} data-image-side={hasImage ? imageSide : 'none'}>
        <div className={s.inner}>
          {title ? (
            <h2 id={titleId} className={s.title}>
              {titleContent}
            </h2>
          ) : null}
          {lead ? <p className={`${s.text}${link ? ` ${s.textLinkSpace}` : ''}`}>{lead}</p> : null}
          {link && normalizeHref(link.url) ? (
            <LinkOrA href={String(normalizeHref(link.url))} className={s.textLink}>
              {link.label}
            </LinkOrA>
          ) : null}
          {bullets.length > 0 ? (
            <ul className={s.list}>
              {bullets.map((b, i) => {
                // Original: <li><b>Konsistente Daten:</b> Einheitliche Informationen ...</li>
                // Der Text kommt aus dem Import als "Lead: Rest" (ohne Markup) -> Lead wieder fett.
                const m = b.match(/^([^:]{1,40}):\s+(\S[\s\S]*)$/)
                return (
                  <li key={i}>
                    {m ? (
                      <>
                        <b>{m[1]}:</b> {m[2]}
                      </>
                    ) : (
                      b
                    )}
                  </li>
                )
              })}
            </ul>
          ) : null}
          {label && href ? (
            <div className={s.btnRow}>
              <LinkOrA href={href} className={s.btn}>
                {label}
              </LinkOrA>
            </div>
          ) : null}
        </div>
        {hasImage ? (
          <div className={s.media}>
            <BlockImage
              media={image!.image}
              externalUrl={image!.externalUrl}
              alt={image!.alt}
              sizes="(max-width:1024px) 100vw, 42vw"
              className={s.img}
            />
          </div>
        ) : (
          <div className={s.mediaEmpty} aria-hidden="true" />
        )}
      </div>
    </div>
  )

  const className = dark ? `${s.cta} ${s.dark}` : `${s.cta} ${s.light}`
  if (!title) {
    return (
      <div className={className} data-block="ctaBanner" data-background={dark ? 'dark' : 'light'}>
        {body}
      </div>
    )
  }
  return (
    <section
      className={className}
      data-block="ctaBanner"
      data-background={dark ? 'dark' : 'light'}
      aria-labelledby={titleId}
    >
      {body}
    </section>
  )
}
