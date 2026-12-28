'use client'

import { useState } from 'react'
import s from './Embed.module.css'

/**
 * Third-Party-iframe mit Klick-zum-Laden (kein Consent-Bypass).
 * Vor dem Klick wird kein Request an den Drittanbieter gestellt; der Platzhalter
 * nennt Anbieter und Zielhost. Erst der Klick setzt die iframe-src.
 */
export function EmbedFrame({
  src,
  provider,
  height,
}: {
  src: string
  provider?: string | null
  height?: number | null
}) {
  const [loaded, setLoaded] = useState(false)
  let host = src
  try {
    host = new URL(src).hostname
  } catch {
    /* relative/ungueltige URL: Host = src */
  }
  const label = provider?.trim() || host

  if (loaded) {
    return (
      <iframe
        className={s.frame}
        src={src}
        title={`Inhalt von ${label}`}
        height={height || 1200}
        style={{ border: 0, width: '100%' }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    )
  }

  return (
    <div className={s.placeholder} data-embed-provider={host}>
      <p className={s.placeholderText}>
        Dieser Inhalt wird von <strong>{label}</strong> ({host}) bereitgestellt. Beim Laden werden
        Daten an den Drittanbieter uebertragen.
      </p>
      <button type="button" className={s.button} onClick={() => setLoaded(true)}>
        Inhalt von {label} laden
      </button>
    </div>
  )
}
