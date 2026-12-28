# Fix: Globale Sektionsmasse (1:1-Feinschliff nach fix/mobilhoehe)

**Stand:** 2026-12-28 · Worktree `omlocal-cms-poc-globalmasse`, Branch `fix/globalmasse`, Basis `02fc23d`
**Vorgabe:** `parity/diff-v2.md` (Restursachen) + `parity/fix-mobilhoehe.md` §5 (was noch fehlt).
**Verifikation:** `npm run build` EXIT 0 (Next 16.3.3) · `npm run seed:all` 44/44, 0 failed · `next start -p 3211` · Playwright Chromium 1255, 1440×900 + 390×844.

---

## 1. Messgrundlage (Original)

Original ist vom Host nicht erreichbar (TCP-Block), deshalb lokaler Mirror:

1. **Original-HTML**: `original-snapshot/html/*.html` (branchen__apotheken, services__local-seo, features__local-ads) bzw. `parity/breakpoints/orig_mirror/*.html` (branchen, home)
2. **Original-CSS-Bundle** der jeweiligen Seite per r.jina.ai (z. B. `3e1ab514…css` für /branchen/apotheken/, `92719d32…css` für /services/local-seo/, `e74da2f8…css` für /branchen/)
3. Bilder der Snapshot-Seiten über den im HTML bereits verwendeten imgproxy-Host (`coolify-host-0.omx.services`) geladen; **Original-Webfont „hk grotesk"** (Hanken Grotesk Variable, aus dem POC-Build) per Shim eingebunden – ohne ihn brach der Textumbruch abweichend.
4. Playwright-DOM-Messung bei 1440 und 390.

**Kalibrierung:** Mirror-`scrollHeight /branchen/apotheken/` = 13.128 (390) / 8.913 (1440) gegen orig-jina-Screenshot 13.173 / 8.926 (−45 / −13 px). Die 7 Zickzack-Splits messen 924/924/1012/924/922/952/982 = 6.640 – identisch zu `fix-mobilhoehe.md`. Kartenraster /branchen/: 3 Spalten, 16 Karten, gap 30, Karte 453×342, Bild 280 hoch (bei 1920/1440/1280/1024/768/480/390 geprüft: Spalten 3/3/3/2/2/1/1).

Werkzeuge und Rohdaten: `_context/parity/globalmasse/` (`measure_orig.py`, `orig_measure.json`, `verify_poc.py`, `poc_after.json`, `dump_tree.py`, `orig_mirror/`).

### Gemessene Original-Masse

**/branchen/ Kartenraster** (identisch 1440 und 390, nur Spaltenzahl wechselt):

| Merkmal | Original |
|---|---|
| Sektion | weiss (kein graues Band), Padding **80 oben/unten**, 10 px Seitenrand, kein Abstand zur Folgesektion |
| Raster | max. 1420 px, gap **30**; 3 Spalten (>1024), 2 (≤1024), 1 (≤767) |
| Karte | **453×342** (mobil 370×342), Rahmen **1 px #292929**, Radius **20**, Schatten `0 0 10px -5px`, Hover `0 0 10px 0`, weiss |
| Bild | **280 px hoch** (fest), object-fit cover, Radius `20 20 0 0` |
| Titelzeile | Padding **20/30**, Höhe 60 | 
| Titel | **20/20**, 600, #292929, linksbündig, ohne Unterstreichung |

**/branchen/apotheken/ Intro + InfoBox + CTA:**

| Abschnitt | Original 390 | Original 1440 |
|---|---|---|
| graue Logo-Leiste | Padding 50/10, gap 20, H2 25/25, 2 Spalten à 175 (Zelle 10 Padding, Logo 155×101, C&A 130×71), Reihenabstand 20 → **572** | Padding 50/50, H2 30/30, Logos 200×130 → **300** |
| „Warum …"-Band | Padding 60 oben / 50 unten + Wrapper margin-top 40 + Padding 10 = **110 bis H2**; H2→Absatz 20; Absatz→Info-Box 10+50 = **60**; H2 32/32 → **722** | dito (H2 einzeilig 32) → **356** |
| InfoBox-Karte | Karte 370, Padding **30**, gap 20; Label **20/20 600 rot**, Titel **32/32**, Absatz **20/30** (p margin-bottom 14.4), Hinweis-Block Padding 10 / gap 5 / Hinweis **20/20 600** / Pfeil **50×50** (Wrapper 58); Sektion **padding-bottom 140** → **799** | Karte 1030, Padding 30 → **521** |
| CTA-Banner | Band-Padding **60/60**, Karte 370, Bild-Slot **200** oben, Innen-Padding **37**, Titel 25/30 mb 15, Text 20/30 mb 35, Button **20/20** 500 (15/30 → 54) → **888** | Band 60/60, Karte 1420 (60 %/40 %), **min-height 600**, Padding **71/142** → **720** |

