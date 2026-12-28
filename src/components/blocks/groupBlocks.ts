import type {
  ButtonBlockT,
  IconListBlockT,
  ImageBlockT,
  InfoBoxIcon,
  InfoBoxT,
  PageBlock,
  PriceTableBlockT,
  RichTextBlockT,
  TestimonialBlockT,
  Unit,
} from './types'

const keyOf = (b: PageBlock, i: number) => b.id ?? `${b.blockType}-${i}`

/**
 * Label-Headings im Original sind keine Ueberschriften, sondern kurze rote Labels
 * ("Zahnarztpraxen", "viele Standorte", "Filialnetz") vor einer Titel-Ueberschrift.
 */
function isInfoLabel(text?: string | null): boolean {
  const t = (text ?? '').trim()
  if (!t || t.length > 32) return false
  return !/[?!.:]/.test(t)
}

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

    // --- Info-Box Karte: Label-Heading + Titel-Heading + Absatz (+ Hinweis + Pfeil-Anker)
    if (b.blockType === 'heading' && b.level === 'h2' && isInfoLabel(b.text)) {
      const nh = blocks[i + 1]
      const nrt = blocks[i + 2]
      if (
        nh?.blockType === 'heading' &&
        nh.level === 'h2' &&
        nrt?.blockType === 'richText' &&
        (nh.text ?? '').trim()
      ) {
        let j = i + 3
        let hint: string | null = null
        let arrow: InfoBoxT['arrow'] = null
        const hintBlock = blocks[j]
        if (hintBlock?.blockType === 'heading' && /^Mit OMlocal! kannst Du/i.test(hintBlock.text ?? '')) {
          hint = hintBlock.text ?? null
          j++
        }
        let rest: PageBlock | null = null
        const il = blocks[j]
        if (hint && il?.blockType === 'iconList') {
          const items = (il.items ?? []) as NonNullable<IconListBlockT['items']>
          const link = items.find((it) => (it.url ?? '').trim() && (it.text ?? '').trim())
          if (link) {
            arrow = {
              iconSvg: link.iconSvg ?? null,
              icon: link.icon ?? null,
              url: link.url as string,
              text: link.text ?? null,
            }
            // Restliche Items (Icon-Badge der Folge-Sektion) bleiben als eigener iconList-Block.
            const remaining = items.filter((it) => it !== link)
            if (remaining.length) rest = { ...il, items: remaining } as PageBlock
            j++
          }
        }
        units.push({
          kind: 'infoBox',
          key: `info-${keyOf(b, i)}`,
          box: {
            id: b.id ?? undefined,
            variant: 'card',
            label: b.text,
            title: nh.text as string,
            body: nrt as RichTextBlockT,
            hint,
            arrow,
          },
        })
        if (rest) units.push({ kind: 'block', block: rest, key: keyOf(rest, j - 1) })
        i = j
        continue
      }
    }

    // --- Info-Box Band: Solo-Icon-Box (1 Item ohne Text, "Was ist ...?") + Absatz
    if (b.blockType === 'iconBoxGrid') {
      const items = (b.items ?? []) as { title?: string | null; text?: string | null }[]
      const nrt = blocks[i + 1]
      if (
        items.length === 1 &&
        (items[0].title ?? '').trim() &&
        !(items[0].text ?? '').trim() &&
        nrt?.blockType === 'richText'
      ) {
        const full = (b.items ?? [])[0] as unknown as InfoBoxIcon
        units.push({
          kind: 'infoBox',
          key: `infoband-${keyOf(b, i)}`,
          box: {
            id: b.id ?? undefined,
            variant: 'band',
            title: (items[0].title ?? '').trim(),
            body: nrt as RichTextBlockT,
            icon: { iconSvg: full.iconSvg ?? null, icon: full.icon ?? null },
          },
        })
        i += 2
        continue
      }
    }

    units.push({ kind: 'block', block: b, key: keyOf(b, i) })
    i++
  }

  return units
}
