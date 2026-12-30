# fix/pricing2 — Cluster D: /pricing/ + /pricing-rechner/

Worktree `cms-pricing2`, Branch `fix/pricing2` (Basis abbc711). Referenz: live https://omlocal.de, POC lokal `next start -p 3506`.
Messung: `measure_pricing.py` (Playwright, Chrome, 1440 + 390), Rohdaten `pricing2-before.json` / `pricing2-after.json`, Text `pricing2-after.txt`, Screens `pricing2-*-{orig,poc}-*.png`.

## Ursachen und Fixes
| Befund | Ursache | Fix |
|---|---|---|
| Logoband-H2 dx+339, w 742 | `.band` Flex-Spalte `align-items:center` schrumpft die H2 auf Textbreite; Band 1420 breit mit Padding 50 | `LogoStrip.module.css`: H2 `align-self:stretch`; Desktop-Band volle Breite, Padding 50/10/60, gap 30; Logos als 6×200er-Raster mit gap 40 (x 20/260/…/1220 wie Original) |
| Ab y≈1400 alles +20 px | Logoband trug `margin-bottom: var(--om-widget-gap)` (20 px weiße Lücke) | `.band { margin-bottom:0 }` |
| Band-H2 (Individuelle Lösungen, Warum OMlocal!?, Flexibel…, Berechne…) schmaler | Titel in Flex-Zeile nicht gestreckt; mobil zentriert/geschrumpft (259 statt 370) | `InfoBox.module.css`: `.bandTitle { flex:1 1 auto }`, mobil `align-self:stretch` |
| „Dein Budget im Blick“ zweizeilig (h 74), Textspalte 670, Schritte mit Zusatzzeilen | Split 50/50 mit gap 60, Rand 20, H2 1.15 | `SplitSection.module.css`: /pricing/ + /pricing-rechner/ nutzen die Use-Cases-Split-Regeln (60/40, Spalten-Padding 10/25, Blöcke 20 px, H2 32/32; mobil Bild oben, Rand 20) |
| Absatz→Button 25/40, +5 px | p-Rand 20 statt 14,4 | pricing-scope: `p { margin-bottom:14.4px }` |
| Button 312/338 statt 302/328 | Icon-Gap 15 statt 5 | pricing-scope: Button `gap:5px` |
| /pricing-rechner/: „Berechne…“ dunkel, „Individuelle Entwicklungen…“ dunkel | Band-Variante default dunkel | `InfoBox.tsx`: beide im Vision-Stil (weiß bzw. #F6F6F6, rotes Quadrat, dunkler Text) |
| Dunkle Leiste mobil y≈2700 | im neuen Build nicht mehr vorhanden (gemessen: keine dunkle Fläche <60 px Höhe; Sichtprüfung 2400–3100 ohne Leiste) | — |

## Zahlenpaare Original → POC (nachher)
/pricing/ 1440 (Höhe 4599 → 4599)
- H2 Logoband 10,1147 1420x30 → 10,1147 1420x30
- H2 Individuelle Lösungen 83,1487 1347x38 → identisch
- H2 Dein Budget 10,2053 **827x32** → 10,2053 **827x32** (vorher 20,2043 670x74)
- Button 10,2725 328x60, Absatz→Button 40 → 10,2724 328x60, 40
- H2 Warum OMlocal!? 83,2946 → 83,2945; H2 Nutze OMlocal! 152,3354 → identisch
- Logos 20/260/500/(775 C&A)/980/1220 @1207 → identisch

/pricing/ 390 (7298 → 7299)
- H2 Dein Budget 20,2994 350x96 → 20,2995 350x96 (vorher 10,2791 370x110)
- Button 20,4445 **302**x58, Abstand **40** → 20,4445 **302**x58, **40** (vorher 312 / 25)
- H2 Warum OMlocal!? 10,4726 370x38 → identisch (vorher 66,… 259); H2 Nutze 47,5356 → identisch
- Keine Zusatzleiste.

/pricing-rechner/ 1440 (5694 → 5728)
- Logoband, Flexibel und fair, Berechne…: identisch (vorher +20 / dx+339)
- Ab Individuelle Entwicklungen konstant **+34**, mobil **+68** — siehe offen.

## domgap.py compare (Score, niedriger = besser)
| Seite | vorher (report.md, cms-poc) | nachher (lokal) | GEOM vorher → nachher |
|---|---|---|---|
| pricing-1440 | 66.2 | **44.8** | 85 → 53 |
| pricing-390 | 45.4 | **37.3** | 72 → 5 |
| pricing-rechner-1440 | 74.1 | **57.1** | 101 → 90 |
| pricing-rechner-390 | 61.8 | **56.1** | 85 → 81 |
Report: `domgap-pricing2/report.md` (Kopie von domgap.py mit POC = localhost:3506). „vorher“ ist der Stand aus `_context/domgap/report.md`.

## Verifikation
- `tsc --noEmit` 0 · `next build --webpack` EXIT 0 · `seed:all` 44/44 (0 failed) · seed:globals, seed:redirects OK.
- Gegenprobe Home 1440: Logos jetzt ebenfalls 20/260/…/1220 wie im Original.

## Offen (nicht in diesem Fix)
- /pricing-rechner/: Der POC-Preisrechner hat bewusst Zusatzelemente laut Spec (Badge „Anzahl Standorte auswählen“, Skala, Schnellauswahl, 3 Buttons, Preis im Kartenkopf, Listenpadding 14). Das ergibt +34 px Desktop / +68 px mobil für alles darunter. Ob man das angleicht, ist eine Produktentscheidung: Extras entfernen oder Karten nach Original umbauen (Kopf 119, Preisblock separat, LI 46).
- STIL-Reste: Footer-/Nav-Farben, „Rabatt“-Bild Radius 20, Kaufvertrag-Bild/Demo-Karte (andere Cluster).
