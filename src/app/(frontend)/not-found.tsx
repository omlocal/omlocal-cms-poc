import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Seite nicht gefunden - OMlocal!',
  robots: { index: false, follow: true },
}

const TOP_LINKS = [
  { label: 'Features', url: '/features/' },
  { label: 'Branchen', url: '/branchen/' },
  { label: 'Pricing', url: '/pricing/' },
  { label: 'Termin buchen', url: '/terminbuchen/' },
  { label: 'Kontakt', url: '/kontakt/' },
]

export default function NotFound() {
  return (
    <main id="hauptinhalt" className="errpage" data-page-type="404">
      <h1>Seite nicht gefunden</h1>
      <p>Die aufgerufene Seite gibt es nicht (mehr). Vielleicht hilft einer dieser Wege weiter:</p>
      <ul>
        {TOP_LINKS.map((l) => (
          <li key={l.url}>
            <Link href={l.url}>{l.label}</Link>
          </li>
        ))}
      </ul>
      <p>
        <Link href="/">Zur Startseite</Link>
      </p>
    </main>
  )
}
