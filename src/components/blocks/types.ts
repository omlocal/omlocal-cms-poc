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
export type IconListBlockT = Extract<PageBlock, { blockType: 'iconList' }>
export type EmbedBlockT = Extract<PageBlock, { blockType: 'embed' }>

/** Mitglied einer Team-/Gruender-Sektion (/ueber-uns/): rundes Portrait + Name + Bio. */
export type TeamMemberT = {
  image: ImageBlockT
  name: string
  bio: RichTextBlockT
}

/**
 * Render-Einheiten nach groupBlocks() (block-renderer-spec §1.8):
 * Einzelblock, Bild+Button-Karten, Testimonial-Gruppe, Preis-Tabellen-Gruppe, Team-Sektion.
 */
export type Unit =
  | { kind: 'block'; block: PageBlock; key: string }
  | { kind: 'cards'; cards: { image: ImageBlockT; button: ButtonBlockT }[]; key: string }
  | { kind: 'testimonials'; blocks: TestimonialBlockT[]; key: string }
  | { kind: 'priceTables'; blocks: PriceTableBlockT[]; key: string }
  | { kind: 'team'; members: TeamMemberT[]; key: string }
  | {
      kind: 'split'
      blocks: PageBlock[]
      image?: ImageBlockT
      imageSide: 'left' | 'right'
      /** Branchen-Feature (Icon-Badge + Label + H3 + Text + Button) auf grauem Band */
      feature: boolean
      key: string
    }
  | {
      kind: 'cta'
      block: CtaBannerBlockT
      image?: ImageBlockT
      imageSide: 'left' | 'right'
      /** Textlink aus der CTA-Beschreibung (Original: <a> im Beschreibungstext). */
      link?: { label: string; url: string }
      key: string
    }
  | { kind: 'infoBox'; box: InfoBoxT; key: string }
  | {
      kind: 'werteBand'
      heading: HeadingBlockT
      grid: IconBoxGridBlockT
      key: string
    }
  | {
      kind: 'teamIntro'
      heading: HeadingBlockT
      subheading: HeadingBlockT | null
      text: RichTextBlockT
      image: ImageBlockT
      key: string
    }
  | {
      /** Schmale Textsektion (Ueberschrift + Absatz + Icon-Box-Liste), 1030 px zentriert,
       *  140 px Padding oben/unten (Original: Elementor-Container ohne Bild). */
      kind: 'textSection'
      blocks: PageBlock[]
      key: string
    }

/** Info-Box (P1-5, fix/p1rest): Label + Titel + Absatz (+ Hinweis + Pfeil-Anker)
 *  bzw. Solo-Icon-Box + Absatz. */
export type InfoBoxIcon = { iconSvg?: string | null; icon?: string | null }
export type InfoBoxT = {
  id?: string
  variant: 'card' | 'band'
  label?: string | null
  title: string
  body?: RichTextBlockT
  hint?: string | null
  arrow?: (InfoBoxIcon & { url: string; text?: string | null }) | null
  icon?: InfoBoxIcon | null
  /** Dunkles Preis-Band (/pricing/): zentrierte Check-Zeilen mit weissem Kreis-Icon. */
  checks?: (InfoBoxIcon & { title: string })[]
  /** Fussnote unter den Check-Zeilen (z. B. "* Zzgl. MwSt. ..."), 12 px #CBCBCB zentriert. */
  footnote?: RichTextBlockT
  /** Button im Band (/ueber-uns/ "Unsere Vision": schwarzer Pill-Button). */
  cta?: ButtonBlockT | null
}

/** Heading-Plan je Einheit: einmal pro Seite berechnet (H1-Guard, kein Level-Sprung). */
export type HeadingPlan = {
  unitLevel: Record<string, 1 | 2 | 3 | 4>
  itemLevel: Record<string, 2 | 3 | 4>
  h1Promoted: boolean
  /** Woher die Seiten-H1 kommt: hero-Block, erster h2-heading-Block (nur ohne Hero) oder keine. */
  h1Source?: 'hero' | 'heading' | 'none'
  /** heading-Bloecke, die im Original ein <div> (Elementor-heading-title) sind: optisch Titel, semantisch keine Ueberschrift. */
  labelKeys?: Record<string, boolean>
  /** heading-Bloecke, die im Original ein Premium-Dual-Header sind (Text in 2 Spans, 2. Teil rot). */
  dualHeaderKeys?: Record<string, boolean>
}

/** logoStrip (Referenzen-Leiste) – Felder kommen aus dem Schema des Parallel-Workers, hier lokal typisiert. */
export type LogoStripBlockT = {
  blockType?: 'logoStrip'
  title?: string | null
  logos?:
    | {
        externalUrl?: string | null
        media?: MediaRef
        alt?: string | null
        url?: string | null
        id?: string | null
      }[]
    | null
  id?: string | null
  blockName?: string | null
}
