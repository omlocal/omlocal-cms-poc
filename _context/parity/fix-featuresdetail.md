# fix/featuresdetail – Cluster C (Features-Detailseiten)

Basis abbc711. Fortsetzung der abgebrochenen Lane. Die vorgefundenen Diffs (globals.css, Accordion.tsx/.module.css, SplitSection.module.css) waren syntaktisch in Ordnung und wirksam und wurden behalten.

## Änderungen
- **Akkordeon** (Accordion.tsx/.module.css): Titel als `<a class=title>` wie im Original (`elementor-accordion-title`), Panelinhalt als `<p>` je Absatz (14.4 px Abstand). Die Inhalte standen bereits im Seed. Es fehlte kein Inhalt, nur das Markup war anders.
- **Split-Bilder /features/\***: Radius 20 px, kein Schatten. Das ist live gemessen; das Original hat **keine** 15 px + Schatten. local-pages: Radius 0. Erste Text/Bild-Sektion 60/40 ohne Gap (Text x10 827 breit, Bild x887 543 breit). Mobil steht das Bild über dem Text.
- **/features/local-pages/ Desktop**: gestapeltes Layout wie live (H2/Text volle Breite, Illustrationen zentriert, Akkordeon 1374 breit), Fazit als helle 710er-Karte ohne Bild. Neu in dieser Fortsetzung: Akkordeon→„Wie“-H2 140→24 (H2 y 3522→**3406**, live 3406), IconBoxGrid-Padding 15/10 (!important, vorher 140 unten), Karte inhaltshoch, btnRow 15, Button ohne Schatten.

## Messungen (live ↔ POC, 1440)
| Element | live | POC |
|---|---|---|
| Fließtext „Was sind…“ | 1420×120, 20/30 | 1420×120, 20/30 |
| Text Multi-Location (local-ads, rep.) | 827×120 / 827×210 | 827×120 / 827×210 |
| Akkordeon-Panel-p (rep./local-ads/indiv.) | 781 breit (Panel 821) | 781 (Panel 821) |
| Akkordeon-Panel local-pages | 1398 | 1374 |
| Split-Bilder Radius/Schatten | 20px / none | 20px / none |
| local-ads 390 Illustrationen | y2267 350×167, y4040 350×316 | y2227 350×167, y3912 350×317 (vorhanden) |

Akkordeon-Zustand: Item 1 ist offen auf local-pages, local-ads, storefinder und monitoring-reporting; alle sind zu auf reputation-management. Live und POC sind gleich (1440 und 390).

Seitenhöhen body.scrollHeight live→POC, 1440: local-pages 5001→5002, reputation 5213→5191, local-ads 5245→5185, storefinder 5635→5567, monitoring 5610→5557. Bei 390: 7421→7592, 8561→8459, 8676→8535, 9389→9242, 9726→9594.

## domgap (lokal gegen :3505, `_context/parity/domgap/`)
vorher (`report-vorher.md`): FEHLT 24 · ZUSATZ 63 · GEOMETRIE 505 · STIL 377; local-pages-1440 Höhe 4936→5389, Score 81.6
nachher (`report.md`): FEHLT 24 · ZUSATZ 63 · GEOMETRIE 496 · STIL 377; local-pages-1440 Höhe 4936→**4937**, Score 59.5
Alle 24 FEHLT kommen aus dem Footer („News- & Angebots­kommunikation“ mit Soft-Hyphen, „Mit ♥ im Pott“ als anderer Text). Im Inhalt fehlt nichts.

## Verifikation
tsc 0 · `next build --webpack` 0 · seed:all IMPORT_ALL_OK · Screenshots in `_context/parity/shots/` (orig/poc × 1440/390 × 5 Seiten).

## Offen
- local-pages 390 ist +171 px höher (die Desktop-Regeln greifen erst ab 768).
- local-ads/reputation 390 sind 100–140 px kürzer. „Was sind Local Ads?“-H2 ist 293 breit statt 370 (Icon-Zeile).
- Fazit-CTA mobil zeigt ein Zusatzbild 370×200, das live nicht zu sehen ist.
- Footer-FEHLT gehört in eine globale Lane.
