# fix/tokens-mobilheader — Cluster A3 (mobil 390)

Basis abbc711. Referenz: LIVE https://omlocal.de, gemessen per Playwright (Chrome, 390x844).
Messskripte: `a3probe.py` (orig.json / poc0.json vorher / poc1.json nachher), `a3text.py`, `uc.py`, `shots.py`, `domgap/domgap.py` (Kopie mit `POC_BASE`-Env).

## Änderungen
| # | Datei | Änderung |
|---|---|---|
| 1 | `layout/Header.module.css` | ≤767: Logo 130 → **165 px**; Hamburger wie FA `fa-bars` 22px: Balken 19.25×**2.75 px** (vorher 22×2), Abstand 6.9, abgerundet. Label war bereits „Menu" (Original ebenfalls „Menu") – keine Änderung. |
| 2 | `globals.css` | Feature-Karten-Bullets `#3f444b` jetzt auch mobil (Regel stand nur in `min-width:768`). |
| 3 | `blocks/IconBoxGrid.module.css` | ≤767, `branchen` + `features`: Checklist-Icon-Box zentriert (Icon über Titel, text-align center) wie Elementor-Icon-Box. |
| 4 | `blocks/Hero.module.css` | ≤767: Hero-CTA `width:100%` global; `/use-cases/`-Hub erhält dieselbe Copy-Padding-10/Gap-20-Regel wie `/branchen/` (gleiches Elementor-Template). |
| 5 | `globals.css` | Startseite: Karussell-Kopf „Alle Branchen" 32/38.4 **500** #333 (alle Breiten); „Erstklassige Referenzen" mobil 32/38.4 500 (Desktop hatte das schon). |

## Messung 390 (POC nachher == Original)
| Pfad | Logo | Label | CTA x/w/y | H2 fs/fw Abweichungen |
|---|---|---|---|---|
| / | 165=165 | Menu=Menu | 10/370/470 = 10/370/470 | 0 |
| /use-cases/ | 165=165 | Menu | 10/370/260 = 10/370/260 (vorher 10/311/250) | 0 |
| /branchen/ | 165=165 | Menu | 10/370/260 = gleich | 0 |
| /branchen/apotheken/ | 165=165 | Menu | 10/370/430 = gleich (vorher w 311) | 0 |
| /features/local-ads/ | 165=165 | Menu | 10/370/430 = gleich (vorher w 311) | 0 |
| /pricing/ | 165=165 | Menu | 10/370/470 = gleich (vorher w 311) | 0 |

- Hamburger: vorher 22×2 px Balken; Original FA-Glyph 22px (≈19.25 breit, 2.75 dick) → nachher 19.25×2.75.
- Bullets Startseite: vorher `rgb(229,8,18)` → nachher `rgb(63,68,75)` = Original.
- Listen: apotheken „Hervorragende Sichtbarkeit…", local-ads „Geografisch zielgerichtet"/„Zentrale Verwaltung": vorher text-align start, Icon x=10 → nachher center, Icon x=170 (mittig). Original: Icon-Box-Wrapper text-align center.
- H2: Pricing-H2 waren schon == Original (32/600 bzw. 25/600) — kein „zu groß" mehr messbar. Abweichung war nur „Alle Branchen" (600/32 lh) und „Erstklassige Referenzen" mobil (600) → jetzt 500/38.4 = Original. Karussell-Kartentitel: Größe 23/600 == Original (im Original `<h2>`, im POC `<a>` – DOM-Tag-Unterschied, nicht angefasst).
- Hinweis: „Mit Local Ads kannst Du …" ist im Original ein linksbündiger `<p>` (ta=start) — gemeint war die Icon-Box-Liste darunter.

## domgap compare (390, Score vorher → nachher; 1440 unverändert ±0.5)
| Seite | Score | GEOM |
|---|---|---|
| home-390 | 63.2 → 61.1 | 89 → 88 |
| use-cases-390 | 48.4 → 46.9 | 7 → 4 |
| branchen-390 | 53.7 → 53.3 | 4 → 4 |
| branchen_apotheken-390 | 32.6 → 31.7 | 12 → 11 |
| features_local-ads-390 | 41.5 → 40.6 | 73 → 72 |
| pricing-390 | 45.4 → 44.3 | 72 → 71 |
Reports: `domgap/vorher/`, `domgap/nachher/`.

## Sichtvergleich
`shots/{orig,vorher,nachher}-{home,apotheken,local-ads}-{top,list}.png` — Logo größer, Icon-Boxen zentriert, Bullets grau bestätigt.

## Verifikation
- `tsc --noEmit` 0 · `next build --webpack` EXIT 0 · seed:all 44/44 (failed 0) · seed:globals ok · seed:redirects ok.
- Kein Push/Deploy.

## Offen
- Hamburger ist CSS-Nachbau des FA-Glyphs (keine Icon-Font); Box 30×33 des Originals nicht 1:1 nachgebaut (Button-Spalte 185 px bleibt).
