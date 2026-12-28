import s from './ButtonBlock.module.css'
import { LinkOrA } from './LinkOrA'
import { ArrowAltCircleRightIcon, CalendarCheckIcon } from '@/components/layout/navIcons'
import type { ButtonBlockT } from './types'
import { normalizeHref } from './url'

/**
 * Icons der Original-Buttons (Font-Awesome regular, Inline-SVG):
 *  - "Mehr erfahren" (Branchen-Detailseiten): e-far-arrow-alt-circle-right links vom Text
 *  - "Jetzt Demo-Termin buchen" (Inline-CTA, globales Button-Widget): e-far-calendar-check
 * Die Zuordnung ist 1:1 aus dem Original-HTML (alle 112 bzw. 48 Instanzen).
 */
function ButtonIcon({ label }: { label: string }) {
  if (label === 'Mehr erfahren') return <ArrowAltCircleRightIcon className={s.icon} />
  if (label === 'Jetzt Demo-Termin buchen') return <CalendarCheckIcon className={s.icon} />
  return null
}

/** button: Link, kein <button> (alle 176 Instanzen navigieren). */
export function ButtonBlock({ block }: { block: ButtonBlockT }) {
  const label = block.label?.trim()
  const href = normalizeHref(block.url)
  if (!label || !href) return null
  const variant = block.variant === 'secondary' ? 'secondary' : block.variant === 'dark' ? 'dark' : ''
  const cls = `${s.btn}${variant ? ` ${s[variant]}` : ''}`
  return (
    <div className={s.wrap} data-block="button">
      <LinkOrA href={href} className={cls}>
        <ButtonIcon label={label} />
        {label}
      </LinkOrA>
    </div>
  )
}
