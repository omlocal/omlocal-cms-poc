# fix/tokens-logofooter — Cluster A2 (Logoleiste + Footer)

Referenz: live https://omlocal.de, Playwright (Chrome), getBoundingClientRect/getComputedStyle, 1440 + 390,
Seiten /, /branchen/apotheken/, /pricing/, /features/local-ads/, /ueber-uns/, /kontakt/.

## Live gemessen (Original)
- Logoleiste 1440: Band x10 w1420 h300; Titel → Reihe 20 px; Reihe = CSS-Grid 6 x 220 px, gap 20, Zelle padding 10.
  Logos x 20/260/500/775(C&A 130x71)/980/1220, 200x130. 390: Band x10 w370 h572, Grid 2 x 175, gap 20, Logos 155x101.
- Footer: icomoon-Icons 22 px, Box 28x22, Text bei x+28; angle-right-SVG 22x22, Text bei x+28 (6 px Abstand);
  Spalten 355 breit ohne Gap (x 10/365/720/1075); Herz = fa-heart 18x18 (x 40); Legal-Trenner hinter dem Eintrag
  (390: „Datenschutz“ umbricht nach x 10). Header-Kontakt: li.ckontaktbtn bg #292929 / radius 50, a transparent.

## Änderungen
- `LogoStrip.module.css`: Liste Grid (auto-flow column, gleich breite Spalten), Zelle padding 10, Band padding 50/0,
  gap 20, min-height 300; mobil Band margin 0 10 / padding 50 0.
- `Footer.module.css` / `Footer.tsx`: Marker-Font 22 px/28 px-Box, Chevron 22x22 + 6 px, Link-gap 0, Spalten-gap 0,
  Herz als fa-heart-SVG 18x18, Trenner `li:not(:last-child)::after`.
- `Header.module.css`: Pill-Fläche (bg/radius) vom a auf das li verlegt (DOM-Stil wie Original).

## Ergebnis (POC == Original)
- Logo x/Breite/Höhe: identisch auf allen 4 Seiten mit Leiste, 1440 und 390; Bandmaß 1420x300 / 370x573 (orig 572); relY ±1 px.
- Footer-Icons (21 Links): x, Breite, Höhe, Text-x, Linkbreite identisch auf allen 6 Seiten x 2 Breiten.
- Herz 18x18 @x40 identisch; Legal x/Breite: Pott 188 (orig 187), Datenschutz 336 (orig 337); 390-Umbruch identisch.
- Header-Kontakt li: bg rgb(41,41,41) radius 50px, a transparent — wie Original.
- domgap (4 Seiten, 1440+390) vorher→nachher: FEHLT 62→46, ZUSATZ 120→102, GEOMETRIE 610→525, STIL 490→502;
  Scores home-1440 80.4→69.8, pricing-1440 66.2→50.0, local-ads-1440 58.0→42.9, apotheken-1440 45.0→31.4,
  home-390 63.2→60.8, pricing-390 45.4→41.6, local-ads-390 41.5→38.1, apotheken-390 32.6→29.5.
  Reports: `_context/parity/domgap-a2/{vorher,nachher}/report.md`. Rest „Local Marketing Referenz“ auf home = Paarungsartefakt
  durch Seitenversatz dy −78 (Hero, Cluster B), Positionen selbst sind identisch.
- Verifikation: tsc 0, next build --webpack EXIT 0, seed:all IMPORT_ALL_OK (44/44), seed:globals, seed:redirects OK.

## Offen / außerhalb A2
- STIL +12: Footer-li color/paddingBottom und Footer-CTA-Padding (Elementor-interne Werte, optisch neutral).
- Sichtvergleich zeigt Consent-Dialog-Abweichungen (transparent, Abstände) — eigener Cluster.
