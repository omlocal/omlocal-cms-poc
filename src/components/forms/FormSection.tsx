import type { ReactNode } from 'react'
import { BrevoKontaktForm } from '@/components/forms/BrevoKontaktForm'
import { BrevoWartelisteForm } from '@/components/forms/BrevoWartelisteForm'
import { KontaktAnsprechpartner } from '@/components/forms/KontaktAnsprechpartner'
import { TerminChoice } from '@/components/forms/TerminChoice'
import type { ImageBlockT } from '@/components/blocks/types'

/**
 * Formular-Insel fuer /kontakt/ und /terminbuchen/.
 *
 * Seit der Umstellung laeuft das Kontaktformular ueber das Brevo-Embed
 * ("OMlocal! Website-Kontakt", ID 6b325ffffd5fe98dccf68a83, Liste 3) - consent-gated
 * (Klick-zum-Laden, siehe BrevoKontaktForm.tsx). Das frueher hier gehaengte React-LeadForm
 * ist stillgelegt; /api/formulare + Brevo-Contacts-Sync bleiben als Fallback bestehen.
 *
 * Der POC hat (noch) keinen form-Block; die beiden Seiten werden als Bloecke gerendert
 * und bekommen das Formular hier angehaengt.
 *
 * Optik 1:1 zum Original (formular.css, Abschnitt "Formular-Sektionen"):
 *  - /kontakt/: volle Breite #f6f6f6, Formularspalte 820 px linksbuendig (Original x=20).
 *  - /terminbuchen/: graues Band (Icon + "Termin buchen" aus dem iconBoxGrid-Block +
 *    weisse Select-Karte) und darunter das rote Band mit hellgrauer Formflaeche.
 *    Auswahl "Anzahl Filialen" (TerminChoice): "mehr" -> Bookings, "weniger" -> Warteliste.
 */
export function FormSection({
  variant,
  wenigerIntro,
  ansprechpartner,
}: {
  variant: 'kontakt' | 'terminbuchen'
  /** /terminbuchen/: Warteliste-Ueberschrift + Text, im Original im <20-Container (erst nach Auswahl sichtbar). */
  wenigerIntro?: ReactNode
  /** /kontakt/: Ansprechpartner-Karte (Portraet + h3 aus dem Seiteninhalt), rechts neben dem Formular. */
  ansprechpartner?: { image?: ImageBlockT | null; caption?: string | null }
}) {
  if (variant === 'terminbuchen') {
    return (
      <section
        className="om-formsection om-formsection--termin"
        id="formular"
        data-block="brevoForm"
        data-form-variant="terminbuchen"
        aria-label="Termin buchen"
      >
        <TerminChoice intro={wenigerIntro}>
          <BrevoWartelisteForm />
        </TerminChoice>
      </section>
    )
  }

  return (
    <section
      className="om-formsection om-formsection--kontakt"
      id="formular"
      data-block="brevoForm"
      data-form-variant="kontakt"
      aria-label="Kontaktformular"
    >
      <div className="om-kontakt">
        <div className="om-kontakt__form">
          <div className="fp">
            <BrevoKontaktForm />
          </div>
        </div>
        {ansprechpartner ? (
          <KontaktAnsprechpartner image={ansprechpartner.image} caption={ansprechpartner.caption} />
        ) : null}
      </div>
    </section>
  )
}
