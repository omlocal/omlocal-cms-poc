# fix/seo1410 — Restpunkte announcements-390, Prozess-Sektion services 1440, lebensmitteleinzelhandel 1440

Basis cf07c8d, Port 3537, Referenz live https://omlocal.de, domgap v3.1 `--pin 2026-12-31-firstvisit`.
Komplettlauf 84 Seiten (42 Pfade × 1440/390) gegen r7-integration:

| | FEHLT | ZUSATZ | GEOM | STIL | ME | Ø |
|---|---|---|---|---|---|---|
| r7-integration | 0 | 125 | 371 | 24 | 131 | 2,36 |
| fix/seo1410 | 0 | 125 | **258** | 24 | 136 | **2,20** |

ME +5 = vorher als GEOM gezaehlte div->p-Paare, die jetzt in Toleranz liegen (kein neues Problem).
Keine Seite mit mehr GEOM/ZUSATZ/STIL als vorher.

## (a) /features/announcements/ 390 — GEOM 72 -> 0, Hoehe 8452 -> 8430 (live 8429)
Ursachen gemessen:
1. **+22 px Hero**: `.hero.withSub { min-height: 761px }` (mobil) griff auch fuer den Detail-Hero.
   Live 21e02e0 hat keine Mindesthoehe: 80 + 549 + 30 + 80 = 739. POC 761, Inhalt mittig -> H1 +11,
   alles danach +22. Fix: `.hero.detail { min-height: 0 }` (mobil). local-ads (799, inhaltsbestimmt) unveraendert.
2. **Akkordeon-Titel x 38 statt 62**: Icon floatet, war aber fix 18 px hoch; bei 20-px-Titeln liegt die
   2. Zeile (y 20) unter dem Float -> Zeilenbox beginnt bei x 38 (Box 246). Live-Icon ist 23 hoch.
   Fix: `.icon { height: 1.15em }` (16 px Titel -> 18,4, 20 px -> 23).

## (b) /services/local-seo/ + /services/individuelle-anpassung/ 1440 — GEOM je 11 -> 1
Prozess-Sektion (Checkliste, kein Akkordeon) fiel nicht unter die Akkordeon-Zonen-Regeln:
POC-Zeile hatte 10 px Innenpadding (+10 Margin), Spalten 560/840 mit 10 px Padding rundum.
Live: Zeile x10 w1420 ohne Padding, Bildspalte 568 (10/25/10/0), Textspalte 852 bei 578 (10/0/10/25).
Fix: `.processSection` auf diesen Slugs (>=768) gleiches Raster -> H2 x603 w827, H3 x668 w762, Bild x10 543 breit.
local-sea war schon korrekt (Prozess-Sektion dort mit Akkordeon) und bleibt 1/2.

## (c) /branchen/lebensmitteleinzelhandel/ 1440 — GEOM 4 -> 1, Hoehe 8866 -> 8864 (live 8821)
1. **Hero-Spalten 710/710 statt 712,5/707,5**: Elementor-Flex (beide 50 %, shrink 1) verteilt den
   20-px-Gap-Ueberhang nach innerer Basis (Copy hat 20 % Padding): Copy -7,5, Bild -12,5.
   Fix: `.hub/.detail .inner` Spalten `calc(50% - 7.5px) / calc(50% - 12.5px)`, Copy-Padding 40 % + 3 = 288.
   Damit Bild ueberall exakt 636,75 breit (live) -> Sonderregel fix/localads1440 (`padding-left: 2px`) entfernt.
   Nebeneffekt: /branchen/ 1440 Hoehe 3909 -> 3907 = live.
2. **H1 umgebrochen**: live laesst 'Lebensmitteleinzelhandel' (550 px) ueber die 425-px-Spalte laufen
   (1 Zeile), POC brach per `overflow-wrap: break-word` auf 2 Zeilen. Fix: Desktop (>=1025) `.hub/.detail .h1 { overflow-wrap: normal }`.
3. **Die +43 px sind NICHT im Inhalt, sondern im Footer** (Hauptinhalt deckungsgleich ±2):
   live-Footer auf genau dieser Seite 665 statt 710 — der Borlabs-Link „Cookie Einstellungen" rendert
   live hier leer (span 0 px, Footer-Unterzeile 167 statt 212). Auf allen anderen Seiten (z. B. local-ads)
   ist er live sichtbar (710). Live-Anomalie (wohl Seiten-Cache ohne Borlabs-Shortcode); **bewusst nicht
   nachgebaut** (Cookie-Einstellungen muessen erreichbar bleiben). Gleiches Muster vermutlich bei
   autowerkstaetten/fitnessstudios/hotels/reputation-management (+45/+46).

## Hinweis Subpixel
Branchen-Detailseiten 1440 jetzt 2 px kuerzer als live (z. B. apotheken 8924 vs 8926). Hero ist jetzt
exakt (824,97 live vs 825,25 POC); der Rest-Drift liegt in spaeteren Sektionen und war vorher durch
den 2 px zu hohen Hero kaschiert. Innerhalb Toleranz, keine GEOM-Funde.

## Regressionscheck (1440/390)
features/announcements 1,1/0,0 · features/local-ads 1,1/0,0 (vorher 1,0 bei 390) · services/local-sea 1,2/1,5 ·
services/local-seo 1,2/1,6 · services/individuelle-anpassung 1,1/2,0 · branchen/lebensmitteleinzelhandel 2,2/2,2 (vorher 3,3/2,2).

Geaendert: `src/components/blocks/Hero.module.css`, `Accordion.module.css`, `SplitSection.module.css`.
