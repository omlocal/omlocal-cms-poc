import type { ReactNode } from 'react'
import { Accordion } from './Accordion'
import { ButtonBlock } from './ButtonBlock'
import { CardGrid } from './CardGrid'
import { CtaBanner } from './CtaBanner'
import { Embed } from './Embed'
import { groupBlocks } from './groupBlocks'
import { Heading } from './Heading'
import { Hero } from './Hero'
import { IconBoxGrid } from './IconBoxGrid'
import { IconList } from './IconList'
import { ImageBlock } from './ImageBlock'
import { LogoStrip } from './LogoStrip'
import { planHeadings } from './planHeadings'
import { PriceTables } from './PriceTables'
import { RichTextBlock } from './RichText'
import { Testimonials } from './Testimonials'
import type { LogoStripBlockT, PageBlock, Unit } from './types'

/** Unbekannter/neuer Blocktyp: nichts rendern, aber nie den Build brechen. */
function assertNever(_x: unknown): null {
  return null
}

/**
 * Zuordnung Block -> Komponente (switch ueber blockType, unbekannter Typ -> null).
 * Alle Renderer sind Server Components, kein 'use client'.
 */
function Block({
  block,
  level,
  itemLevel,
  headingId,
  priority,
}: {
  block: PageBlock
  level?: 1 | 2 | 3 | 4
  itemLevel?: 2 | 3 | 4
  headingId?: string
  priority?: boolean
}) {
  const type = block.blockType as string

  // logoStrip liegt evtl. noch nicht in payload-types (Parallel-Worker) -> vor dem switch behandeln.
  if (type === 'logoStrip') {
    return <LogoStrip block={block as unknown as LogoStripBlockT} />
  }

  switch (block.blockType) {
    case 'hero':
      return <Hero block={block} level={level === 1 ? 1 : 2} />
    case 'heading':
      return (
        <Heading
          block={block}
          level={level ?? 2}
          styleLevel={level === 1 && block.level !== 'h1' ? 2 : (level ?? 2)}
          id={headingId}
        />
      )
    case 'richText':
      return <RichTextBlock block={block} />
    case 'image':
      return <ImageBlock block={block} priority={priority} />
    case 'button':
      return <ButtonBlock block={block} />
    case 'ctaBanner':
      return <CtaBanner block={block} />
    case 'iconBoxGrid':
      return <IconBoxGrid block={block} titleLevel={level} itemLevel={itemLevel ?? 3} />
    case 'accordion':
      return <Accordion block={block} titleLevel={level} />
    case 'priceTable':
      return <PriceTables blocks={[block]} />
    case 'testimonial':
      return <Testimonials blocks={[block]} />
    case 'iconList':
      return <IconList block={block} />
    case 'embed':
      return <Embed block={block} />
    default:
      return assertNever(block)
  }
}

function RenderUnit({
  unit,
  plan,
  labelledBy,
  priority,
}: {
  unit: Unit
  plan: ReturnType<typeof planHeadings>
  labelledBy?: string
  priority?: boolean
}) {
  switch (unit.kind) {
    case 'cards':
      return <CardGrid cards={unit.cards} labelledBy={labelledBy} />
    case 'testimonials':
      return <Testimonials blocks={unit.blocks} labelledBy={labelledBy} />
    case 'priceTables':
      return <PriceTables blocks={unit.blocks} />
    case 'block':
      return (
        <Block
          block={unit.block}
          level={plan.unitLevel[unit.key]}
          itemLevel={plan.itemLevel[unit.key]}
          headingId={unit.block.blockType === 'heading' ? `h-${unit.block.id}` : undefined}
          priority={priority}
        />
      )
    default:
      return null
  }
}

/**
 * blocks: groupBlocks (Pre-Pass) -> Heading-Plan (H1-Guard) -> Einheiten rendern.
 * Gruppen (Karten/Testimonials) bekommen aria-labelledby der vorangehenden Ueberschrift.
 */
export function Blocks({
  blocks,
  allowH1Promotion = true,
}: {
  blocks: PageBlock[] | null | undefined
  /** false fuer Block-Inseln ohne eigene Seiten-H1 (z. B. Warteliste-Intro in /terminbuchen/). */
  allowH1Promotion?: boolean
}) {
  if (!blocks?.length) return null
  // groupBlocks reicht unbekannte Blocktypen (z. B. logoStrip) als Einzelblock durch.
  const units = groupBlocks(blocks)
  const plan = planHeadings(units, { allowH1Promotion })

  let lastHeadingId: string | undefined
  const rendered: ReactNode[] = []

  // Above-the-fold: die ersten beiden image-Bloecke einer Seite laden eager mit
  // fetchpriority="high" (LCP). Sie stehen direkt nach dem Hero und sind beim ersten
  // Paint sichtbar; `loading=lazy` verzoegerte dort die Entdeckung (bildauszeichnung B5).
  const priorityKeys = new Set<string>()
  if (allowH1Promotion) {
    for (const u of units) {
      if (priorityKeys.size >= 2) break
      if (u.kind === 'block' && u.block.blockType === 'image') priorityKeys.add(u.key)
    }
  }

  units.forEach((unit) => {
    if (unit.kind === 'block' && unit.block.blockType === 'heading' && unit.block.text?.trim()) {
      lastHeadingId = `h-${unit.block.id}`
      rendered.push(<RenderUnit key={unit.key} unit={unit} plan={plan} />)
      return
    }
    if ((unit.kind === 'cards' || unit.kind === 'testimonials') && lastHeadingId) {
      rendered.push(<RenderUnit key={unit.key} unit={unit} plan={plan} labelledBy={lastHeadingId} />)
      lastHeadingId = undefined
      return
    }
    rendered.push(
      <RenderUnit key={unit.key} unit={unit} plan={plan} priority={priorityKeys.has(unit.key)} />,
    )
  })

  return <div className="blocks">{rendered}</div>
}
