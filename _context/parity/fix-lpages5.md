# fix/lpages5 – /features/local-pages/ gegen LIVE (1440 + 390)

Basis 2c00c79, frischer Seed (seed:all/globals/redirects), Build `next build --webpack`.
Messung: domgap-Kopie `_context/lpages5` (DG_POC=http://localhost:3523).

## Ergebnis (Vorher -> Nachher)

| Breite | Score | Hoehe orig -> poc | GEOM | STIL |
|---|---|---|---|---|
| 1440 | 17.9 -> **8.1** | 4936 -> 4937 (vorher) / **4938** (+2) | 34 -> 11 | 19 -> 3 |
| 390  | 10.4 -> **8.1** | 7356 -> 7356 | 9 -> 3 | 9 -> 0 |

Hinweis: Die im Auftrag genannten Ausgangswerte (1440 Score 32.1 / Hoehe 5158, 390 Score 30.3 / 81 GEOM)
liessen sich auf 2c00c79 mit frischem Seed nicht reproduzieren; gemessen wurde 17.9 / 4937 bzw. 10.4 / 7356.
Der Desktop-Block aus fix/featuresdetail widerspricht LIVE nicht (Fazit-H2 lag bereits exakt auf 45,3938 640x55).

## Ursachen / Aenderungen

`src/components/blocks/SplitSection.module.css` (nur >=768, local-pages):
- Content-Spalte Padding 10px -> `10px 0`: war x30/1380 statt LIVE x20/1400 (H2 Warum/Vorteile, P, Button, Akkordeon, Icon-H3).
- Media-Padding: Warum 30/10/20 (Bild y1792), Akkordeon-Sektion 20/10/30 (Bild y2388, Inhalt y2923).

`src/app/(frontend)/globals.css`:
- Split-Padding-top 6 -> 10, Akkordeon-Sektion padding-bottom 10; Heading-mb 20, Button-mt 35 (Warum: H2 1531, P 1583, Button 1708).
- Heading "Wie OMlocal..." margin-top 24 -> 11 (Folgeanker bleiben auf LIVE).
- "Warum"-CTA: rot #e50812, 20/20, 500, Padding 12/24 (war schwarz 600, 20/30, 60 hoch).
- Akkordeon desktop wie LIVE: 1px #d5d8dc, transparent, Titel/Icon #292929 (war dunkler Balken 3px, Text weiss) -> Items 187 + 4x51 = 391.
- Icon-Box-Liste Desktop gap 15 -> 0 (H3 x60 1370).
- Fazit-Button: Border 2px, Padding 12/24, weight 400 -> 182x43 (war 1px/13-30/500).
- Logo-Band 1440: x10 1420, Padding 50/10, Gap 20, 6 Spalten 1fr Gap 20 -> Logos 197x128 (30/267/.../1213), Band 929/298;
  390: x10 370, Padding 50/10, 2 Spalten Gap 20 -> Logos 145x94, Band 879/553; +10 px Abstand vor InfoBox mobil (Was-H2 1551).
- Harmlose vererbte img-Textwerte (font-size 20, color #333) wie im Original (keine sichtbare Aenderung).

## Rest (nicht local-pages-spezifisch)
- 1440 GEOM 11 / STIL 3: globaler Header (Nav-Links y28/24 statt y40/40, Logo y17 statt 37) und Footer-LI-Farbe.
- 390 GEOM 3: 2 lange Akkordeon-Titel (LIVE bricht sie im 44-px-Balken um, POC einzeilig) + Header-Logo.
- ZUSATZ: Markup `p`/`li` statt Elementor-`div` (Inhalte identisch, nur Tag-Name).
