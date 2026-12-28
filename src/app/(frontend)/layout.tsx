import type { Metadata } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { ImgRetry } from '@/components/blocks/ImgRetry'
import { getGlobals } from '@/lib/cms/getGlobals'
import './globals.css'
import './formular.css'
import './icons.css'

const hk = localFont({
  src: [{ path: '../../fonts/HankenGrotesk-Variable.woff2', weight: '100 900', style: 'normal' }],
  // next/font (Turbopack) leitet den @font-face-Familiennamen sonst vom Variablennamen (const hk) ab -> "hk".
  // Alle font-family-Deklarationen im Projekt fragen aber "Hanken Grotesk" an (Original: "hk grotesk").
  // Deshalb die Familie explizit auf "Hanken Grotesk" festnageln. Die CSS-Variable --font-hk wird NICHT
  // verwendet: Turbopack setzt sie weiter auf "hk" (nicht existent) -> globals.css fragt direkt an.
  declarations: [{ prop: 'font-family', value: 'Hanken Grotesk' }],
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'sans-serif'],
})

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getGlobals()
  return {
    metadataBase: new URL(settings.siteUrl || 'https://omlocal.de'),
    title: {
      default:
        settings.defaultMetaTitle || 'OMlocal! – Die All-in-One-Lösung für Multi-Location-Marketing',
      // kein Suffix: die Ist-Titles sind fertig (frontend-routes.md §3.4)
      template: '%s',
    },
    description: settings.defaultMetaDescription || undefined,
    // Original-Favicon von omlocal.de (public/favicon.ico = fix-assets/favicon.ico):
    // ohne <link rel="icon"> fragt der Browser /favicon.ico an und bekam 404.
    icons: {
      icon: [{ url: '/favicon.ico', sizes: 'any' }],
      shortcut: ['/favicon.ico'],
    },
  }
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const { header, footer } = await getGlobals()

  return (
    <html lang="de">
      <body>
        <a className="skip-link" href="#hauptinhalt">
          Zum Inhalt springen
        </a>
        <Header header={header} />
        {children}
        <Footer footer={footer} />
        <ImgRetry />
      </body>
    </html>
  )
}
