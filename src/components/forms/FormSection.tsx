import { LeadForm } from '@/components/forms/LeadForm'
import { createFormToken } from '@/lib/forms/sign'

/**
 * Formular-Insel fuer /kontakt/ (Select) und /terminbuchen/ (Warteliste).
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

  return (
    <section className="om-container" id="formular" data-block="leadForm" aria-label="Kontaktformular">
      <div className="fp">
        <LeadForm
          variant={variant}
          ts={ts}
          sig={sig}
          submissionId={submissionId}
          turnstileSiteKey={turnstileSiteKey}
        />
      </div>
    </section>
  )
}
