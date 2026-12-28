# Fix fix/ctabild – CTA-Bildspalten + mobile Logo-Leiste

Basis `b030e29`, Branch `fix/ctabild`, Worktree `omlocal-cms-poc-ctabild`.
Belege: `_context/parity/fix-globalmasse.md` (§4 Restposten: „fehlende CTA-Bildspalten
(Backlog P-06)", „abweichender Logo-Leisten-Umfang der Feature-Seiten mobil"),
`omlocal-operativ/_context/parity/restposten.md` (P2-11), Original-Screenshots
`omlocal-operativ/_context/abnahme/orig-jina/**` (Desktop + `mobil/`).

## 1. Pruefung des vorhandenen uncommitteten Stands (a)

Alle vier Aenderungen waren sachlich richtig und wurden uebernommen:

| Datei | Aenderung | Bewertung |
| --- | --- | --- |
| `src/seed/import-all.ts` | `dropDuplicateHeroImages` entfernt ein `image` nur noch, wenn es **direkt nach** einem `hero` steht und dieselbe URL hat. Vorher wurde *jeder* `image`-Block mit Hero-URL geloescht – das traf die CTA-Bildspalte (image direkt **vor** `ctaBanner`), weil das Original dasselbe Motiv als Hero-Bild und als CTA-Foto nutzt. | korrekt; 35 Bilder bleiben erhalten (CTA-Bilder), 0 Duplikate direkt nach Hero |
| `src/components/blocks/groupBlocks.ts` | Bildseite der CTA-Karte: genau ein CTA auf der Seite → `right` (Detailseiten); mehrere (Startseite, 7 Kacheln) → `left, right, left, …` | korrekt (orig-jina `home.png`: Kachel 1 Bild links, Kachel 2 rechts; Detailseiten `elementor-cta--layout-image-right`) |
| `src/components/blocks/CtaBanner.module.css` | `.card[data-image-side='left']` setzt `grid-template-columns: 2fr 3fr`, damit `order:-1` das Bild in die schmale 40-%-Spalte (568 px) dreht und der Text in der 60-%-Spalte (852 px) bleibt; Mobil-Override auf 1 Spalte mitgezogen | korrekt (vorher Text in 568-px-Spalte, Karte 842 statt 612 hoch) |
| `src/components/blocks/LogoStrip.module.css` | Desktop-Logo 130 statt 128 px hoch (Original 200×130, Band 300); mobil `gap: 20px` (auch horizontal, vorher `20px 0`) → Zellen 175 px, Logo 155×101, C&A 130×71, 3 Reihen à 121 | korrekt (Original 572 px, POC jetzt 573) |

`src/payload-types.ts` hatte nur einen Zeilenenden-Diff (kein Inhaltsunterschied) und wurde
verworfen; `import-all-report.json` ist generiert und nicht Teil des Commits.

## 2. Offene Punkte / Korrekturen (b)

Keine Code-Luecke mehr gefunden. Geprueft und bestaetigt:

* Die zuvor in `fix-globalmasse.md` §4 vermutete „abweichende Logo-Leiste mobil" auf
  `/features/local-ads/` (dort 1.422 px genannt) ist **keine** Abweichung: orig-jina
  `mobil/features__local-ads.png` hat das graue Band von y 899–1471 = **572 px** mit
  denselben 6 Logos in derselben Reihenfolge (Würth, Rossmann, Hugo Boss, C&A, Gothaer,
  BIKES.DE) wie `/branchen/apotheken/`. Die 1.422 px waren eine Fehlmessung ueber
  Bandgrenzen hinweg. POC: 573 px, identisches Raster und identische Reihenfolge.
* Hero-Bild-Doubletten: 35 `image`-Bloecke mit Hero-URL sind auf allen Seiten der
  CTA-Block direkt vor `ctaBanner` (kein zweites Hero-Bild im Fliesstext). Kein Bild
  erscheint doppelt.

## 3. Verifikation (c)

* `npm run seed:all` → `pagesExpected 44 / pagesImported 44 / failed 0`, `IMPORT_ALL_OK`
  (blockTotals: u. a. 42 `ctaBanner`, 238 `image`, 34 `logoStrip`/204 Logos)
* `npm run build` → **EXIT 0** (Next 16.3.3, 44 Seiten prerendered)
* `npm run start -- -p 3212 -H 127.0.0.1`, Playwright Chromium 1255,
  1440×900 + 390×844, Skript `_context/parity/verify-ctabild.py`
  (Rohdaten `_context/parity/ctabild-mess.json`, Shots `fix-ctabild-*`)

| Seite | Viewport | CTA-Hoehe | Karte (Spalten) | Bildseite | CTA-Bild | geladen | Logo-Band | Logo-Raster | Logos |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` (7 CTAs) | 1440 | 720 / 764 / 746 … | 568 / 852 | left,right,left,… | 568×600 | ja | 300 | 1 Reihe | 6 |
| `/` | 390 | 962 (1. Kachel) | 370 | left | 370×200 | ja | 573 | 2 Spalten 175 px | 6 |
| `/branchen/` | 1440 / 390 | — (kein CTA) | — | — | — | — | — | — | — |
| `/branchen/apotheken/` | 1440 | 720 | 852 / 568 | right | 568×600 | ja | 300 | 1 Reihe | 6 |
| `/branchen/apotheken/` | 390 | 888 | 370 | right | 370×200 | ja | 573 | 2 Spalten | 6 |
| `/features/local-ads/` | 1440 | 720 | 852 / 568 | right | 568×600 | ja | 300 | 1 Reihe | 6 |
| `/features/local-ads/` | 390 | 948 | 370 | right | 370×200 | ja | 573 | 2 Spalten | 6 |
| `/services/local-seo/` | 1440 | 720 | 852 / 568 | right | 568×600 | ja | 300 | 1 Reihe | 6 |
| `/services/local-seo/` | 390 | 858 | 370 | right | 370×200 | ja | 573 | 2 Spalten | 6 |

Logo-Dateien in Reihenfolge: `ref1, ref2, ref3, CA_logo, ref4, ref6` = Würth, Rossmann,
Hugo Boss, C&A, Gothaer, BIKES.DE (Sichtvergleich POC-Crop vs. orig-jina `mobil/`).
CTA-Hoehen decken sich exakt mit den Original-Messwerten aus `fix-globalmasse.md`
(apotheken 888/720, local-ads 948/720, local-seo 858/720). Hintergrund Logo-Band
`rgb(246,246,246)`, Padding 50 px bzw. 50/10 mobil, Karten-CTA-Bild `object-fit: cover`.

Seitenhoehen (unveraenderte Restdifferenzen aus `fix-globalmasse.md` §4, nicht Scope):
`/` 9087/13334 (Orig 9863/14886), `/branchen/` 3902/8230 (3907/8205),
`/branchen/apotheken/` 8882/13067 (8926/13173), `/features/local-ads/` 5113/8316
(5245/8676), `/services/local-seo/` 5548/8945 (4915/9044; Desktop-Ueberschuss sitzt in
den Sektionen vor dem CTA).

## 4. Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-ctabild
npm run seed:all && npm run build
npm run start -- -p 3212 -H 127.0.0.1
python _context/parity/verify-ctabild.py http://127.0.0.1:3212
```
