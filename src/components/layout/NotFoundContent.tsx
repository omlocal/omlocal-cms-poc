import Link from 'next/link'

/**
 * Inhalt der 404-Seite (H1, Text, Linkliste, CTA). Wird von
 * src/app/global-not-found.tsx (Next 16 globalNotFound, volle SSR-Shell) und
 * src/app/(frontend)/not-found.tsx gerendert.
 */
export const NOT_FOUND_TITLE = 'Seite nicht gefunden'

const TOP_LINKS = [
  { label: 'Features', url: '/features/' },
  { label: 'Branchen', url: '/branchen/' },
  { label: 'Pricing', url: '/pricing/' },
  { label: 'Termin buchen', url: '/terminbuchen/' },
  { label: 'Kontakt', url: '/kontakt/' },
]

export function NotFoundContent() {
  return (
    <main id="hauptinhalt" className="errpage" data-page-type="404">
      <h1>{NOT_FOUND_TITLE}</h1>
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
