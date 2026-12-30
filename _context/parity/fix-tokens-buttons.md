# Fix A1 – Tokens: Buttons + Karten (Branch fix/tokens-buttons, Basis abbc711)

Referenz: Original LIVE https://omlocal.de, per Playwright gemessen (getComputedStyle/getBoundingClientRect),
1440 + 390, Seiten / /pricing/ /features/local-ads/ /use-cases/ /branchen/apotheken/ /kontakt/.
Rohdaten: `orig.json`, `poc0.json` (vorher), `poc2.json` (nachher); Skripte `measure_tb.py`, `inst.py`, `cmp.py`, `tile.py`, `colbg.py`.

## Wichtig: Briefing vs. Live-Messung
- **Rote Buttons 4px / 12px 20px / 14px/600 / 45 px** = nur der **Cookie-Banner** (Borlabs) im Original. Alle Inhalts-CTAs sind
  Pills: Radius 50, 15px 30px, 20/500, 50 px (Hero) bzw. 20px 30px, 20/600, 60 px (Button-Widget). Diese Werte waren im POC
  bereits korrekt -> nicht auf 4px umgestellt.
- **Karten haben im Original sehr wohl einen Schatten**: 1px #bfbfbf, Radius 20, `0 0 10px -5px rgba(0,0,0,.5)`.
  Nur die Info-Karte (/branchen/*, #f6f6f6, Padding 30) ist schattenlos. Werte daher 1:1 live übernommen, nicht "kein Schatten".
- Use-case-Karten haben im Original 1px **#292929** (nicht #bfbfbf) -> war bereits gleich, unverändert.

## Änderungen
| Element | Original | POC vorher | POC nachher |
|---|---|---|---|
| CTA-Kartenbutton "Mehr erfahren"/"Jetzt Demo buchen" (CtaBanner .btn) | bg #000, 2px #3f444b, sh 0 0 10px -5px, 54 px | bg #292929 | bg #000 |
| dto. 1. Feature-Karte Startseite | bg #292929 | #292929 | #292929 (Ausnahme per Selektor) |
| Button-Widget rot/dunkel (ButtonBlock, z. B. Apotheken "Mehr erfahren", Pricing-Band #181818) | sh none, Icon-Gap 5, 216/328 px breit | sh 0 0 10px -5px, Gap 15, 226/338 px | sh none, Gap 5, 216/328 px |
| Start-Feature-Karten | 1px #bfbfbf, R20, sh 0 0 10px **-5px** | sh 0 0 10px **0** (dunkler), mobil Rahmen #292929 | 1px #bfbfbf, R20, sh -5px, 1440+390 |
| Branchen-Karussell-Kachel Startseite | 1px #bfbfbf, R20, sh -5px | 1440: kein Rahmen/Radius/Schatten; 390: 1px #292929, kein Schatten | 1px #bfbfbf, R20, sh -5px |
| Info-Karte /branchen/apotheken/ | R20, 1px #bfbfbf, Pad 30, sh none | R**15** | R20 |

Dateien: `src/app/(frontend)/globals.css`, `src/components/blocks/{CtaBanner,ButtonBlock,InfoBox}.module.css`.

## Verifikation
- `tsc --noEmit` 0 · `next build --webpack` EXIT 0 · seed:all 44/44 (IMPORT_ALL_OK), seed:globals, seed:redirects OK.
- Zahlenpaare je Instanz (inst.py, 1440): Startseite 1× #292929 + 6× #000 (== Original); /pricing/ Band #181818 sh none 328×60
  (== Original), Demo-Button #000 238×54; /branchen/apotheken/ 7× rot sh none 216×60 + #000 238×54 (== Original).
- Karten (cmp.py, Paare Original|POC, Merkmale radius/border/shadow/padding bzw. Button bg/radius/border/shadow/height):
  **vorher 22 Treffer / 51 Abweichungen -> nachher 74 / 13.** Rest-Abweichungen sind keine echten Stilfehler:
  - Paarungs-Artefakt des Text-Dedupe (gleicher Text, andere Instanz: "Mehr erfahren" #000 vs. #292929, Hero vs. Band "Jetzt Demo-Termin buchen") – per inst.py je Instanz identisch.
  - CTA-Band-Karte: `0px solid #bfbfbf` vs. `0px none` (beide unsichtbar).
  - /kontakt/: "Senden" im POC hinter Consent-Gate ("Kontaktformular laden"); Avatar-Ring 3px vs. 4px (nicht A1, offen).
- domgap (lokale Kopie `domgap/domgap.py`, POC = localhost:3501; Seiten / /pricing/ /features/local-ads/ /use-cases/):
  vorher STIL 472 / GEOMETRIE 587 -> nachher **STIL 457 / GEOMETRIE 588** (FEHLT 72->71, ZUSATZ 120->119). Reports: `domgap/report-vorher.md`, `domgap/report-nachher.md`.
- Sichtvergleich: `shots/home-{orig,poc}-{1440,390}.png` – Karte mit hellgrauem Rahmen + weichem Schatten, Textspalte #f9fafa, schwarzer Pill-Button wie Original.

## Offen (nicht A1)
- Karussell-Kachel-Geometrie 1440 (POC 451×390 vs. Original 460×345), Avatar-Ring /kontakt/ 4px vs. 3px.
