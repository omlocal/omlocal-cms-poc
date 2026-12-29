# fix/footer – Globaler Footer auf Originalhöhe

Basis d7841b2 (fix/integration). Nur `src/components/layout/Footer.module.css` geändert.

## Referenz
Gemessen wurde auf den orig-jina-Screenshots (`omlocal-operativ/_context/visualdiff/shots/integration-2026-12-28-v5/*-orig-*.png`) per Zeilenanalyse des #292929-Bands (Inhaltszeilen relativ zum Footer-Start).
Widerspruch der Quellen mobil: orig-jina **1441**, Mirror/Live **1396**, POC vorher 1418. **orig-jina ist laut Auftrag die Referenz.** Der Mirror zeigte einen Link-Pitch von 31,5; orig-jina zeigt 33 (319/351/384/417/450/483/516).

## Befund (vorher → orig-jina)
| | Desktop 1440 | Mobil 390 |
|---|---|---|
| Logo / CTA / Spalten / Legal / Cookie (y rel.) | deckungsgleich (±1–2 px): 80 / 212 / 543 / 585 | Logo 80, CTA 150, Spaltentitel 271/567/799/1046 vs. 272/575/812/1066 |
| Link-Pitch | 33 = 33 ✓ | 31,5 statt **33** |
| Ende Cookie-Button → Footer-Ende | 63 statt **80** (630→710) | 80 = 80 ✓ |
| Footer-Höhe | 693 statt 710 | 1418 statt 1441 |

## Änderungen
1. `.bottomInner` Desktop: padding-bottom 63 → **80** (einzige Desktop-Abweichung; alle anderen Desktop-Werte aus fix/kopf unberührt).
2. Mobil `.links li` padding-bottom 1,5 → **3** (Pitch 33 wie orig-jina). Überschreibt bewusst den fix/homemobil-Wert, der auf dem Mirror (1396) beruhte.
3. Mobil `.cols` row-gap 30 → **28**: Mit Pitch 33 lag der Footer bei 1447,8 (+7); die Spaltentitel standen 2–5 px zu tief (577/817/1070 vs. 575/812/1066). 28 bringt die Höhe auf 1441,8. Übrige fix/homemobil-Werte (CTA-Block, 25/25-Titel, mt 40, Bottom 40/80) unverändert.

## Verifikation
tsc 0 · `next build --webpack` EXIT 0 · seed:all 44/44 (failed 0) · seed:globals ok · next start :3477 · Playwright (`_context/parity/footer/measure_footer.py`):

| Seite | 1440 Footer y / h | 1440 Gesamt (orig) | 390 Footer y / h | 390 Gesamt (orig) |
|---|---|---|---|---|
| / | 9169 / **710** | 9879 (9863) | 13349 / **1441,8** | 14790 (14886) |
| /branchen/apotheken/ | 8216 / 710 | 8926 (8926 ✓) | 11729 / 1441,8 | 13171 (13173) |
| /services/local-sea/ | 4129 / 710 | 4839 (4836) | 7144 / 1441,8 | 8586 (8576) |
| /ueber-uns/ | 4068 / 710 | 4778 (4778 ✓) | 6365 / 1441,8 | 7807 (7844) |
| /datenschutz/ | 28596 / 710 | 29306 (–) | 71996 / 1441,8 | 73438 (–) |

Alle Seiten +17 (Desktop) / +24 (mobil) gegenüber vorher; Footer-Start unverändert. Overflow 0. Rest-Differenzen der Gesamthöhen liegen im Seiteninhalt, nicht im Footer.

Screenshots: `_context/parity/footer/*.png` (Fullpage + `footer-*` Crops). Vision-Check: keine Überlappung/Clipping; Desktop 80 px unter Cookie-Button; mobil Legal-Zeile bricht wie im Original zweizeilig.

Hinweis: Ein verwaister `next start` auf demselben Port lieferte nach `rm -rf .next` kaputtes CSS (Footer 39.928 px) – vor Messungen Port-Prozess prüfen/killen.
