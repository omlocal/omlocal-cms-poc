import s from './PriceTables.module.css'
import { PriceTableCard } from './PriceTableCard'
import type { PriceTableBlockT } from './types'

/**
 * priceTable-Gruppe (block-renderer-spec §2.9): 2 Karten nebeneinander,
 * <ul>/<li>, kein <table>. Preis ist ein Textfeld ("0 €") und wird 1:1 gerendert.
 */
export function PriceTables({ blocks }: { blocks: PriceTableBlockT[] }) {
  const usable = blocks.filter((b) => b.heading?.trim() || b.price?.trim())
  if (!usable.length) return null

  // Rechner-Karten (/pricing-rechner/): Original-Elementor-Layout (Kopf 119,
  // separater Preisblock 153, Haken-Liste mit Trennern) -> CSS-Variante data-calc.
  const calc = usable.some((b) => b.priceId?.trim())

  return (
    <section
      className={s.section}
      data-block="priceTable"
      data-group="priceTables"
      data-calc={calc ? 'true' : undefined}
    >
      <ul className={s.grid} data-count={usable.length}>
        {usable.map((b) => (
          <li key={b.id} className={s.card} data-highlighted={b.highlighted ? 'true' : 'false'}>
            <PriceTableCard block={b} />
          </li>
        ))}
      </ul>
    </section>
  )
}
