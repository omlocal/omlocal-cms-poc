import type { HeadingPlan, PageBlock, Unit } from './types'

/** Blockfelder, die als Ueberschrift zaehlen (defensiv, fremde/neue Blocktypen inklusive). */
type AnyBlock = Record<string, unknown>

function headingText(block: PageBlock): string {
  const b = block as unknown as AnyBlock
  switch (block.blockType as string) {
    case 'hero':
      return String(b.heading ?? '').trim()
    case 'heading':
      return String(b.text ?? '').trim()
    case 'ctaBanner':
    case 'iconBoxGrid':
    case 'accordion':
    case 'logoStrip':
      return String(b.title ?? '').trim()
    default:
      return ''
  }
}

function itemCount(block: PageBlock): number {
  if ((block.blockType as string) === 'iconBoxGrid') {
    const items = (block as unknown as AnyBlock).items
    return Array.isArray(items) ? items.length : 0
  }
  return 0
}

/** Plan enthaelt ein semantisches h1? (fuer den sr-only-Fallback in der Seitenroute) */
export function planHasH1(plan: HeadingPlan): boolean {
  return Object.values(plan.unitLevel).some((l) => l === 1)
}

export type H1Source = 'hero' | 'heading' | 'none'

/**
 * Heading-Guard, einmal pro Seite (block-renderer-spec §1.7, verschaerft):
 *
 * 1) Die H1 kommt AUSSCHLIESSLICH aus dem hero-Block. Ein heading-Block mit level "h1"
 *    wird nie zur Seiten-H1, wenn ein Hero mit Ueberschrift existiert (dann h2).
 * 2) Gibt es KEINEN Hero mit Ueberschrift, darf der erste h2-heading-Block die H1 stellen
 *    (Rueckfall wie im Original, wo die Seiten-H1 als erstes h2-Widget im Content steht).
 * 3) Ein h2 wird NIE zu h1 hochgestuft, wenn ein Hero existiert.
 * 4) kein Level-Sprung (Kappung auf currentLevel+1, Untergrenze h2)
 * 5) Block-Titel zaehlen mit (ctaBanner/accordion/iconBoxGrid/logoStrip = h2, Grid-Items h3)
 * 6) Seiten ganz ohne Ueberschrift (Loop-Hubs) bekommen den sr-only-Fallback aus page.title
 */
