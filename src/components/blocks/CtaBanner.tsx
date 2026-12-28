import s from './CtaBanner.module.css'
import { LinkOrA } from './LinkOrA'
import type { CtaBannerBlockT } from './types'
import { normalizeHref, splitBullets } from './url'

/**
 * ctaBanner: dunkles Band (#292929) bzw. light (#F6F6F6).
 * "• "-Aufzaehlungen im Textfeld werden zu echten <ul>-Listen (splitBullets).
 * <section> nur mit Titel (aria-labelledby), sonst <div>.
 */
export function CtaBanner({ block }: { block: CtaBannerBlockT }) {
  const title = block.title?.trim()
  const raw = block.text?.trim()
  if (!title && !raw) return null

  const { lead, bullets } = splitBullets(raw)
  const href = normalizeHref(block.buttonUrl)
  const label = block.buttonLabel?.trim()
  const dark = (block.background ?? 'dark') === 'dark'
  const titleId = title ? `cta-${block.id ?? 'x'}` : undefined

  const body = (
    <div className={s.inner}>
      {title ? (
        <h2 id={titleId} className={s.title}>
          {title}
        </h2>
      ) : null}
      {lead ? <p className={s.text}>{lead}</p> : null}
      {bullets.length > 0 ? (
        <ul className={s.list}>
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      ) : null}
      {label && href ? (
        <LinkOrA href={href} className={`${s.btn} ${dark ? s.btnOnDark : ''}`}>
          {label}
        </LinkOrA>
      ) : null}
    </div>
  )

  const className = dark ? s.cta : `${s.cta} ${s.light}`
  if (!title) {
    return (
      <div className={className} data-block="ctaBanner" data-background={dark ? 'dark' : 'light'}>
        {body}
      </div>
    )
  }
  return (
    <section className={className} data-block="ctaBanner" data-background={dark ? 'dark' : 'light'} aria-labelledby={titleId}>
      {body}
    </section>
  )
}
