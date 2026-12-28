'use client'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="hauptinhalt" className="errpage">
      <h1>Etwas ist schiefgelaufen</h1>
      <p>Beim Laden dieser Seite ist ein Fehler aufgetreten. Bitte versuche es noch einmal.</p>
      <p>
        <button
          type="button"
          onClick={reset}
          style={{
            padding: '12px 24px',
            borderRadius: '50px',
            border: 0,
            background: '#E50812',
            color: '#fff',
            fontSize: 18,
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          Erneut versuchen
        </button>
      </p>
    </main>
  )
}
