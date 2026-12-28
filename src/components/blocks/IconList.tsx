import s from './IconList.module.css'
import { iconFontClass } from './iconFont'
import { looksLikeSvg, sanitizeSvg } from './svg'
import type { IconListBlockT } from './types'
import { normalizeHref } from './url'

/**
 * iconList: freistehende Icon-Widgets aus dem Original (Elementor `icon.default`).
 * { align?: 'center' | 'left', items: [{ iconSvg?, icon?, text?, url? }] }
 *
 * - Icon entweder inline-SVG (bereinigt ueber svg.ts) oder Icon-Font-Klasse aus der
 *   Whitelist (iconFont.ts, Font in public/fonts/icomoon + icons.css).
 * - Optional Link (Anker "#..." bleibt Anker, sonst normalizeHref) und Label.
 * - Rein dekorativ, wenn kein Text/Link: aria-hidden.
 */
export function IconList({ block }: { block: IconListBlockT }) {
  const items = (block.items ?? [])
    .map((it) => ({
      svg: sanitizeSvg(it.iconSvg) ?? (looksLikeSvg(it.icon) ? sanitizeSvg(it.icon) : null),
      font: iconFontClass(it.icon),
      text: (it.text ?? '').trim(),
      url: (it.url ?? '').trim(),
      id: it.id ?? undefined,
    }))
    .filter((it) => it.svg || it.font)
  if (!items.length) return null

  const align = block.align === 'left' ? 'left' : 'center'

  return (
    <div className={s.section} data-block="iconList" data-align={align} data-count={items.length}>
      <ul className={s.list}>
        {items.map((it, i) => {
          const icon = it.svg ? (
            <span className={s.icon} aria-hidden="true" dangerouslySetInnerHTML={{ __html: it.svg }} />
          ) : (
            <span className={s.icon} aria-hidden="true">
              <i className={it.font as string} />
            </span>
          )
          const label = it.text ? <span className={s.label}>{it.text}</span> : null
          const isAnchor = it.url.startsWith('#')
          const href = isAnchor ? it.url : normalizeHref(it.url)
          const inner = (
            <>
              {icon}
              {label}
            </>
          )
          return (
            <li key={it.id ?? i} className={s.item}>
              {href ? (
                <a className={s.link} href={href} title={it.text || undefined}>
                  {inner}
                </a>
              ) : (
                inner
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
