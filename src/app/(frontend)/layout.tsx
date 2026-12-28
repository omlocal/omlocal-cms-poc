import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './formular.css'

export const metadata: Metadata = {
  title: 'OMlocal! – Formular (POC)',
  robots: { index: false, follow: false },
}

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  )
}
