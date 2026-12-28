'use client'

/** Root-Fehler: eigenes <html>/<body>, kein Header/Footer (Layout kann selbst gerissen sein). */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="de">
      <body style={{ fontFamily: 'system-ui, sans-serif', color: '#292929', margin: 0 }}>
        <main style={{ maxWidth: 720, margin: '0 auto', padding: '80px 20px' }}>
          <h1 style={{ fontSize: 40, fontWeight: 600 }}>Etwas ist schiefgelaufen</h1>
          <p style={{ fontSize: 20 }}>Ein unerwarteter Fehler ist aufgetreten.</p>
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
        </main>
      </body>
    </html>
  )
}
