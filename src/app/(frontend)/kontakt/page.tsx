import type { Metadata } from 'next'
import { LeadForm } from '@/components/forms/LeadForm'
import { createFormToken } from '@/lib/forms/sign'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Kontakt – OMlocal! (POC)',
}

export default function KontaktPage() {
  // Zeitfenster-Signatur + Idempotenzschluessel werden pro Seitenaufruf erzeugt.
  const { ts, sig } = createFormToken()
  const submissionId = crypto.randomUUID()
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || process.env.TURNSTILE_SITE_KEY || ''

  return (
    <main className="fp">
      <h1>Kontakt</h1>
      <p>Sicherlich nehmen wir uns Zeit für Dich. Wo können wir Dich unterstützen?</p>
      <LeadForm variant="kontakt" ts={ts} sig={sig} submissionId={submissionId} turnstileSiteKey={turnstileSiteKey} />
    </main>
  )
}
