# fix/akkordeonzone – Akkordeon-/CTA-Zone der Feature-/Service-Detailseiten

Basis 1d072f6, Branch `fix/akkordeonzone`. Beleg: `diff-v4.md` (Muster: Worst-Band bei ~70 % Seitenhöhe
auf 8 Feature-/Service-Details). Referenzen: orig-jina 1440 (`omlocal-operativ/_context/abnahme/orig-jina`),
Original-Snapshot-HTML, Live-CSS (`swift-performance/.../0380a5c2….css`, Post 29) und **Live-Messung
omlocal.de per Playwright 1440/390** (`akkordeonzone/live*.json`, Skripte `probe_live*.py`).

## Befund (Messung, nicht Schätzung)

| Bereich | Original (live) | POC vorher | Ursache |
|---|---|---|---|
| „Warum ist … so wichtig?“ / „Ganzheitliche Lösung“ (Band mit `!`-Icon, liegt bei 68–75 % Höhe) | **#F6F6F6**, schwarzer Kreis, dunkler Text (local-sea: weiß) | **#292929**, rotes Quadrat, weißer Text | InfoBox kannte „hell“ nur per Titelliste (/pricing, /implementierung) |
| Akkordeon-Einträge | aneinander, Raster **53 px** (50 + 3 Rand), offenes Panel 137 px (p-Nachlauf 14.4) | Raster 56 px, Panel 123 px | Doppelrand + kein p-Nachlauf |
| Akkordeon-Split Spalten | 40/60 bzw. 60/40 (Bild 568 → img 543, Text 852 → 827), Gutter 25, Spalten-Padding 10 | 50/50 mit 60-px-Gap (services: Text 670 statt 827 → H2 zweizeilig) | generisches Split-Raster |
| Titel Akkordeon | features 20/20 700, services 16/17 700 | 20 (mobil 18) / 600 | – |
| Mobil | **Bild über** Überschrift, Spalten 10 px, Sektion 60/60 | Bild unter Akkordeon, 60+60 Innenpadding | Mobil-Order |
| Services-Button nach Akkordeon | Widget 80 px (60 + 20) | 60 px | – |
| CTA „Fazit“ | Band 720, Karte 1420×600, Bild 568, Titel 40 | identisch (720 / 600 / 568 / 40) | **keine Abweichung** – orig-jina zeigt 644/535, weicht aber selbst von live+CSS (min-height 600) ab |

## Umsetzung (gescopet)

- `SplitSection.tsx`: `data-has-accordion="true"` an der Split-Sektion mit Akkordeon.
- `SplitSection.module.css`: neuer Block nur für `main[data-page-slug^='features/']`,
  `services/local-se*`, `services/individuelle-anpassung` × `.split[data-has-accordion]`:
  Padding 60/60, Raster 60/40 bzw. 40/60, Gutter 25, Flex-Spalte gap 20, H2 lh 1, Text-Nachlauf 14,
  Button-Nachlauf 20 (services); mobil Bild oben, Spalten 10 px.
- `Accordion.module.css`: gleiche Seiten-Scopes: gap 0, Folge-Einträge ohne Oberkante, Titel 700,
  Panel-Nachlauf 29.4 (mobil 21.4), services 16/17, features mobil 20.
- `InfoBox.tsx`: Datenregel – Band mit Ausrufezeichen-Icon (`viewBox 0 0 192 512`/`exclamation`) → `bandMuted`
  (live geprüft auf 16 Seiten: alle 8 `!`-Bänder hellgrau, nur local-sea weiß).
  `InfoBox.module.css`: `services/local-sea` → `.bandMuted` weiß.
- `/use-cases/*`, `/branchen/*`, `/services/implementierung/`, `/pricing/` nicht im Selektor-Scope.

## Messung nachher (Seitenhöhe POC vs. Original; Δ vorher → nachher)

| Seite | 1440 | 390 |
|---|---|---|
| features/monitoring-reporting | 5610 / 5610: −41 → **0** | 9707 / 9726: −76 → **−19** |
| features/storefinder | 5620 / 5635: −20 → **−15** | 9354 / 9389: −66 → **−35** |
| services/local-seo | 4942 / 4920: +77 → **+22** | 9074 / 9052: +100 → **+22** |
| features/local-listing-management | 5493 / 5476: −27 → **+17** | 9413 / 9449: −89 → **−36** |
| services/local-sea | 4811 / 4836: +13 → −25 | 8415 / 8576: −111 → −161 |
| features/reputation-management | 5229 / 5213: +9 → +16 | 8569 / 8561: +3 → +8 |
| features/local-pages | 4977 / 5001: −52 → −24 | 8264 / 7421: +821 → +843 |

Akkordeon-Sektion selbst (live vs. POC): monitoring 754/753, storefinder 798/797, reputation 595/595,
local-seo 742/742, local-sea 662/662; mobil monitoring 1418/1419, storefinder 1331/1331, local-seo 1408/1408,
local-sea 1144/1144. Einträge 50/53 px (mobil 64/44) exakt, img 543×383 @x10, Text @x603 w827 exakt.
`!`-Bänder: 374/344 px, #F6F6F6 (local-sea #FFF) = live.

Die verbleibenden Gesamt-Δ (local-sea, local-seo +22 = Versatz **oberhalb** der Zone, z. B. Akkordeon-Band
startet bei local-seo 20 px später; local-sea Prozess-/„Unterschied“-Band) liegen außerhalb dieser Zone.

**Kontrollen unverändert** (vorher = nachher): branchen/zahnaerzte 8895/13475, use-cases/brand-management
4846/8703, services/implementierung 5496/9538, pricing 4645/7263.

## Verifikation

- `tsc --noEmit` 0 · `next build --webpack` EXIT 0 · `seed:all` 44/44 (0 failed) · `next start` :3587
- Playwright 1440+390 auf 14 Seiten (`akkordeonzone/measure.py`, `probe_poc.py`; `before/`/`after/measure.json`)
- Vision-Check (`cmp-*.png`: orig | vorher | nachher): Akkordeon-Raster, Chevron links, Spalten 60/40,
  `!`-Band hell mit schwarzem Kreis = Original; mobil Bild über Überschrift (lazy, lädt beim Scrollen –
  `after/zone-monitoring-390.png`), kein Overflow.

## Offen / nicht gemacht

- **features/local-pages** hat im Original ein anderes Akkordeon (einspaltig, Bild über Text, 1400 breit,
  1 px #D5D8DC-Rand, transparente Titel) – eigener Fix nötig; mobil +843 kommt von dort und von weiter unten.
- CTA-Karte: Radius 16 statt 20, Schatten `0 0 10px -5px` statt `0 0 10px 0` (betrifft auch /branchen → nicht angefasst).
- Services-Titel mobil 58 = live, desktop 47 = live; orig-jina-Höhen weichen bei der CTA (644 statt 720) von live ab.
