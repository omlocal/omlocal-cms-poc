# Fix: Features-Hub mobil + /features/local-pages/ mobil (Regressionen aus diff-v4)

**Stand:** 2026-12-28 · Worktree `omlocal-cms-poc-featureshub`, Branch `fix/featureshub`, Basis `1d072f6` (Tip fix/integration)
**Vorgabe:** `parity/diff-v4.md` — mobil `/features/` 4974 statt 4857 (+14,63), `/features/local-pages/` 8242 statt 7421 (+5,61).
**Verifikation:** `tsc --noEmit` **0** · `next build --webpack` **EXIT 0** · `seed:all` **44/44** (failed 0) · `next start` · Playwright Chromium 1255, 1440×900 + 390×844.

## 1. Messung

### /features/ (Hub) — Original-Mirror
`featureshub/prep_mirror.py` (Snapshot-HTML + live CSS-Bundle `67e05bb5…css`, identischer Hash wie heute auf omlocal.de) und `featureshub/probe_orig_cards.py`:

| | Original 390 | POC vorher 390 |
|---|---|---|
| Karte (Loop-Item) | **370×342** (1 + Bild 280 + Titelzeile 60 + 1) | 370×**362** |
| Raster-gap | 30 | 30 |
| 1. Karte y | 762 | 762 |
| Rasterende | 3336 | 3476 |

Ursache: `CardGrid.module.css` setzt mobil `.branchen .card { height: 362px }` (gilt fuer /use-cases/, /branchen/, /features/); der Hub hat im Original 342 → 7 × 20 = **+140 px**. Desktop (453×342) war bereits korrekt.

### /features/local-pages/ — orig-jina-Referenz (`mobil/features__local-pages.png`, 7421)
Anker aus Bandanalyse (`featureshub/bands.py`) + Sichtpruefung; Original-Live-CSS ist fuer diese Seite defekt (22 Elementor-IDs fehlen, s. `fix-featuresmob.md` §5): weisse Sektionen ohne Band-Padding, Vorteile ohne graues Band, Fazit als helle Karte ohne Bild.

| Anker | Original | POC vorher | Ursache vorher |
|---|---|---|---|
| „Was sind …"-H2 | 1551 | 1652 | InfoBox 80/80 Padding mobil |
| „Warum …"-H2 | 2044 | 2274 | + Split-Padding 70 oben |
| „Wie …"-H2 | 4037 | 4547 | Akkordeon-Band 60/60 + Wie-Abstand 140 (Original 32) |
| Fazit-Start | 5355 | 5846 | |
| Footer-Start | 5980 | 6824 | Fazit 978 (Bild 200 + 60/60) statt 625 |

## 2. Aenderungen

| Datei | Aenderung |
|---|---|
| `src/components/blocks/CardGrid.module.css` | mobil `main[data-page-type='features'][data-page-slug='features'] .branchen .card { height: 342px }` — nur der Features-Hub; /use-cases/ und /branchen/ behalten 362. |
| `src/app/(frontend)/globals.css` | neuer Block am Ende, `@media (max-width: 767px)`, nur `main[data-page-slug='features/local-pages']`: InfoBox ohne vertikales Padding; erster Split `.inner` 10/20; Akkordeon-Sektion ohne Band/Padding; Wie-Ueberschrift 32 px; Fazit-Karte Inset 10, kein Bild, Padding 33/25/46, Button-Abstand 12. |

Desktop ist durch beide Regeln nicht betroffen (nur ≤767 px).

## 3. Ergebnis (Playwright, `next start`, Gesamthoehe px)

| Seite | Ziel | vorher 1440 | nachher 1440 | vorher 390 | nachher 390 | Δ Ziel 390 |
|---|---|---|---|---|---|---|
| `/features/` | 4857 | 2776 | **2776** | 4974 | **4834** | −23 |
| `/features/local-pages/` | 7421 | 4949 | **4949** | 8242 | **7426** | **+5** |
| `/use-cases/` | 4190 | 2404 | 2404 | 4190 | **4190** | 0 |
| `/branchen/apotheken/` | 13132 | 8895 | 8895 | 13147 | **13147** | +15 (unveraendert ggü. Basis) |
| `/branchen/` (andere Lane) | 8205 | 3892 | 3892 | 8502 | 8502 | unveraendert |

local-pages-Anker nachher (390): Was-H2 1572 (+21), Warum-H2 2064 (+20), Vorteile-H2 3023 (−243), Wie-H2 4069 (+32), Fazit 5368 (+13), Footer 6008 (+28).

## 4. Restposten
- **/features/ −23 mobil:** Kartenraster ist jetzt pixelgleich zum Mirror (Rasterende 3336 = 3336); der Mirror selbst misst 4812, orig-jina 4857 — die Restdifferenz liegt im Footer/Referenz-Capture, nicht im Kartenstapel. Bewusst nicht kompensiert.
- **local-pages Vorteile-H2 −243:** strukturell — im Original stehen **beide** Seitenaufbau-Bilder (297 + 223) im „Warum"-Split, im POC steht das zweite (223) in der Bildspalte der Akkordeon-Sektion. Gesamthoehe und alle anderen Anker passen; Umbau erfordert Content-/Seed-Aenderung (nicht CSS).
- Fazit-Button im Original weiss/umrandet, POC dunkel — unveraendert.
- `/branchen/apotheken/` 13147 vs 13132 ist der Basisstand (nicht durch diese Lane verursacht).

## 5. Reproduktion
```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-featureshub
npx tsc --noEmit && npx next build --webpack && npm run seed:all
npx next start -p 3342 -H 127.0.0.1
python _context/parity/featureshub/measure.py 3342 after.json      # 5 Seiten × 1440/390
PORT=3342 python _context/parity/featureshub/tune_lp.py -          # local-pages-Anker vs. orig-jina
python _context/parity/featureshub/prep_mirror.py && python _context/parity/featureshub/probe_orig_cards.py  # Original-Hub (CSS-Bundle vorher per curl nach orig_mirror/css/hub.css)
```
