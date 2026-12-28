import type { Media, Page } from '@/payload-types'

export type PageBlock = NonNullable<Page['blocks']>[number]
export type BlockType = PageBlock['blockType']
export type MediaRef = number | Media | null | undefined

export type HeroBlockT = Extract<PageBlock, { blockType: 'hero' }>
export type HeadingBlockT = Extract<PageBlock, { blockType: 'heading' }>
export type RichTextBlockT = Extract<PageBlock, { blockType: 'richText' }>
export type ImageBlockT = Extract<PageBlock, { blockType: 'image' }>
export type IconBoxGridBlockT = Extract<PageBlock, { blockType: 'iconBoxGrid' }>
export type ButtonBlockT = Extract<PageBlock, { blockType: 'button' }>
export type CtaBannerBlockT = Extract<PageBlock, { blockType: 'ctaBanner' }>
export type AccordionBlockT = Extract<PageBlock, { blockType: 'accordion' }>
export type PriceTableBlockT = Extract<PageBlock, { blockType: 'priceTable' }>
export type TestimonialBlockT = Extract<PageBlock, { blockType: 'testimonial' }>

/**
 * Render-Einheiten nach groupBlocks() (block-renderer-spec §1.8):
 * Einzelblock, Bild+Button-Karten, Testimonial-Gruppe, Preis-Tabellen-Gruppe.
 */
export type Unit =
  | { kind: 'block'; block: PageBlock; key: string }
  | { kind: 'cards'; cards: { image: ImageBlockT; button: ButtonBlockT }[]; key: string }
  | { kind: 'testimonials'; blocks: TestimonialBlockT[]; key: string }
  | { kind: 'priceTables'; blocks: PriceTableBlockT[]; key: string }

/** Heading-Plan je Einheit: einmal pro Seite berechnet (H1-Guard, kein Level-Sprung). */
export type HeadingPlan = {
  unitLevel: Record<string, 1 | 2 | 3 | 4>
  itemLevel: Record<string, 2 | 3 | 4>
  h1Promoted: boolean
}
