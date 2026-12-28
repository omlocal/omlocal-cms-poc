import { BlockImage } from '@/components/blocks/media'
import type { ImageBlockT } from '@/components/blocks/types'

/**
 * Ansprechpartner-Karte rechts neben dem Kontaktformular (Original-Layout /kontakt/).
 *
 * Quelle: image-Block (Portraet Thorsten Loth, Alt = Name) + h3-Block
 * "Dein persoenlicher Ansprechpartner" aus dem Seiteninhalt; beide werden in page.tsx
 * aus der Blockliste gezogen und hier in der rechten Spalte gerendert.
 *
 * Die Funktion steht (noch) nicht im CMS-Datenbestand -> Konstante.
 */
export const KONTAKT_ANSPRECHPARTNER = {
  name: 'Thorsten Loth',
  role: 'Geschäftsführer OMlocal!',
}

export function KontaktAnsprechpartner({
  image,
  caption,
}: {
  image?: ImageBlockT | null
  caption?: string | null
}) {
  if (!image) return null
  const name = image.alt?.trim() || KONTAKT_ANSPRECHPARTNER.name
  return (
    <aside className="om-kontakt-card" data-block="kontaktAnsprechpartner" aria-label={name}>
      <div className="om-kontakt-card__portrait">
        <BlockImage
          media={image.image}
          externalUrl={image.externalUrl}
          alt={image.alt ?? name}
          sizes="192px"
          className="om-kontakt-card__img"
        />
      </div>
      <p className="om-kontakt-card__name">{name}</p>
      <p className="om-kontakt-card__role">{KONTAKT_ANSPRECHPARTNER.role}</p>
      {caption ? <p className="om-kontakt-card__caption">{caption}</p> : null}
    </aside>
  )
}
