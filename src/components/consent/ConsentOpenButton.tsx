'use client'

/**
 * Footer-Button "Cookie Einstellungen": Client-Insel, die das Event
 * `omlocal:open-consent` feuert (Footer ist Server Component).
 * `data-consent-open` bleibt fuer Delegation/Tests erhalten.
 */
export function ConsentOpenButton({ label, className }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      className={className}
      data-consent-open
      onClick={(ev) => {
        ev.preventDefault()
        window.dispatchEvent(
          new CustomEvent('omlocal:open-consent', {
            detail: { source: 'footer', view: 'preferences' },
          }),
        )
      }}
    >
      {label}
    </button>
  )
}
