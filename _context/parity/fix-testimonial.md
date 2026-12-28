# Fix: Startseite Desktop – Testimonial-Sektion („Erstklassige Referenzen“)

**Stand:** 2026-12-28 · Worktree `omlocal-cms-poc-testimonial`, Branch `fix/testimonial`, Basis `1d072f6`
**Beleg:** `validate-7af4849.md` / `fix-homedesk.md`: `/` bei 1440 = 9.532 px, Original 9.863 (orig-jina) → −331; Rest liegt in der Testimonial-Sektion.
**Verifikation:** `tsc --noEmit` EXIT 0 · `next build --webpack` EXIT 0 · `seed:all` imported 44 / failed 0 (`IMPORT_ALL_OK`) · `next start -p 3473` · Playwright Chromium 1255, 1440×900 + 390×844.

## 1. Original (orig-Mirror 1440, `probe_testimonial.py` / `probe_testimonial_detail.py`)

Sektion `a8c7ee0`: y 8228, **Höhe 1015** = Überschrift-Widget 128 (80 Vorlauf + Titel 48, 32/38,4 500) + 20 gap
+ Testimonial-Widget 787 (Karte `margin 40 0` + 707) + 80 Padding unten.

| Element | Original |
|---|---|
| Spalten | 3 × 473 px (x 10/483/957), Karte `padding 0 40` → Textspalte 393 |
| Avatar | Slot 120×120, rund (50 %), direkt oben (kein Abstand) |
| Titel | 24/36 600 `#292929`, `margin 25 0 15` |
| Zitat | 20/30 zentriert, Absatz + 14 px |
| Name / Rolle | 21/25,2 600 (+20) · 18/21,6 500 (+10), `#212121` |
| Nachlauf | 90 px unter der Rolle (Feld des absolut positionierten unteren Zitat-Icons), Karten gleich hoch (707 = längstes Zitat) |

orig-jina `home.png` (Crop y 8000–9300) bestätigt: Sektion 8230 → Footer ~9155, Titel ~8581; die Avatare sind im jina-Render nicht geladen (Leerband), die Zitat-Icons sind dort nicht sichtbar → keine Icons nachgebaut.

## 2. Ursache (POC vorher, 1440)

Für Desktop gab es keine Start-Regel; die Werte aus fix/homemobil galten nur ≤ 767 px. Vorher: Überschrift ohne Vorlauf (32 px hoch), Grid-Gap 40 (Spalte 440, Text 360), Titel 24/31,2 700 ohne 25er-Abstand, Avatar +20, kein Karten-Rand 40/40, kein Nachlauf, Sektion 593 + 20 → **Band 645 px statt 1015**.

## 3. Umsetzung

`src/app/(frontend)/globals.css`: ein neuer Block `@media (min-width: 1025px)`, nur für `main[data-page-type='start']`:
Überschrift vor der Testimonial-Gruppe (80 oben / 20 unten, 32/38,4 500, min-height 48), Sektion `padding 0 0 80`, Grid-Gap 0 / `grid-auto-rows: auto`,
li `margin 40 0`, figure `padding 0 40 90`, Avatar ohne Abstand, Titel 24/36 600 (25/15), Absatz +14, Name +20, Rolle +10.
Keine Komponenten- oder Datenänderung. ≤ 1024 px (Tablet/Mobil) unverändert.

## 4. Messung nachher (`measure_testimonial.py`, Daten `testimonial-after.json`)

| Messwert | vorher | nachher | Original |
|---|---|---|---|
| Testimonial-Sektion 1440 (Überschrift-Vorlauf bis Padding-Ende) | 645 | **1015** | 1015 |
| Karten 1440 (x / Breite / Höhe) | 20,500,980 / 440 / 593 | **10,483,957 / 473 / 707** | 10,483,957 / 473 / 707 |
| Textspalte / Avatar | 360 / 120 (+20) | **393 / 120 (+0)** | 393 / 120 |
| `/` Gesamthöhe 1440 | 9.532 | **9.862** | 9.863 (orig-jina) |
| `/` Gesamthöhe 390 | 14.766 | **14.766** (unverändert) | 14.886 |
| Overflow 1440 / 390 | 0 / 0 | 0 / 0 | – |

Restabweichung 390 (−120) stammt nicht aus dieser Lane (siehe fix-homedesk).

## 5. Screenshots / Vision

`shots-testimonial/`: `orig-mirror-1440.png`, `orig-jina-crop.png`, `poc-testimonial-1440.png` (Sektions-Clip), `poc-testimonial-1440-loaded.png` (Avatare geladen), `poc-testimonial-390.png`.
Vision: Überschrift links, „Referenzen“ rot; 3 gleich breite Spalten, Inhalt zentriert, runde unverzerrte Avatare, keine Überlappung/Abschneidung; Spaltenböden wie im Original ungleich (top-aligned). Das Cookie-Modal im Loaded-Shot ist der Consent-Dialog des Testlaufs, kein Layoutfehler.
