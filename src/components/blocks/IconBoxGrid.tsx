import s from './IconBoxGrid.module.css'
import { LinkOrA } from './LinkOrA'
import type { IconBoxGridBlockT } from './types'
import { normalizeHref } from './url'

/**
 * iconBoxGrid (block-renderer-spec §2.7): <ul>/<li>-Karten, Item-Titel h3 (bzw. gekappt).
 * Das Feld `icon` enthaelt im Import immer "icon-box-wrapper" (Parser-Artefakt) und ist
 * kein Icon-Name -> kein Icon-Element, keine leere Box (Whitelist-Lookup greift nicht).
 */
export function IconBoxGrid({
  block,
  titleLevel,
  itemLevel,
}: {
  block: IconBoxGridBlockT
  titleLevel?: 1 | 2 | 3 | 4
  itemLevel: 2 | 3 | 4
}) {
  const items = (block.items ?? []).filter((i) => i.title?.trim() || i.text?.trim())
  if (!items.length) return null

  const title = block.title?.trim()
  const intro = block.intro?.trim()
  const cols = block.columns === '2' || block.columns === '4' ? block.columns : '3'
  const ItemTag = `h${itemLevel}` as 'h2' | 'h3' | 'h4'
  const TitleTag = `h${titleLevel ?? 2}` as 'h2' | 'h3' | 'h4'
  const titleId = title ? `ibg-${block.id ?? 'x'}` : undefined

  const body = (
    <div className={s.inner}>
      {title ? (
        <TitleTag id={titleId} className={s.heading}>
          {title}
        </TitleTag>
      ) : null}
      {intro ? <p className={s.intro}>{intro}</p> : null}
      <ul className={s.grid} data-count={items.length} style={{ ['--cols' as string]: cols }}>
        {items.map((it, i) => {
          const href = normalizeHref(it.linkUrl)
          const label = it.linkLabel?.trim()
          return (
            <li key={it.id ?? i} className={s.card}>
              {it.title?.trim() ? <ItemTag className={s.itemTitle}>{it.title}</ItemTag> : null}
              {it.text?.trim() ? <p className={s.text}>{it.text}</p> : null}
              {href ? (
                <LinkOrA href={href} className={s.link}>
                  {label || it.title?.trim()}
                </LinkOrA>
              ) : label ? (
                <span className={s.text}>{label}</span>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )

  if (!title) {
    return (
      <div
        className={s.section}
        data-block="iconBoxGrid"
        data-columns={cols}
        data-count={items.length}
      >
        {body}
      </div>
    )
  }

  return (
    <section
      className={s.section}
      data-block="iconBoxGrid"
      data-columns={cols}
      data-count={items.length}
      aria-labelledby={titleId}
    >
      {body}
    </section>
  )
}
