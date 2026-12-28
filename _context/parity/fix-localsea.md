# fix/localsea – /services/local-sea/ Höhenparität

Basis 0afb17c. Messung: Playwright gegen live omlocal.de (Sektionsrahmen) vs. POC `next start` (Build `--webpack`).
Skripte/Rohdaten: `_context/parity/localsea/` (measure_orig.py, measure_poc.py, band.py, orig.json, poc_before.json, poc_after_prod.json, Screenshots).

## Sektion für Sektion (y / Höhe)

| Sektion | Orig 1440 | POC vorher | POC nachher | Orig 390 | POC vorher | POC nachher |
|---|---|---|---|---|---|---|
| Hero | 80/808 | 80/808 | 80/808 | 100/955 | 100/955 | 100/955 |
| Logo-Band | 888/300 | 888/300 **+20 Margin** | 888/300 | 1055/572 | 1055/573 **+20** | 1055/573 |
| Dunkles Band „Unterschied …“ | 1188/420 | 1208/**392** | 1188/420 | 1627/1067 | 1648/**871** | 1628/1067 |
| Akkordeon „Vorteile …“ | 1608/662 | 1600/662 | 1608/662 | 2694/1144 | 2519/1144 | 2695/1144 |
| Prozess „Unser Local SEA-Prozess“ | 2270/795 | 2262/**791** | 2270/795 | 3838/1795 | 3663/**1824** | 3839/1795 |
| `!`-Band „Ganzheitliche Lösung“ (weiß) | 3065/344 | 3053/344 | 3065/344 | 5632/653 | 5487/653 | 5633/653 |
| CTA | 3409/720 | 3398/720 | 3409/720 | 6285/858 | 6139/858 | 6286/858 |
| Footer-Start | 4129 | 4118 | 4129 | 7143 | 6997 | 7124* |
| **Seite gesamt** | **4839** | 4811 (−28) | **4822 (−17)** | **8584** | 8415 (−169) | **8562 (−22)** |

\* mobil +1 px aus dem Logo-Band (573 vs 572, global, nicht angefasst).

## Ursachen
1. **Dunkles Band (Hauptursache, mobil −196 / Desktop −28):** Liste im Band mit UA-Margin 16/16 und LI 16/24; Original LI 20/30, Liste ohne Margin (Titelblock → LI = Gap 20, letzte LI → Ende = Padding 80).
2. **Logo-Band:** POC `margin: 0 10px 20px` → +20 px Lücke und 1420 statt 1440 breit; Original volle Breite, kein Abstand.
3. **Prozess-Bereich:** mobil +29 (H2 32/36.8 statt 32/32 = +14; Checkliste 20 px margin-bottom; H2 → Icon 15 statt 20), Desktop −4 (Bild 540 statt 543 wegen 60-px-Gap/Innenpadding statt 40/60 mit Gutter 25).

## Fix (nur `main[data-page-slug='services/local-sea']`)
- `InfoBox.module.css`: dunkles Band `ul { margin: 0 }`, `li { 20px/30px }`.
- `LogoStrip.module.css`: `.section { margin: 0 }`.
- `SplitSection.module.css`: Prozess-Sektion 40/60 ohne Gap/Innenpadding, Spalten-Padding 10 25 10 0 / 10 0 10 25 (Bild x10 w543, Text x603 w827 = live), Inhalt Flex-Spalte Gap 20, Blöcke ohne Margin, H2 line-height 1; mobil Spalten 10 px.
- Innenmaße nachher = live (1440: H2 136, Icons 188/362/505; 390: H2 512 h96, Icons 628/1020/1352).

## Rest-Δ
Alle Inhaltssektionen jetzt deckungsgleich (Footer-Start Desktop 4129 = 4129). Verbleibend **nur Footer**: POC 693 vs 710 (Desktop −17), 1418 vs 1441 (mobil −23) – globale Komponente, auf allen Seiten gleich (local-seo/services zeigen dieselbe Differenz), außerhalb des Auftrags „nur diese Seite“. Hinweis: /services/local-seo/ hat dieselbe Logo-Band-Lücke (+20) – nicht angefasst.

## Verifikation
- `tsc --noEmit` 0; `seed:all` 44/44 (0 failed); `next build --webpack` EXIT 0 (frisches `.next`); `next start`.
- Kontrollen unverändert = diff-v5: /services/local-seo/ 4942 / 9074, /services/ 2398 / 3718.
- Vision-Check mobil (Band + Prozess): keine Überlappung/Abschnitt, Liste lesbar, Icons zentriert.
- Kein Push/Deploy.
