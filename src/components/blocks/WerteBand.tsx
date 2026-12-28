import s from './WerteBand.module.css'
import { Heading } from './Heading'
import { IconBoxGrid } from './IconBoxGrid'
import type { HeadingBlockT, IconBoxGridBlockT } from './types'

/**
 * werteBand (/ueber-uns/): H2 "Unsere Werte" + Hakenliste im selben hellgrauen Band.
 * Original (orig-Mirror 1440 + 390): Sektion #F6F6F6, Inhaltsspalte 1030 zentriert,
 * Padding 140 oben/unten, H2 32/32, Abstand 20 zur Liste; Eintraege mit 50x50-Haken,
 * 15 px zum Text, Titel 28/33.6, Absatz 20/30, Abstand 20 zwischen den Eintraegen.
 */
export function WerteBand({
  heading,
  grid,
}: {
  heading: HeadingBlockT
  grid: IconBoxGridBlockT
}) {
  return (
    <section className={s.band} data-block="werteBand" aria-label="Unsere Werte">
      <div className={s.inner}>
        <Heading block={heading} level={2} styleLevel={2} />
        <IconBoxGrid block={grid} titleLevel={2} itemLevel={3} />
      </div>
    </section>
  )
}
