import type { ButtonBlockT, ImageBlockT, PageBlock, PriceTableBlockT, TestimonialBlockT, Unit } from './types'

const keyOf = (b: PageBlock, i: number) => b.id ?? `${b.blockType}-${i}`

/**
 * Gruppen-Pre-Pass (block-renderer-spec §1.8), verbindlich:
 * - Loop-Karten: Lauf aus image/button, Laenge >= 4, strikt alternierend, beginnt mit image, gerade
 * - Testimonials: Lauf gleicher Typen ab Laenge 2
 * - Preis-Tabellen: Lauf priceTable ab Laenge 2
 * Alles andere bleibt Einzelblock (z. B. button,image auf Branchen-Detailseiten).
 */
export function groupBlocks(blocks: PageBlock[]): Unit[] {
  const units: Unit[] = []
  let i = 0

  while (i < blocks.length) {
    const b = blocks[i]

    // --- Loop-Karten ---
    if (b.blockType === 'image') {
      // strikt alternierend ab i, beginnend mit image
      let j = i
      while (j < blocks.length) {
        const t = blocks[j].blockType
        if (t !== 'image' && t !== 'button') break
        if (t !== ((j - i) % 2 === 0 ? 'image' : 'button')) break
        j++
      }

      const len = j - i
      if (len >= 4 && len % 2 === 0) {
        const cards: { image: ImageBlockT; button: ButtonBlockT }[] = []
        for (let k = i; k < j; k += 2) {
          cards.push({
            image: blocks[k] as ImageBlockT,
            button: blocks[k + 1] as ButtonBlockT,
          })
        }
        units.push({ kind: 'cards', cards, key: `cards-${keyOf(b, i)}` })
        i = j
        continue
      }
    }

    // --- Testimonials ---
    if (b.blockType === 'testimonial') {
      let j = i
      while (j < blocks.length && blocks[j].blockType === 'testimonial') j++
      if (j - i >= 2) {
        units.push({
          kind: 'testimonials',
          blocks: blocks.slice(i, j) as TestimonialBlockT[],
          key: `testimonials-${keyOf(b, i)}`,
        })
        i = j
        continue
      }
    }

    // --- Preis-Tabellen ---
    if (b.blockType === 'priceTable') {
      let j = i
      while (j < blocks.length && blocks[j].blockType === 'priceTable') j++
      if (j - i >= 2) {
        units.push({
          kind: 'priceTables',
          blocks: blocks.slice(i, j) as PriceTableBlockT[],
          key: `priceTables-${keyOf(b, i)}`,
        })
        i = j
        continue
      }
    }

    units.push({ kind: 'block', block: b, key: keyOf(b, i) })
    i++
  }

  return units
}
