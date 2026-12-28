import type { Metadata } from 'next'
import { NotFoundContent, NOT_FOUND_TITLE } from '@/components/seo/NotFoundContent'

/**
 * 404-Konvention der (frontend)-Gruppe. Next 16 rendert sie bei notFound() aus der
 * Catch-all-Route nur als leere Fehler-Shell - deshalb liefert src/proxy.ts
 * unbekannte Pfade per Rewrite auf /404/ mit Status 404 aus
 * (src/app/(frontend)/404/page.tsx). Titel/Robots hier bleiben fuer den Fall,
 * dass Next die Konvention doch selbst rendert.
 */
// robots bewusst NICHT gesetzt: Next fuegt bei not-found-Antworten selbst
// <meta name="robots" content="noindex"> ein (Original: "noindex, follow", s. Bericht).
export const metadata: Metadata = {
  title: NOT_FOUND_TITLE,
}

export default function NotFound() {
  return <NotFoundContent />
}
