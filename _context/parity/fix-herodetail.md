# Fix-Lane HERO-GEOMETRIE DETAILSEITEN

Branch `fix/herodetail`, Worktree `omlocal-cms-poc-herodetail`, Basis `9adfce5`. Kein Push/Deploy.
Bezug: `omlocal-operativ/_context/parity/review-v2-1.md` Querschnitt 1 (Hero-Textkante),
`_context/parity/fix-hubs.md`, `omlocal-operativ/_context/abnahme/orig-jina/**`,
`omlocal-operativ/_context/original-snapshot/html/**`.

## 0. Befund: die Detailseiten haben NICHT alle dasselbe Hero-Template

Die Praemisse "Detailseiten mit Template 21e02e0" stimmt nur fuer einen Teil. Drei Gruppen:

| Gruppe | Hero-Template (Original-DOM) | Seiten |
| --- | --- | --- |
| A | Theme-Builder `21e02e0` (wie die 4 Hubs, + Lead) | `branchen/*` (16), `features/*` (7) — ausserdem `ueber-uns` |
| B | Template `2272` / Container `58df9dab` (boxed) | `use-cases/*` (5), `services/*` (4), `pricing`, `pricing-rechner` |
| C | eigener Seiten-Hero | `kontakt`, `terminbuchen` (unberuehrt) |

Belege: `original-snapshot/html/branchen__apotheken.html` und `features__local-ads.html`
enthalten `elementor-element-21e02e0 ... e-parent` mit `data-settings gradient`; 
`use-cases__brand-management.html` enthaelt **kein** `21e02e0`, sondern
`data-elementor-id="2272"` → `elementor-element-58df9dab e-flex e-con-boxed e-con e-parent`
mit `h1` in `51ee62bd` (kein linker Einzug). Verifiziert per Live-DOM 2026-12-28.

**Konsequenz:** Die Hub-Geometrie (Text 20 % eingerueckt, Bild 90 % mit Radius 20/0/0/20,
Zeile margin-bottom 30) gilt fuer Gruppe A, **nicht** fuer Gruppe B. `use-cases/*` hat im
Original die Textkante bei x=10 (Review: "x≈12"), POC lag dort bei 160 — also 150 px zu weit
rechts, waehrend `branchen/*`/`features/*` 128 px zu weit links lagen. Beides ist jetzt
template-genau getrennt.

## 1. Original-Live-Messung 2026-12-28 (`omlocal.de`, DOM)

Script `scripts/measure-orig-herodetail.py` → `_context/parity/orig-detail-1440.json`,
`orig-detail-390.json`.

### Gruppe A — 21e02e0 (1440)

| Seite | Hero h / Padding | Zeile (w, margin) | Copy padding-left | H1 x / y | Bild (x, w×h, radius, maxW) |
| --- | --- | --- | --- | --- | --- |
| branchen/apotheken | 825 / 150px 0 | 1440, 0 0 30 | 288 | 288 / 339 | 803, 637×495, `20px 0 0 20px`, 90 % |
| branchen/spa-und-beauty-services | 825 | 1440, 0 0 30 | 288 | 288 / 339 | 803, 637×495, `20px 0 0 20px`, 90 % |
| features/local-ads | 839 | 1440, 0 0 30 | 288 | 288 / 347 | 803, 637×509, `20px 0 0 20px`, 90 % |
| features/storefinder | 839 | 1440, 0 0 30 | 288 | 288 / 347 | 803, 637×509, `20px 0 0 20px`, 90 % |
| (Hubs, Kontrolle) branchen / use-cases | 755 | 1440, 0 0 30 | 288 | 288 / 375 | 803, 637×425, `20px 0 0 20px`, 90 % |
| (ueber-uns, andere Lane) | 726 | 1440, 0 0 30 | 288 | 288 / 230 | 803, 637×297, `20px 0 0 20px`, 90 % |

Hoehe ist **inhaltsgetrieben**: 150 + Bildhoehe + 30 + 150; das Bildformat bestimmt sie
(1024×796 → 495 → 825; 1024×819 → 509 → 839). Zeile ist **volle Viewport-Breite** (1440),
Spalten 713 / 708, Bild 90 % der Bildspalte, rechtsbuendig → **Rechts-Bleed bis x=1440**.

