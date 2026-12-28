# Fix fix/akkordeon – Akkordeon-Chevron, Sektionsband, /pricing/ Preisblock

Basis 598b53f, Branch `fix/akkordeon`. Beleg: `omlocal-operativ/_context/parity/visuelle-bewertung-v2.md`
(P1 #3 Akkordeon-Symbolik, P1 #4 Sektionshintergrund, P2 #8 Preisblock-Farbinversion),
Original-Referenzen: `_context/abnahme/orig-jina/*.png`, `_context/original-snapshot/html/*.html`,
`_context/parity/breakpoints/orig_mirror/pricing.html` + CSS-Bundle, Live-CSS von /pricing-rechner/.

## 1. Was die uncommitteten Aenderungen schon erledigten (uebernommen)

| Befund | Umsetzung | Beleg |
| --- | --- | --- |
| Akkordeon: `+`/`−` rechts | Chevron **links** im dunklen Balken (`Accordion.tsx/.module.css`): zu = weisses `>` (#F6F6F6), offen = rotes `v` (#E50812), `::before/::after` entfernt | orig-jina 1440, Elementor accordion |
| /pricing/ Preisblock invertiert | Dunkles Band (#292929) mit Titel 32/38.4 weiss + rotem 60er-Quadrat, Absatz 20/30, **zentriertem Check-Block** (736 px, 50er weisser Kreis mit rotem 25-px-Haken, Titel 28/33.6 #F6F6F6), Fussnote 12/18 #CBCBCB zentriert (`InfoBox.bandPricing`, `groupBlocks` Checks-Erkennung) | orig-Mirror Elementor `2d2dfc0`, orig-jina `pricing.png` (Balken 585 px in beiden) |
| /pricing/ „So funktioniert es“-Karten | einspaltige **Schrittliste** statt Karten-Grid (`IconBoxGrid.stepList`, `data-layout="steplist"`): rotes 50er Kreis-Pfeil-Icon links, Titel 28/33.6, Absatz 20/30, keine Rahmen; mobil Icon zentriert darueber | original-snapshot `pricing.html`: Text-Widget „**So funktioniert es:**“ + 3 Icon-Boxen `elementor-view-default` mit `fas-arrow-alt-circle-right`, **kein** Spalten-/Karten-Grid |
| Akkordeon-Sektion auf grauem Band | `.accordionSection` (#F6F6F6, Padding 60/60) + `contentRunEnd` bricht den Lauf vor der Folge-Ueberschrift (weisse Sektion danach) | orig-jina: 13 von 16 Akkordeon-Seiten |

## 2. Was ich korrigiert / ergaenzt habe

### a) Graues Band war zu pauschal (3 Seiten falsch)
Pixel-Messung der orig-jina-Seiten (Spalte x=5, 1440): Akkordeonbalken liegen auf **#F6F6F6** auf
`features/*` (6), `use-cases/*` (5), `services/implementierung` – aber auf **#FFFFFF** auf
`services/local-sea`, `services/local-seo`, `services/individuelle-anpassung`. Dort ist erst die
Prozess-Sektion grau (z. B. local-sea: weiss 1608–2268 mit Akkordeon, grau 2268–3064 „Unser Local
SEA-Prozess“). Die pauschale Regel `.accordionSection` (auch in `SplitSection.tsx`) war also auf
3 Seiten falsch.

Umsetzung: `SplitSection` bekommt `accordionBand` als Prop; `BlockRenderer` setzt es nur, wenn die
Akkordeon-Sektion **nicht** direkt auf das dunkle Info-Band folgt (Datenregel, kein Slug-Hardcode:
in allen 13 grauen Faellen steht eine weisse Split-Sektion davor, in den 3 weissen Faellen das
dunkle Band). Geprueft: 16/16 Seiten treffen die Originalfarbe (Erwartung aus Pixel-Messung).

### b) /pricing/ „Warum OMlocal!?“ war invertiert (im Auftrag „Farben wie Original“)
Original (orig-jina `pricing.png`: Band 2856–3171, 315 px, #F6F6F6; orig-Mirror Elementor `699bc46`):
hellgraues Band, Icon **60x60 schwarzer Kreis #181818** mit 30-px-`!`, Titel 32/38.4 #181818,
Absatz 20/30 #292929, Padding 80/0, Abstand 20; mobil unveraendert (Icon zentriert darueber,
Titel 32, Absatz 20/30). POC war hier dunkel (#292929) mit rotem Quadrat.
Umsetzung: neue Band-Variante `.bandMuted` (`InfoBox.tsx`: `/^Warum OMlocal!\?*$/i`).
Gegenprobe /pricing-rechner/ (dort ebenfalls „Warum OMlocal!?“): Live-CSS
(`wp-content/cache/swift-performance/.../31a8d369...css`, Post 3235) gibt dem umschliessenden
Container `cacddf0` `background-color: var(--e-global-color-d321d5a)` = **#F6F6F6** und dem Icon
`d4bc3d7` = **#181818** – dieselbe Variante, also auch dort korrekt.

## 3. Verifikation (Playwright, Chromium 1228, Prod-Build auf 127.0.0.1:3211)

* `npx tsc --noEmit` → Exit 0
* `npm run build` → Exit 0
* `npm run seed:all` → Exit 0, `pagesExpected 44 / pagesImported 44 / failed 0`, `IMPORT_ALL_OK`
* Akkordeon, 16 Seiten x 2 Viewports (1440, 390) = 32 Faelle: alle ok
  – Chevron erstes Kind im `summary`, Abstand links 20 px (mobil 20), `::before/::after` = none
  – Sektion #F6F6F6 auf 13 Seiten, #FFFFFF auf den 3 /services/-Seiten (wie Original)
  – Balken #292929, Titel #F6F6F6, offener Inhalt weiss
* /pricing/ 1440 + 390: Band #292929, Padding 80/80, Hoehe 585; Checks 50x50 weisser Kreis,
  Radius 50 %, Haken #E50812, Titel 28 px #F6F6F6; Fussnote 12 px #CBCBCB zentriert;
  „So funktioniert es“ = `data-layout="steplist"`, 3 Eintraege, **0 Karten**; Icon 50 px #E50812.
  „Warum OMlocal!?“: #F6F6F6, 314 px (Original 314), Badge 60 px #181818 rund, Titel 32/38.4,
  Absatz 20/30. Gesamthoehe 4613 (Original 4599, vorher +271).
  Side-by-side-Crops: `_context/parity/fix-akkordeon-shots/cmp-*`.
* Keine Nebenwirkung: `steplist` nur auf /pricing/ + /pricing-rechner/ (dort ebenfalls
  „So funktioniert es“ mit 3 Schritten laut Live-Seite), Check-Band nur auf /pricing/,
  Karten-Grids auf /features/local-listing-management/ und /features/storefinder/ unveraendert.

## 4. Offen (nicht Teil dieses Auftrags, weiter in der Bewertung v2)

* /pricing/ Inline-CTA „Jetzt Demo-Termin buchen“: Original schwarze Pille mit Kalender-Icon,
  POC rot ohne Icon (P1 #1/#6, seitenweit).
* /services/local-sea|local-seo|individuelle-anpassung/: die graue Prozess-Sektion ist im POC
  nicht als Split gruppiert (Bild steht als eigener `image`-Block, Ueberschrift + Checkliste auf
  weiss) – erklaert die Mehrhoehe; Akkordeon-Sektion ist jetzt aber farblich korrekt.
* Aktiver Menuepunkt, Hero-CTA-Icon, ueber-uns-Team, branchen-Kartenrahmen (P1/P2 anderswo).
