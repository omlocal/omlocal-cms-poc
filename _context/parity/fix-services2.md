# fix/services2 – Cluster E: Services-Hub-Kacheln + /services/individuelle-anpassung/

Basis abbc711. Referenz: das Original live https://omlocal.de, gemessen mit Playwright/Chrome. POC lokal unter `next start -p 3507`.
Die DOM-Gap-Reports für vorher und nachher liegen in `fix-services2/domgap-{vorher,nachher}.md`. Erzeugt wurden sie mit domgap.py, POC = localhost:3507.

## Befund

### Inhalt
- **Kein Inhalt fehlte.** Die Akkordeon-Titel und -Texte auf /services/individuelle-anpassung/ waren vorhanden. Nur das Markup war ein anderes:
  - Titel als `span` statt `a.elementor-accordion-title`
  - Text als `div` mit pre-line statt `<p>`
- Die Hub-Kacheln waren `ul > li > figure > figcaption > a`. Das Original nutzt `div.e-loop-item … p.elementor-heading-title > a`.

### Kartenstil des Originals (gemessen)
| Eigenschaft | Original | Brief |
|---|---|---|
| Karte | 453x342 | – |
| Rahmen | 1px solid rgb(41,41,41) | #bfbfbf (falsch) |
| Radius | 20 | 20 |
| Schatten | 0 0 10px -5px rgba(0,0,0,.5) | „kein Schatten“ (falsch) |
| Bild | 280 hoch, Radius 20 20 0 0 | – |
| Titel | p 20/20 600, Padding 20/30 | – |

Der POC hatte diesen Stil schon. Er bleibt unverändert, weil das Live-Original gilt.

### Ursache der −193 px auf /services/individuelle-anpassung/ 1440
| Stelle | Original | POC | Abweichung |
|---|---|---|---|
| Sektion „Der Customizing-Prozess“ | Container 1030, Padding 140/140, Titel 28 px, Icon 50 px | lose Blöcke auf 1400 px Breite, 2 statt 3 Zeilen, 20 px Abstand unten | −232 |
| Zwischen Logo-Band und Info-Box | kein Abstand | 20 px | +20 |
| Vorteils-Split am Ende | ohne Nachlauf | 20 px Nachlauf | +20 |

## Änderungen
- **`CardGrid.tsx` / `.module.css`:** Das statische Raster ist jetzt `div[role=list] > div[role=listitem]`, der Titel ein `p.cardTitle` (20/20 600, volle Breite). Das Karussell auf `/` bleibt `li`.
- **`Accordion.tsx` / `.module.css`:** Der Titel ist `<a>` ohne href (nicht interaktiv, in `summary` zulässig) und so breit wie der Text. Der Inhalt ist `<p>` pro Absatz, Abstand 14.4 wie im Original.
- **`IconBoxGrid.module.css` + `Heading.module.css`:** Die lose Prozess-Sektion auf individuelle-anpassung hat jetzt das Original-Maß:
  - Container 1030 zentriert, ≥768 px
  - Icon 50, Abstand 15, Titel 28/33.6, Eintragsabstand 20
  - 140 px Abstand unten
  - mobil: Icon über dem Text

  Bei Splits auf individuelle-anpassung und local-seo entfällt der Nachlauf der letzten Icon-Box-Gruppe.
- **`LogoStrip.module.css`:** `.band:has(+ [data-block=infoBox])` hat `margin-bottom: 0`. Das gilt global für alle Seiten mit dieser Abfolge und korrigiert z. B. auch /services/implementierung/: Sektion jetzt bei 1565 wie im Original, vorher 1585.

## Verifikation
- `tsc --noEmit`: 0
- `next build --webpack`: EXIT 0
- seed:all: IMPORT_ALL_OK, 44/44 Seiten, errorRate 0 %
- seed:globals und seed:redirects: OK

### DOM-Gap (Score: niedriger = besser)
| Seite-Breite | vorher | nachher | Höhe Orig | POC vorher | POC nachher |
|---|---|---|---|---|---|
| services-1440 | 67.8 | 57.5 | 2354 | 2350 | 2350 |
| services-390 | 46.8 | 36.5 | 3676 | 3677 | 3677 |
| individuelle-anpassung-1440 | 68.9 | **46.7** | 5656 | 5463 | **5655** |
| individuelle-anpassung-390 | 51.8 | **35.5** | 9917 | 9776 | 9928 |
| local-seo-1440 | 56.1 | 50.9 | 4855 | 4874 | **4854** |
| local-seo-390 | 43.2 | 38.8 | 8987 | 9013 | 8993 |
| local-sea-1440 | 53.4 | 50.0 | 4774 | 4774 | 4774 |
| local-sea-390 | 41.0 | 38.3 | 8519 | 8521 | 8521 |
| implementierung-1440 | 50.2 | 46.8 | 5425 | 5448 | 5428 |
| implementierung-390 | 50.3 | 50.7 | 9495 | 9497 | 9477 |

Über die 10 Messungen: FEHLT 88 → 40, ZUSATZ 87 → 79, GEOMETRIE 551 → 505.

### Was FEHLT jetzt nicht mehr auftaucht
- Auf allen Seiten die `p`-Kacheltitel des Hubs
- Die 4 Akkordeon-`a` und der Akkordeon-`p`
- Die `li`-Kachel-ZUSÄTZE des Hubs

Übrig bleiben pro Seite nur 4 FEHLT/ZUSATZ-Paare aus dem Footer. Das ist ein reiner Textunterschied (`Angebots&shy;kommunikation` und „Mit ♥“) und gehört nicht zu Cluster E.

### Playwright 1440 + 390 (verify.py)
- Hub: alle 4 Titel als sichtbares `P`.
- Karte 1440: 453x342, 1px rgb(41,41,41), Radius 20, Schatten wie im Original.
- Karte 390: 370x342.
- individuelle-anpassung: alle 4 Akkordeon-Titel als sichtbares `A`, der erste Text als sichtbares `P`.
- Sichtvergleich der Screenshots: Prozess-Sektion als zentrierte schmale Spalte mit roten Icons, Hub mit 3 Spalten und gerahmten Karten. Kein Layoutbruch.

## Offen / bewusst nicht gemacht
- **individuelle-anpassung-390 (+11 px)** und **implementierung-390 (−18 px):** Das sind schon vorher vorhandene Sektionsdifferenzen in anderen Sektionen, die sich teilweise aufheben. Nicht Teil von Cluster E.
- **Akkordeon-Titel:** Die Höhe ist 17 statt 21. Das ist Inline-Box-Metrik und ohne Auswirkung auf das Layout.
- **Hub-Kachel:** Der Titel liegt 4 px höher (Karte bei 911 statt 915).
- **Header-Navigation (ZUSATZ a/li):** Der POC hat Desktop-Nav-Links, wo das Original ein anderes Markup nutzt. Gehört zu einem anderen Cluster.
