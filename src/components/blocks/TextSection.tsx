import s from './TextSection.module.css'
import { Heading } from './Heading'
import { IconBoxGrid } from './IconBoxGrid'
import { RichTextBlock } from './RichText'
import type { HeadingBlockT, IconBoxGridBlockT, PageBlock } from './types'

/**
 * Textsektion ohne Bild (Original /services/implementierung/, Elementor-Container 64501c5):
 * Ueberschrift + Absatz + Icon-Box-Liste in einer eigenen weissen Sektion,
 * Inhalt 1030 px zentriert, Padding 140/140, Abstand 20 zwischen den Bloecken.
 */
export function TextSection({ blocks }: { blocks: PageBlock[] }) {
  return (
    <section className={s.section} data-block="textSection">
      <div className={s.inner}>
        {blocks.map((b, idx) => {
          switch (b.blockType as string) {
            case 'heading':
              return (
                <div key={b.id ?? idx} className={s.heading}>
                  <Heading block={b as HeadingBlockT} level={2} styleLevel={2} />
                </div>
              )
            case 'richText':
              return <RichTextBlock key={b.id ?? idx} block={b as never} />
            case 'iconBoxGrid':
              return <IconBoxGrid key={b.id ?? idx} block={b as IconBoxGridBlockT} itemLevel={3} />
            default:
              return null
          }
        })}
      </div>
    </section>
  )
}
