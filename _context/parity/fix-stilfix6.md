# Fix stilfix6 – Stil-Runde 6: Akkordeon-Titel 600, Bild-Wrapper #333 / Radius 20, Startseiten-STIL 7

Branch `fix/stilfix6`, Basis `afbf544`, Worktree `C:/Users/ChristophEhrke/cms-stilfix6`, Port 3531.
Referenz = Original LIVE https://omlocal.de per Playwright (Chrome), `getComputedStyle` + `getBoundingClientRect`
(1440 + 390). domgap-Kopie: `scratch/domgap-stilfix6/domgap.py` (`ORIG, POC = "https://omlocal.de", "http://127.0.0.1:3531"`),
Messung gegen `orig-snap/2026-12-31` (`--pin 2026-12-31`). Ergebnis-JSON: `_context/parity/domgap-stilfix6-result.json`.

## Live-Messung (Original, 2026-12-31)

| Befund | Live (Original) | POC vorher |
|---|---|---|
| Akkordeon-Titel `a.elementor-accordion-title` (/features/storefinder/, /features/local-ads/, /services/local-seo/, /services/*, /use-cases/*) | **fontWeight 600** (16px bzw. 20px, color rgb(246,246,246)) | 700 (CSS-Override) |
| Inhaltsteaser-Bild SplitSection (z. B. /services/local-seo/ `img 'Local SEO'` 543x499 y1598, /use-cases/customer-service/ `img 'OMlocal! Kundenservice'` 543x459) | **borderRadius 20px**, color **rgb(51,51,51)** | Radius 0px, color rgb(41,41,41) |
| Hero-Bild (741er, z. B. / `OMlocal! Software Filialen Ansicht`, /services/local-seo/ `Local SEO` 741x369, /pricing/ `Kaufvertrag - Pricing`) | color **rgb(51,51,51)**, Radius 0 (branchen/features: 20px 0 0 20px) | color rgb(255,255,255) (Hero-Copy `color:white` geerbt) |
| Bild-Farbe = geerbte Container-Farbe: body/main im Original **#333** (rgb(51,51,51)); Text-Widgets #292929 | Logo-Streifen `Local Marketing Referenz`: **#333** auf home, pricing, pricing-rechner, services/*, use-cases/*; **#292929** (mit 20px) auf branchen/* + features/* | Logo-Streifen überall #292929 (body-Erbe) |

Startseiten-STIL 7 (home-1440 / home-390): 1× Hero-Bild `-> rgb(255,255,255)` + 6× Logo-Streifen `-> rgb(41,41,41)`.

## Änderungen (familienweit, keine Seiten-Einzelregel)

| Datei | Änderung |
|---|---|
| `Accordion.module.css` | `font-weight: 700` im Scoped-Override für `features/*` + `services/local-se*` + `services/individuelle-anpassung` auf **600** (gleich `.summary`-Basis) |
| `Hero.module.css` | `.img { color: #333 }` — Bild erbt nicht mehr das weiße Hero-Copy-color (alle Hero-Bilder) |
| `SplitSection.module.css` | `.img { border-radius: var(--om-radius-card) (20px); color: #333 }` als Basis; `main[data-page-type='branchen'] .img` und `main[data-page-slug^='features/'] .img` setzen `color: var(--om-ink)` (#292929, wie live). `features/local-pages` behält Radius 0 (bestehende Regel, später im File) |
| `LogoStrip.module.css` | `.section { color: #333 }`; `main[data-page-type='branchen'] / 'features' .section { color: var(--om-ink) }` |
| `src/app/(frontend)/formular.css` | `.om-kontakt-card__img { color: #333 }` — Portraet „Thorsten Loth“ auf /kontakt/ erbt live #333 (POC hatte #292929) |

Hinweis: Der 20px-Radius kam vorher nur über die Seiten-Scopes `branchen` / `features/*` — jetzt Basis für alle SplitSection-Bilder (services/use-cases/pricing hatten live 20px, POC 0px).
`body`-Farbe bleibt unangetastet (Text-Widgets setzen #292929 explizit; nur die Bild-Wrapper wurden gesetzt).

## Verifikation (lokaler Build, gegen `orig-snap/2026-12-31`)

Build `next build --webpack` EXIT 0 · `seed:all` IMPORT_ALL_OK (44 Seiten) · `seed:globals` · `seed:redirects` OK.

Vorher/Nachher mit identischem Skript + identischem Build (Baseline = `afbf544` ohne diese 4 Dateien, gleiche Maschine/Port):

| | FEHLT | ZUSATZ | GEOMETRIE | STIL | Ø Score |
|---|---|---|---|---|---|
| vorher (84 Seiten×Breiten) | 2 | 587 | 586 | **915** | 12.48 |
| nachher | 2 | 587 | 586 | **567** | 10.31 |

- **STIL 915 → 567 (−348, −38 %)**; GEOMETRIE / ZUSATZ / FEHLT **identisch**, Seitenhöhe auf **allen 84** Seiten-Breiten-Paaren **unverändert** (Δ 0 px, nicht nur ±1).
- STIL-Treffer fallen auf 76 Seiten-Breiten-Paaren; **29** Seiten-Breiten-Paare stehen jetzt auf STIL 0 (home, pricing, pricing-rechner, alle services/*, alle use-cases/*; 1440+390).
- Familien-Ø-Score: services 10.68→5.01, use-cases 10.03→5.67, features 8.56→6.07, pricing 12.70→8.10, pricing-rechner 17.4→13.6, home 22.1→20.05, branchen 14.1→13.78, kontakt 37.45→36.7; terminbuchen/ueber-uns unverändert.
- Aufgeschlüsselt (Rohpaare, gleiche Paarung vorher/nachher): `img` color #333→#292929 186, `img` color #333→#fff 70, `img` borderRadius 20→0 38, `a` fontWeight 600→700 86 = 380 behobene Paare.
- Rest-STIL 567 sind fast vollständig `img fontSize 20px -> 16px` (564 Paare; Logo-Streifen + Feature-Bilder auf branchen/*+features/*, eigene Lane / logoband), dazu 1× `h2 fontSize 32px -> 40px` (/terminbuchen/, „Termin buchen“) — nicht Teil dieser Runde.
- Stichprobe im POC nach dem Fix (Playwright, 1440): /services/local-seo/ Akkordeon 5×600, Split-Bild `Local SEO` color rgb(51,51,51) r=20px, Hero-Bild rgb(51,51,51) r=0, Logo-Streifen rgb(51,51,51) r=0; /features/storefinder/ Akkordeon 7×600, Split-Bild rgb(41,41,41) r=20px, Hero rgb(51,51,51) r=20px 0 0 20px, Logo-Streifen rgb(41,41,41); / Hero-Bild rgb(51,51,51), Logo-Streifen rgb(51,51,51).

Regressions-Seiten (1440+390) einzeln: /, /services/local-seo/, /use-cases/customer-service/, /features/storefinder/, /features/local-ads/, /features/reputation-management/, /pricing/, /branchen/apotheken/ — STIL 7→0, 14→0, 9→0, 16→8, 14→8, 14→8, 8→0, 14→13; GEOMETRIE/ZUSATZ/FEHLT/Höhe je Seite unverändert.

## Offen / nicht in dieser Runde
- `fontSize 20px -> 16px` der Bild-Container auf branchen/* und features/* (Logo-Streifen + Feature-Bilder) — eigene Lane.
- 1× `h2 fontSize 32px -> 40px` auf /terminbuchen/ (nicht Teil der drei Punkte).
- Kein Push/Deploy.
