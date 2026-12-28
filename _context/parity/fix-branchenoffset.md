# Fix: Branchen-Detailseiten – gemeinsamer Template-Versatz

**Branch** `fix/branchenoffset`, Basis `0afb17c`. Beleg: `diff-v5.md` (16 `branchen-*` bei 16,2–18,4; Desktop −31, Mobil −26).
Messung: orig-Mirror (`branchenmob/orig_mirror` + CSS aus `omlocal-cms-poc-branchenmob`, Elementor-DOM) und orig-jina (v5-Shots), POC `next start :3311`, Playwright Chromium 1255.

## Ursachen (Sektion für Sektion, apotheken/zahnaerzte/fachhandel identisch)

Schlechteste Sektion laut v5-Bändern: die 7 Feature-Splits (y ≈ 2100–6850, Bänder 40–60 %).

| # | Sektion | Original | POC vorher | Wirkung |
|---|---|---|---|---|
| 1 | Mobil: alle 7 Feature-Splits | Bildspalte (316) **über** dem Text | Text über dem Bild (globale Regel „Bild immer unter Text“) | jede Feature-Zeile −316 px versetzt → Hauptursache der schlechten Mobil-Bänder |
| 2 | Desktop: „Warum lokales …“ → Info-Box | Absatz 1367–1487 + 14,4 p-Rand + 10 + 50 = **74 px** | 60 px | ab Info-Box alles −12 px (inkl. Footer) |
| 3 | Desktop: Feature-Textspalte | Icon 58, Absatz + 14,4 p-Rand → Spalte 380 px | Badge 60, kein p-Rand → 368 px | Text je Split +6…9 px zu tief |
| 4 | Desktop: Split-Raster | Sektion 60/60, kein Gap, Spalten 710 mit Padding 10/25 → Text 675, Bild 675×540 | Padding 72, Gap 60 → Text 670, Bild 670×536 | einzelne Absätze 1 Zeile länger (−14/−20 px Zeilen), Bild 4 px versetzt |

Footer-Höhe und CTA-Bild sind nicht Teil des Templates: orig-jina lädt das CTA-Bild nicht (Karte ~38 px kürzer) → die jina-Gesamthöhe ist dort künstlich.

## Änderungen (nur `main[data-page-slug^='branchen/']`, Hub `/branchen/` unberührt)
- `src/components/blocks/SplitSection.module.css`
  - mobil: `.media { order: 0 }` (Bild zuerst)
  - Desktop ≥768: Absatz-Rand 34 px, Badge 58 px, `.feature` Padding 60/0, `.inner` gap 0 / Padding 0, Spalten-Padding 10/25 je Bildseite
- `src/app/(frontend)/globals.css`: Desktop ≥768 „Warum …“-Absatz `margin-bottom: 74px` (mobil war schon 74)

## Verifikation
tsc 0 · `next build --webpack` EXIT 0 · seed:all 44/44 (failed 0) · `next start -p 3311`.

**Überschriften-Δy gegen orig-Mirror** (H1…CTA-H2, 16 Werte; `compare_headings.py`):

| Seite | vorher | nachher |
|---|---|---|
| apotheken 1440 | 2,2,2,**−12,−5…−6,−14×5** | 2,2,2,2,1,1,1,1,0,0,0,0,0,0,0,0 |
| zahnaerzte 1440 | …,−12,**−20**,−5…,−14 | 2,2,2,2,1,1,1,1,0…0 |
| fachhandel 1440 | …,−12,−5,**−20**,…,−14 | 2,2,2,2,1,1,1,1,0…0 |
| apotheken/zahnaerzte/fachhandel 390 | 0,0,1,1,**−316…−318**,−3,−4 | 0,0,1,1,0,0,−1,−1,−1,−2,−2,−3,−3,−3,−3,−4 |

Split-Probe (`probe_split.py`, apotheken 1440 Split 1): Bild O 2153/540/x745/675 · P 2154/540/x745/675; Button O 2553 · P 2554; Spalte 710 = 710. Footer-y 1440: Orig 8216, vorher 8202, **nachher 8216** (alle 3 Seiten).

**Gesamthöhen** (POC / orig-jina):

| Seite | 1440 vorher → nachher (Orig) | 390 vorher → nachher (Orig) |
|---|---|---|
| apotheken | 8895 → 8909 (8926): −31 → **−17** | 13147 → 13147 (13173) |
| zahnaerzte | 8895 → 8909 (8926): −31 → **−17** | 13475 → 13475 (13501) |
| fachhandel | 8895 → 8909 (8926): −31 → **−17** | 13355 → 13355 (13381) |
| steuerberater | 8975 → 8989 (9006): −31 → −17 | 13669 unverändert (+38, andere Ursache) |
| hotels | 8826 → 8840 (8812): +14 → **+28** | 13488 unverändert |
| Kontrolle /branchen/ | 3892 = 3892 | 8182 = 8182 |
| Kontrolle /features/local-ads/ | 5237 = 5237 | 8641 = 8641 |

Hotels Desktop: Inhalt ist nach dem Fix bis zum Footer deckungsgleich (Shift 0/±1 px in allen 200-px-Fenstern); das +28 entsteht erst im CTA-/Footer-Bereich (jina-Shot ohne CTA-Bild). Vorher war es durch den −12/−14-Versatz verdeckt. Grenze ±22 nur dort überschritten, siehe Rest.

**Pixel gegen orig-jina** (`jina_check.py`, Bandmittel % abweichender Pixel, gleiche Methode vorher/nachher, Consent weggeklickt; nicht der offizielle Score):

| Seite | Desktop v5 → neu | Mobil v5 → neu |
|---|---|---|
| apotheken | 21,15 → 19,12 | 22,08 → 19,43 |
| zahnaerzte | 20,71 → 17,56 | 22,23 → 19,44 |
| fachhandel | 20,23 → 17,83 | 22,10 → 19,45 |
| steuerberater | 21,60 → 19,09 | 25,06 → 25,18 |
| hotels | 20,74 → 17,37 | 21,91 → 19,20 |

## Rest
- Der Rest der Bänder in der Feature-Zone kommt von orig-jina selbst (Bilder dort lazy und nicht geladen → leere Flächen) – mit CSS nicht zu beheben.
- hotels 1440 +28 / steuerberater 390 +38: Ursache liegt außerhalb der Splits (CTA/Footer bzw. Textumbruch), nicht untersucht.
- Button-Breite 226 vs. 216 (Icon-Abstand) unverändert, ohne Wirkung auf die Höhe.

Skripte: `branchenoffset/` (`measure_poc.py`, `compare_headings.py`, `probe_split.py`, `probe_warum.py`, `controls.py`, `jina_check.py`, `rebuild_measure.sh`), Rohdaten `before.json`, `after.json`, `probe_after.json`, `controls_after.json`.
