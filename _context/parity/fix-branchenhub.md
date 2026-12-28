# Fix: /branchen/-Hub mobil – Hero + Kartenstapel

**Branch** `fix/branchenhub`, Basis `0afb17c`. Beleg: `diff-v5.md` (branchen 29,32 M; 390: 8182 vs. orig-jina 8205).

## Messung (Original-Mirror `branchenhub/orig_mirror/branchen.html` = Snapshot + live CSS `b3563e38…`, `branchenhub/probe.py`, `hero_probe.py`)

### Hero 390 (Elementor 21e02e0 / d34f159 / 25f4cb2)
| Element | Original | POC v5 | POC neu |
|---|---|---|---|
| Hero | 100, h 582 | 100, h 582 | 100, h 582 |
| Copy-Spalte | y 180, h 138, padding 10 rundum | h 118, padding 0 0 0 10 | h 138, padding 10 |
| H1 | y 190, x 10, w 370 | y 180, w 380 | y 190, x 10, w 370 |
| Button | y 260, w 370 (volle Breite) | y 250, w 311 | y 260, w 370 |
| Gap Copy→Bild | 20 | 40 | 20 |
| Bild | 338, h 234, x 20 w 351 | gleich | gleich |

Pixel-Diff Hero-Band (y 100–682) gg. orig-jina-Shot: v5 1,87 % → neu **0,20 %**.

### Kartenstapel 390
Alle 16 Karten im Original **und** POC: 370×342, Bild 280, y 762 + n·372 – positionsgleich (Liste in `branchenhub/orig_probe.txt` / `poc_after.txt`). Footer-Start bei beiden 6764.
Die v5-Bandabweichung (~y 2240–6600, schlechtestes Band ~2440 = Karte 5 „Bildungseinrichtungen“) ist ein Artefakt der orig-jina-Referenz: dort sind ab Karte 5 die Lazy-Bilder nicht geladen (weiße Bildflächen), Geometrie identisch (Shot-Vergleich). Keine Kartenrolle weicht in Höhe ab → am Stapel nichts geändert. Einziger Inhaltsunterschied: Original-Titel „Steuerberatungs&shy;unternehmen“ mit Soft-Hyphen – bricht bei 308 px Textbreite nicht um, ohne Wirkung.

### Gesamthöhe
8182 vs. 8205: Inhalt bis Footer deckungsgleich (6764); Rest liegt im globalen Footer (POC 1418, Mirror 1396, jina 1441 – Referenz-Capture). Bewusst nicht kompensiert.

## Änderung
`src/components/blocks/Hero.module.css`, nur `@media (max-width: 767px)` und nur `main[data-page-slug='branchen'] .hub`: `.inner gap 20`, `.copy padding 10`, `.btn width 100%`. Desktop unberührt.

## Verifikation
tsc 0 · `next build --webpack` EXIT 0 · seed:all 44/44 (failed 0, IMPORT_ALL_OK) · `next start -p 3421` · Playwright Chromium 1255

| Seite | 1440 | 390 |
|---|---|---|
| /branchen/ | 3892 (unverändert) | 8182, 16 Karten à 342 |
| /features/ | 2776 | 4834 |
| /use-cases/ | 2404 | 4190 |
