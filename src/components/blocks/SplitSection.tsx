import s from './SplitSection.module.css'
import { Accordion } from './Accordion'
import { ButtonBlock } from './ButtonBlock'
import { Heading } from './Heading'
import { IconBoxGrid } from './IconBoxGrid'
import { IconList } from './IconList'
import { BlockImage } from './media'
import { RichTextBlock } from './RichText'
import type { AccordionBlockT, ButtonBlockT, HeadingBlockT, IconBoxGridBlockT, IconListBlockT, ImageBlockT, PageBlock } from './types'

/**
 * Zweispaltige Bild/Text-Sektion (Original: Elementor-Container mit 50/50-Spalten,
 * Bild links/rechts alternierend je nach DOM-Reihenfolge im Bestand).
 * Rendert die Inhaltsbloecke (Label/Heading/Text/Icon-Liste/Checkliste/Button/Accordion)
 * in der Textspalte und das gepaarte Bild in der Bildspalte.
 */
function headingLevel(b: HeadingBlockT): 2 | 3 | 4 {
  const raw = String(b.level ?? 'h2').replace('h', '')
  const n = Number(raw)
  return n === 3 ? 3 : n === 4 ? 4 : 2
}

function ContentBlock({
  block,
  nextType,
  prevType,
  accordionOpenFirst,
}: {
  block: PageBlock
  nextType?: string
  prevType?: string
  accordionOpenFirst?: boolean
}) {
  switch (block.blockType as string) {
    case 'heading': {
      const b = block as HeadingBlockT
      const level = headingLevel(b)
      // Label-Zeile (H2 direkt vor einer weiteren Ueberschrift) wird rot/klein gerendert.
      const eyebrow = nextType === 'heading'
      // Erste Ueberschrift nach einem Icon-Badge (Branchen-Feature-Label) ebenfalls rot.
      const badgeLabel = !eyebrow && prevType === 'iconList' && nextType === 'heading'
      // Label-Headings (fix/kopf): im Original <div class="elementor-heading-title">, keine
      // Ueberschrift. Signatur wie in planHeadings: h2 vor Heading / vor iconList.
      const introLabel = !eyebrow && !badgeLabel && nextType === 'iconList' && level === 2
      const asLabel = eyebrow || badgeLabel || introLabel
      return (
        <div className={eyebrow || badgeLabel ? `${s.headingWrap} ${s.eyebrow}` : s.headingWrap}>
          <Heading block={b} level={level} styleLevel={level} asLabel={asLabel} />
        </div>
      )
    }
    case 'richText':
      return <RichTextBlock block={block as never} />
    case 'iconList': {
      // Feature-Badge: bei gemischten iconList-Bloecken (z. B. Deko-Pfeil + Feature-Icon)
      // nur die Icon-Font-Badges zeigen; reine SVG-Listen bleiben unveraendert.
      const b = block as IconListBlockT
      const rawItems = b.items ?? []
      const badges = rawItems.filter((it) => (it.icon ?? '').trim() !== '')
      const items = badges.length ? badges : rawItems
      return (
        <div className={s.badgeWrap}>
          <IconList block={{ ...b, items }} />
        </div>
      )
    }
    case 'iconBoxGrid':
      return <IconBoxGrid block={block as IconBoxGridBlockT} itemLevel={3} />
    case 'button':
      return <ButtonBlock block={block as ButtonBlockT} />
    case 'accordion':
      return <Accordion block={block as AccordionBlockT} openFirst={accordionOpenFirst} />
    default:
      return null
  }
}

export function SplitSection({
  blocks,
  image,
  imageSide,
  feature,
  accordionBand = false,
  processBand = false,
  accordionOpenFirst = true,
}: {
  blocks: PageBlock[]
  image?: ImageBlockT
  imageSide: 'left' | 'right'
  feature: boolean
  /** Akkordeon-Sektion auf hellgrauem Band (Originallayout, siehe BlockRenderer). */
  accordionBand?: boolean
  /** Prozess-/Vorteils-Sektion auf hellgrauem Band (folgt auf die Akkordeon-Sektion der /services/-Seiten). */
  processBand?: boolean
  /** false: kein Akkordeon-Eintrag ist im Original vorbelegt offen
   *  (Use-Cases-Detailseiten, /features/reputation-management/). */
  accordionOpenFirst?: boolean
}) {
  const media = image ? (
    <div className={s.media}>
      <BlockImage
        media={image.image}
        externalUrl={image.externalUrl}
        alt={image.alt}
        sizes="(max-width:1024px) 100vw, 50vw"
        className={s.img}
      />
    </div>
  ) : null

  return (
    <section
      className={
        accordionBand || processBand
          ? `${s.split} ${s.accordionSection}${processBand ? ` ${s.processSection}` : ''}`
          : feature
            ? `${s.split} ${s.feature}`
            : s.split
      }
      data-block="split"
      data-feature={feature ? 'true' : 'false'}
      data-media-side={image ? imageSide : 'none'}
      data-has-accordion={blocks.some((b) => b.blockType === 'accordion') ? 'true' : undefined}
    >
      <div className={s.inner}>
        {image && imageSide === 'left' ? media : null}
        <div className={s.content}>
          {blocks.map((b, idx) => (
            <ContentBlock
              key={b.id ?? `${b.blockType}-${idx}`}
              block={b}
              prevType={idx > 0 ? (blocks[idx - 1].blockType as string) : undefined}
              nextType={idx + 1 < blocks.length ? (blocks[idx + 1].blockType as string) : undefined}
              accordionOpenFirst={accordionOpenFirst}
            />
          ))}
        </div>
        {image && imageSide === 'right' ? media : null}
      </div>
    </section>
  )
}
