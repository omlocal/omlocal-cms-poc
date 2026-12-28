import s from './IconBoxGrid.module.css'
import { iconFontClass } from './iconFont'
import { LinkOrA } from './LinkOrA'
import { looksLikeSvg, sanitizeSvg } from './svg'
import type { IconBoxGridBlockT } from './types'
import { normalizeHref } from './url'

/**
 * iconBoxGrid (block-renderer-spec §2.7): <ul>/<li>-Karten, Item-Titel h3 (bzw. gekappt).
 *
 * Icon: das optionale Feld `iconSvg` traegt das rohe Original-<svg> aus dem
 * Elementor-Bestand (Kontrakt mit dem Schema-Worker). Es wird ueber eine Whitelist
 * bereinigt (svg.ts) und mit dangerouslySetInnerHTML gerendert; Farbe ueber currentColor,
 * Groesse 36 px, dekorativ (aria-hidden). Fehlt iconSvg, greift der Icon-Font-Zweig:
 * `icon` = Klasse aus der Original-Icon-Font (icon-Listings--black …), Whitelist
 * iconFont.ts, Font lokal unter public/fonts/icomoon + icons.css. Alles andere
 * (z. B. das alte Parser-Artefakt "icon-box-wrapper") ergibt kein Icon.
 */
type ItemWithIcon = {
  icon?: string | null
  iconSvg?: string | null
  title?: string | null
  text?: string | null
  linkLabel?: string | null
  linkUrl?: string | null
  id?: string | null
}

function itemIconSvg(item: ItemWithIcon): string | null {
  const own = sanitizeSvg(item.iconSvg)
  if (own) return own
  return looksLikeSvg(item.icon) ? sanitizeSvg(item.icon) : null
}

/** Icon-Font-Klasse (Whitelist), nur wenn kein inline-SVG vorliegt. */
function itemIconFont(item: ItemWithIcon): string | null {
  if (sanitizeSvg(item.iconSvg)) return null
  return iconFontClass(item.icon)
}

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
          const svg = itemIconSvg(it as unknown as ItemWithIcon)
          const font = svg ? null : itemIconFont(it as unknown as ItemWithIcon)
          return (
            <li key={it.id ?? i} className={s.card}>
              {svg ? (
                <span
                  className={s.icon}
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
              ) : font ? (
                <span className={`${s.icon} ${s.iconFont}`} aria-hidden="true">
                  <i className={font} />
                </span>
              ) : null}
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
