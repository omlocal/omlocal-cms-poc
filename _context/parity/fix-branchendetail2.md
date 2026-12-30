# fix/branchendetail2 – Branchen-Detailseiten (Cluster G)

Basis abbc711. Referenz: omlocal.de live. POC: lokal `next start -p 3509` (Build dieses Branches); „vorher“ = cms-poc.omlocal.de live (Stand abbc711).

## Befunde (live nachgemessen, nicht aus dem Report übernommen)

| # | Behauptung | Messung Original vs. POC (vorher) | Ergebnis |
|---|---|---|---|
| 1 | h1 1440 x 288→0/20, dy≈−259 | Orig 288,339 425x56 – POC 288,340 422x56 (apotheken), Hotels 288,289 vs 288,290 | **nicht bestätigt**, kein Fix. Echte Abweichung im selben Block: **Vorteils-H2** orig x205 w1030 → POC x20 w1400 → gefixt |
| 2 | 9–19 ZUSATZ-Elemente | alle Einträge einzeln geprüft: Hero-Untertitel, InfoBox-Label, „Mit OMlocal! kannst Du…“, CTA-Text sind im Original vorhanden (gleiche Box), aber als `div` statt `p` → domgap paart nach Tag. CTA-Bild = Original `div.elementor-cta__bg` (Hintergrund) vs. POC `img`. Footer „News- & Angebots­kommunikation“ (Soft-Hyphen) / „Mit ♥ im Pott“ (Original-Herz ist SVG) = Textabweichung, gepaart mit gleichem FEHLT. Hotels 1440 +10: Nav-Items, weil das Original die Nav dort bei y=252 misst (Mega-Menü/Banner-Effekt) | **Mess-Artefakte, keine Doppel-/Leer-/Karussell-Elemente** – nichts zu entfernen |
| 3 | Mobil Liste zentriert, Bullets dunkelgrau | Orig 390: Icon-Box zentriert (Icon x170, Titel/Absatz text-align center); POC linksbündig. Haken: **beide rot** rgb(229,8,18) – Orig hat keine dunkelgrauen Bullets/keine `li` | Alignment **bestätigt → gefixt**; Bulletfarbe **nicht bestätigt** |
| 4 | Feature-Bilder ~15px + Schatten | Orig: img border-radius **20px**, drop-shadow 0 0 5px rgba(0,0,0,.5) am Wrapper; POC: 0px + gleicher drop-shadow | Radius **bestätigt → 20px**; Schatten war schon da |

## Änderungen (nur `main[data-page-type='branchen']`)
- `globals.css`: Vorteils-H2 (Heading direkt vor IconBoxGrid-checklist) ≥768px max-width 1030, zentriert.
- `IconBoxGrid.module.css`: ≤767px `.checkItem` justify-items/text-align center.
- `SplitSection.module.css`: `.img` border-radius 20px.

## Verifikation
- `tsc --noEmit` 0; `next build --webpack` EXIT 0 (sauberer `.next`); seed:all 44/44 (pagesImported 44, failed 0), seed:globals, seed:redirects OK.
- `verify.py` (Playwright Chrome, 1440+390; apotheken, zahnaerzte, fachhandel, hotels + gastronomie, fitnessstudios, steuerberater, spa-und-beauty-services, autowerkstaetten): h1-Box (±4px), Vorteils-H2 x/w, Listen-text-align + Icon-x + Icon-Farbe, Bild-Radius + Schatten → **18/18 POC == Original** (`verify-nachher.txt`).
- domgap (4 Basisseiten × 2 Breiten), vorher → nachher: FEHLT 32→32, ZUSATZ 86→86, GEOMETRIE 317→313, STIL 500→500. (ZUSATZ unverändert = Artefakte s. o.; Radius-STIL bleibt gezählt, weil domgap im selben Eintrag fontSize 20→16 des img meldet; text-align ist nicht im domgap-Stilset.)
- Regression /branchen/ + /features/local-ads/ (1440+390), live-POC vs. lokal: identisch (FEHLT 62, ZUSATZ 58, GEOMETRIE 211, STIL 246).
- Sichtvergleich `shot-*-{orig,poc}.png`: Vorteile 390 zentriert, Feature-Bilder abgerundet.

## Offen / nicht Teil dieses Fixes
- Footer-Texte (Soft-Hyphen, ♥) und Original-`div` vs. POC-`p` erzeugen weiterhin domgap-ZUSATZ/FEHLT.
- img fontSize 20→16 (irrelevant für Darstellung).
