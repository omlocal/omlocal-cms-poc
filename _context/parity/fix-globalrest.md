# fix/globalrest – Footer-Linktexte, Herz, Nav-Chevrons, Footer-Feinwerte

Referenz: omlocal.de live (Playwright, Chrome, 1440 + 390). POC: lokaler Build `next start -p 3514`.
Basis 68297f5 (fix/integration). Kein Push/Deploy.

## Ursachen und Fixes

| # | Befund | Ursache (live gemessen) | Fix |
|---|---|---|---|
| 1 | domgap FEHLT „News- & Angebots­kommunikation“ (li+a) | Original-Label enthält **U+00AD** (weiches Trennzeichen): `News- &amp; Angebots&shy;kommunikation` | `data/nav-footer.json` Footer-Spalte: `Angebots\u00adkommunikation` (seed:globals) |
| 2 | domgap FEHLT „Mit im Pott fabriziert“ (li+a) | Original: `<span>Mit <i class="fa-heart"></i> im Pott fabriziert</span>` → innerText `"Mit  im Pott fabriziert"`. POC: je Teil ein `<span>` in einem Flex-Link → innerText `"Mit \nim Pott…"` | Ein einziger `<span class=linkLabel>` mit Text + Inline-SVG (Fragment statt Span pro Teil) |
| 3 | Herz | live 18×18, rgb(229,8,18), Oberkante +4 px | SVG 18×18 war schon richtig; vertikal −2.5 px (jetzt +4.06) |
| 4 | Nav-Chevrons Desktop „breiter/dünner, mehr Abstand“ | live: FA5 `angle-down` 10×16, margin-left 5. POC: `angle-right` um 90° gedreht (sichtbar 16×10) + `gap:5` + `margin-left:5` = 10 px | eigenes `AngleDownIcon` (viewBox 320×512) ohne Rotation, `.trigger{gap:0}` → 10×16, Abstand 5 |
| 5 | Footer-Linktext 4.5 px zu weit links | live: Icon-Box 27.5 (22 + 5.5) + Text-Span padding-left 5 → Text x 42.5/397.5 | `.markerFont` 27.5, `.markerSvg` mr 5.5, `.links .linkLabel` pl 5 → 42.5 (1440 + 390) |
| 6 | STIL footerintern (unsichtbar) | live `<a>` rot (Theme-Linkfarbe), Text-Span weiß; li #333/16 px; li pb 1.5 (letztes 0) + mt 1.5 | gleich umgesetzt (Hover färbt Span #292929); Pitch 33 bleibt |
| 7 | Footer-CTA | live 1440 328×60 / 390 302×58, padding 20px 30px, Icon→Text 5, Icon 390: 18 px, einzeilig | padding 20/30, gap 5, nowrap, 390-Icon 18 |
| 8 | Legal-Trenner | live: li = Linkbreite, Trenner 13.5 px, mittig absolut, 25 px Abstand | `::after` absolut, 13.5 px, li mr 25 |
| 9 | Spaltenköpfe 1440 | live 30px/30px, p y 210, ul y 260 | 30/30, mb 20, cols mt 60 |
| 10 | Spaltenabstand 390 | live Spalten 314/572/809/1063, Legal 1242 | `.cols .links` pb 2, Spacer 30, bottom pt 38 |

Hinweis: `globals.css` hat `ul[class]{padding:0}` – überschreibt `.links{padding…}`, daher `.cols .links`.

## Verifikation (alle real ausgeführt)

- `npx tsc --noEmit` → 0
- `rm -rf .next && npx next build --webpack` → EXIT 0
- `seed:all` → IMPORT_ALL_OK, 44/44 importiert, 0 Fehler; `seed:redirects` OK; `seed:globals` (Footer 4 Spalten / 20 Links)
- Playwright 1440 + 390 auf `/ /branchen/ /pricing/ /kontakt/ /ueber-uns/` (`fix-globalrest/verify.txt`):
  - Footer-li innerText **exakt gleich** Original (JS-Stringvergleich, inkl. U+00AD und Doppelleerzeichen): 10/10 True
  - Footer-Höhe 710 / 1440.83 = Original (10/10)
  - li-y-Positionen im Footer identisch (10/10), Text-Span-Farben identisch (10/10)
  - CTA 328×60 / 302×58, padding 20px 30px = Original
  - Nav-Chevron 1440: 10×16, Abstand zum Label 5 px, ml 5 = Original
  - Herz 18×18 rgb(229,8,18) = Original
- domgap compare (lokal gegen live, `fix-globalrest/report.md`, `summary.json`): Footer-FEHLT 0 auf allen 10 Seiten×Breiten.
  „vorher“ = kanonischer domgap-Lauf gegen cms-poc.omlocal.de (enthält auch andere Lanes):

| Seite-Breite | FEHLT vorher→nachher | STIL vorher→nachher | Footer-FEHLT nachher |
|---|---|---|---|
| branchen-1440 | 21→17 | 70→20 | 0 |
| branchen-390 | 21→17 | 60→17 | 0 |
| home-1440 | 13→9 | 74→17 | 0 |
| home-390 | 12→8 | 61→11 | 0 |
| kontakt-1440 | 6→2 | 55→5 | 0 |
| kontakt-390 | 6→2 | 45→2 | 0 |
| pricing-1440 | 4→0 | 62→11 | 0 |
| pricing-390 | 4→0 | 52→8 | 0 |
| ueber-uns-1440 | 6→2 | 58→7 | 0 |
| ueber-uns-390 | 6→2 | 48→4 | 0 |

- Sichtvergleich (`fix-globalrest/cmp_nav.png`, `cmp_foot.png`, oben Original / unten POC): Chevrons, CTA, Linktexte, Herz, Kopfzeilen gleich.

## Offen (nicht in dieser Lane)
- Feature-Icons im Footer (icomoon) wirken dünner/heller als live (Font-Glyphen, nicht CSS).
- Legal-Links 1–2 px links (Textbreite „Mit … fabriziert“ 187 vs. 188 px, Schrift-Rendering).
- Nav-Labels Desktop: x-Versatz der ersten Punkte (Abstände zwischen Menüpunkten), nicht Chevron.
- domgap-Skript zeigt POC fest auf cms-poc.omlocal.de; für den lokalen Lauf wurde eine Kopie mit POC=localhost:3514 benutzt.
