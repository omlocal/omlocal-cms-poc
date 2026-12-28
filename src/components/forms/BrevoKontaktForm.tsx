'use client'

import { useState } from 'react'

/**
 * Kontaktformular als Brevo-Embed (Formular "OMlocal! Website-Kontakt", Liste 3).
 *
 * Consent-Gate: Ein direkt geladener sibforms.com-iframe zieht beim Seitenaufruf Skripte
 * und Cookies von sibforms.com / assets.brevo.com nach. Das Elementor-Formular im Bestand
 * war first-party und hatte diesen Drittanbieter-Kontakt nicht. Deshalb steht vor dem
 * iframe ein Platzhalter im Look des Formulars (gleiche Breite/Hoehe, gleiche Stelle);
 * erst der Klick "Kontaktformular laden" setzt den iframe in den DOM.
 *
 * Der iframe traegt nur die Attribute, die Brevo selbst ausgibt (src, width, height,
 * frameborder, scrolling, allowfullscreen) plus title und loading.
 * Kein Brevo-JS im Host-Dokument, kein weiterer Drittanbieter-Request vor dem Klick.
 */

export const BREVO_FORM_ID = '6b325ffffd5fe98dccf68a83'

export const BREVO_FORM_SRC =
  'https://1175672f.sibforms.com/serve/MUIFALwe2j3hrGkQ8qHSUK-xRTO3cBD37ASlFu4N6PXK0MDIoPHHYRDQU0OawiaUGIxiVQmAZovLs3SHS5j_rOF4_S0I_DEiNtB13sGfisOgBeYvR_uz2SMGjJdOg6moSCYCwtGnGPbSRLNIHPj_S-HZBEUqmjLZ9Q5BinTFqtzPr-aqJ0M3JUY3kpTVLJ2cXg-U_Wo3AFAwhJFOTg=='

/**
 * Brevo gibt im Iframe-Snippet height=305 aus (generischer Default, zu klein fuer die
 * 8 Felder). Gemessen an der oeffentlichen Formularseite: Karte ~800 px + 2x32 px
 * Body-Padding bei max-width 540 px -> 900 px, damit ohne inneren Scrollbalken.
 *
 * Achtung: Der Wert ist nur das HTML-Attribut (Fallback ohne CSS). Die tatsaechliche
 * Hoehe setzt formular.css: Desktop 900 px, mobil (< 768 px) 1010 px, weil Brevo das
 * Formular bei 298 px Breite auf 989 px Hoehe umbricht (900 px schnitt den Senden-Button
 * ab bzw. erzwang einen inneren Scrollbalken). Platzhalter (`.fbv-placeholder`) hat
 * dieselbe Hoehe, damit beim Laden nichts springt.
 */
export const BREVO_FORM_HEIGHT = 900

export function BrevoKontaktForm() {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="fbv" data-brevo-form={BREVO_FORM_ID} data-brevo-state={loaded ? 'loaded' : 'blocked'}>
      {loaded ? (
        <iframe
          className="fbv-frame"
          src={BREVO_FORM_SRC}
          title="Kontaktformular"
          width="100%"
          height={BREVO_FORM_HEIGHT}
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
              Das Kontaktformular wird von <strong>Brevo</strong> (sibforms.com) bereitgestellt. Mit
              dem Laden werden Daten an Brevo (Brevo SAS, Frankreich) übermittelt und es werden
              Skripte und Cookies von sibforms.com bzw. assets.brevo.com geladen.
            </p>
            <button
              type="button"
              className="fbv-btn ff-submit"
              onClick={() => setLoaded(true)}
            >
              Kontaktformular laden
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
