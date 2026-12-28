import type { HeadingBlockT, HeadingPlan, PageBlock, Unit } from './types'

function headingText(block: PageBlock): string {
  switch (block.blockType) {
    case 'hero':
      return block.heading?.trim() ?? ''
    case 'heading':
      return block.text?.trim() ?? ''
    case 'ctaBanner':
      return block.title?.trim() ?? ''
    case 'iconBoxGrid':
      return block.title?.trim() ?? ''
    case 'accordion':
      return block.title?.trim() ?? ''
    default:
      return ''
  }
}

function itemCount(block: PageBlock): number {
  if (block.blockType === 'iconBoxGrid') return (block.items ?? []).length
  return 0
}

/** Plan enthaelt ein semantisches h1? (fuer den sr-only-Fallback in der Seitenroute) */
export function planHasH1(plan: HeadingPlan): boolean {
  return Object.values(plan.unitLevel).some((l) => l === 1)
}

/**
 * Heading-Guard, einmal pro Seite (block-renderer-spec §1.7):
 * - genau ein h1 pro Seite (Hero, sonst Promotion des ersten h2-Blocks)
 * - kein Level-Sprung (Kappung auf currentLevel+1, Untergrenze h2)
 * - Block-Titel zaehlen mit (ctaBanner/accordion/iconBoxGrid = h2, Grid-Items h3)
 */
export function planHeadings(units: Unit[]): HeadingPlan {
  const hasHero = units.some(
    (u) => u.kind === 'block' && u.block.blockType === 'hero' && headingText(u.block) !== '',
  )

  let h1Taken = false
  let cur = 0
  let promoted = false
  const unitLevel: Record<string, 1 | 2 | 3 | 4> = {}
  const itemLevel: Record<string, 2 | 3 | 4> = {}

  const cap = (level: number) => Math.min(level, Math.max(2, cur + 1)) as 2 | 3 | 4

  for (const u of units) {
    if (u.kind !== 'block') continue
    const b = u.block

    if (b.blockType === 'hero') {
      if (!headingText(b)) continue
      const level = h1Taken ? 2 : 1
      unitLevel[u.key] = level
      h1Taken = true
      cur = level
      continue
    }

    if (b.blockType === 'heading') {
      const text = headingText(b)
      if (!text) continue
      const desired = Number((b.level ?? 'h2').replace('h', '')) as 1 | 2 | 3 | 4
      let level: 1 | 2 | 3 | 4
      if (desired === 1) {
        level = h1Taken ? 2 : 1
      } else if (!h1Taken && desired === 2 && !hasHero && !promoted) {
        level = 1
        promoted = true
      } else {
        level = cap(desired)
      }
      unitLevel[u.key] = level
      if (level === 1) h1Taken = true
      cur = level
      continue
    }

    if (b.blockType === 'ctaBanner') {
      if (headingText(b)) {
        cur = 2
        unitLevel[u.key] = 2
      }
      continue
    }

    if (b.blockType === 'accordion') {
      if (headingText(b)) {
        cur = 2
        unitLevel[u.key] = 2
      }
      continue
    }

    if (b.blockType === 'iconBoxGrid') {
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

  return { unitLevel, itemLevel, h1Promoted: promoted }
}
