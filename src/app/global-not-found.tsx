import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { NotFoundContent, NOT_FOUND_TITLE } from '@/components/seo/NotFoundContent'
import { getGlobals } from '@/lib/cms/getGlobals'
import './(frontend)/globals.css'
import './(frontend)/formular.css'
import './(frontend)/icons.css'

/**
 * Vollstaendiges 404-Dokument (eigene <html>/<body>, Menue + Footer) fuer Faelle,
 * in denen Next die not-found-Route selbst rendert. Im Regelbetrieb liefert
 * src/proxy.ts unbekannte Pfade per Rewrite aus /404/ mit Status 404
 * (src/app/(frontend)/404/page.tsx) - Begruendung dort.
 *
 * Inhalt 1:1 wie omlocal.de/gibt-es-nicht-xyz/.
 */

const hk = localFont({
  src: [{ path: '../fonts/HankenGrotesk-Variable.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-hk',
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'sans-serif'],
})

// robots bewusst NICHT gesetzt: Next fuegt bei not-found-Antworten selbst
// <meta name="robots" content="noindex"> ein (Original: "noindex, follow", s. Bericht).
export const metadata: Metadata = {
  title: NOT_FOUND_TITLE,
}

export default async function GlobalNotFound() {
  const { header, footer } = await getGlobals()

  return (
    <html lang="de" className={hk.variable}>
      <body>
        <a className="skip-link" href="#hauptinhalt">
          Zum Inhalt springen
        </a>
        <Header header={header} />
        <NotFoundContent />
        <Footer footer={footer} />
      </body>
    </html>
  )
}
