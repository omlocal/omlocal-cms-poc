# fix/kontakt2 – /kontakt/ Paritaet (Cluster F)

Basis abbc711, Branch fix/kontakt2. Referenz: https://omlocal.de/kontakt/ live gemessen (Playwright, Chrome), dazu domgap.py (gleiches Skript, POC = localhost:3508).

## Ergebnis domgap (vorher -> nachher, Original-Messung identisch)

| Seite-Breite | Score | Hoehe orig->poc | FEHLT | ZUSATZ | GEOM | STIL |
|---|---|---|---|---|---|---|
| kontakt-1440 | 74,9 -> **54,7** | 2153->2293 -> **2153->2153** | 6->5 | 13->9 | 61->54 | 55->54 |
| kontakt-390 | 68,7 -> **47,0** | 3579->3703 -> **3579->3579** | 6->5 | 14->10 | 55->9 | 45->44 |
| terminbuchen-1440 | 57,7 -> 52,0 | 1334->1333 -> 1334->1329 | 5->4 | 7->5 | 52->53 | 53->53 |
| terminbuchen-390 | 50,0 -> 41,6 | 2218->2218 -> 2218->2214 | 5->4 | 8->6 | 6->6 | 43->42 |

## Punkte

| Punkt | Original | vorher | nachher |
|---|---|---|---|
| h1 "Kontakt" 1440 | 20,170 1400x20 | 160,170 560x24 | **20,170 1400x20** |
| h1 390 | 10,190 370x20 | 10,190 370x24 | **10,190 370x20** |
| "Dein Weg zu erfolgreichem Local Marketing" | `<div class="elementor-heading-title">` | zusaetzliches `<h2>` y=216 | **`<div data-heading-label>`**, kein h2 mehr (gilt auch fuer /terminbuchen/ "Buche jetzt Deinen Demo-Termin", dort ebenfalls div im Original) |
| h3 "Dein persoenlicher Ansprechpartner" 1440 | 944,923 412x56, 28/28/600 rot | fehlte (p 280x64) | **h3 944,912 412x56**, 28/28/600 |
| h3 390 | 20,987 350x56 | fehlte | **h3 20,966 350x56** |
| Karte | figure: Portraet 200 px, Ring 3 px rot, figcaption "Thorsten Loth<br><b>Geschaeftsfuehrer OMlocal!</b>" 20/28 | 2 p + Ring 4 px, 192 px, bg #1a1a1a | figure/figcaption wie Original, 200 px (mobil 100 px), Ring 3 px |
| Footer-CTA "Jetzt Demo-Termin buchen" | padding 20px 30px | 0 20px | **20px 30px** (1440 + 390; global im Footer, Original ist auf allen Seiten gleich) |
| Hoehe | 2153 / 3579 | 2293 / 3703 | **2153 / 3579** |
| Hero-Hintergrund /kontakt/ | weiss | roter Verlauf (.page) | weiss |

## "Senden"-Button – Ursache belegt, nicht im Host-DOM loesbar

- Original: natives Elementor-Formular (`form name="kontaktform"`), Button `Senden` 147x60, rot, radius 50px, 20px, padding 20/40.
- POC: Kontaktformular ist seit da21ae5 bewusst ein consent-gated Brevo-iframe (sibforms.com). Vor dem Klick steht nur der Platzhalter ("Kontaktformular laden") -> kein Senden im DOM.
- Nach Consent-Klick (Playwright, `consent.py`): `data-brevo-state=loaded`, iframe-Buttons `['Senden']`, Stil **93,8x40, rgb(229,8,18), radius 0, 16px, padding 8px 18px**. Host-DOM: `Senden` = false (cross-origin iframe).
- Der Button existiert also nach Consent, sitzt aber im fremden iframe; Groesse/Radius kommen aus dem Brevo-Formular-Designer und sind vom POC aus (CSS/JS) nicht stylebar. Angleichung nur im Brevo-Formular selbst (Button 20px, padding 20/40, radius 50px) oder durch Rueckkehr zu einem nativen Formular (/api/formulare existiert noch als Fallback) – beides Produktentscheidung, hier nicht umgesetzt.
- Platzhalter-Hoehe auf /kontakt/ an das native Original-Formular angeglichen (730 px desktop, 994 px mobil), damit Sektion/Footer an Originalposition stehen. Folge: nach dem Consent-Klick waechst der Bereich auf die iframe-Hoehe (900 / 1010 px) – bewusster Sprung, weil das Brevo-Formular sonst innen scrollt.

## Rest (nicht Cluster F)
- FEHLT/ZUSATZ "News- & Angebots­kommunikation" (Soft-Hyphen) und "Mit ♥ im Pott fabriziert": Footer-Textabweichungen, global.
- Nav-"Kontakt"-Pill-Stil, Footer-Linkfarben: globale Header/Footer-Themen.

## Verifikation
- `npx tsc --noEmit -p .` EXIT 0
- `npx next build --webpack` EXIT 0
- `seed:all` 44/44 (pagesImported 44, failed 0), seed:globals, seed:redirects OK
- Playwright 1440 + 390 (Werte oben), Consent-Klick-Test, Sichtvergleich Screenshot Original vs POC (Hero weiss, Karte neben dem Formular, Reihenfolge Portraet -> Name/Funktion -> h3 wie Original).

## Dateien
- src/components/blocks/planHeadings.ts – Option `labelAfterHero`
- src/components/blocks/BlockRenderer.tsx – Prop `labelAfterHero` durchgereicht
- src/app/(frontend)/[[...slug]]/page.tsx – `labelAfterHero={isFormPage}`
- src/components/forms/KontaktAnsprechpartner.tsx – figure/figcaption + h3
- src/app/(frontend)/formular.css – Karte, Hero einspaltig/weiss, h1 20/20, h2 32/32, Platzhalter-Hoehen
- src/components/layout/Footer.module.css – CTA padding 20px 30px
