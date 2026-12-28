'use client'

import { BrevoFormEmbed } from './BrevoFormEmbed'

/**
 * Warteliste-Formular als Brevo-Embed (Formular "OMlocal! Termin Warteliste",
 * ID 6b326cec0dbf6472facc262a, Liste 3) - fuer /terminbuchen/ unter
 * "Weniger als 20 Standorte".
 *
 * Consent-Gate + iframe-Attribute: siehe BrevoFormEmbed.tsx (gleiches Muster wie
 * BrevoKontaktForm auf /kontakt/). Felder: VORNAME, FIRMA, EMAIL, TELEFON, WEBSITE,
 * FILIALEN_ANZAHL, NACHRICHT, OPT_IN.
 */

export const BREVO_WARTELISTE_FORM_ID = '6b326cec0dbf6472facc262a'

export const BREVO_WARTELISTE_FORM_SRC =
  'https://1175672f.sibforms.com/v2/serve/MUIFAMFfPQz_x1fQc-PsmMl3GESSN0zpSlXbNjsw3mUJ9cEYMcfsogdLRcYc3IA_lLkHXPBClZHs4wb-bzl2ssLHQHRLa9vKIAeiSdVMbw_vqDmbY9klLTvNljDY4g3SKVpSlXSiTr2D3G65MpsDP091vOiqB7Gp9_pCNCSvjuxG4_MgLiWE-aP6AvC5obcXbI3B85VDvNtF5Ofz4Q=='

/**
 * Wie Formular 1 (Brevo-Default height=305 ist zu klein): Desktop 900 px, mobil
 * 1010 px (formular.css .fbv-frame/.fbv-placeholder), gleiche Feldzahl/Groesse.
 */
export const BREVO_WARTELISTE_FORM_HEIGHT = 900

export function BrevoWartelisteForm() {
  return (
    <BrevoFormEmbed
      formId={BREVO_WARTELISTE_FORM_ID}
      src={BREVO_WARTELISTE_FORM_SRC}
      title="Warteliste – Termin vormerken"
      subject="Warteliste-Formular"
      buttonLabel="Warteliste-Formular laden"
      height={BREVO_WARTELISTE_FORM_HEIGHT}
    />
  )
}
