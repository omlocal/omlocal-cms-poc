import s from './Heading.module.css'
import type { HeadingBlockT } from './types'

/**
 * heading: kein <section>, nur <div> + Ueberschrift (sonst 400 Sections auf 44 Seiten).
 * Semantisches Level kommt aus dem Heading-Plan, die Optik ggf. abweichend (H1-Promotion
 * bleibt optisch H2).
 */
export function Heading({
  block,
  level,
  styleLevel,
  id,
  asLabel,
}: {
  block: HeadingBlockT
  level: 1 | 2 | 3 | 4
  styleLevel?: 1 | 2 | 3 | 4
  id?: string
  /** Original ist ein <div class="elementor-heading-title">: optisch Titel, semantisch keine Ueberschrift. */
  asLabel?: boolean
}) {
  const text = block.text?.trim()
  if (!text) return null
  // Zweifarbige Ueberschrift (Original: premium-addon-dual-header bzw. Elementor-Span accent):
  // der erste Treffer von `highlight` im Text wird im Akzent-Rot gerendert.
  const hl = block.highlight?.trim()
  const hlIdx = hl ? text.indexOf(hl) : -1
  const Tag = asLabel ? 'div' : (`h${level}` as 'h1' | 'h2' | 'h3' | 'h4')
  const view = styleLevel ?? level
  return (
    <div className={s.wrap} data-block="heading" {...(asLabel ? { 'data-heading-label': 'true' } : {})}>
      <Tag id={id} className={s[`h${view}`]}>
        {hl && hlIdx >= 0 ? (
          <>
            {text.slice(0, hlIdx)}
            <span className={s.hl} data-highlight>
              {hl}
            </span>
            {text.slice(hlIdx + hl.length)}
          </>
        ) : (
          text
        )}
      </Tag>
    </div>
  )
}
