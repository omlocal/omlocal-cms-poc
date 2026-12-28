import s from './Accordion.module.css'
import type { AccordionBlockT } from './types'

/**
 * accordion (block-renderer-spec §2.8): natives <details>/<summary>, kein Client-JS,
 * kein role/tabindex/aria-expanded. Items ohne Content werden nicht aufklappbar,
 * sondern als Absatzzeile gerendert (Sackgasse vermeiden).
 */
export function Accordion({ block, titleLevel }: { block: AccordionBlockT; titleLevel?: 1 | 2 | 3 | 4 }) {
  const items = (block.items ?? []).filter((i) => i.title?.trim())
  if (!items.length) return null

  const title = block.title?.trim()
  const intro = block.intro?.trim()
  const titleId = title ? `acc-${block.id ?? 'x'}` : undefined
  const TitleTag = `h${titleLevel ?? 2}` as 'h2' | 'h3' | 'h4'

  const body = (
    <div className={s.inner}>
      {title ? (
        <TitleTag id={titleId} className={s.heading}>
          {title}
        </TitleTag>
      ) : null}
      {intro ? <p className={s.intro}>{intro}</p> : null}
      <div className={s.list}>
        {(() => {
          // Original: der erste Eintrag ist initial aufgeklappt (P2-4).
          let openedFirst = false
          return items.map((it, i) => {
            const content = it.content?.trim()
            if (!content) {
              return (
                <div key={it.id ?? i} className={s.row}>
                  {it.title}
                </div>
              )
            }
            const isOpen = !openedFirst
            if (isOpen) openedFirst = true
            return (
              <details key={it.id ?? i} className={s.item} open={isOpen || undefined}>
                <summary className={s.summary}>
                  <span>{it.title}</span>
                </summary>
                <div className={s.content}>{content}</div>
              </details>
            )
          })
        })()}
      </div>
    </div>
  )

  if (!title) {
    return (
      <div className={s.section} data-block="accordion">
        {body}
      </div>
    )
  }
  return (
    <section className={s.section} data-block="accordion" aria-labelledby={titleId}>
      {body}
    </section>
  )
}
