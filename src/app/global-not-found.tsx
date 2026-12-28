import type { Metadata } from 'next'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { NOT_FOUND_TITLE, NotFoundContent } from '@/components/seo/NotFoundContent'
import { getGlobals } from '@/lib/cms/getGlobals'
// Import registriert die @font-face-Deklaration fuer "Hanken Grotesk" (wie im Frontend-Layout).
import { hk } from '@/lib/font'
import './(frontend)/globals.css'
import './(frontend)/formular.css'
import './(frontend)/icons.css'

/**
 * Next 16 global-not-found: rendert die 404 als vollstaendige SSR-Seite mit
 * eigenem <html>/<body> + Header/Footer, statt der leeren Next-Fehlerschale
 * (<html id="__next_error__">). Aktiviert via experimental.globalNotFound.
 *
 * Im Regelbetrieb liefert src/proxy.ts unbekannte Pfade per Rewrite aus /404/ mit
 * Status 404 (src/app/(frontend)/404/page.tsx); diese Datei ist der Fallback, wenn
 * Next die not-found-Route doch selbst rendert. Inhalt 1:1 wie das Original
 * (src/components/seo/NotFoundContent.tsx).
 */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: NOT_FOUND_TITLE,
}

export default async function GlobalNotFound() {
  let header = null
  let footer = null
  try {
    const globals = await getGlobals()
    header = globals.header
    footer = globals.footer
  } catch {
    // DB nicht erreichbar: 404-Seite ohne Shell statt 500
  }

  return (
    <html lang="de">
      <body className={hk.className}>
        <a className="skip-link" href="#hauptinhalt">
          Zum Inhalt springen
        </a>
        {header ? <Header header={header} /> : null}
        <NotFoundContent />
        {footer ? <Footer footer={footer} /> : null}
      </body>
    </html>
  )
}
