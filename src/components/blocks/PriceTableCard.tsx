import s from './PriceTables.module.css'
import { LinkOrA } from './LinkOrA'
import type { PriceTableBlockT } from './types'
import { normalizeHref } from './url'
import { initialPriceForId } from '@/lib/priceCalculator'

export function PriceTableCard({ block }: { block: PriceTableBlockT }) {
  const features = (block.features ?? []).map((f) => f.feature?.trim()).filter(Boolean) as string[]
  const title = block.heading?.trim()
  const subheading = block.subheading?.trim()
  const price = block.price?.trim()
  const priceId = block.priceId?.trim()
  const period = block.period?.trim()
  const href = normalizeHref(block.buttonUrl)
  const label = block.buttonLabel?.trim()

  // Preisrechner: die Client-Komponente PriceCalculator schreibt die berechnete
  // Zahl in <span id="…">. Der Startwert wird fuer die Rechner-Karten schon
  // serverseitig vorberechnet (Default 10 Standorte -> 145 / 218), damit nie
  // "0 €" aufblitzt. Waehrungszeichen steht wie im Original in eigenem Span.
  const priceParts = price ? price.match(/^([\d.,]+)\s*€$/) : null
  const initialPrice = initialPriceForId(priceId)

  if (!title && !price) return null

  return (
    <>
      <div className={s.head}>
        {title ? <h3 className={s.title}>{title}</h3> : null}
        {subheading ? <p className={s.subheading}>{subheading}</p> : null}
        {price ? (
          priceId && priceParts ? (
            <p className={s.price}>
              {/* suppressHydrationWarning: das Original-Inline-Script schreibt den Preis
                  schon vor der Hydration in den Span (SSR zeigt 0, Client z. B. 145). */}
              <span id={priceId} className={s.amount} suppressHydrationWarning>
                {initialPrice ?? priceParts[1]}
              </span>
              <span className={s.currency}>€</span>
              {period ? <span className={s.period}>{period}</span> : null}
            </p>
          ) : (
            <p className={s.price}>
              <span className={s.amount}>{price}</span>
              {period ? <span className={s.period}>{period}</span> : null}
            </p>
          )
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
