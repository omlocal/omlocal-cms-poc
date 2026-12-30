# fix/pricing3 — /pricing-rechner/: Rechner-Karten auf Original-Layout

Worktree `cms-pricing3`, Branch `fix/pricing3` (Basis d5dcdf0 = fix/pricing2). Referenz live https://omlocal.de/pricing-rechner/, POC `next start -p 3511`.
Skripte: `_context/calc_probe*.py` (DOM-Aufnahme), `_context/verify_pricing3.py` (Zahlenpaare + Preisfunktion + Screens), Rohdaten `_context/pricing3-verify.{json,txt}`, Screens `_context/p3-{orig,poc}-{1440,390}.png`, domgap `_context/domgap-pricing3/report.md`.

## Entscheidung / Umbau
User-Entscheidung: 1:1 = Original-Layout, Rechenfunktion bleibt.
- `PriceCalculator.tsx/.module.css`: Extras entfernt (Badge-Box, Skala 10/5000, Schnellauswahl-Select, 3 CTA-Buttons). Jetzt wie Original: Icon-Box (Haken-Kreis 50 px, #292929, Titel 20/30 zentriert, 80 px hoch) → 20 px → „Anzahl Standorte: N“ 22/500 #333 (33 px) → 18 px → Slider 15 px (#d3d3d3, Radius 10, roter Thumb 30×30 r8) → 21 px → Karten. Rechner rückt mit `margin-top:-60px` an den Text des „Berechne…“-Bands (Original: gleicher Container, Widget-Abstand 20).
- `PriceTables.tsx`: Gruppe mit `priceId` bekommt `data-calc` (nur Rechner; /pricing/ unberührt).
- `PriceTableCard.tsx` + CSS `calc*`: Kopf nur Titel + Unterzeile (Padding 30/20, mobil 10; 119/79 px), Preis als eigener Block (Padding 40, Zahl 65/600 #555, € 19.5 hochgestellt, „Monatlich“ 16 px darunter; 153 px), Liste mit Haken-Kreis-Icon 26 px, Trenner 2 px #ddd 75 % mit 15 px Rand (LI 29/46), Liste unten 40 px; Karte 2 Inhalt 45 % zentriert (Desktop); Karten 700/20 Abstand, gleich hoch; 100 px bis zum nächsten Band; mobil Karte 2 Mindesthöhe 614 wie Elementor-Spalte.
- Formel `lib/priceCalculator.ts` unverändert; Preise weiter per DOM-ID `#listingPrice` / `#listingStorefinderPrice`, Zähler `#locationCount` per React.

## Zahlenpaare Original → POC (nachher)
1440 — Seitenhöhe **5694 → 5695** (vorher 5728)
- Icon-Titel 593,2047 254x26 → identisch · Zählerzeile 10,2095 1420x33 22px → identisch · Slider 10,2146 1420x15 → identisch
- Karte 1 10,2187 700x646 → identisch; Karte 2 730,2187 700x646 (sichtbarer Container; Tabelle innen 585) → 700x646
- Kopf 700x119, h3 24px → identisch · Preis 298,2328 109x85 65px #555 → 298,2329
- LI Karte 1 [29,46,46,46,46,46] → identisch; Karte 2 [29,46,46,46,46] → identisch
- H2 Individuelle 3023→3024, So funktioniert 3317→3317, Warum 4040→4041, Mach Schluss 4455→4456 (vorher +34)

390 — Seitenhöhe **8922 → 8922** (vorher 8991)
- Icon-Titel 68,2767 → 68,2768 · Zähler 2815 → 2816 · Slider 10,2865 370x15 → 10,2867
- Karte 1 370x629 → 370x626 (umbrochene erste Zeile 52 → 49) · Karte 2 Container 614 → 614
- H2 Individuelle 4422→4420, So funktioniert 5125→5123, Warum 6381→6379, Mach Schluss 7010→7009 (vorher +68)

## Preisfunktion (Slider gesetzt, Original | POC identisch)
10 → 145/218 · 100 → 789/1183 · 150 → 600/900 · 1000 → 2000/3000 · 2200 → 2860/4290 · 5000 → 4000/6000

## Regression /pricing/
Höhe 1440 **4599 → 4599**, 390 7298 → 7299 (wie fix-pricing2).

## domgap compare (Score, niedriger = besser)
| Seite | vorher (fix-pricing2) | nachher | GEOM vorher → nachher |
|---|---|---|---|
| pricing-rechner-1440 | 57.1 | **37.6** | 90 → 55 |
| pricing-rechner-390 | 56.1 | **30.8** | 81 → 5 |
| pricing-1440 | 44.8 | 44.8 | 53 → 53 |
| pricing-390 | 37.3 | 37.3 | 5 → 5 |

## Sichtvergleich
vision_analyze orig vs POC 1440/390: gleiche Struktur (Icon, Titel, Zähler, grauer Slider mit rotem abgerundetem Quadrat, dunkle Kartenköpfe, Preis 145/218 € mit hochgestelltem €, Haken-Liste mit Trennern, Karte 2 mit Leerraum unten).

## Verifikation
`tsc --noEmit` 0 · `next build --webpack` EXIT 0 · `seed:all` 44/44 (0 failed) · seed:globals, seed:redirects OK.

## Rest
- Mobil umbrochene Listenzeilen 3 px niedriger (49 statt 52), Text 1–2 px versetzt; Seitenhöhe trotzdem gleich.
- Slider-Thumb-Form per Screenshot ermittelt (Original-CSS nicht im HTML).
