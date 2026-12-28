import s from './ButtonBlock.module.css'
import { LinkOrA } from './LinkOrA'
import type { ButtonBlockT } from './types'
import { normalizeHref } from './url'

/** button: Link, kein <button> (alle 176 Instanzen navigieren). */
export function ButtonBlock({ block }: { block: ButtonBlockT }) {
  const label = block.label?.trim()
  const href = normalizeHref(block.url)
  if (!label || !href) return null
  const cls = `${s.btn} ${block.variant === 'secondary' ? s.secondary : ''}`
  return (
    <div className={s.wrap} data-block="button">
      <LinkOrA href={href} className={cls}>
        {label}
      </LinkOrA>
    </div>
  )
}
