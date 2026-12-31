# fix/kontakt4 – /kontakt/ Hoehe wieder auf Live (Basis 2c00c79)

Referenz: https://omlocal.de/kontakt/ live (Playwright, Chrome, ohne Consent-Klick = Erstbesucher). Mess-Skript `kontakt4/m.py`, Rohdaten `kontakt4/vorher.txt`, `kontakt4/nachher.txt`, Screenshots `kontakt4/{orig,poc}-{1440,390}-{vorher,nachher}.png`.

## Ursache (gemessen)
- **Kein Regress im POC.** Die Platzhalterhoehe aus kontakt2 (730/994) war unveraendert. font1 (CtaBanner %) und featuremob3 aendern auf /kontakt/ nichts.
- **Live hat sich geaendert:** Seite 2153/3579 -> **2397/3898**. Das native Formular ist jetzt 971 px (1440) bzw. 1304 px (390) hoch, weil eine Borlabs-reCAPTCHA-Consent-Box ("Inhalt entsperren" / "Erforderlichen Service akzeptieren…") vor "Senden" hinzugekommen ist.
- **Rote "Kontakt"-Dachzeile fehlte nicht.** Der POC hat sie schon (h1 20/20/600 rot, 20,170 bzw. 10,190, identisch mit live). Live ist der Hero ebenfalls hell, ohne roten Verlauf. Die Angabe aus der Merge-Runde 3 war eine Fehldeutung der Vision-Auswertung (Cookie-Overlay dunkelt den Hero ab).

| Sektion | live 1440 | POC vorher | POC nachher | live 390 | POC vorher | POC nachher |
|---|---|---|---|---|---|---|
| Hero-Ende / Start "Hier geht es um Dich"-Band | 420 | 414 | **420** | 554 | 548 | **554** |
| h2 "Hier geht es um Dich" y | 510 | 504 | **510** | 644 | 638 | **644** |
| Formular / Platzhalter-Hoehe | 971 (form) | 802 | 975 | 1304 | 1090 | 1339 |
| Footer y | 1687 | 1508 | **1687** | 2457 | 2202 | **2457** |
| Seitenhoehe | 2397 | 2218 | **2397 (±0)** | 3898 | 3643 | **3898 (±0)** |

## Aenderung (nur `src/app/(frontend)/formular.css`)
- Intro-richText unter der grossen Ueberschrift: `padding-bottom` 100 -> 106 px (Hero-Ende 420/554 wie live).
- `.om-formsection--kontakt .fbv-placeholder` `min-height` 730 -> 903 px, mobil 994 -> 1243 px.

## domgap /kontakt/ (DG_POC=localhost:3520, `kontakt4/dg/`)
- R3 (vorher, integration-runde3): Score 1440 11,9 / 390 11,8.
- Nachher: 1440 **25,2** (FEHLT 1 / ZUSATZ 5 / GEOM 63 / STIL 5), 390 **34,0** (1/6/59/2).
- **Vorsicht, Messartefakt:** `domgap.py` blendet per HIDE_CSS `[class*=borlabs i]` aus, also auch die neue reCAPTCHA-Box im Live-Formular. Deshalb misst domgap live 2153/3579 (alter Stand) und den POC mit 2332/3833 als "zu hoch". domgap blendet auch Teile im POC aus (`*consent*`), daher 3833 statt 3898. Fuer Nutzer sichtbar (und laut Auftrag massgeblich) ist 2397/3898, und das trifft der POC jetzt exakt.
- Die Score-Verschlechterung kommt allein von der GEOMETRIE-Verschiebung unterhalb des Formulars. Offen bleiben die bekannten Punkte: FEHLT "Senden" (Brevo-iframe) und ZUSATZ Brevo-Platzhaltertexte.
- Wenn domgap den Live-Stand abbilden soll, `[class*=borlabs i]` im HIDE_CSS auf den Cookie-Dialog beschraenken (`#BorlabsCookieBox`). Das betrifft alle Seiten, deshalb hier nicht geaendert.

## Sichtvergleich
Screenshots nachher 1440: rote Dachzeile y~180, Karte rechts neben dem Formular, Footer-Start y=1687 wie live. Unterhalb von "Kontaktformular laden" bleibt freie graue Flaeche (Platzhalter fuer den Brevo-iframe, bewusst).

## Verifikation
`npx next build --webpack` EXIT 0, seed:all/globals/redirects OK (IMPORT_ALL_OK, REDIRECT_IMPORT_OK), `next start -p 3520`.
