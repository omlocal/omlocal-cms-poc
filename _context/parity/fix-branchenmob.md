# Fix: Branchen-Detailseiten Höhenparität (mobil + Desktop)

**Stand:** 2026-12-28 · Worktree `omlocal-cms-poc-branchenmob`, Branch `fix/branchenmob`, Basis `b030e29`
**Vorgabe:** `parity/diff-v3.md` — alle 16 Branchen-Detailseiten mobil 100–585 px zu kurz (z. B. zahnaerzte 13501→12916, fachhandel 13381→12810, bildung 12623→12307, apotheken 13173→13067), Desktop meist −94…−445.
**Verifikation:** `npm run build` EXIT 0 (Next 16.3.3, 52/52 Routen) · `npm run seed:all` 44/44 (created 44, failed 0) + `seed:globals` + `seed:redirects` 5/5 · `next start -p 3211` · Playwright Chromium 1255, 1440×900 + 390×844.

---

## 1. Messgrundlage (Original-Mirror)

Wie `fix-globalmasse.md`: `original-snapshot/html/branchen__*.html` + Original-CSS-Bundle der jeweiligen Seite; Bilder über den imgproxy-Host (`coolify-host-0.omx.services`), Original-Webfont „hk grotesk" per Shim, Playwright-DOM-Messung bei 1440 und 390.

- Werkzeuge/Rohdaten: `_context/parity/branchenmob/` (`prep_mirror.py`, `measure_orig2.py`, `measure_poc.py`, `sections_table.py`, `compare.py`, `poc_before.json`, `poc_after_final.json`, `orig_measure2.json`, `sections_table.json`, `shots/`).
- **CSS-Bundles:** omlocal.de ist vom Host inzwischen direkt erreichbar; alle vier Seiten-Bundles (`3e1ab514…`, `7a9e5137…`, `b8cb6230…`, `d3fc15da…`) per curl geladen (r.jina.ai lieferte 403 Cloudflare).
- **Kalibrierung:** Mirror-Höhen 13128 / 13456 / 13336 / 12578 (390) und 8881 / 8881 / 8881 / 8581 (1440) gegen die orig-jina-Werte aus `diff-v3.md` = konstant **−45 px** (Bild-/Fontmetrik des Mirrors). Die Sektionssummen im Mirror ergeben exakt `scrollHeight`.

## 2. Sektionstabelle vorher / nachher / Original

Werte = Sektionshöhen in px (DOM-Messung, Mirror = „Original"). „vorher" = Stand `b030e29` (frischer Seed), „nachher" = dieser Branch.

### 390 (mobil)

| Seite | Abschnitt | vorher | nachher | Original | Δ nachher |
|---|---|---|---|---|---|
| apotheken | Hero | 761 | 778 | 791 | −13 |
| | Logo-Leiste | 573 | 573 | 572 | +1 |
| | „Warum …" (H2 + Absatz) | 708 | 722 | 722 | 0 |
| | InfoBox-Karte | 799 | 799 | 799 | 0 |
| | 7 Splits | 6.556 | 6.640 | 6.640 | 0 |
| | Vorteilsliste | 1.216 | 1.217 | 1.218 | −1 |
| | CTA-Banner | 888 | 888 | 888 | 0 |
| | Footer | 1.466 | 1.466 | 1.396 | +70 |
| | **Gesamt** | **13.067** | **13.183** | **13.128** | **+55** |
| zahnaerzte | Hero | 761 | 778 | 791 | −13 |
| | Logo-Leiste | 573 | 573 | 572 | +1 |
| | „Warum …" | 0* | 784 | 784 | 0 |
| | InfoBox-Karte | 0* | 735 | 735 | 0 |
| | 7 Splits | 7.762* | 6.820 | 6.820 | 0 |
| | Vorteilsliste | 1.246 | 1.247 | 1.248 | −1 |
| | CTA-Banner | 1.008 | 1.008 | 1.008 | 0 |
| | Footer | 1.466 | 1.466 | 1.396 | +70 |
| | **Gesamt** | **12.916** | **13.511** | **13.456** | **+55** |
| fachhandel | Hero | 761 | 761 | 761 | 0 |
| | Logo-Leiste | 573 | 573 | 572 | +1 |
| | „Warum …" | 0* | 810 | 810 | 0 |
| | InfoBox-Karte | 0* | 675 | 675 | 0 |
| | 7 Splits | 7.592* | 6.700 | 6.700 | 0 |
| | Vorteilsliste | 1.311 | 1.310 | 1.311 | −1 |
| | CTA-Banner | 1.008 | 1.008 | 1.008 | 0 |
| | Footer | 1.466 | 1.466 | 1.396 | +70 |
| | **Gesamt** | **12.810** | **13.403** | **13.336** | **+67** |
| bildungseinrichtungen | Hero | 761 | 778 | 791 | −13 |
| | Logo-Leiste | – | – | – | – |
| | „Warum …" | 618 | 782 | 782 | 0 |
| | InfoBox-Karte | 704 | 847 | 847 | 0 |
| | 7 Splits | 6.550 | 6.550 | 6.550 | 0 |
| | Vorteilsliste | 1.190 | 1.190 | 1.191 | −1 |
| | CTA-Banner | 918 | 918 | 918 | 0 |
| | Footer | 1.466 | 1.466 | 1.396 | +70 |
| | **Gesamt** | **12.307** | **12.631** | **12.578** | **+53** |

\* Bei zahnaerzte/fachhandel wurde „Warum" + InfoBox + erstes Feature vorher zu **einer** 1.998/1.918 px hohen Split-Sektion verschmolzen (Spalte „7 Splits" enthält dort den verschmolzenen Block).

