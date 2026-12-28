import s from './PriceTables.module.css'
import { LinkOrA } from './LinkOrA'
import type { PriceTableBlockT } from './types'
import { normalizeHref } from './url'

export function PriceTableCard({ block }: { block: PriceTableBlockT }) {
  const features = (block.features ?? []).map((f) => f.feature?.trim()).filter(Boolean) as string[]
  const title = block.heading?.trim()
  const price = block.price?.trim()
  const period = block.period?.trim()
  const href = normalizeHref(block.buttonUrl)
  const label = block.buttonLabel?.trim()

  if (!title && !price) return null

  return (
    <>
      <div className={s.head}>
        {title ? <h3 className={s.title}>{title}</h3> : null}
        {price ? (
          <p className={s.price}>
            <span className={s.amount}>{price}</span>
            {period ? <span className={s.period}>{period}</span> : null}
          </p>
        ) : null}
      </div>
      {features.length ? (
        <ul className={s.features}>
          {features.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
      ) : null}
      {label && href ? (
        <div className={s.btnWrap}>
          <LinkOrA href={href} className={s.btn}>
            {label}
          </LinkOrA>
        </div>
      ) : null}
    </>
  )
}
