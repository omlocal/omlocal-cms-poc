import s from './ImageBlock.module.css'
import { BlockImage, resolveImage } from './media'
import type { ImageBlockT } from './types'

/** image: <figure>/<figcaption>, Wrapper <div> (kein <section>). */
export function ImageBlock({ block }: { block: ImageBlockT }) {
  if (!resolveImage(block.image, block.externalUrl)) return null
  const caption = block.caption?.trim()
  return (
    <div className={s.wrap} data-block="image">
      <figure className={s.figure}>
        <BlockImage
          media={block.image}
          externalUrl={block.externalUrl}
          alt={block.alt}
          sizes="(max-width:767px) 100vw, (max-width:1024px) 50vw, 33vw"
          className={s.img}
        />
        {caption ? <figcaption className={s.caption}>{caption}</figcaption> : null}
      </figure>
    </div>
  )
}
