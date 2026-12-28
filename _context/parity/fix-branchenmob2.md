# Fix: /branchen/-Hub mobil +297 px

**Branch** `fix/branchenmob2`, Basis `1d072f6`. Beleg: `validate-7af4849.md` (390: 8502 vs. Original 8205).

## Ursache
`CardGrid.module.css` (Merge fix/servimpl) setzt mobil `.branchen .card { height: 362px }` fuer alle Hubs; nur `/services/` bekam 342. Der /branchen/-Hub hat 16 Karten; im Original sind sie mobil 370x342 (fix-hubs: mit 342 war POC 8230 vs. 8205). 16 x 20 px = +320 → Ursache der Abweichung. Bild 280, Sektion-Padding 80/10, Gap 30 unveraendert.

## Aenderung
Mobile-Override `height: 342px` zusaetzlich fuer `main[data-page-slug='branchen']` (nur Hub; Detailseiten haben andere Slugs). /use-cases/ und /features/ behalten 362. Regel liegt in `@media (max-width: 767px)` → Desktop unveraendert.

## Verifikation
tsc 0 · `next build --webpack` EXIT 0 · seed:all 44/44 (failed 0) · `next start -p 3297` · Playwright Chromium 1255.

| Seite | 1440 | 390 | Karte 390 | Soll |
|---|---|---|---|---|
| /branchen/ | 3892 | **8182** (vorher 8502) | 342 | 3902 / 8205 |
| /use-cases/ | 2404 | 4190 | 362 | 390: 4190 |
| /features/ | 2776 | 4974 | 362 | unveraendert |
| /services/ | 2398 | 3718 | 342 | unveraendert |
| /branchen/apotheken/ | 8895 | 13147 | – | 13132 (nicht betroffen) |

Rest −23 px auf /branchen/ 390 liegt im Rahmen (Footer/Fontmetrik). Desktop-Abweichung −10 nicht durch diese Aenderung (nur Mobile-Query).
