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
import { InfoBox } from './InfoBox'
import { LogoStrip } from './LogoStrip'
import { planHeadings } from './planHeadings'
import { PriceCalculator } from './PriceCalculator'
import { PriceTables } from './PriceTables'
import { RichTextBlock } from './RichText'
import { SplitSection } from './SplitSection'
import { TextSection } from './TextSection'
import { Team } from './Team'
import { TeamIntro } from './TeamIntro'
import { Testimonials } from './Testimonials'
import { WerteBand } from './WerteBand'
import type { HeadingBlockT, LogoStripBlockT, PageBlock, Unit } from './types'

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
  headingLabel,
  dualHeader,
  priority,
  accordionOpenFirst = true,
}: {
  block: PageBlock
  level?: 1 | 2 | 3 | 4
  itemLevel?: 2 | 3 | 4
  headingId?: string
  headingLabel?: boolean
  dualHeader?: boolean
  priority?: boolean
  accordionOpenFirst?: boolean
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
          asLabel={headingLabel}
          dualHeader={dualHeader}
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
      return <Accordion block={block} titleLevel={level} openFirst={accordionOpenFirst} />
    case 'priceTable':
      return <PriceTables blocks={[block]} />
    case 'testimonial':
      return <Testimonials blocks={[block]} />
    case 'iconList':
      return <IconList block={block} />
    case 'embed':
      return renderEmbed(block)
    default:
      return assertNever(block)
  }
}

/**
 * embed-Sonderfaelle Preisrechner (/pricing-rechner/, aus dem WP-Import):
 *  - Slider-Markup (#locationRange) -> echte Client-Komponente PriceCalculator
 *    (ins HTML injizierte <script> laufen bei dangerouslySetInnerHTML nicht).
 *  - reiner Script-Block mit priceData/updatePrices -> weglassen, die Logik
 *    steckt jetzt in PriceCalculator und wird dort einmal gebunden.
 * Alles andere (z. B. Terminbuchung/Bookings) bleibt beim Embed-Block.
 */
