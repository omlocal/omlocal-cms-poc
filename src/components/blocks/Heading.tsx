import s from './Heading.module.css'
import type { HeadingBlockT } from './types'

/**
 * heading: kein <section>, nur <div> + Ueberschrift (sonst 400 Sections auf 44 Seiten).
 * Semantisches Level kommt aus dem Heading-Plan, die Optik ggf. abweichend (H1-Promotion
 * bleibt optisch H2).
 *
 * Rollen ueber `block.level` (Vertrag mit dem Parser, src/seed/html-blocks.ts):
 *   'kicker'      -> Kicker (N3): <div> 20/20/600, Akzent-Rot, KEIN h*-Tag, zaehlt nicht als Ueberschrift
 *   'kicker-ink'  -> Kicker in Ink (#292929) statt Rot
 *   'h2-30'       -> H2-Token 30 (N2, Logo-Leiste): 30/30, mobil 25/25
 *   'h1'..'h4'    -> normale Ueberschrift (H2 = 32/32, H3 = 28/28)
 */
export function Heading({
  block,
  level,
  styleLevel,
  id,
  asLabel,
  dualHeader,
}: {
  block: HeadingBlockT
  level: 1 | 2 | 3 | 4
  styleLevel?: 1 | 2 | 3 | 4
  id?: string
  /** Original ist ein <div class="elementor-heading-title">: optisch Titel, semantisch keine Ueberschrift. */
  asLabel?: boolean
  /** Original Premium-Dual-Header (/): Text in zwei Spans, letztes Wort im Akzentrot. */
  dualHeader?: boolean
}) {
  const text = block.text?.trim()
  if (!text) return null
  // Zweifarbige Ueberschrift (Original: premium-addon-dual-header bzw. Elementor-Span accent):
  // der erste Treffer von `highlight` im Text wird im Akzent-Rot gerendert.
  const hl = block.highlight?.trim()
  const hlIdx = hl ? text.indexOf(hl) : -1
  const rawLevel = String(block.level ?? 'h2')
  const isKicker = rawLevel === 'kicker' || rawLevel === 'kicker-ink'
  const isToken30 = rawLevel === 'h2-30'

  const content = dualHeader && text.includes(' ') ? (
    (() => {
      // Original-Premium-Dual-Header: zwei Spans, 2. Teil im Akzentrot.
      // <span class="premium-dual-header-first-span">Erstklassige </span>
      // <span class="premium-dual-header-second-header">Referenzen</span>
      const cut = hl && hlIdx >= 0 ? hlIdx : text.lastIndexOf(' ') + 1
      return (
        <>
          <span className={s.dh1}>{text.slice(0, cut)}</span>
          <span className={s.dh2}>{text.slice(cut)}</span>
        </>
      )
    })()
  ) : hl && hlIdx >= 0 ? (
    <>
      {text.slice(0, hlIdx)}
      <span className={s.hl} data-highlight>
        {hl}
      </span>
      {text.slice(hlIdx + hl.length)}
    </>
  ) : (
    text
  )

  if (isKicker) {
    const cls = `${s.kicker}${rawLevel === 'kicker-ink' ? ` ${s.kickerInk}` : ''}`
    return (
      <div className={s.wrap} data-block="heading" data-role="kicker">
        <div className={cls}>{content}</div>
      </div>
    )
  }

  // asLabel (fix/kopf): Label-Headings (Original <div class="elementor-heading-title">) -> <div>
  const Tag = (isToken30 && !asLabel ? 'h2' : asLabel ? 'div' : `h${level}`) as
    | 'div'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
  const view = styleLevel ?? level
  const cls = s[isToken30 ? 'h2token' : `h${view}`]
  return (
    <div
      className={s.wrap}
      data-block="heading"
      {...(asLabel ? { 'data-heading-label': 'true' } : {})}
    >
      <Tag id={id} className={cls} {...(asLabel ? { 'data-heading-label': 'true' } : {})}>
        {content}
      </Tag>
    </div>
  )
}
