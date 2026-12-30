# fix/font1: Original-Schrift "hk grotesk" + Textmetriken

Basis abbc711, Branch fix/font1. Referenz: https://omlocal.de (live). Messdaten: `_context/parity/font1/*.json`.

## 1. Original (Playwright, Chrome)
- Font-Request: `/wp-content/uploads/HankenGrotesk-VariableFont_wght.woff2` (woff2, variabel, self-hosted auf omlocal.de).
  Italic-Datei `HankenGrotesk-Italic-VariableFont_wght.woff2` ist deklariert, wird aber nicht geladen (keine Kursivschrift im Einsatz).
- @font-face: Familie `"hk grotesk"`, je eine Regel pro Gewicht: normal, bold, 100–900, jeweils normal + italic.
  `font-display: auto`, kein unicode-range (U+0-10FFFF), alle Regeln zeigen auf dieselbe variable Datei.
- Computed Stack: `"hk grotesk", sans-serif`. document.fonts geladen: hk grotesk 400/500/600/700/900 (+ normal/bold).

## 2. Ursachenbefund
**Die POC-Datei `src/fonts/HankenGrotesk-Variable.woff2` war byte-identisch zur Original-Datei** (sha1 1f46e8c6…, 56140 B).
Die Glyphen waren also schon gleich. Bei identischem Text und gleicher Containerbreite messen beide vorher **exakt gleich breit**
(z. B. H2 „Erfolgreiches Local Marketing“ 741.78 = 741.78). Die Umbruchabweichungen kommen nicht vom Schriftschnitt.
- Bullet in der Local-Ads-Karte (Startseite, 390): Die Ursache war die **Containerbreite**: 254.00 px statt 254.41 px.
  Das Original nutzt eine prozentuale Elementor-Polsterung (mobil 10 % = 36.797 px, Desktop/Tablet 16.667 % / 8.333 %).
  Im POC war sie auf 37 px bzw. 142/71 px gerundet (1024/768: 50/45 px statt 100.19/50.09). Die erste Zeile braucht 254.38 px,
  passt also nur ins Original.

## 3. Änderungen
- `public/fonts/hk/` enthält die Original-Dateien (upright + italic, byte-identisch heruntergeladen) und `OFL.txt`.
  Lizenz: Hanken Grotesk steht unter SIL OFL 1.1, Self-Hosting ist erlaubt. Das Original hostet die Dateien ebenso selbst.
- `src/app/(frontend)/fonts.css`: die 22 @font-face-Regeln 1:1 wie im Original (Familie, Gewichte, Stile, display:auto).
  Der Minifier fasst die Duplikate normal≡400 und bold≡700 zusammen, technisch ist das gleichwertig.
- next/font/local entfernt (`src/lib/font.ts`, `src/fonts/*.woff2`, layout.tsx, global-not-found.tsx).
  Damit entfallen auch das gehashte `/_next/static/media/…woff2`, die Preload-Anweisung, `display:swap` und die „Hanken Grotesk Fallback“-Fläche.
- Stack `'hk grotesk', sans-serif` gilt in globals.css (--om-font), formular.css, proxy.ts und im Settings-Default.
- `CtaBanner.module.css` `.inner`: Polsterung `8.3333% 16.6667%`, mobil `10%`. Die px-Werte und die 1024er-Regel sind entfallen.

## 4. Verifikation
- tsc 0 · `next build --webpack` EXIT 0 · seed:all 44/44 OK · seed:globals ok · seed:redirects REDIRECT_IMPORT_OK
- Requests (Seite /): Original `HankenGrotesk-VariableFont_wght.woff2`; POC `/fonts/hk/HankenGrotesk-VariableFont_wght.woff2`
  (dieselbe Datei, kein externer Aufruf). document.fonts: beide `hk grotesk|…|auto`.
- CTA-Polsterung nachher (Original / POC): 1440 141.797/70.891 = 141.797/70.891 · 1024 100.188/50.094 = gleich · 768 74.594/37.297 = gleich.

Textmetriken (Breite / Höhe / Zeilen; Original | POC nachher):
| Stelle | Original | POC |
|---|---|---|
| / 390 H1 | 333.97 / 118 / 3 | 333.97 / 118 / 3 |
| / 1440 H2 „Erfolgreiches Local Marketing“ | 741.78 / 39 / 1 | 741.78 / 39 / 1 |
| /features/local-ads/ 390 p „Local Ads sind…“ | 364.88 / 416 / 14 | 364.88 / 416 / 14 |
| /ueber-uns/ 390 p „Wir haben es uns…“ | 362.5 / 236 / 8 | 362.5 / 236 / 8 |
| /ueber-uns/ 1440 H2 „Unsere Mission“ | 218.45 / 42 / 1 | 218.45 / 42 / 1 |
| / 390 Bullets Local-Ads-Karte (Zeilen) | 3 / 4 / 5 (Box 254.41) | vorher 4 / 4 / 5 (254.00) → **3 / 4 / 5 (254.41)** |

Seitenhöhen (Original | POC vorher | POC nachher):
| Seite | Original | vorher | nachher |
|---|---|---|---|
| / 1440 | 9863 | 9879 | 9878 |
| / 390 | 14887 | 14790 | 14758 |
| /features/local-ads/ 1440 | 5245 | 5254 | 5254 |
| /features/local-ads/ 390 | 8676 | 8665 | 8665 |
| /ueber-uns/ 1440 | 4778 | 4778 | 4778 |
| /ueber-uns/ 390 | 7844 | 7807 | 7807 |

Sichtvergleich (vision_analyze, Bullet-Liste 390 Original/POC nebeneinander): Typeface, Gewicht, Größe und Umbrüche identisch.
Gesehene Abweichung: Bullet-Farbe (Original dunkel, POC rot). Das ist nur visuell beobachtet, nicht vermessen.

## 5. Offen (nicht Font)
- Die These „Startseite mobil +34px“ trifft im aktuellen Stand nicht zu. Der POC ist auf / 390 **129 px kürzer** als das Original
  (vorher 97 px). Durch den Bullet-Fix fallen 30 px Zeile weg, und die Polsterung ist korrekt. Die Differenz liegt in anderen Sektionen (Layout).
- / 1440 H1: Textbreite 552.78 vs 705.31 (Box 599 vs 748). /features/local-ads/ 1440 H2 „Die Bedeutung…“: Box 827 vs 670.
  Das sind max-width-Unterschiede (Layout), keine Schriftfrage. Zeilenzahl und Höhe sind gleich.
- Bullet-Marker-Farbe in der CTA-Karte prüfen.
