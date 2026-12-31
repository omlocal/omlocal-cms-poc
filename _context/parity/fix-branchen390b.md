# fix/branchen390b — Branchen-Detailseiten: mobile H2-Umbruch + Label-Wrapper-Stil

Basis d4faa51 · Port 3534 · Referenz: domgap v3, Pin `2026-12-31-firstvisit` (Erstbesuch), 16 Branchenseiten × 390/1440.

## Ursachen (gegen Live omlocal.de gemessen)
1. **H2 +32 px bei 390** (/branchen/steuerberater/): Live hat `overflow-wrap: normal`; das 432-px-Wort
   „Steuerberatungsunternehmen" ragt über die 370-px-Zeile hinaus (body `overflow-x: hidden` clippt).
   POC hatte `overflow-wrap: break-word` (Heading-Wrap + InfoBox-Titel) → eine Zeile mehr.
   Live 370x160 / 370x64 — POC jetzt identisch (vorher 192 / 96). Kein horizontales Scrollen im POC (scrollWidth 390).
2. **STIL „Filialnetz" 400→600 / #292929→rot**: Live = `div.elementor-widget-container` (20/30, 400, #292929)
   um `div.heading-title` (rot, 600, lh 20). POC hatte nur das rote `<p>`. → Wrapper `.labelWrap` + inneres `div`.
3. **7× STIL je Seite `div <Eyebrow>` fontSize 20→16** (Local Listing Management, Store Finder, …):
   gleicher Fall in SplitSection — Eyebrow-Wrapper erbte 16/24 (bzw. 600/26). Jetzt 20/30, 400, #292929
   für `.eyebrow` und `.eyebrow > [data-heading-label]` (nur `main[data-page-type='branchen']`); innerer Titel bleibt rot/600/20.
4. Logo-Band-`img` fontSize: in dieser Messung kein Treffer mehr — nicht angefasst (nicht sichtbar).

## Dateien
- `src/components/blocks/Heading.module.css` — `.wrap > * { overflow-wrap: normal }`
- `src/components/blocks/InfoBox.module.css` / `InfoBox.tsx` — `.labelWrap`, Label als div, Titel `overflow-wrap: normal`
- `src/components/blocks/SplitSection.module.css` — Branchen-Eyebrow-Wrapper Live-Werte

## Messung (16 Seiten × 2 Breiten = 32)
| | r6 (Integration) | fix/branchen390b |
|---|---|---|
| FEHLT | 0 | 0 |
| ZUSATZ | 64 | 64 |
| GEOMETRIE | 101 | 20 |
| STIL | 660 | **0** |
| Ø Score (diese 32) | ~5.4 | **1.94** |

/branchen/steuerberater/ 390: Score 9.8 → 1.7 (GEOM 81→0, STIL 21→0). Alle 32 Seiten-Breiten STIL 0.

## Rest (nicht in dieser Lane)
- Footer-Rahmen dh+45 (alle Seiten, global).
- 1440-Hero-h1 zweizeilig auf lebensmitteleinzelhandel / gesundheitsservices / bildungseinrichtungen (422 vs 425 px Breite, Tag div→p im Lead), CTA „Starte jetzt" h2 dh-48 auf einer Seite.
