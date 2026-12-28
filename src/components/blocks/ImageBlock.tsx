import type { CSSProperties } from 'react'
import s from './ImageBlock.module.css'
import { BlockImage, resolveImage } from './media'
import { imageDimsFromUrl } from '@/lib/images'
import type { ImageBlockT } from './types'

/** Native Breite: aus dem Media-Upload oder aus dem WP-Dateinamen (`-768x597.`). */
function naturalWidth(block: ImageBlockT): number | null {
  const media = block.image
  if (media && typeof media === 'object' && media.width) return media.width
  return imageDimsFromUrl(block.externalUrl ?? '')?.width ?? null
}

/**
 * image: <figure>/<figcaption>, Wrapper <div> (kein <section>).
 *
 * Bilder werden NIE ueber ihre native Groesse hochskaliert: `--img-max` traegt die native
 * Breite in px, das CSS kappt auf min(100%, native Breite). Damit bleibt ein 150x150-Portrait
 * (z. B. /ueber-uns/) 150 px breit statt 1400 px, grosse Bilder fuellen weiter die Spalte.
 */
export function ImageBlock({ block }: { block: ImageBlockT }) {
  if (!resolveImage(block.image, block.externalUrl)) return null
  const caption = block.caption?.trim()
  const width = naturalWidth(block)
  const style = width
    ? ({ ['--img-max' as string]: `${width}px` } as CSSProperties)
    : undefined
  // Box = min(Containerbreite, native Breite) (figure max-width: min(100%, --img-max)).
  // Vorher stand hier 33vw (~475 px bei 1440), die Box ist aber bis 1024 px breit.
  const sizes = `(max-width:767px) 100vw, min(${width ?? 1024}px, 100vw)`
  return (
    <div className={s.wrap} data-block="image">
      <figure className={s.figure} style={style}>
        <BlockImage
          media={block.image}
          externalUrl={block.externalUrl}
          alt={block.alt}
          sizes={sizes}
          className={s.img}
        />
        {caption ? <figcaption className={s.caption}>{caption}</figcaption> : null}
      </figure>
    </div>
  )
}
