# Integration-Merge Runde 3 (fix/integration)

Basis 880bf38 -> 2a44cb7 (+ dieser Bericht). Kein Push, kein Deploy.

## Merges, Konflikte, Loesung
| # | Branch | Commit | Konflikte | Loesung |
|---|---|---|---|---|
| 1 | fix/featuresdetail 038351c | baec9e6 | globals.css, SplitSection.module.css, Accordion.tsx, import-all-report.json, _context/parity/domgap/* | CSS: beide Bloecke behalten (HEAD: Start-Tokens/home2 bzw. pricing2-richText; theirs: local-pages Desktop bzw. features Radius 20/60-40-Layout) - verschiedene Seiten, keine Ueberschneidung; je ein fehlendes `}` zwischen den Haelften ergaenzt. Accordion.tsx: HEAD (services2) - semantisch identisch zu theirs (a.title ohne href + p je Absatz), nur Variablenname. Artefakte --theirs. |
| 1a | Bilder-Bereinigung | | | Neu eingecheckte Rohdaten NICHT uebernommen: 24 PNG unter _context/parity/shots (~20 MB) + 12 domgap-Roh-JSON (orig/poc, je ~60 KB). Vorhandene Dateien aus 880bf38 unveraendert (diff 880bf38..baec9e6: 10 Dateien, 0 geloescht, 0 PNG). Behalten: fix-featuresdetail.md, domgap report*.md, summary*.json, domgap_local.py. |
| 2 | fix/globalrest f7dffa5 | 30a8df5 | Footer.module.css (2 Hunks) | theirs: gleiches Padding 20px 30px wie kontakt2 + `white-space: nowrap`, Mobil-Hunk nur Kommentar. data/nav-footer.json -> seed:globals gelaufen. 2 kleine Vergleichs-PNG (cmp_foot/cmp_nav) des Branches mitgekommen. |
| 3 | fix/font1 9e6c51f | 968281b | keine | CtaBanner .inner 71/142 -> 8.333%/16.667%, mobil 10% (tokens-buttons aenderte nur Buttons, kein Overlap). src/lib/font.ts entfernt; keine Restimporte (grep next/font, lib/font = 0). |
| 4 | fix/pricing3 6e39daf | 5299048 | keine | - |
| 5 | fix/featuremob3 25d9b10 | 2a44cb7 | keine | ersetzt den local-pages-Mobilblock (<=767) aus featuresdetail bewusst durch live-390-gemessene Werte (spaetere Lane, Beleg im Kommentar: Footer live 5980; POC 390-Hoehe jetzt 7421 = live 7421). Desktop unberuehrt. |

Pruefung nach jedem Merge: Konfliktmarker `<<<<<<<`/`>>>>>>>` in src/data = 0; Klammernbilanz: globals.css 214/214, SplitSection 152/152, Footer 59/59, CtaBanner 36/36, fonts.css 22/22, formular.css 110/110, InfoBox 75/75, PriceTables 43/43, PriceCalculator 12/12.

## Build / Seed
- `npx tsc --noEmit` EXIT 0; `rm -rf .next; npx next build --webpack` EXIT 0 (zweimal, zweiter Build nach Seed).
- `seed:all` EXIT 0, 44/44 OK; `seed:globals` fertig; `seed:redirects` REDIRECT_IMPORT_OK. (Revalidate-Warnungen erwartbar, REVALIDATE_URL nicht gesetzt.)
- Server `next start -p 3515`.

## Font-Check
- document.fonts (POC /, 1440) geladen: `hk grotesk`, `icomoon`.
- `GET /fonts/hk/HankenGrotesk-VariableFont_wght.woff2` -> 200, font/woff2, 56140 B.

## Hoehen + Stichprobe (live omlocal.de vs POC localhost:3515)
Box = x x y x w x h. Rechner-Karte (`.PriceTables_card`, Skript-Selektor traf sie im POC nicht, separat gemessen): /pricing-rechner/ 1440 orig 10x2187x700x646 / POC 10x2207x700x646 (gleich gross, +20 Versatz von oben); 390 orig 10x2906x370x629 / POC 10x2908x370x626.

| Seite | W | Hoehe orig/poc | Δ | H1 orig / poc | 1. H2 orig / poc | Karte orig / poc | Footer orig/poc |
|---|---|---|---|---|---|---|---|
| / | 1440 | 9863/9875 | +12 | 10x290x599x168 / 10x290x599x168 | 10x878x1420x30 / 10x878x1420x30 | — / — | 710/710 |
| /branchen/ | 1440 | 3907/3909 | +2 | 288x375x425x56 / 288x375x422x56 | 619x110x201x32 / 456x-640x528x43 | — / — | 710/710 |
| /branchen/apotheken/ | 1440 | 8926/8946 | +20 | 288x339x425x56 / 288x341x422x56 | 10x955x1420x30 / 10x957x1420x30 | — / — | 710/710 |
| /features/local-pages/ | 1440 | 5001/5002 | +1 | 288x347x425x56 / 288x347x422x56 | 20x979x1400x30 / 10x971x1420x30 | — / — | 710/710 |
| /features/local-ads/ | 1440 | 5245/5184 | -61 | 288x347x425x56 / 288x347x422x56 | 10x969x1420x30 / 10x971x1420x30 | — / — | 710/710 |
| /features/reputation-management/ | 1440 | 5213/5191 | -22 | 288x319x425x112 / 288x319x422x112 | 10x969x1420x30 / 10x971x1420x30 | — / — | 665/710 |
| /services/ | 1440 | 2374/2415 | +41 | 288x375x425x56 / 294x372x416x56 | — / 456x-640x528x43 | — / — | 665/710 |
| /services/individuelle-anpassung/ | 1440 | 5721/5740 | +19 | 10x371x599x224 / 10x371x599x224 | 10x1127x1420x30 / 10x1127x1420x30 | — / — | 710/710 |
| /pricing/ | 1440 | 4599/4619 | +20 | 10x409x599x168 / 10x409x599x168 | 10x1147x1420x30 / 10x1147x1420x30 | — / — | 710/710 |
| /pricing-rechner/ | 1440 | 5694/5715 | +21 | 10x394x599x168 / 10x394x599x168 | 10x1147x1420x30 / 10x1147x1420x30 | 10x2187x700x646 / — | 710/710 |
| /kontakt/ | 1440 | 2397/2218 | -179 | 20x170x1400x20 / 20x170x1400x20 | 20x510x1400x32 / 20x504x1400x32 | — / — | 710/710 |
| /use-cases/ | 1440 | 2419/2421 | +2 | 288x375x425x56 / 288x375x422x56 | 619x110x201x32 / 456x-640x528x43 | — / — | 710/710 |
| /ueber-uns/ | 1440 | 4778/4778 | +0 | 288x230x425x56 / 298x230x422x56 | 83x1546x1347x38 / 83x1546x1347x38 | — / — | 710/710 |
| / | 390 | 14887/14909 | +22 | 10x180x370x120 / 10x180x370x120 | 10x912x370x50 / 10x911x370x50 | — / — | 1441/1441 |
| /branchen/ | 390 | 8205/8205 | +0 | 10x190x370x40 / 10x190x370x40 | 94x32x201x32 / 40x-1046x310x43 | — / — | 1441/1441 |
| /branchen/apotheken/ | 390 | 13173/13170 | -3 | 10x190x370x40 / 10x190x370x40 | 10x941x370x50 / 10x941x370x50 | — / — | 1441/1441 |
| /features/local-pages/ | 390 | 7421/7421 | +0 | 10x190x370x40 / 10x190x370x40 | 20x929x350x50 / 10x919x370x50 | — / — | 1441/1441 |
| /features/local-ads/ | 390 | 8676/8677 | +1 | 10x190x370x40 / 10x190x370x40 | 10x949x370x50 / 10x949x370x50 | — / — | 1441/1441 |
| /features/reputation-management/ | 390 | 8561/8607 | +46 | 10x190x370x40 / 10x190x370x40 | 10x949x370x50 / 10x949x370x50 | — / — | 1396/1441 |
| /services/ | 390 | 3696/3741 | +45 | 10x190x370x40 / 20x186x360x40 | — / 40x-1046x310x43 | — / — | 1396/1441 |
| /services/individuelle-anpassung/ | 390 | 9982/9992 | +10 | 10x180x370x160 / 10x180x370x160 | 10x1106x370x50 / 10x1106x370x50 | — / — | 1441/1441 |
| /pricing/ | 390 | 7298/7298 | +0 | 10x180x370x120 / 10x180x370x120 | 10x1046x370x50 / 10x1046x370x50 | — / — | 1441/1441 |
| /pricing-rechner/ | 390 | 8922/8921 | -1 | 10x180x370x120 / 10x180x370x120 | 10x1106x370x50 / 10x1106x370x50 | 10x2906x370x629 / — | 1441/1441 |
| /kontakt/ | 390 | 3898/3643 | -255 | 10x190x370x20 / 10x190x370x20 | 10x644x370x32 / 20x638x350x32 | — / — | 1441/1441 |
| /use-cases/ | 390 | 4213/4213 | +0 | 10x190x370x40 / 10x190x370x40 | 94x32x201x32 / 40x-1046x310x43 | — / — | 1441/1441 |
| /ueber-uns/ | 390 | 7844/7806 | -38 | 10x190x370x40 / 10x190x370x40 | 10x2713x370x38 / 10x2675x370x38 | — / — | 1441/1441 |

POC-Fonts (/ 1440): ['hk grotesk', 'icomoon']


## domgap Runde 2 -> Runde 3 (Score kleiner = besser)
Skriptkopie `integration-runde3/domgap_local.py` (DG_POC=http://localhost:3515, DG_ROOT); Original nicht veraendert. Roh-JSON (orig/poc) nicht eingecheckt.

| Seite | Score R2 | Score R3 | Δ | F/Z/G/S R2 | F/Z/G/S R3 |
|---|---|---|---|---|---|
| branchen-1440 | 23.5 | 7.0 | -16.5 | 4/4/14/70 | 2/2/8/20 |
| branchen-390 | 23.9 | 6.4 | -17.5 | 4/5/3/61 | 2/3/1/17 |
| branchen_apotheken-1440 | 28.4 | 11.8 | -16.6 | 2/7/110/67 | 0/5/112/17 |
| branchen_apotheken-390 | 24.1 | 6.7 | -17.4 | 2/8/3/58 | 0/6/1/14 |
| features_local-ads-1440 | 37.5 | 13.2 | -24.3 | 2/5/49/67 | 0/3/99/17 |
| features_local-ads-390 | 34.6 | 8.3 | -26.3 | 2/6/82/58 | 0/3/4/14 |
| features_local-pages-1440 | — | 17.9 | neu | — | 0/7/34/19 |
| features_local-pages-390 | — | 10.4 | neu | — | 0/8/9/9 |
| features_reputation-management-1440 | — | 22.2 | neu | — | 0/13/83/14 |
| features_reputation-management-390 | — | 7.0 | neu | — | 0/3/1/14 |
| home-1440 | 52.1 | 43.2 | -8.9 | 2/31/100/69 | 2/31/100/18 |
| home-390 | 49.3 | 32.1 | -17.2 | 4/30/96/55 | 2/28/79/11 |
| kontakt-1440 | 38.2 | 11.9 | -26.3 | 3/7/16/55 | 1/5/10/5 |
| kontakt-390 | 41.2 | 11.8 | -29.4 | 3/8/7/46 | 1/6/5/2 |
| pricing-1440 | 33.9 | 13.3 | -20.6 | 2/7/86/61 | 0/5/88/11 |
| pricing-390 | 30.9 | 9.1 | -21.8 | 2/8/3/52 | 0/6/1/8 |
| pricing-rechner-1440 | 47.6 | 10.1 | -37.5 | 2/12/102/73 | 0/3/104/11 |
| pricing-rechner-390 | 50.6 | 6.4 | -44.2 | 2/13/82/64 | 0/4/1/8 |
| services-1440 | 40.2 | 12.7 | -27.5 | 2/12/7/55 | 0/10/1/5 |
| services-390 | 29.3 | 2.8 | -26.5 | 2/3/5/49 | 0/1/3/5 |
| services_individuelle-anpassung-1440 | 31.9 | 13.7 | -18.2 | 2/5/100/66 | 0/3/102/16 |
| services_individuelle-anpassung-390 | 29.8 | 10.5 | -19.3 | 2/6/67/57 | 0/4/77/13 |
| ueber-uns-1440 | 34.2 | 13.2 | -21.0 | 4/6/18/57 | 2/4/15/7 |
| ueber-uns-390 | 37.7 | 14.6 | -23.1 | 4/7/74/48 | 2/5/76/4 |
| use-cases-1440 | 27.0 | 3.8 | -23.2 | 2/2/14/59 | 0/0/8/9 |
| use-cases-390 | 28.8 | 3.5 | -25.3 | 2/3/3/50 | 0/1/1/6 |

Mittel ueber 22 gemeinsame Seiten: R2 35.2 -> R3 12.1


Summen R3 (26 Messungen): FEHLT 14, ZUSATZ 169, GEOMETRIE 1023, STIL 294 (R2, 22 Messungen: 56/195/1041/1297). Der STIL-Einbruch kommt vor allem von font1 (Schriftfamilie stimmt jetzt).

## Sichturteil (vision_analyze, 6 Paare 1440, orig links / POC rechts)
Hinweis: auf live liegt der Cookie-Dialog ueber dem Hero und manche Bilder laden dort lazy nicht -> Unterschiede bei Hero/Bildern sind Messartefakte.
- /: Struktur, Logo-Band, 7 Feature-Karten, Footer deckungsgleich. Abweichend: Bereich "Alle Branchen" (Hintergrund, Pfeilposition, Kartentext-Ausrichtung) und Referenzen (Avatare im POC).
- /branchen/apotheken/: Inhalt + Reihenfolge gleich; CTA-Ueberschrift "Nutze die Chance / Buche Deine Demo" im POC inline statt zweizeilig.
- /features/local-ads/: Abschnitte gleich, POC 61 px kuerzer (1440); Footer-Feature-Icons vs. Chevrons laut Vision unterschiedlich (zu pruefen).
- /pricing/: gleich bis auf Bildartefakte.
- /kontakt/: groesste Abweichung - POC hat Brevo-Embed mit Ladebutton statt nativem Formular (-179 px 1440, -255 px 390); rote "Kontakt"-Dachzeile fehlt laut Vision.
- /services/: Karten + Footer gleich; im POC-Shot war ein Nav-Dropdown/Overlay offen (Hover-Artefakt).

## Offene Punkte
1. /kontakt/: Formular-Hoehe (Brevo-Embed vs. Original-Formular) -179/-255 px.
2. /services/ und /features/reputation-management/: live Footer 665/1396, POC 710/1441 (+45) -> seitenspezifische Footer-Variante im Original.
3. /features/local-ads/ 1440 -61, /features/reputation-management/ 1440 -22 / 390 +46.
4. Start: "Alle Branchen"-Karussell + Referenzen-Avatare (domgap home-1440 weiterhin 43.2).
5. Systematisch +20 px Versatz ab Logo-Band auf /pricing*, /branchen/apotheken/, /services/individuelle-anpassung/ (1440).
6. Erster-H2-Selektor trifft auf /branchen/, /use-cases/, /services/ im POC das versteckte Mega-Menue (y negativ) - Messartefakt, kein Layoutfehler.
