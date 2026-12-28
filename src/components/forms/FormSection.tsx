import type { ReactNode } from 'react'
import { BrevoKontaktForm } from '@/components/forms/BrevoKontaktForm'
import { TerminChoice } from '@/components/forms/TerminChoice'

/**
 * Formular-Insel fuer /kontakt/ und /terminbuchen/.
 *
 * Seit der Umstellung laeuft das Kontaktformular ueber das Brevo-Embed
 * ("OMlocal! Website-Kontakt", ID 6b325ffffd5fe98dccf68a83, Liste 3) - consent-gated
 * (Klick-zum-Laden, siehe BrevoKontaktForm.tsx). Das frueher hier gehaengte React-LeadForm
 * ist stillgelegt; /api/formulare + Brevo-Contacts-Sync bleiben als Fallback bestehen.
 *
 * Der POC hat (noch) keinen form-Block; die beiden Seiten werden als Bloecke gerendert
 * und bekommen das Formular hier angehaengt - an derselben Stelle und in derselben
 * Breite (section.om-container > div.fp) wie zuvor.
 *
 * /terminbuchen/: Auswahl "Anzahl Filialen" (TerminChoice) bleibt: "mehr" -> Bookings,
 * "weniger" -> Warteliste, seit der Umstellung dasselbe Brevo-Formular.
 */
export function FormSection({
  variant,
  wenigerIntro,
}: {
  variant: 'kontakt' | 'terminbuchen'
  /** /terminbuchen/: Warteliste-Ueberschrift + Text, im Original im <20-Container (erst nach Auswahl sichtbar). */
  wenigerIntro?: ReactNode
}) {
  if (variant === 'terminbuchen') {
    return (
      <section
        className="om-container"
        id="formular"
        data-block="brevoForm"
        data-form-variant="terminbuchen"
        aria-label="Termin buchen"
      >
        <TerminChoice intro={wenigerIntro}>
          <div className="fp">
            <BrevoKontaktForm />
          </div>
        </TerminChoice>
      </section>
    )
  }

  return (
    <section
      className="om-container"
      id="formular"
      data-block="brevoForm"
      data-form-variant="kontakt"
      aria-label="Kontaktformular"
    >
      <div className="fp">
        <BrevoKontaktForm />
      </div>
    </section>
  )
}
