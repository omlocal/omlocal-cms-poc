import s from './Accordion.module.css'
import type { AccordionBlockT } from './types'

/**
 * accordion (block-renderer-spec §2.8): natives <details>/<summary>, kein Client-JS,
 * kein role/tabindex/aria-expanded. Items ohne Content werden nicht aufklappbar,
 * sondern als Absatzzeile gerendert (Sackgasse vermeiden).
 *
 * Icon wie im Original (Elementor accordion): Chevron LINKS im dunklen Balken,
 * zu = weisses `>` (angle-right), offen = rotes `v` (angle-down).
 */
export function Accordion({
  block,
  titleLevel,
  openFirst = true,
}: {
  block: AccordionBlockT
  titleLevel?: 1 | 2 | 3 | 4
  /** false: kein Eintrag ist im Original vorbelegt aufgeklappt
   *  (Use-Cases-Detailseiten, /features/reputation-management/). */
  openFirst?: boolean
}) {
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
            const isOpen = openFirst && !openedFirst
            if (isOpen) openedFirst = true
            return (
              <details key={it.id ?? i} className={s.item} open={isOpen || undefined}>
                <summary className={s.summary}>
                  <span className={s.icon} aria-hidden="true">
                    <svg className={s.iconClosed} viewBox="0 0 256 512" xmlns="http://www.w3.org/2000/svg">
                      <path d="M224.3 273l-136 136c-9.4 9.4-24.6 9.4-33.9 0l-22.6-22.6c-9.4-9.4-9.4-24.6 0-33.9l96.4-96.4-96.4-96.4c-9.4-9.4-9.4-24.6 0-33.9L54.3 103c9.4-9.4 24.6-9.4 33.9 0l136 136c9.5 9.4 9.5 24.6.1 34z" />
                    </svg>
                    <svg className={s.iconOpen} viewBox="0 0 320 512" xmlns="http://www.w3.org/2000/svg">
                      <path d="M143 352.3L7 216.3c-9.4-9.4-9.4-24.6 0-33.9l22.6-22.6c9.4-9.4 24.6-9.4 33.9 0l96.4 96.4 96.4-96.4c9.4-9.4 24.6-9.4 33.9 0l22.6 22.6c9.4 9.4 9.4 24.6 0 33.9l-136 136c-9.2 9.4-24.4 9.4-33.8 0z" />
                    </svg>
                  </span>
                  {/* fix/services2: Original-Markup a.elementor-accordion-title (ohne href,
                      nicht interaktiv -> innerhalb <summary> zulaessig). */}
                  <a className={s.title}>{it.title}</a>
                </summary>
                {/* fix/services2: Absaetze als <p> wie im Original (elementor-tab-content > p). */}
                <div className={s.content}>
                  {content.split(/\n\s*\n/).map((para, k) => (
                    <p key={k} className={s.para}>
                      {para.trim()}
                    </p>
                  ))}
                </div>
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