export function planHeadings(
  units: Unit[],
  opts: { allowH1Promotion?: boolean; labelAfterHero?: boolean; startPage?: boolean } = {},
): HeadingPlan {
  const allowH1Promotion = opts.allowH1Promotion ?? true
  // /kontakt/, /terminbuchen/ (fix/kontakt2): die grosse Zeile direkt unter dem Eyebrow-H1
  // ("Dein Weg zu erfolgreichem Local Marketing" / "Buche jetzt Deinen Demo-Termin") ist im
  // Original ein <div class="elementor-heading-title">, keine Ueberschrift.
  const labelAfterHero = opts.labelAfterHero ?? false
  // Startseite (fix/home5): die rote Intro-Zeile ("OMlocal! vereinfacht das Management ...")
  // direkt nach der Intro-Zeile 1 unter dem Logo-Band ist im Original ein
  // <div class="elementor-heading-title">, keine Ueberschrift.
  const startPage = opts.startPage ?? false
  const hasHero = units.some(
    (u) =>
      u.kind === 'block' &&
      (u.block.blockType as string) === 'hero' &&
      headingText(u.block) !== '',
  )

  let h1Taken = false
  let cur = 0
  let promoted = false
  let h1Source: H1Source = 'none'
  const unitLevel: Record<string, 1 | 2 | 3 | 4> = {}
  const itemLevel: Record<string, 2 | 3 | 4> = {}
  const labelKeys: Record<string, boolean> = {}
  const dualHeaderKeys: Record<string, boolean> = {}

  const cap = (level: number) => Math.min(level, Math.max(2, cur + 1)) as 2 | 3 | 4

  for (let i = 0; i < units.length; i++) {
    const u = units[i]
    // Info-Box (P1-5): Titel ist eine h2-Ueberschrift (Label ist kein Heading).
    if (u.kind === 'infoBox') {
      cur = 2
      unitLevel[u.key] = 2
      continue
    }
    if (u.kind !== 'block') continue
    const b = u.block
    const type = b.blockType as string

    if (type === 'hero') {
      if (!headingText(b)) continue
      const level = h1Taken ? 2 : 1
      unitLevel[u.key] = level
      if (level === 1) {
        h1Taken = true
        h1Source = 'hero'
      }
      cur = level
      continue
    }

    if (type === 'heading') {
      const text = headingText(b)
      if (!text) continue
      const raw = String((b as unknown as AnyBlock).level ?? 'h2')
      // Kicker (N3, fix/typografie): kein h*-Element, zaehlt nicht als Ueberschrift
      // und veraendert kein Level.
      if (raw === 'kicker' || raw === 'kicker-ink') continue
      // Label-Heuristik (fix/kopf): im Original sind Feature-Namen ("Local Listing Management"),
      // Kicker ("Apothekenketten") und Listen-Intro ("Mit OMlocal! kannst Du...")
      // Elementor-heading-title als <div>, also KEINE Ueberschriften. Im Import sind
      // sie als h2-heading-Block gelandet. Signatur (gegen Original geprueft):
      //  - h2 gefolgt von h3-heading (Feature-Name ueber Unterzeile)
      //  - h2 gefolgt von iconList (Intro-Zeile ueber der Liste)
      //  - h2 gefolgt von h2-heading und selbst kurz (<= 40 Zeichen, Kicker)
      const prev = units[i - 1]
      if (
        labelAfterHero &&
        prev?.kind === 'block' &&
        (prev.block.blockType as string) === 'hero'
      ) {
        labelKeys[u.key] = true
        unitLevel[u.key] = 2
        continue
      }
      const next = units[i + 1]
      // Startseite: Ueberschrift direkt vor den Testimonials ist ein Premium-Dual-Header
      // ("Erstklassige | Referenzen": 2 Spans, 2. Teil rot).
      if (raw === 'h2' && startPage && next?.kind === 'testimonials') {
        dualHeaderKeys[u.key] = true
      }
      // Startseite: Logo-Band -> heading (Zeile 1) -> heading (Zeile 2, rot, div-Label)
      const prev2 = units[i - 2]
      if (
        raw === 'h2' &&
        startPage &&
        prev?.kind === 'block' &&
        (prev.block.blockType as string) === 'heading' &&
        prev2?.kind === 'block' &&
        (prev2.block.blockType as string) === 'logoStrip'
      ) {
        labelKeys[u.key] = true
        unitLevel[u.key] = 2
        continue
      }
      // fix/sektionen gruppiert Inhalte in 'split'-Einheiten: fuer die Label-Signatur
      // zaehlt dann der erste Block der Split-Einheit (z. B. Icon-Badge/iconList).
      const nextBlock =
        next?.kind === 'block' ? next.block : next?.kind === 'split' ? next.blocks[0] : undefined
      const nextIsSplit = next?.kind === 'split'
      if (raw === 'h2' && nextBlock) {
        const nt = nextBlock.blockType as string
        const nl = String((nextBlock as unknown as AnyBlock).level ?? 'h2')
        const isLabel =
          (nt === 'heading' && nl === 'h3') ||
          nt === 'iconList' ||
          (!nextIsSplit && nt === 'heading' && nl === 'h2' && text.length <= 40)
        if (isLabel) {
          labelKeys[u.key] = true
          unitLevel[u.key] = 2
          continue
        }
      }
      // Typo-Token (fix/typografie): h2-30 (Logo-Leiste) plant als H2
      const desiredRaw = raw === 'h2-30' ? '2' : raw.replace('h', '')
      const desired = (Number(desiredRaw) || 2) as 1 | 2 | 3 | 4
      let level: 1 | 2 | 3 | 4
      if (desired === 1) {
        // h1 nur, wenn kein Hero existiert und noch keine H1 vergeben ist.
        level = h1Taken || hasHero ? 2 : 1
      } else if (desired === 2 && !hasHero && !h1Taken && !promoted && allowH1Promotion) {
        level = 1
        promoted = true
      } else {
        level = cap(desired)
      }
      unitLevel[u.key] = level
      if (level === 1) {
        h1Taken = true
        h1Source = 'heading'
      }
      cur = level
      continue
    }

    if (type === 'ctaBanner' || type === 'accordion' || type === 'logoStrip') {
      if (headingText(b)) {
        cur = 2
        unitLevel[u.key] = 2
      }
      continue
    }

    if (type === 'iconBoxGrid') {
      if (headingText(b)) {
        cur = 2
        unitLevel[u.key] = 2
      }
      if (itemCount(b) > 0) {
        const lvl = cap(3)
        itemLevel[u.key] = lvl
        cur = lvl
      }
      continue
    }
  }

  return { unitLevel, itemLevel, h1Promoted: promoted, h1Source, labelKeys, dualHeaderKeys }
}