**H2-Breite:** Original-Abschnitts-H2 hat `max-width: none` (1400 px, einzeilig); POC lief mit `62ch` zweizeilig (diff-v2 §Muster (c)).

## 2. Ursachen und Umsetzung

| Datei | Änderung |
|---|---|
| `src/components/blocks/CardGrid.module.css` | `.branchen`: weisse Sektion, Padding 80/10, kein Margin; `.branchen .grid` gap 30; Karte 1 px Rahmen #292929, Radius 20, Schatten (+Hover), `.img` height 280 / Radius oben 20, `.caption` Flex + Padding 20/30 linksbündig, Titel 20/20 600 ohne Border. 1024er-Padding-Override entfernt. |
| `src/components/blocks/LogoStrip.module.css` | Mobil: Padding 50/10, gap 20, 2-Spalten-Raster (gap 20/0), Zelle 10 Padding, Logo 101 px hoch (C&A 71), statt 3 Spalten/16 px/56 px. |
| `src/components/blocks/Heading.module.css` | `.h2` max-width 62ch → **none** (volle Containerbreite wie Original). |
| `src/components/blocks/InfoBox.module.css` + `InfoBox.tsx` | `cardSection` ohne Desktop-Margin 110/190, dafür padding-bottom 140; Karte Flex-Column gap 20 + Padding 30 (statt 27/31/39); Label 20/20 600 (statt 18/400 + 13 px Einzug); Titel 32/32 (statt 30/36 bzw. mobil 24/30); Absatz 20/30 mit 14.4 margin (Body in `<div class=body>`, damit der Selektor nicht den Hinweis trifft); Hinweis 20/20 600, Block Padding 10 / gap 5, Pfeil 50 px (Wrapper 58). Mobil-Overrides der Karte entfernt (Original ist in beiden Viewports gleich). |
| `src/components/blocks/CtaBanner.module.css` | Band-Padding 40 → **60**; `cardWrap` max-width `--om-container + 2·--om-pad` (Karte 1420 statt 1400); Spalten 1.45fr/1fr → **3fr/2fr** (60/40 = 852/568); `min-height: 600px`; Innen-Padding 71/142; Button 20/20 (54 px) statt 18 mobil; btnRow margin-top 35. Mobil: Band-Padding 60, Innen-Padding **37**, Bild-Slot (`media`/`mediaEmpty`) **200 px hoch über dem Text** (Original: `mobile-layout-image-above`; ohne importiertes Bild bleibt die 200-px-Fläche in Bandfarbe wie im orig-jina-Referenzbild). |
| `src/app/(frontend)/globals.css` | Branchen-Detailseiten: `logoStrip` margin-bottom 0; Heading direkt nach `logoStrip` margin-top **110**; folgender `richText` margin-bottom **60**. (Nur `main[data-page-type='branchen']`, gezielt über die Blockfolge.) |

Bewusst nicht angefasst: `SplitSection` (Rest −12 px je Split: Badge 60 statt 58 + fehlender 14.4-px-Absatzrand), `Hero` mobil (Padding 60 statt 80 → −30), Footer-Interieurabstände (+70 mobil), CTA-Bilddaten (Backlog P-06), graue Logo-Leiste der Feature-Seiten (abweichender Umfang im Original).

## 3. Vorher / Nachher (Playwright, `next start -p 3211`)

Höhen in px; „vorher" = Stand `02fc23d` (fix/mobilhoehe), „Original" = orig-jina-Referenz aus `diff-v2.md` (in Klammern Mirror-Wert).

