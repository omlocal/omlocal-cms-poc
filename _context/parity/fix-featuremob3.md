# fix/featuremob3 – Features-Detailseiten mobil (390)

Basis 038351c (fix/featuresdetail). Gemessen wurde gegen das **LIVE-Original** https://omlocal.de (Playwright, Chrome, 390×844 und 1440×900). Skripte und Messdaten liegen in `_context/parity/featuremob3/`: `sec.py` (Sektionen), `els.py` (H1–H3/IMG-Abgleich), `probe.py`, `edges.py`, `styles.py`, `domgap390.py`.

## Ursachen (gemessen) und Fixes
| # | Befund live ↔ POC (390) | Fix |
|---|---|---|
| A | Alle 5 Seiten: Logo-Band hat im POC 20 px margin-bottom, live 0 („Was ist“ +20) | globals.css: `features/*` mobil `logoStrip` margin-bottom 0 |
| B | local-ads, reputation, storefinder, monitoring: die erste Text/Bild-Sektion („Bedeutung/Warum/Herausforderungen“) hat mobil 0 Padding statt 60/60 (**−120**). Die Textspalte hatte 15+20 statt 20 nach der H2 und 20 statt 14,4+20 nach dem Text (**−15…−29**). | SplitSection.module.css: Sektion 60/60, Textspalte als Flex mit 20 px Gap, Ränder 0, p 14,4, Button +20 (live 1773/1133/1564/1808 = POC) |
| C | „Wie OMlocal!…“: Text→erste Icon-Box live 14,4+20, POC 20 (−14) | globals.css: richText vor iconBoxGrid `padding-bottom:14.4px` (mobil, nicht local-pages) |
| D | local-ads „Was sind Local Ads?“ H2 schrumpfte im Spalten-Flex auf 293 px | InfoBox.module.css: mobil `align-self:stretch` → **370**; Desktop features/* `flex:1` → **1347** (live 1347) |
| E | Fazit-CTA: live ist der 200-px-Bildslot **leer**, der POC zeigte dort die Produktillustration 370×200 | globals.css: `features/*` mobil CTA-Bild `visibility:hidden`. Der Slot bleibt, Höhe und Position wie live. |
| F | local-pages: die alten Mobil-Regeln (fix/featureshub, gegen orig-jina gebaut) trafen nur die Anker. Gegen live wichen ab: Was-Band x0/390 statt x10/370; Warum-Bild 370×314 statt 350×297 ohne 20er-Abstand; Button 58 hoch/schwarz statt 42/rot; Akkordeon-Sektion 60/60 (Regel aus der Akkordeonzone gewann) statt 10/10; Akkordeon im dunklen Look statt Elementor-Standard (1 px #D5D8DC, ohne Gap); Wie-H2 32 statt 10 unter der Sektion; Icon-Boxen 15 px Icon-Abstand, rote Icons, linksbündig statt 0, #292929, zentriert; IconBoxGrid 140 Padding unten statt 10; Fazit ohne 200-Slot, Karte x20/350, Padding 33/25/46 statt x10/370 und 35, Titel 25/30/600 statt 23/27.6/500, Button 20 px/schwarz statt 15 px Outline 2 px | Mobil-Block in globals.css **ersetzt** (nur `max-width:767px`). Der Desktop-Block (≥768) bleibt unberührt. |

## Ergebnis 390: Sektionen y/h (live | vorher | nachher)
| Seite | Sektion | live | vorher | nachher |
|---|---|---|---|---|
| local-pages | Was sind | 1441/583 | 1462/583 | 1442/583 |
| local-pages | Warum | 2024/960 | 2044/968 | 2024/960 |
| local-pages | Vorteile | 2984/1042 | 3013/1166 | 2984/1042 |
| local-pages | Wie (H2) | 4036 | 4211 | 4036 |
| local-pages | Fazit | 5144/836 | 5510/640 | 5145/836 |
| local-ads | Bedeutung | 2197/1773 | 2217/1624 | 2197/1773 |
| local-ads | Vorteile | 3970/1100 | 3842/1100 | 3971/1100 |
| local-ads | Fazit | 6287/948 | 6145/948 | 6289/948 |
| reputation | Warum ist | 2235/1133 | 2256/978 | 2236/1133 |
| reputation | Warum aktives | 5625/683 | 5477/683 | 5626/683 |
| reputation | Fazit | 6307/858 | 6159/858 | 6308/858 |
| storefinder | Herausforderungen | 2241/1564 | 2262/1410 | 2242/1564 |
| storefinder | Warum so wichtig | 6416/674 | 6268/674 | 6417/674 |
| storefinder | Fazit | 7090/858 | 6942/858 | 7091/858 |
| monitoring | Warum ist (1) | 2243/1808 | 2264/1653 | 2244/1808 |
| monitoring | Vorteile | 4051/1418 | 3918/1419 | 4052/1419 |
| monitoring | Fazit | 7367/918 | 7234/918 | 7369/918 |

Alle H1/H2/H3/IMG liegen nachher bei **dy ≤ ±2** (`nachher390-els.txt`). Einzige Ausnahme ist die Logo-Band-H2 von local-pages (−10, live 2-zeilig 350 breit). Die stand schon vorher so und gehört nicht zu dieser Lane.

## Seitenhöhe 390
| Seite | live | vorher | nachher | Inhaltsende (Footer-Top) live → nachher |
|---|---|---|---|---|
| local-pages | 7356 | 7592 | 7422 | 5980 → 5981 |
| local-ads | 8611 | 8535 | 8678 | 7235 → 7237 |
| reputation | 8541 | 8459 | 8608 | 7165 → 7166 |
| storefinder | 9324 | 9242 | 9391 | 7948 → 7949 |
| monitoring | 9661 | 9594 | 9728 | 8285 → 8287 |

Der Inhalt endet jetzt ±2 px wie live. Die restlichen **+66/67 px** kommen nur aus dem **Footer**: Der POC hat dort den Button „Cookie-Einstellungen“ (45 px + Abstand, `Footer_cookie`), das Original nicht. Blendet man ihn aus (domgap HIDE_CSS), ist die Seitenhöhe **±2**: 7356→7357, 8612→8613, 8541→8543, 9324→9326, 9662→9663. Der Button ist global und gewollt (Consent erneut öffnen) und wurde hier nicht angefasst. Das ist auch der Grund, warum live local-pages 1440 jetzt 4936 statt früher 5001 misst: Der Inhalt ist identisch, Footer-Logo dy+1.

## Weitere Checks
- **H2-Breite** „Was sind Local Ads?“: 390 → **370** (live 370), 1440 → **1347** (live 1347).
- **Extra-Bild im Fazit**: nachher auf keiner der 5 Seiten bei 390 sichtbar. Der 200-px-Slot bleibt leer wie live (Sichtvergleich `cmp-la-b`).
- **Desktop-Regression 1440**: local-pages vorher 5002 → nachher **5002**, alle H2/H3 dy 0 ab „Wie“. local-ads 5185 → **5184**. Die bestehende Desktop-Abweichung von local-ads (Inhalt −62 ab „Bedeutung“) besteht unverändert weiter und ist offen.
- **Sichtvergleich** (Crops orig|POC in `shots/`, nicht eingecheckt): Button, Icon-Boxen, Akkordeon und Fazit-Karte von local-pages laut Vision ohne erkennbare Unterschiede. Rest-Unterschied: Bei 2-zeiligen Akkordeon-Titeln sitzt der Chevron live oben, im POC mittig.

## domgap 390 (5 Seiten, `dg-vorher/` → `dg-nachher/`)
| | FEHLT | ZUSATZ | GEOMETRIE | STIL |
|---|---|---|---|---|
| vorher | 20 | 44 | **411** | 294 |
| nachher | 20 | 40 | **63** | 286 |

Scores: local-pages 59.9→38.9, storefinder 48.3→36.4, reputation 47.7→35.0, local-ads 47.0→34.7, monitoring 45.5→34.0. Die FEHLT (je 4) kommen aus dem Footer (Soft-Hyphen-Text, „Mit ♥ im Pott“) und gehören in die globale Lane.

## Verifikation
`tsc --noEmit` 0 · `next build --webpack` 0 · seed:all IMPORT_ALL_OK 44/44 (failed 0) · seed:globals revalidate 200 · seed:redirects REDIRECT_IMPORT_OK.

## Offen
- Footer: Button „Cookie-Einstellungen“ macht +66 px gegenüber live (globale Lane).
- local-ads 1440: Inhalt −62 ab der Bedeutung-Sektion, dazu ein Logo-Band-Margin +20 auch auf Desktop. Beides nicht Teil dieser Mobil-Lane.
- local-pages Desktop: Akkordeon noch im dunklen POC-Look, live im Elementor-Standardlook (1 px #D5D8DC). Die Höhe stimmt, deshalb nicht angefasst.
