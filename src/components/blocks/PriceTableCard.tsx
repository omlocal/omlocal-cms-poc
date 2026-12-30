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

  // Rechner-Karte: Struktur wie Original (Kopf nur Titel+Unterzeile, Preis als
  // eigener Block unter dem Kopf, Merkmale mit Haken-Icon und Trennlinie).
  if (priceId && priceParts) {
    return (
      <>
        <div className={s.calcHead}>
          {title ? <h3 className={s.calcTitle}>{title}</h3> : null}
          {subheading ? <span className={s.calcSub}>{subheading}</span> : null}
        </div>
        <div className={s.calcPrice}>
          <span className={s.calcInteger}>
            <span id={priceId} suppressHydrationWarning>
              {initialPrice ?? priceParts[1]}
            </span>
          </span>
          <span className={s.calcCurrency}>€</span>
          {period ? <span className={s.calcPeriod}>{period}</span> : null}
        </div>
        {features.length ? (
          <ul className={s.calcFeatures}>
            {features.map((f, i) => (
              <li key={i}>
                <div className={s.calcFeature}>
                  <svg aria-hidden="true" viewBox="0 0 512 512" className={s.calcCheck}>
                    <path
                      fill="currentColor"
                      d="M256 8C119.033 8 8 119.033 8 256s111.033 248 248 248 248-111.033 248-248S392.967 8 256 8zm0 48c110.532 0 200 89.451 200 200 0 110.532-89.451 200-200 200-110.532 0-200-89.451-200-200 0-110.532 89.451-200 200-200m140.204 130.267l-22.536-22.718c-4.667-4.705-12.265-4.736-16.97-.068L215.346 303.697l-59.792-60.277c-4.667-4.705-12.265-4.736-16.97-.069l-22.719 22.536c-4.705 4.667-4.736 12.265-.068 16.971l90.781 91.516c4.667 4.705 12.265 4.736 16.97.068l172.589-171.204c4.704-4.668 4.734-12.266.067-16.971z"
                    />
                  </svg>{' '}
                  <span>{f}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </>
    )
  }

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
