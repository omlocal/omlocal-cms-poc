# fix/logoband20 – 20-px-Versatz ab Logo-Band (Desktop 1440)

## Ursache (gemessen, Playwright/Chrome, getBoundingClientRect/getComputedStyle)
Kein margin-bottom (POC und live beide `0px`). Das Band selbst war **320 statt 300 px** hoch:
- live: Padding 50/10/50, H2 30, Abstand 20, Logo-Zeile 150 (6 Zellen a 220, Padding 10, Gap 20, x 10..1430), +50 = 300
- POC (Desktop-Media-Query `.band`): Gap **30** + Padding-Bottom **60** -> 320

## Fix
`src/components/blocks/LogoStrip.module.css`, `@media (min-width:1025px) .band`: `padding: 50px 10px`, `gap: 20px`;
Logo-Grid `repeat(6, 220px)`, Gap 20 (= Original-Zellraster). Mobil unveraendert.

## Messung (Seitenhoehe live / vorher / nachher; Band y,h)
| Seite @1440 | live | vorher | nachher |
|---|---|---|---|
| /pricing/ | 4599 (1097/300) | 4619 (320) | 4599 (1097/300) |
| /pricing-rechner/ | 5694 | 5715 | 5695 |
| /branchen/apotheken/ | 8926 (905/300) | 8946 (907/320) | 8926 (907/300) |
| /services/individuelle-anpassung/ | 5721 (1077/300) | 5740 | 5720 (1077/300) |

Naechste Sektion: /pricing/ + /pricing-rechner/ 1397 (=live), individuelle-anpassung 1377 (=live).

## Regression (Hoehen gegen vorher)
Unveraendert (Δ0) bei 1440 und 390: /, /branchen/, /services/, /use-cases/, /ueber-uns/; 390 alle Seiten Δ0.
Ausnahme: /features/local-ads/ @1440 -20 (Band jetzt 300 = live, vorher 320); die Seite lag schon vorher
-61 px unter live (nachher -81) – Defizit liegt ausserhalb des Logo-Bands, eigener Fix noetig.
Bestehende Abweichungen ohne Bezug (unveraendert): / +12 (1440)/+22 (390), /services/ +41/+45, /ueber-uns/ 390 -38.
/branchen/apotheken/: Heading nach Band POC 1317 vs live 1205 (Folgeelement-Abstand, nicht Teil dieses Fixes; Seitenhoehe stimmt).

Rohdaten: `_context/parity/fix-logoband20.json`