### 1440 (Desktop)

| Seite | Abschnitt | vorher | nachher | Original | Δ nachher |
|---|---|---|---|---|---|
| apotheken | Hero | 844 | 844 | 825 | +19 |
| | Logo-Leiste | 298 | 298 | 300 | −2 |
| | „Warum …" | 342 | 342 | 356 | −14 |
| | InfoBox-Karte | 521 | 521 | 521 | 0 |
| | 7 Splits | 4.760 | 4.760 | 4.760 | 0 |
| | Vorteilsliste | 622 | 652 | 653 | −1 |
| | CTA-Banner | 720 | 720 | 720 | 0 |
| | Footer | 693 | 693 | 665 | +28 |
| | **Gesamt** | **8.880** | **8.910** | **8.881** | **+29** |
| zahnaerzte | Hero | 844 | 844 | 825 | +19 |
| | Logo-Leiste | 298 | 298 | 300 | −2 |
| | „Warum …" | 0* | 342 | 356 | −14 |
| | InfoBox-Karte | 0* | 521 | 521 | 0 |
| | 7 Splits | 5.298* | 4.760 | 4.760 | 0 |
| | Vorteilsliste | 653 | 652 | 653 | −1 |
| | CTA-Banner | 720 | 720 | 720 | 0 |
| | Footer | 693 | 693 | 665 | +28 |
| | **Gesamt** | **8.585** | **8.910** | **8.881** | **+29** |
| fachhandel | Hero | 844 | 844 | 825 | +19 |
| | Logo-Leiste | 298 | 298 | 300 | −2 |
| | „Warum …" | 0* | 342 | 356 | −14 |
| | InfoBox-Karte | 0* | 491 | 491 | 0 |
| | 7 Splits | 5.194* | 4.760 | 4.760 | 0 |
| | Vorteilsliste | 652 | 682 | 683 | −1 |
| | CTA-Banner | 720 | 720 | 720 | 0 |
| | Footer | 693 | 693 | 665 | +28 |
| | **Gesamt** | **8.481** | **8.910** | **8.881** | **+29** |
| bildungseinrichtungen | Hero | 844 | 844 | 825 | +19 |
| | Logo-Leiste | – | – | – | – |
| | „Warum …" | 192 | 342 | 356 | −14 |
| | InfoBox-Karte | 398 | 521 | 521 | 0 |
| | 7 Splits | 4.760 | 4.760 | 4.760 | 0 |
| | Vorteilsliste | 592 | 652 | 653 | −1 |
| | CTA-Banner | 720 | 720 | 720 | 0 |
| | Footer | 693 | 693 | 665 | +28 |
| | **Gesamt** | **8.279** | **8.612** | **8.581** | **+31** |

### Gesamthöhen gegen die gemeldeten orig-jina-Werte (`diff-v3.md`)

| Seite | 390 vorher | 390 nachher | 390 orig | Δ nachher | 1440 vorher | 1440 nachher | 1440 orig | Δ nachher |
|---|---|---|---|---|---|---|---|---|
| apotheken | 13.067 (−106) | **13.183** | 13.173 | **+10** | 8.880 (−46) | **8.910** | 8.926 | **−16** |
| zahnaerzte | 12.916 (−585) | **13.511** | 13.501 | **+10** | 8.585 (−341) | **8.910** | 8.926 | **−16** |
| fachhandel | 12.810 (−571) | **13.403** | 13.381 | **+22** | 8.481 (−445) | **8.910** | 8.926 | **−16** |
| bildungseinrichtungen | 12.307 (−316) | **12.631** | 12.623 | **+8** | 8.279 (−347) | **8.612** | 8.626 | **−14** |

**Alle acht gemeldeten Differenzen liegen jetzt bei ≤ 22 px (vorher 46–585 px).** Die restlichen ~45 px gegen orig-jina sind die konstante Mirror-Kalibrierung, nicht POC-codiert.

Kontrolle der übrigen 12 Branchen-Detailseiten (390/1440, ohne Einzel-Mirror): vorher −90…−165 (390) / −16…−139 (1440) → nachher −6…+81 (390) / −16…+29 (1440); keine Seite ist schlechter als vorher. `/branchen/` (Hub) unverändert 8.230 / 3.902.

