import type { CSSProperties } from 'react'
import s from './ImageBlock.module.css'
import { BlockImage, resolveImage } from './media'
import { imageDimsFromUrl } from '@/lib/images'
import type { ImageBlockT } from './types'

/** Native Masse: aus dem Media-Upload oder aus dem WP-Dateinamen (`-768x597.`). */
function naturalDims(block: ImageBlockT): { width: number; height: number } | null {
  const media = block.image
  if (media && typeof media === 'object' && media.width && media.height) {
    return { width: media.width, height: media.height }
  }
  return imageDimsFromUrl(block.externalUrl ?? '')
}

/**
 * image: <figure>/<figcaption>, Wrapper <div> (kein <section>).
 *
 * Bilder werden NIE ueber ihre native Groesse hochskaliert: `--img-max` traegt die native
 * Breite in px, das CSS kappt auf min(100%, native Breite). Damit bleibt ein 150x150-Portrait
 * (z. B. /ueber-uns/) 150 px breit statt 1400 px, grosse Bilder fuellen weiter die Spalte.
 *
 * Platz-Reservierung (CLS/Lazy-Fix): Sind die nativen Masse bekannt, bekommt das Bild
 * `imgSized` (width:100%, height:auto). Zusammen mit den width/height-Attributen leitet der
 * Browser die Hoehe aus dem Seitenverhaeltnis ab, BEVOR das Bild geladen ist. Vorher stand
 * im CSS `width:auto` — das hat die Praesentations-Hinweise der Attribute ueberschrieben:
 * nicht geladene Lazy-Bilder hatten 0x0, lagen nie im Viewport und luden deshalb nie.
 * Bilder ohne bekannte Masse (SVG-Illustrationen) behalten `width:auto` (kein Hochskalieren).
 */
export function ImageBlock({ block, priority }: { block: ImageBlockT; priority?: boolean }) {
  if (!resolveImage(block.image, block.externalUrl)) return null
  const caption = block.caption?.trim()
  const dims = naturalDims(block)
  const style = dims
    ? ({ ['--img-max' as string]: `${dims.width}px` } as CSSProperties)
    : undefined
  // Box = min(Containerbreite, native Breite) (figure max-width: min(100%, --img-max)).
  // Vorher stand hier 33vw (~475 px bei 1440), die Box ist aber bis 1024 px breit.
  const sizes = `(max-width:767px) 100vw, min(${dims?.width ?? 1024}px, 100vw)`
  return (
    <div className={s.wrap} data-block="image">
      <figure className={s.figure} style={style}>
        <BlockImage
          media={block.image}
          externalUrl={block.externalUrl}
          alt={block.alt}
          sizes={sizes}
          priority={priority}
          className={dims ? `${s.img} ${s.imgSized}` : s.img}
        />
        {caption ? <figcaption className={s.caption}>{caption}</figcaption> : null}
      </figure>
    </div>
  )
}
