'use client'

import { useState } from 'react'

/**
 * Consent-gated Brevo-Embed (sibforms.com) - gemeinsames Muster fuer /kontakt/
 * ("OMlocal! Website-Kontakt") und die Warteliste auf /terminbuchen/
 * ("OMlocal! Termin Warteliste").
 *
 * Ein direkt geladener sibforms.com-iframe zieht beim Seitenaufruf Skripte und Cookies
 * von sibforms.com / assets.brevo.com nach. Deshalb steht vor dem iframe ein Platzhalter
 * (gleiche Breite/Hoehe, gleiche Stelle); erst der Klick auf "Formular laden" setzt den
 * iframe in den DOM. Vorher geht kein Request an Brevo.
 *
 * Der iframe traegt nur die Attribute, die Brevo selbst ausgibt (src, width, height,
 * frameborder, scrolling, allowfullscreen) plus title und loading.
 * Kein Brevo-JS im Host-Dokument.
 */
export function BrevoFormEmbed({
  formId,
  src,
  title,
  buttonLabel,
  subject,
  height,
}: {
  formId: string
  src: string
  title: string
  buttonLabel: string
  /** Bezeichnung des Formulars im Platzhaltertext, z. B. "Kontaktformular" */
  subject: string
  /** HTML-Fallback-Hoehe des iframe (die tatsaechliche Hoehe setzt formular.css). */
  height: number
}) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="fbv" data-brevo-form={formId} data-brevo-state={loaded ? 'loaded' : 'blocked'}>
      {loaded ? (
        <iframe
          className="fbv-frame"
          src={src}
          title={title}
          width="100%"
          height={height}
          frameBorder={0}
          scrolling="auto"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="fbv-placeholder">
          <div className="fbv-card">
            <p className="fbv-note">
              Das {subject} wird von <strong>Brevo</strong> (sibforms.com) bereitgestellt. Mit
              dem Laden werden Daten an Brevo (Brevo SAS, Frankreich) übermittelt und es werden
              Skripte und Cookies von sibforms.com bzw. assets.brevo.com geladen.
            </p>
            <button
              type="button"
              className="fbv-btn ff-submit"
              onClick={() => setLoaded(true)}
            >
              {buttonLabel}
            </button>
            <p className="fbv-hint">
              Erst mit dem Klick wird das Formular geladen. Ohne Klick geht keine Anfrage an Brevo.{' '}
              <a href="/datenschutz/" target="_blank" rel="noopener">
                Datenschutzerklärung
              </a>
            </p>
          </div>
        </div>
      )}

      <p className="fbv-legal">
        Mit dem Absenden des Formulars willigst du in die Verarbeitung deiner Daten gemäß unserer{' '}
        <a href="/datenschutz/" target="_blank" rel="noopener">
          Datenschutzerklärung
        </a>{' '}
        ein.
      </p>
    </div>
  )
}