function renderEmbed(block: Extract<PageBlock, { blockType: 'embed' }>) {
  const html = block.html ?? ''
  if (/\bid\s*=\s*["']locationRange["']/.test(html)) return <PriceCalculator />
  if (/\bconst\s+priceData\b|\bfunction\s+updatePrices\b/.test(html)) return null
  return <Embed block={block} />
}

function RenderUnit({
  unit,
  prev,
  plan,
  labelledBy,
  priority,
  accordionOpenFirst = true,
  framedCards,
}: {
  unit: Unit
  /** Vorherige Einheit (nur fuer Layoutregeln wie das graue Akkordeon-Band). */
  prev?: Unit
  plan: ReturnType<typeof planHeadings>
  labelledBy?: string
  priority?: boolean
  /** false: kein Akkordeon-Eintrag ist im Original vorbelegt offen
   *  (Use-Cases-Detailseiten, /features/reputation-management/). */
  accordionOpenFirst?: boolean
  /** true auf /services/: Karten im gerahmten Kachel-Look (453x342, Bild 280, Rahmen, linksbuendig). */
  framedCards?: boolean
}) {
  switch (unit.kind) {
    case 'cards':
      return <CardGrid cards={unit.cards} labelledBy={labelledBy} framed={framedCards} />
    case 'testimonials':
      return <Testimonials blocks={unit.blocks} labelledBy={labelledBy} />
    case 'priceTables':
      return <PriceTables blocks={unit.blocks} />
    case 'team':
      return <Team members={unit.members} />
    case 'split': {
      // Akkordeon-Sektion liegt im Original auf hellgrauem Band (#F6F6F6) - ausser sie folgt
      // direkt auf das dunkle Info-Band: dann ist sie weiss und erst die Prozess-Sektion grau
      // (orig-jina 1440 gemessen: /services/local-sea|local-seo|individuelle-anpassung/,
      // 13 der 16 Akkordeon-Seiten dagegen grau).
      const hasAccordion = unit.blocks.some((b) => b.blockType === 'accordion')
      const afterDarkBand =
        prev?.kind === 'infoBox' && !/^Was sind Local Pages/i.test(prev.box.title ?? '')
      // Prozess-/Vorteils-Sektion (Ueberschrift + Icon-Box-Gruppe) folgt auf den
      // /services/-Seiten direkt auf die Akkordeon-Sektion und liegt im Original auf
      // hellgrauem Band (#F6F6F6, orig-jina services__local-sea|local-seo|
      // individuelle-anpassung 1440). Datenregel statt Slug-Hardcode.
      const afterAccordionSplit =
        prev?.kind === 'split' && prev.blocks.some((b) => b.blockType === 'accordion')
      const processBand =
        afterAccordionSplit && unit.blocks.some((b) => b.blockType === 'iconBoxGrid')
      return (
        <SplitSection
          blocks={unit.blocks}
          image={unit.image}
          imageSide={unit.imageSide}
          feature={unit.feature}
          accordionBand={hasAccordion && !afterDarkBand}
          processBand={processBand}
          accordionOpenFirst={accordionOpenFirst}
        />
      )
    }
    case 'cta':
      return <CtaBanner block={unit.block} image={unit.image} imageSide={unit.imageSide} link={unit.link} />
    case 'infoBox':
      return <InfoBox box={unit.box} />
    case 'werteBand':
      return <WerteBand heading={unit.heading} grid={unit.grid} />
    case 'teamIntro':
      return (
        <TeamIntro
          heading={unit.heading}
          subheading={unit.subheading}
          text={unit.text}
          image={unit.image}
        />
      )
    case 'textSection':
      return <TextSection blocks={unit.blocks} />
    case 'block':
      return (
        <Block
          accordionOpenFirst={accordionOpenFirst}
          block={unit.block}
          level={plan.unitLevel[unit.key]}
          itemLevel={plan.itemLevel[unit.key]}
          headingId={unit.block.blockType === 'heading' ? `h-${unit.block.id}` : undefined}
          headingLabel={plan.labelKeys?.[unit.key]}
          dualHeader={plan.dualHeaderKeys?.[unit.key]}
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
  cardsCarousel = false,
  accordionOpenFirst = true,
  framedCards = false,
  textSection = false,
  labelAfterHero = false,
  startPage = false,
}: {
  blocks: PageBlock[] | null | undefined
  /** Die Startseite: Intro-Zeile 2 unter dem Logo-Band ist ein div-Label (fix/home5). */
  startPage?: boolean
  /** true auf /kontakt/ + /terminbuchen/: heading direkt nach dem Hero ist im Original ein <div>. */
  labelAfterHero?: boolean
  /** false fuer Block-Inseln ohne eigene Seiten-H1 (z. B. Warteliste-Intro in /terminbuchen/). */
  allowH1Promotion?: boolean
  /** true auf der Startseite: Karten-Lauf als Branchen-Karussell (fix/p1rest). */
  cardsCarousel?: boolean
  /** false: kein Akkordeon-Eintrag ist im Original vorbelegt offen
   *  (Use-Cases-Detailseiten, /features/reputation-management/). */
  accordionOpenFirst?: boolean
  /** true auf /services/: Karten im gerahmten Kachel-Look (453x342, Bild 280, Rahmen, linksbuendig). */
  framedCards?: boolean
  /** true auf /services/implementierung/: Ueberschrift+Absatz+Icon-Box-Liste als 1030-px-Sektion. */
  textSection?: boolean
}) {
  if (!blocks?.length) return null
  // groupBlocks reicht unbekannte Blocktypen (z. B. logoStrip) als Einzelblock durch.
  const units = groupBlocks(blocks, { textSection })
  const plan = planHeadings(units, { allowH1Promotion, labelAfterHero, startPage })

  let lastHeadingId: string | undefined
  let anchorPending = false
  const rendered: ReactNode[] = []

  // Above-the-fold: die ersten beiden image-Bloecke einer Seite laden eager mit
  // fetchpriority="high" (LCP, fix/bilder / bildauszeichnung B5).
  const priorityKeys = new Set<string>()
  if (allowH1Promotion) {
    for (const u of units) {
      if (priorityKeys.size >= 2) break
      if (u.kind === 'block' && u.block.blockType === 'image') priorityKeys.add(u.key)
    }
  }

  for (let i = 0; i < units.length; i++) {
    const unit = units[i]
    const next = units[i + 1]

    // Info-Box mit Pfeil-Anker (#weiterlesen, fix/p1rest): der Anker sitzt im Original auf
    // der Folge-Sektion. Wir setzen ihn auf die naechste gerenderte Einheit.
    if (anchorPending && unit.kind !== 'infoBox') {
      anchorPending = false
      const inner: ReactNode[] = []
      if (unit.kind === 'block' && unit.block.blockType === 'heading' && unit.block.text?.trim()) {
        lastHeadingId = `h-${unit.block.id}`
        inner.push(
          <RenderUnit key={unit.key} unit={unit} prev={units[i - 1]} plan={plan} priority={priorityKeys.has(unit.key)} accordionOpenFirst={accordionOpenFirst} framedCards={framedCards} />,
        )
      } else if ((unit.kind === 'cards' || unit.kind === 'testimonials') && lastHeadingId) {
        inner.push(<RenderUnit key={unit.key} unit={unit} plan={plan} labelledBy={lastHeadingId} accordionOpenFirst={accordionOpenFirst} framedCards={framedCards} />)
        lastHeadingId = undefined
      } else {
        inner.push(
          <RenderUnit key={unit.key} unit={unit} prev={units[i - 1]} plan={plan} priority={priorityKeys.has(unit.key)} accordionOpenFirst={accordionOpenFirst} framedCards={framedCards} />,
        )
      }
      rendered.push(
        <div key={`anchor-${unit.key}`} id="weiterlesen" className="scroll-anchor">
          {inner}
        </div>,
      )
      continue
    }

    // Karussell (Startseite, fix/p1rest): die Ueberschrift direkt vor dem Karten-Lauf wandert
    // mit ins graue Band (Original: "Alle Branchen" links, Pfeile rechts auf einer Zeile).
    if (
      cardsCarousel &&
      unit.kind === 'block' &&
      unit.block.blockType === 'heading' &&
      unit.block.text?.trim() &&
      next?.kind === 'cards'
    ) {
      const hid = `h-${unit.block.id}`
      rendered.push(
        <CardGrid
          key={next.key}
          cards={next.cards}
          carousel
          headingBlock={unit.block as HeadingBlockT}
          headingId={hid}
        />,
      )
      lastHeadingId = hid
      i++
      continue
    }
    if (cardsCarousel && unit.kind === 'cards') {
      rendered.push(
        <CardGrid key={unit.key} cards={unit.cards} carousel labelledBy={lastHeadingId} />,
      )
      lastHeadingId = undefined
      continue
    }

    if (
      unit.kind === 'block' &&
      unit.block.blockType === 'heading' &&
      unit.block.text?.trim() &&
      // Kicker (fix/typografie) sind keine Ueberschriften -> nie aria-labelledby
      !['kicker', 'kicker-ink'].includes(
        String((unit.block as unknown as { level?: unknown }).level ?? ''),
      )
    ) {
      // USP-Claim direkt vor der Logo-Leiste: im Original steht die Ueberschrift
      // IM grauen Band (stil-diff §9). Deshalb hier zusammenfassen statt getrennt rendern.
      if (
        next?.kind === 'block' &&
        (next.block.blockType as string) === 'logoStrip' &&
        !(next.block as unknown as { title?: string | null }).title?.trim()
      ) {
        const headingId = `h-${unit.block.id}`
        const heading = unit.block as unknown as {
          text?: string | null
          highlight?: string | null
        }
        rendered.push(
          <LogoStrip
            key={unit.key}
            block={next.block as unknown as LogoStripBlockT}
            heading={{
              text: unit.block.text ?? '',
              highlight: heading.highlight ?? null,
              level: plan.unitLevel[unit.key] ?? 2,
              id: headingId,
            }}
          />,
        )
        lastHeadingId = headingId
        i++ // logoStrip ist mitgerendert
        continue
      }

      lastHeadingId = `h-${unit.block.id}`
      rendered.push(
        <RenderUnit key={unit.key} unit={unit} prev={units[i - 1]} plan={plan} priority={priorityKeys.has(unit.key)} accordionOpenFirst={accordionOpenFirst} framedCards={framedCards} />,
      )
      continue
    }
    if ((unit.kind === 'cards' || unit.kind === 'testimonials') && lastHeadingId) {
      rendered.push(<RenderUnit key={unit.key} unit={unit} plan={plan} labelledBy={lastHeadingId} accordionOpenFirst={accordionOpenFirst} framedCards={framedCards} />)
      lastHeadingId = undefined
      continue
    }
    if (unit.kind === 'infoBox' && unit.box.arrow?.url) anchorPending = true
    rendered.push(
      <RenderUnit key={unit.key} unit={unit} prev={units[i - 1]} plan={plan} priority={priorityKeys.has(unit.key)} accordionOpenFirst={accordionOpenFirst} framedCards={framedCards} />,
    )
  }

  return <div className="blocks">{rendered}</div>
}
