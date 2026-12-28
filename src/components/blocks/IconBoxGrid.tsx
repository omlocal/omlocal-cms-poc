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

  // Vorteile/Checkmark-Listen im Original: Icon-Boxen mit Haken-Icon sind eine
  // vertikale Liste (grosse rote Checks), kein Karten-Grid.
  const checkCount = items.filter((it) => itemIsCheck(it as unknown as ItemWithIcon)).length
  const isChecklist = items.length >= 2 && checkCount >= Math.ceil(items.length * 0.6)
  // Einzelne Icon-Box ohne Text (z. B. "Was sind Local Ads?"): Titel mit rotem Icon-Quadrat.
  const isSolo = !isChecklist && items.length === 1 && !(items[0].text ?? '').trim()
  // "So funktioniert es:" (/pricing/, /pricing-rechner/): im Original eine einspaltige
  // Liste von Icon-Boxen (rotes 50-px-Kreis-Pfeil-Icon links, Titel + Absatz), KEIN
  // Karten-Grid (orig-Mirror /pricing/ + breakpoints.md §3G).
  const arrowCount = items.filter((it) => itemIsArrowCircle(it as unknown as ItemWithIcon)).length
  const isStepList =
    !isChecklist && !isSolo && items.length >= 2 && arrowCount >= Math.ceil(items.length * 0.6)

  const sectionClass = `${s.section}${isSolo ? ` ${s.solo}` : ''}`

  const body = (
    <div className={s.inner}>
      {title ? (
        <TitleTag id={titleId} className={s.heading}>
          {title}
        </TitleTag>
      ) : null}
      {intro ? <p className={s.intro}>{intro}</p> : null}
      {isStepList ? (
        <ul className={s.stepList} data-count={items.length}>
          {items.map((it, i) => {
            const svg = itemIconSvg(it as unknown as ItemWithIcon)
            return (
              <li key={it.id ?? i} className={s.stepItem}>
                <span
                  className={s.stepIcon}
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: svg ?? '' }}
                />
                <div className={s.stepBody}>
                  {it.title?.trim() ? <ItemTag className={s.stepTitle}>{it.title}</ItemTag> : null}
                  {it.text?.trim() ? <p className={s.stepText}>{it.text}</p> : null}
                </div>
              </li>
            )
          })}
        </ul>
      ) : isChecklist ? (
        <ul className={s.checklist} data-count={items.length}>
          {items.map((it, i) => {
            const svg = itemIconSvg(it as unknown as ItemWithIcon)
            const iconHtml = svg ?? DEFAULT_CHECK_SVG
            return (
              <li key={it.id ?? i} className={s.checkItem}>
                <span
                  className={s.checkIcon}
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: iconHtml }}
                />
                <div className={s.checkBody}>
                  {it.title?.trim() ? <ItemTag className={s.checkTitle}>{it.title}</ItemTag> : null}
                  {it.text?.trim() ? <p className={s.text}>{it.text}</p> : null}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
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
      )}
    </div>
  )

  if (!title) {
    return (
      <div
        className={sectionClass}
        data-block="iconBoxGrid"
        data-layout={isChecklist ? 'checklist' : isSolo ? 'solo' : isStepList ? 'steplist' : 'cards'}
        data-columns={cols}
        data-count={items.length}
      >
        {body}
      </div>
    )
  }

  return (
    <section
      className={sectionClass}
      data-block="iconBoxGrid"
      data-layout={isChecklist ? 'checklist' : isSolo ? 'solo' : isStepList ? 'steplist' : 'cards'}
      data-columns={cols}
      data-count={items.length}
      aria-labelledby={titleId}
    >
      {body}
    </section>
  )
}

/** Kreis-Pfeil-Icon (Elementor fas arrow-alt-circle-right)? */
function itemIsArrowCircle(item: ItemWithIcon): boolean {
  const raw = `${item.icon ?? ''} ${item.iconSvg ?? ''}`
  return /arrow-alt-circle/i.test(raw) || /M256\s+8c137\s+0\s+248\s+111\s+248\s+248/.test(raw)
}

/** Haken-Icon einer Icon-Box? (Original: Elementor icon-box mit fas fa-check) */
function itemIsCheck(item: ItemWithIcon): boolean {
  const raw = `${item.iconSvg ?? ''} ${item.icon ?? ''}`
  if (/check/i.test(raw)) return true
  // Bereinigte SVGs verlieren ihre class; die FA-Check-Pfadkennung bleibt.
  return /M173\.898\s+439\.404/.test(item.iconSvg ?? '')
}

const DEFAULT_CHECK_SVG =
  '<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M173.898 439.404l-166.4-166.4c-9.997-9.997-9.997-26.206 0-36.204l36.203-36.204c9.997-9.998 26.207-9.998 36.204 0L192 312.69 432.095 72.596c9.997-9.997 26.207-9.997 36.204 0l36.203 36.204c9.997 9.997 9.997 26.206 0 36.204l-294.4 294.401c-9.998 9.997-26.207 9.997-36.204-.001z"/></svg>'
