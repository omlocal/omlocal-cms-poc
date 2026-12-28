import { LeadForm } from '@/components/forms/LeadForm'
import { TerminChoice } from '@/components/forms/TerminChoice'
import { createFormToken } from '@/lib/forms/sign'

/**
 * Formular-Insel fuer /kontakt/ (Select "Anzahl Filialen") und /terminbuchen/
 * (Auswahl "Anzahl Filialen" -> Bookings-Kalender ab 20 Standorten bzw. Warteliste).
 * Der POC hat (noch) keinen form-Block; die beiden Seiten werden als Bloecke
 * gerendert und bekommen das bestehende LeadForm hier angehaengt.
 * ts/sig/submissionId werden pro Request erzeugt -> Seitenroute ist fuer diese
 * beiden Slugs dynamisch (connection()).
 */
export function FormSection({ variant }: { variant: 'kontakt' | 'terminbuchen' }) {
  const { ts, sig } = createFormToken()
  const submissionId = crypto.randomUUID()
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || process.env.TURNSTILE_SITE_KEY || ''

  const form = (
    <LeadForm
      variant={variant}
      ts={ts}
      sig={sig}
      submissionId={submissionId}
      turnstileSiteKey={turnstileSiteKey}
    />
  )

  if (variant === 'terminbuchen') {
    return (
      <section
        className="om-container"
        id="formular"
        data-block="leadForm"
        data-form-variant="terminbuchen"
        aria-label="Termin buchen"
      >
        <TerminChoice>{form}</TerminChoice>
      </section>
    )
  }

  return (
    <section
      className="om-container"
      id="formular"
      data-block="leadForm"
      data-form-variant="kontakt"
      aria-label="Kontaktformular"
    >
      <div className="fp">{form}</div>
    </section>
  )
}