Gruppe A mobil (390): Hero-Padding **80px 0**, Zeile margin 0 0 30, Copy-Padding **10px**
rundum (H1 x=10, y=190), Copy→Bild-Abstand 20, Bild 90 % (=351) zentriert, Radius 20.
Hero: branchen/* 791, features/local-ads 799, features/storefinder 769, Hub 582.

### Gruppe B — Template 2272 (1440)

| Seite | Hero h / Padding | Zeile (x, w, padding) | Copy (w, padding) | H1 x / y | Bild (x, w×h, radius, maxW) |
| --- | --- | --- | --- | --- | --- |
| use-cases/brand-management | 782 / 0 10 | 10, 1420, 150 0 | 639, 0 40 0 0 | 10 / 230 | 689, 741×420, 0, 100 % |
| use-cases/news-angebotskommunikation | 838 | 1420 | 639 | 10 / 230 | 689, 741×475, 0, 100 % |
| use-cases/local-recruiting | 863 | 1420 | 639 | 10 / 301 | 689, 741×563, 0, 100 % |
| services/local-seo | 752 | 1420 | 639 | 10 / 230 | 689, 741×369, 0, 100 % |
| services/implementierung | 869 | 1420 | 639 | 10 / 308 | 689, 741×569, 0, 100 % |
| pricing | 1017 | 1420 | 639 | 10 / 409 | 689, 741×717, 0, 100 % |
| pricing-rechner | 1017 | 1420 | 639 | 10 / 394 | 689, 741×717, 0, 100 % |

Spalten 45 % / 55 % (639 / 781), Bildspalte padding-left 40 → Bild 741, `max-width:100%`,
rechtsbuendig, **Radius 0** (nur mobil 20). Textspalte vertikal zentriert (pricing: Inhalt
359 px in 717-px-Zeile → H1 y=409; use-cases fuellen die Zeile → H1 y=230).
Mobil 390: Container padding 0 10, Zeile padding **80px 0**, Copy padding 0, Bildspalte
padding-top 40, Bild 100 % (370), Radius **20**. Hero: 1008 / 1075 / 863 / 922 / 869 / 896 / 956.

## 2. Was im POC falsch war (vorher, `verify-fix-herodetail-vorher.json`)

Alle Detailseiten liefen auf `variant: 'page'`: `.page .copy { padding-left: 20% }` = 140 px
der eigenen Spalte, Bild 100 % ohne Radius, Bild endete am 1420er-Container.

| Seite | POC vorher (1440) | Original |
| --- | --- | --- |
| branchen/apotheken | Hero 844, H1 x160, Bild 700×544 radius 0 | 825, H1 288, Bild 637×495 radius 20/0/0/20 |
| features/local-ads | Hero 860, H1 x160, Bild 700×560 radius 0 | 839, H1 288, Bild 637×509 radius 20/0/0/20 |
| use-cases/brand-management | Hero 838, H1 x160, Bild 700×397 radius 0 | 782, H1 10, Bild 741×420 radius 0 |
| services/local-seo | Hero 752, H1 x160, Bild 700×349 | 752, H1 10, Bild 741×369 |

## 3. Aenderungen

- `src/blocks/index.ts` — Hero-`variant`-Select um `detail` und `detailBoxed` erweitert.
- `src/payload-types.ts` — Variant-Union entsprechend (`detail`, `detailBoxed`).
- `src/seed/import-all.ts` — `DETAIL_21E02E0_SLUG = /^(branchen|features)\/.+/` → `detail`;
  `DETAIL_2272_SLUG = /^(services|use-cases)\/.+/` + `DETAIL_2272_SLUGS = {pricing,
  pricing-rechner}` → `detailBoxed`. Hubs bleiben `hub`, `kontakt`/`ueber-uns` bleiben `page`.
  Seed-Ergebnis: `detail` 23, `detailBoxed` 11, `hub` 4, `page` 2, `home` 1, `light` 1.
- `src/components/blocks/Hero.tsx` — `toneClass` kennt `detail`/`detailBoxed` (`data-variant`
  entsprechend, Ton dunkel).
- `src/components/blocks/Hero.module.css`
  - `.detail` erbt alle `.hub`-Regeln (2 Spalten, Zeile margin-bottom 30, Copy-Einzug,
    Bild 90 %, Radius `20px 0 0 20px`, ab 1024 einspaltig/90 %/Radius 20, unter 767 Padding
    80/0).
  - **Rechts-Bleed** fuer `.hub` **und** `.detail`: `.inner { max-width:none; padding:0;
    column-gap:20px }` → Spalten 710/710, Bild rechtsbuendig bis Viewport-Rand
    (vorher 20 px roter Streifen rechts, weil der 1420er-Container das Bild beschnitt).
    Copy-Einzug `calc(40% + 4px)` = exakt 20 % der Zeile (288 bei 1440, 285 bei 1425).
  - Mobil `.detail`: Copy-Padding 10 px rundum, Zeilen-Gap 20 → H1 y=190 und Hero 791/799
    wie im Original.
  - `.detailBoxed` (Template 2272): Hero-Padding `0 10px`, `.inner` volle Breite mit
    `padding: 150px 0`, Spalten `45% 55%`, Copy `padding-right:40px` + vertikal zentriert,
    Bildspalte `padding-left:40px` rechtsbuendig, Bild 100 % Radius 0; ab 1024 einspaltig
    (Zeile 150/0, Radius 0), unter 767 Zeile 80/0 und Radius 20.
- `scripts/measure-orig-herodetail.py` — Live-DOM-Messung Original (12 Seiten × 1440/390).
- `scripts/verify-fix-herodetail.py` — Playwright-Messung POC (12 Seiten × 1440/390, inkl.
  `services/local-seo`, Hubs und `/`), Consent wird weggeklickt (sonst dunkles Overlay im
  Screenshot), schreibt `verify-fix-herodetail.json` + `shots-herodetail/`.
- Belege: `orig-detail-1440.json`, `orig-detail-390.json`,
  `verify-fix-herodetail-vorher.json`, `verify-fix-herodetail.json`,
  Screenshots `shots-herodetail/{desktop,mobile}-*.png`, Vergleiche `cmp-*.png` / `cmp-mobil-*.png`.

## 4. Verifikation

| Schritt | Ergebnis |
| --- | --- |
| `npx tsc --noEmit` | **0** |
| `npx next build --webpack` (nach `rm -rf .next/cache`) | **Exit 0** |
| `npm run seed:all` | **44/44**, `failed: 0`, `IMPORT_ALL_OK` |
| `next start -p 3081` + `python scripts/verify-fix-herodetail.py` | Exit 0 |
| Vision: `cmp-branchen_apotheken.png`, `cmp-features_local-ads.png`, `cmp-use-cases_brand-management.png`, `cmp-mobil-*.png` | Hero-Band, H1-Position, Bildgroesse/Radius/Rechts-Bleed deckungsgleich; einziger sichtbarer Unterschied: fehlende fette Lead-Zeile unter der H1 auf `use-cases/*` (andere Lane) |

### Desktop 1440 (Original → POC nachher)

| Seite | Variante | Hero h | H1 x / y | Bild w×h @ x, Radius |
| --- | --- | --- | --- | --- |
| branchen/apotheken | detail | 825 → **827** | 288/339 → **288/341** | 637×495@803 → **639×497@801**, `20px 0 0 20px` |
| branchen/spa-und-beauty-services | detail | 825 → **827** | 288/339 → **288/341** | **639×497@801**, `20px 0 0 20px` |
| features/local-ads | detail | 839 → **841** | 288/347 → **288/347** | 637×509@803 → **639×511@801** |
| features/storefinder | detail | 839 → **841** | 288/347 → **288/347** | **639×511@801** |
| use-cases/brand-management | detailBoxed | 782 → **782** | 10/230 → **10/230** | 741×420@689 → **741×420@689**, radius 0 |
| use-cases/news-angebotskommunikation | detailBoxed | 838 → **838** | 10/230 → **10/230** | **741×475@689** |
| use-cases/local-recruiting | detailBoxed | 863 → **863** | 10/301 → 10/316* | **741×563@689** |
| services/local-seo | detailBoxed | 752 → **752** | 10/230 → **10/230** | **741×369@689** |
| pricing | detailBoxed | 1017 → **1017** | 10/409 → **10/409** | **741×717@689** |
| pricing-rechner | detailBoxed | 1017 → **1017** | 10/394 → **10/394** | **741×717@689** |
| /branchen/, /features/, /use-cases/ (Hub) | hub | 755 → **757** | 288/375 → **288/375** | 637×425@803 → **639×427@801** |

\* +15 px vertikal, weil der POC-Lead die fette Lead-Zeile nicht separat rendert
(Review Querschnitt 2, Inhalte-Lane) und die Textspalte dadurch 30 px kuerzer ist als im
Original (Zentrierung verteilt die Differenz auf oben/unten).

### Mobil 390 (Original → POC nachher)

| Seite | Hero h | H1 x / y | Bild w×h @ x, Radius |
| --- | --- | --- | --- |
| branchen/apotheken | 791 → **791** | 10/190 → **10/190** | 351×273@20 → **351×273@20**, 20 |
| branchen/spa-und-beauty-services | 791 → **791** | 10/190 → **10/190** | **351×273@20** |
| features/local-ads | 799 → **799** | 10/190 → **10/190** | 351×281@20 → **351×281@20** |
| features/storefinder | 769 → **769** | 10/190 → **10/190** | **351×281@20** |
| use-cases/brand-management | 1008 → **1008** | 10/180 → **10/180** | 370×210@10 → **370×210@10**, 20 |
| use-cases/news-angebotskommunikation | 1075 → **1075** | 10/180 → **10/180** | **370×237@10** |
| services/local-seo | 922 → **922** | 10/180 → **10/180** | **370×184@10** |
| pricing | 896 → **896** | 10/180 → **10/180** | **370×358@10** |
| pricing-rechner | 956 → **956** | 10/180 → **10/180** | **370×358@10** |
| Hubs (/branchen/, /use-cases/) | 582 → **582** | 10/180 → **10/180** | 351×234@20 → **351×234@20** |

### Regressionscheck

| Seite | vorher | nachher |
| --- | --- | --- |
| `/` (home) | Hero 670, H1 20/251, Bild 612×370, doc 9087 | **unveraendert** (670, 20/251, 612×370, 9087); mobil 761 / 10/180 / 370×224 |
| Hubs | 751 (Desktop), 582 (mobil), H1 285 | **757 / 582 / H1 288** (Rechts-Bleed-Fix, s. u.) |
| kontakt, terminbuchen, impressum, ueber-uns | page/light | **unveraendert** (Hero 136 / 136 / 540 / 726) |

## 5. Offen / bewusst nicht diese Lane

- **Hub-Seiten aendern sich leicht mit** (gleiches Template, gemeinsame Regel):
  Desktop-Hero 751 → **757**, H1 285 → **288**, Bild 630×421@790 → **639×427@801** mit
  echtem Rechts-Bleed, doc +6 px. Grund: die Original-Zeile ist 1440 breit (nicht 1420) —
  die 751/285/630 aus `fix-hubs.md` waren bei 1425 px Client-Breite gemessen; live bei
  1440 sind es 755/288/637. Mobil bleibt 582 unveraendert.
- **`ueber-uns`** nutzt ebenfalls `21e02e0`, laeuft aber weiter auf `page` mit eigener
  CSS-Regel (Vision-Lane): POC H1 x298 (Orig 288), Bild 700×326 radius 0 (Orig 637×297
  radius 20/0/0/20), Hero 726 = Orig. Nicht angefasst, um die Vision-Lane nicht zu
  ueberschreiben — ein Umstellen auf `detail` wuerde die eigene Regel ersetzen.
- Fette Lead-Zeile unter der H1 auf `use-cases/*` (Review Querschnitt 2) → Inhalte-Lane;
  Folge im Hero: H1/CTA 15 px tiefer/hoeher zentriert (s. o.).
- Mobile CTA bleibt 311 statt 370 breit (Button-Lane), Desktop-CTA 53 statt 50 px hoch.
- Tablet 768–1024: `detail`/`detailBoxed` einspaltig nach Original (1024: Text x10,
  Bild 90 % bei 21e02e0 / 100 % bei 2272, Radius 20 bzw. 0) — nicht Teil der Messreihe.
- `pricing-rechner` ist eine reine POC-Seite (nicht im 41-Seiten-Snapshot), hat aber live
  dasselbe Template 2272 → gleiche Variante, Werte exakt (1017 / H1 10/394).