## 3. Ursachen und Umsetzung

| Datei | Änderung | Wirkung |
|---|---|---|
| `src/seed/import-all.ts` | `applyHeroOverride`: `soloHeadingRemoved` überspringt einen Heading-Block, der Teil der InfoBox-Karte ist (heading + heading h2 + richText). Vorher löschte es auf zahnaerzte/fachhandel (und fitnessstudios) das Karten-Label „Zahnarztpraxen"/„Fachhandel" (gleicher Text wie die Hero-H1), wodurch `groupBlocks` die InfoBox nicht erkannte und „Warum" + Karte + erstes Feature zu einer Split-Sektion verschmolz. | zahnaerzte 390 +505, 1440 +538; fachhandel 390 +434+… |
| `src/components/blocks/groupBlocks.ts` | InfoBox-Hinweis-Erkennung `/^Mit OMlocal! kannst Du/i` → `/^Mit OMlocal!/i` (12 Seiten sagen „Mit OMlocal! profitierst Du von...", z. B. bildungseinrichtungen, automobilhandel, hotels). | bildung 390 +143 (Karte), −72 (Split ohne Fehl-Inhalt) |
| `src/app/(frontend)/globals.css` | Branchen-Detail ohne Logo-Leiste (bildungseinrichtungen): `hero + heading` margin-top 110, `hero + heading + richText` margin-bottom 60 (wie die bestehenden logoStrip-Regeln). Mobil: `richText` nach „Warum"-H2 margin-bottom 74 statt 60 (14 px p-Rand des Originals). Alles `main[data-page-type='branchen']`. | bildung 390 +164, 1440 +164; „Warum"-Absatz −14 |
| `src/components/blocks/Hero.module.css` | Mobil (`≤767`), nur `main[data-page-type='branchen'] .hero.withSub`: Padding 80 statt 60 (Original 80/80). | Hero 761→778 (−13 statt −30) |
| `src/components/blocks/SplitSection.module.css` | Mobil (`≤767`), nur branchen: `richText`-Absatz im Split `margin-bottom: 34px` (Original 14,4 px p-Rand + 20 px Widget-Abstand; nur `:has(p)` – der leere richText-Block im ersten Split bleibt bei 20); Badge 58 statt 60 px. | 7 Splits **exakt** je Seite (+84 mobil; desktop unverändert 680) |
| `src/components/blocks/IconBoxGrid.module.css` | Branchen-Vorteilsliste Desktop (`≥768`): `.inner` max-width 1030 px zentriert (Original-Container x 205, w 1030). Auf 1400 px brachen die Absätze kürzer um. | Vorteilsliste 1440 +29/+60, **exakt** (−1) |

Bewusst nicht angefasst (Restposten, belegt):
- **Footer** (global, außerhalb `main`): mobil +70 px (Spalten 970 vs. 943, Bottom-Bar 222 vs. 194, Top-Bereich 274 vs. 258), Desktop +28 px. Betrifft alle Seiten; eigener Lane-Scope.
- **Hero Desktop +19 px** (Padding 150/150 statt 150/0 + 30 Margin) und **„Warum"-Absatz Desktop −14 px** (fehlender p-Rand, mobil gefixt).
- **Logo-Leiste Desktop −2 px** (298 vs. 300).

## 4. Sichtprüfung

Screenshots `_context/parity/branchenmob/shots/after-{apotheken,zahnaerzte,fachhandel,bildungseinrichtungen}-{390,1440}.png` (Playwright full page, nach finalem Build). Vision-Check (apotheken 390 InfoBox + erster Split; zahnaerzte 1440 Hero/Logo/Warum/InfoBox/Split): Karte mit rotem Label, Titel, Absatz, zentriertem Hinweis + Pfeil; Badge rot 58 px, Label/Titel/Absatz/Button/Image; Desktop zweispaltiger Split, alles ohne Überlauf oder Versatz. Hinweis: Im Desktop-Screenshot liegt das Consent-Overlay über dem Header (bestehendes Verhalten, nicht Teil dieses Lanes).

## 5. Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-branchenmob
npm run seed:all && npm run seed:globals && npm run seed:redirects
rm -rf .next && npm run build          # EXIT 0
npm run start -- -p 3211 -H 127.0.0.1
# Original-Mirror: python -m http.server 8776 --bind 127.0.0.1  (in _context/parity/branchenmob/orig_mirror)
python _context/parity/branchenmob/measure_orig2.py   # Mirror
python _context/parity/branchenmob/measure_poc.py poc_after_final.json
python _context/parity/branchenmob/sections_table.py  # Sektionstabelle
```
Hinweis: `.next/cache` (unstable_cache für Globals) muss nach `seed:globals` geleert werden (`rm -rf .next`), sonst rendert der Build Footer/Header ohne Globals-Daten (Footer 469 statt 1.466 px). `seed:all` allein seeded keine Globals.
