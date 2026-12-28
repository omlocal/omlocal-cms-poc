'use client'

import { BrevoFormEmbed } from './BrevoFormEmbed'

/**
 * Kontaktformular als Brevo-Embed (Formular "OMlocal! Website-Kontakt", Liste 3).
 * Consent-Gate + iframe-Attribute: siehe BrevoFormEmbed.tsx.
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
 * Formular bei 298 px Breite auf 989 px Hoehe umbricht. Platzhalter
 * (`.fbv-placeholder`) hat dieselbe Hoehe, damit beim Laden nichts springt.
 */
export const BREVO_FORM_HEIGHT = 900

export function BrevoKontaktForm() {
  return (
    <BrevoFormEmbed
      formId={BREVO_FORM_ID}
      src={BREVO_FORM_SRC}
      title="Kontaktformular"
      subject="Kontaktformular"
      buttonLabel="Kontaktformular laden"
      height={BREVO_FORM_HEIGHT}
    />
  )
}
