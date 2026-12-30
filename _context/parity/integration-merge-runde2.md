# Integration-Merge Runde 2 (fix/integration, 31.12.2026)

Basis 68297f5 (tokens-buttons/-logofooter/-mobilheader, unveraendert). Kein Push, kein Deploy.

## Merges
| # | Branch | Merge-Commit | Konflikte | Loesung |
|---|---|---|---|---|
| 1 | fix/home2 (2545fca) | cb7ced8 | globals.css (2 Hunks), Hero.module.css (1) | s.u. |
| 2 | fix/pricing2 (d5dcdf0) | bda4d3e | keine (auto) | – |
| 3 | fix/services2 (b0701f7) | 09d4b9a | keine (auto) | – |
| 4 | fix/kontakt2 (b38b9c2) | 9ac0ef1 | keine (auto) | – |
| 5 | fix/branchendetail2 (6159988) | bbf5c7c | nur Artefakte: _context/parity/domgap/{domgap.py, vorher|nachher/report.md, summary.json} | `git checkout --theirs` (Regel) |

home2-Loesungen (beide Absichten erhalten):
- globals.css Karussell-Karte `[data-block='cards'] li`: `border: 1px solid var(--om-line)` uebernommen (identisch mit tokens-buttons-Wert #bfbfbf, Original live 1px #bfbfbf R20) – keine Doppelung im Ergebnis ausser der wertgleichen Token-Regel.
- globals.css Endabschnitt: tokens-Block (A1 Karten/CTA-Farben, mobilheader Bullets/Dual-Header 38.4/500) komplett behalten + home2-Block (Logo-Band 50/10, Logos 220/Gap 20, Dual-Header inline-block 32/38.4/500, Karussell-Abstand 51) dahinter angehaengt. Gleiche Ziele (h2 32/38.4/500) sind wertgleich -> kein Widerspruch.
- Hero.module.css: home2-Desktop-Hero (150/10, 45/55, Copy pr 40, Bild 100% -> 741x448) uebernommen; home2-Mobil-Regel `.home .btn {width:100%}` verworfen, weil tokens-mobilheader `.btn {width:100%}` (alle Seiten, Original 390 x=10 w=370) sie bereits abdeckt.

Klammernbilanz/Marker nach jedem Merge (count `{`==`}`, `^<<<<<<<|^>>>>>>>` = 0): globals.css 166/166 -> 168/168, Hero 90/90, InfoBox 71/71, LogoStrip 30/30 -> 31/31, SplitSection 129/129 -> 130/130, Accordion 32/32, CardGrid 29/29, Heading 13/13, IconBoxGrid 65/65 -> 67/67, formular.css 110/110, Footer 48/48. Alle 0 Marker.

## Build/Seed
- `npx tsc --noEmit` 0 · `rm -rf .next; npx next build --webpack` EXIT 0
- `seed:all` IMPORT_ALL_OK 44/44, 0 failed · `seed:globals` fertig · `seed:redirects` REDIRECT_IMPORT_OK

## Hoehen + Boxen (next start :3510 vs omlocal.de live, Playwright Chrome; Box = x×y×w×h)
Hinweis: Spalte "Bild" greift im Original das Header-Logo (Selektor `main img` trifft Elementor nicht) – nur POC-Wert aussagekraeftig. /branchen/, /use-cases/, /services/ erster sichtbarer H2 im POC = Menue-H2 bei y<0 (Messartefakt). Kontakt-Original variiert je nach Brevo/reCAPTCHA-Laden (domgap: 2153→2153 / 3579→3579).

| Seite | W | Hoehe orig/poc | H1 orig / poc | Bild orig / poc | 1. H2 orig / poc | Footer-H orig/poc |
|---|---|---|---|---|---|---|
| / | 1440 | 9863/9876 | 10x290x599x168 / 10x290x599x168 | 10x17x165x45 / 689x230x741x448 | 10x878x1420x30 / 10x878x1420x30 | 710/710 |
| / | 390 | 14887/14943 | 10x180x370x120 / 10x180x370x120 | 10x27x165x45 / 10x558x370x224 | 10x912x370x50 / 10x911x370x50 | 1441/1442 |
| /branchen/ | 1440 | 3907/3909 | 288x375x425x56 / 288x375x422x56 | 10x17x165x45 / 801x230x639x427 | 619x110x201x32 / 456x-640x528x43 | 710/710 |
| /branchen/ | 390 | 8205/8206 | 10x190x370x40 / 10x190x370x40 | 10x27x165x45 / 20x338x351x234 | 94x32x201x32 / 40x-1046x310x43 | 1441/1442 |
| /branchen/apotheken/ | 1440 | 8926/8946 | 288x339x425x56 / 288x341x422x56 | 10x17x165x45 / 801x230x639x497 | 10x955x1420x30 / 10x957x1420x30 | 710/710 |
| /branchen/apotheken/ | 390 | 13173/13171 | 10x190x370x40 / 10x190x370x40 | 10x27x165x45 / 20x508x351x273 | 10x941x370x50 / 10x941x370x50 | 1441/1442 |
| /features/local-ads/ | 1440 | 5245/5254 | 288x347x425x56 / 288x347x422x56 | 10x17x165x45 / 801x230x639x511 | 10x969x1420x30 / 10x971x1420x30 | 710/710 |
| /features/local-ads/ | 390 | 8676/8645 | 10x190x370x40 / 10x190x370x40 | 10x27x165x45 / 20x508x351x281 | 10x949x370x50 / 10x949x370x50 | 1441/1442 |
| /kontakt/ | 1440 | 2397/2218 | 20x170x1400x20 / 20x170x1400x20 | 10x17x165x45 / 1053x659x194x194 | 20x510x1400x32 / 20x504x1400x32 | 710/710 |
| /kontakt/ | 390 | 3898/3644 | 10x190x370x20 / 10x190x370x20 | 10x27x165x45 / — | 10x644x370x32 / 20x638x350x32 | 1441/1442 |
| /pricing-rechner/ | 1440 | 5694/5748 | 10x394x599x168 / 10x394x599x168 | 10x17x165x45 / 689x230x741x717 | 10x1147x1420x30 / 10x1147x1420x30 | 710/710 |
| /pricing-rechner/ | 390 | 8922/8991 | 10x180x370x120 / 10x180x370x120 | 10x27x165x45 / 10x618x370x358 | 10x1106x370x50 / 10x1106x370x50 | 1441/1442 |
| /pricing/ | 1440 | 4599/4619 | 10x409x599x168 / 10x409x599x168 | 10x17x165x45 / 689x230x741x717 | 10x1147x1420x30 / 10x1147x1420x30 | 710/710 |
| /pricing/ | 390 | 7298/7299 | 10x180x370x120 / 10x180x370x120 | 10x27x165x45 / 10x558x370x358 | 10x1046x370x50 / 10x1046x370x50 | 1441/1442 |
| /services/ | 1440 | 2374/2415 | 288x375x425x56 / 294x372x416x56 | 10x17x165x45 / 800x230x630x421 | — / 456x-640x528x43 | 665/710 |
| /services/ | 390 | 3696/3742 | 10x190x370x40 / 20x186x360x40 | 10x27x165x45 / 29x344x333x222 | — / 40x-1046x310x43 | 1396/1442 |
| /services/individuelle-anpassung/ | 1440 | 5721/5740 | 10x371x599x224 / 10x371x599x224 | 10x17x165x45 / 689x230x741x697 | 10x1127x1420x30 / 10x1127x1420x30 | 710/710 |
| /services/individuelle-anpassung/ | 390 | 9982/9993 | 10x180x370x160 / 10x180x370x160 | 10x27x165x45 / 10x628x370x348 | 10x1106x370x50 / 10x1106x370x50 | 1441/1442 |
| /ueber-uns/ | 1440 | 4778/4778 | 288x230x425x56 / 298x230x422x56 | 10x17x165x45 / 720x265x700x326 | 83x1546x1347x38 / 83x1546x1347x38 | 710/710 |
| /ueber-uns/ | 390 | 7844/7807 | 10x190x370x40 / 10x190x370x40 | 10x27x165x45 / 29x628x333x155 | 10x2713x370x38 / 10x2675x370x38 | 1441/1442 |
| /use-cases/ | 1440 | 2419/2421 | 288x375x425x56 / 288x375x422x56 | 10x17x165x45 / 801x230x639x427 | 619x110x201x32 / 456x-640x528x43 | 710/710 |
| /use-cases/ | 390 | 4213/4214 | 10x190x370x40 / 10x190x370x40 | 10x27x165x45 / 20x338x351x234 | 94x32x201x32 / 40x-1046x310x43 | 1441/1442 |

## domgap (Kopie domgap_local.py, DG_POC=http://localhost:3510; Score niedriger = besser)
Vorher = _context/parity/domgap/report.md Stand 30.12. (nur 8 Seite×Breite).

| Seite-Breite | Score vorher (30.12) | Score nachher | Höhe nachher (orig→poc) |
|---|---|---|---|
| home-1440 | 79.3 | 52.1 | 9798→9811 |
| pricing-rechner-390 | — | 50.6 | 8857→8926 |
| home-390 | 61.8 | 49.3 | 14822→14878 |
| pricing-rechner-1440 | — | 47.6 | 5629→5683 |
| kontakt-390 | — | 41.2 | 3579→3579 |
| services-1440 | — | 40.2 | 2354→2350 |
| kontakt-1440 | — | 38.2 | 2153→2153 |
| ueber-uns-390 | — | 37.7 | 7779→7742 |
| features_local-ads-1440 | 57.7 | 37.5 | 5181→5189 |
| features_local-ads-390 | 41.1 | 34.6 | 8612→8580 |
| ueber-uns-1440 | — | 34.2 | 4713→4713 |
| pricing-1440 | 65.9 | 33.9 | 4534→4554 |
| services_individuelle-anpassung-1440 | — | 31.9 | 5656→5675 |
| pricing-390 | 45.1 | 30.9 | 7233→7234 |
| services_individuelle-anpassung-390 | — | 29.8 | 9917→9928 |
| services-390 | — | 29.3 | 3676→3677 |
| use-cases-390 | 48.4 | 28.8 | 4148→4149 |
| branchen_apotheken-1440 | — | 28.4 | 8861→8881 |
| use-cases-1440 | 53.6 | 27.0 | 2354→2356 |
| branchen_apotheken-390 | — | 24.1 | 13108→13106 |
| branchen-390 | — | 23.9 | 8140→8141 |
| branchen-1440 | — | 23.5 | 3842→3844 |

Totals nachher (22 Seite×Breite): FEHLT 56 · ZUSATZ 195 · GEOM 1041 · STIL 1297. Alle 8 vorher-Zeilen verbessert (home-1440 79.3→52.1, pricing-1440 65.9→33.9, use-cases-1440 53.6→27.0). Volldaten: _context/parity/integration-runde2/.

## Sichturteil (vision_analyze, 1440, Original links / POC rechts)
- `/`: Hero, Logo-Band, Intro, Karten-Text identisch; Logos minimal kleiner. Fehlende Feature-Bilder in einzelnen Crops sind Lazy-Load-Artefakte des Full-Page-Shots (wechseln die Seite je Lauf). Unten: Karussell-Pfeile neben statt unter Ueberschrift, Kartenlabels links statt zentriert -> offen.
- `/branchen/apotheken/`: nahezu identisch; Logo-Band ~14 px hoeher -> Versatz darunter.
- `/features/local-ads/`: Struktur gleich; Textspalte der Multi-Location-Sektion schmaler (~430 vs 540 px), Umbruch anders -> offen.
- `/pricing/`: nahezu identisch bis auf Logo-Band +13 px.
- `/kontakt/`: gleiche Struktur; Formular im POC per 2-Klick (Brevo), Original zeigt reCAPTCHA-Form -> beabsichtigt.
- `/services/`: nahezu identisch; Original-Footer 665 vs POC 710 (Original-Template ohne Nav auf dieser Seite).
- Wiederkehrend: Logo-Band ~13–14 px zu hoch (pricing2/services2 LogoStrip-Regeln) und Footer-CTA laut Vision zweizeilig – Kandidaten fuer naechste Runde.