| Seite | Viewport | vorher | nachher | Original | Δ nachher |
|---|---|---|---|---|---|
| `/` | 1440 | 9.560 | **9.923** | 9.863 | +60 |
| `/` | 390 | 10.766 | **13.334** | 14.886 | −1.552 |
| `/branchen/` | 1440 | 4.190 | **3.902** | 3.907 | −5 |
| `/branchen/` | 390 | 7.755 | **8.230** | 8.205 | +25 |
| `/branchen/apotheken/` | 1440 | 8.750 | **8.880** | 8.926 (8.913) | −46 |
| `/branchen/apotheken/` | 390 | 12.119 | **13.067** | 13.173 (13.128) | −106 |
| `/features/local-ads/` | 1440 | 5.112 | **5.237** | 5.245 | −8 |
| `/features/local-ads/` | 390 | 7.685 | **8.297** | 8.676 | −379 |
| `/services/local-seo/` | 1440 | 5.425 | **5.580** | 4.915 | +665 (vorher +510) |
| `/services/local-seo/` | 390 | 8.381 | **8.933** | 9.044 | −111 |

### Sektionsmasse (nachher = Original)

| Block | Seite/Viewport | POC nachher | Original |
|---|---|---|---|
| graue Logo-Leiste | apotheken 390 / 1440 | 573 / 298 | 572 / 300 |
| „Warum …" + Absatz (`heading` mt 110 + `richText` mb 60) | apotheken 390 | 1544→2082 | 1573→2142 (relativ identisch) |
| InfoBox-Karte (card) | apotheken 390 / 1440 | 799 / 521 | 799 / 521 |
| CTA-Banner | apotheken 390 / 1440 | 888 / 720 | 888 / 720 |
| CTA-Banner | local-ads 390 / local-seo 390 | 948 / 858 | 948 / 858 |
| CTA-Banner | local-ads 1440 / local-seo 1440 | 720 / 720 | 720 / 720 |

### /branchen/ Kartenmasse (nachher = Original)

| Merkmal | POC 1440 | POC 390 | Original |
|---|---|---|---|
| Sektion | 2362 px, Padding 80/10, bg #fff | 6082 px, Padding 80/10 | 2362 / 6082 |
| Raster | 1420 px, 3 Spalten, gap 30 | 370 px, 1 Spalte, gap 30 | identisch |
| Karten | 16 × 453×342 | 16 × 370×342 | 16, 453/370×342 |
| Bild | 451×280, Radius 20 20 0 0, cover | 368×280 | 280 hoch |
| Titelzeile | 60 px, Padding 20/30 | 60 px | 60 |
| Titel | 20/20, 600, #292929, linksbündig | identisch | identisch |

Sichtprüfung `shot_branchen_1440_grid.png`: 3 Spalten, weisse Sektion, Karten mit 1-px-Rahmen/Radius, Bild oben, Titel linksbündig.

## 4. Restposten (nicht in diesem Scope, belegt)

- **Mobil weiter zu kurz:** `/` −1.552, `/features/local-ads/` −379 (dort ist die graue Logo-Leiste im Original 1.422 px hoch statt 573 – anderer Inhalt/Umfang), `/branchen/apotheken/` −106 (Hero −30, Absatzrand −14, Splits −84, Footer +70).
- **Desktop `/services/local-seo/` +665:** CTA-Banner ist jetzt exakt (720); der Überschuss sitzt in den Sektionen davor (u. a. Split „Vorteile der Local SEO…" 837 vs. 639), war schon vorher vorhanden (+510) und ist durch die korrekte CTA-Höhe sichtbar geworden.
- **CTA-Bildspalten fehlen** (Backlog P-06, Daten): POC rendert den leeren 200-px-/600-px-Slot; Desktop-Fläche grau statt Foto.
- **Footer-Interieur** (Spalten/Bottom) ±30–70 px.

## 5. Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-globalmasse
npm run build && npm run seed:all
npm run start -- -p 3211 -H 127.0.0.1
# Original-Mirror: python -m http.server 8766 --bind 127.0.0.1  (in _context/parity/globalmasse/orig_mirror)
# Messung: python _context/parity/globalmasse/verify_poc.py  (POC) / measure_orig.py (Original)
```
