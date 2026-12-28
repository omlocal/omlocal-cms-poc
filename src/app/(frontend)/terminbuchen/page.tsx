import type { Metadata } from 'next'
import { LeadForm } from '@/components/forms/LeadForm'
import { createFormToken } from '@/lib/forms/sign'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Demo-Termin buchen – OMlocal! (POC)',
}

export default function TerminbuchenPage() {
  const { ts, sig } = createFormToken()
  const submissionId = crypto.randomUUID()
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || process.env.TURNSTILE_SITE_KEY || ''

  return (
    <main className="fp">
      <h1>Demo-Termin buchen</h1>
      <p>
        Damit wir Dir die bestmögliche Lösung anbieten können, teile uns bitte die Anzahl Deiner Filialen mit.
      </p>
      <h2>Wir arbeiten an einer Lösung für kleinere Unternehmen wie Deins</h2>
      <p>
        OMlocal! ist als Enterprise-Lösung für Unternehmen mit sehr vielen Standorten konzipiert. Derzeit entwickeln
        wir jedoch eine Lösung, die speziell für kleinere Unternehmen mit weniger als 20 Standorten geeignet ist.
        Diese Software wird Dir ermöglichen, Dein Local Marketing effizient und einfach zu steuern. Trage Dich hier
        ein, und wir halten Dich auf dem Laufenden, sobald die Software fertig ist.
      </p>
      <p className="fp-note">
        POC-Hinweis: Die Standort-Weiche (Bookings-iframe ab 20 Standorten) ist nicht Teil dieses Baus – hier steht
        nur das Wartelisten-Formular für 1–19 Standorte.
      </p>
      <LeadForm
        variant="terminbuchen"
        ts={ts}
        sig={sig}
        submissionId={submissionId}
        turnstileSiteKey={turnstileSiteKey}
      />
    </main>
  )
}
