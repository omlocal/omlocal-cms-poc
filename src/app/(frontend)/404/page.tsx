import type { Metadata } from 'next'
import { NotFoundContent, NOT_FOUND_TITLE } from '@/components/seo/NotFoundContent'

/**
 * Dokument fuer den 404-Fall.
 *
 * Next 16 rendert `notFound()` aus der Catch-all-Route als leere Fehler-Shell
 * (0 sichtbare Zeichen, 0 Links) - auch mit not-found.tsx/global-not-found.
 * Deshalb rewritet src/proxy.ts unbekannte Seitenpfade auf /404/ und setzt dabei
 * Status 404; hier steht das vollstaendige Dokument (Layout mit Menue + Footer).
 *
 * robots: bewusst nicht gesetzt. Bei einer 404-Antwort setzt Next selbst
 * <meta name="robots" content="noindex"> - ein zweites aus metadata waere doppelt.
 * (Original: "noindex, follow"; funktional gleich, follow ist Default.)
 */
export const metadata: Metadata = {
  title: NOT_FOUND_TITLE,
}

export default function NotFoundDocumentPage() {
  return <NotFoundContent />
}
