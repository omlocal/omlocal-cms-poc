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
}: {
  block: HeadingBlockT
  level: 1 | 2 | 3 | 4
  styleLevel?: 1 | 2 | 3 | 4
  id?: string
}) {
  const text = block.text?.trim()
  if (!text) return null
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4'
  const view = styleLevel ?? level
  return (
    <div className={s.wrap} data-block="heading">
      <Tag id={id} className={s[`h${view}`]}>
        {text}
      </Tag>
    </div>
  )
}
