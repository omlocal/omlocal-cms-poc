import Link from 'next/link'
import { buildJsonLd, jsonLdScript } from '@/lib/seo/jsonLd'

/**
 * Inhalt der 404-Seite 1:1 wie omlocal.de/gibt-es-nicht-xyz/:
 * "Oops..." / H1 "404" / "Seite nicht gefunden" / Feature-Links / Startseite / Demo-Termin.
 * Menue + Footer kommen vom Layout (src/app/(frontend)/layout.tsx).
 */
export const NOT_FOUND_TITLE = 'Seite wurde nicht gefunden. - OMlocal!'
export const NOT_FOUND_ROBOTS = 'noindex'

const FEATURE_LINKS = [
  { label: 'Local Listing Management', url: '/features/local-listing-management/' },
  { label: 'Storefinder', url: '/features/storefinder/' },
  { label: 'Local Pages', url: '/features/local-pages/' },
  { label: 'Local Ads', url: '/features/local-ads/' },
  { label: 'Reputation Management', url: '/features/reputation-management/' },
  { label: 'Monitoring & Reporting', url: '/features/monitoring-reporting/' },
  { label: 'Announcements', url: '/features/announcements/' },
]

export function NotFoundContent() {
  return (
    <main id="hauptinhalt" className="errpage" data-page-type="404">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(buildJsonLd('/__404__')) }}
      />
      <p>Oops...</p>
      <h1>404</h1>
      <p>Seite nicht gefunden</p>
      <p>Damit das Gleiche nicht mit deiner lokalen Sichtbarkeit passiert:</p>
      <ul>
        {FEATURE_LINKS.map((l) => (
          <li key={l.url}>
            <Link href={l.url}>{l.label}</Link>
          </li>
        ))}
      </ul>
      <p>
        <Link href="/">Zur Startseite</Link> <Link href="/terminbuchen/">Jetzt Demo-Termin buchen</Link>
      </p>
    </main>
  )
}
