import s from './Team.module.css'
import { BlockImage, resolveImage } from './media'
import { RichTextBlock } from './RichText'
import type { TeamMemberT } from './types'

/**
 * team (/ueber-uns/): Gruender-/Team-Sektion 1:1 wie im Original.
 *
 * Zwei gleich breite Spalten auf weissem Grund, dazwischen eine dunkle vertikale Trennlinie
 * (Original: 3 px, x = 720 bei 1440, von Portrait-Oberkante bis Bio-Ende). Je Spalte:
 * rundes Portrait (150x150, zentriert) -> Name (20 px, zentriert) -> kurze rote Linie
 * (~272 px, 3 px) -> linksbuendige Bio (18/28 px).
 *
 * Der Name steht genau EINMAL: als Bildunterschrift (figcaption) unter dem Portrait. Der
 * doppelte Name am Bio-Anfang ("**Thorsten Loth**, Gruender ...") wird beim Import entfernt
 * (src/seed/import-all.ts, normalizeTeamSection) - im POC stand der Name sonst zweimal.
 *
 * Die Einheit entsteht in groupBlocks() aus der Folge [image mit caption, richText] x >= 2
 * (der Import baut die Elementor-Spalten auf diese zwei Blocktypen um).
 */
export function Team({ members }: { members: TeamMemberT[] }) {
  if (!members?.length) return null
  return (
    <section className={s.team} data-block="team" aria-label="Unser Team">
      <div className={s.grid} data-count={members.length}>
        {members.map((m, i) => {
          const img = resolveImage(m.image.image, m.image.externalUrl)
          if (!img) return null
          return (
            <article key={m.image.id ?? `${m.name}-${i}`} className={s.member}>
              <figure className={s.figure}>
                <span className={s.portrait}>
                  <BlockImage
                    media={m.image.image}
                    externalUrl={m.image.externalUrl}
                    alt={m.image.alt?.trim() || m.name}
                    sizes="150px"
                    className={s.img}
                  />
                </span>
                <figcaption className={s.name}>{m.name}</figcaption>
              </figure>
              <span className={s.rule} aria-hidden="true" />
              <div className={s.bio}>
                <RichTextBlock block={m.bio} bare />
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
