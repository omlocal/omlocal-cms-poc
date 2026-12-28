import type { Metadata } from 'next'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { getGlobals } from '@/lib/cms/getGlobals'
import './globals.css'
import './formular.css'
import './icons.css'

const hk = localFont({
  src: [{ path: '../../fonts/HankenGrotesk-Variable.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-hk',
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
  }
}

export default async function FrontendLayout({ children }: { children: ReactNode }) {
  const { header, footer } = await getGlobals()

  return (
    <html lang="de" className={hk.variable}>
      <body>
        <a className="skip-link" href="#hauptinhalt">
          Zum Inhalt springen
        </a>
        <Header header={header} />
        {children}
        <Footer footer={footer} />
      </body>
    </html>
  )
}
