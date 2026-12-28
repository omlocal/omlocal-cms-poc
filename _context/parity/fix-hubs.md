# Fix-Lane HUBS: Seitenkopf der 4 Uebersichtsseiten + Hoehen

Branch `fix/hubs`, Worktree `omlocal-cms-poc-hubs`, Basis `b030e29`. Kein Push/Deploy.

## 0. Befund vorab: die Praemisse "Original hat keinen Hero" ist falsch

Die Aufgabe ging davon aus, dass `/branchen/`, `/features/`, `/services/`, `/use-cases/`
im Original **keinen** Hero haben (Bezug: `struktur-paritaet.md` §4) und der rote
Band-Hero im POC deshalb weg muss. **Das Original hat auf allen 4 Seiten einen roten
Gradient-Hero mit sichtbarer H1, CTA und Bild** — belegt dreifach:

1. **Original-HTML** (`omlocal-operativ/_context/original-snapshot/html/{branchen,features,services,use-cases}.html`):
   `<div class="elementor-element elementor-element-21e02e0 e-con-full e-flex e-con e-parent" data-settings="{&quot;background_background&quot;:&quot;gradient&quot;}">`
   → `<h1 class="elementor-heading-title elementor-size-default">Branchen</h1>` (bzw.
   Features / Services / Use cases) → Button `Jetzt Demo-Termin buchen` (`/terminbuchen/`)
   → `<img ... digital-marketing-1433427_1920-1024x684.jpg>` in der rechten Spalte.
   Kein `sr-only`, `grep -c '<h1'` = 1 pro Seite.
2. **orig-jina-Screenshots** (`omlocal-operativ/_context/abnahme/orig-jina/{branchen,features,services,use-cases}.png`,
   Vision geprueft): durchgehend roter Hero-Band (y 0–~835 inkl. Header) mit weisser H1,
   CTA-Pill und Tablet-Foto rechts.
3. **Live-DOM-Messung 2026-12-28** (`_context/parity/orig-hubs-1440.json`, `orig-hubs-390.json`):
   auf allen 4 Seiten identisch: Hero-Container `21e02e0` y 80, h **751**, padding 150/0,
   `radial-gradient(at 0% 100%, #292929 0%, #e50812 60%)`, H1 48px/56px/600 `#f6f6f6` bei x 285/y 372,
   CTA 337×50 `#e50812` bei x 285/y 458, Bild 630×421 bei x 795, `max-width: 90%`,
   `border-radius: 20px 0 0 20px`, rechtsbuendig.

`struktur-paritaet.md` §4 zaehlt Elementor-**Templates** (11 Hero-Templates) und die
`content.rendered`-Bloecke; der Hub-Hero ist ein Seiten-Container (Template 795,
`elementor-795`), kein eigenes Hero-Template — daraus wurde faelschlich "kein Hero".
**Konsequenz: der rote Hero bleibt. Entfernt wurde nichts, sondern die Geometrie des
Hero-Bands an das Original angeglichen.**

## 1. Was im POC tatsaechlich falsch war (Desktop 1440)

| Groesse | Original (live) | POC vorher | POC nachher |
| --- | --- | --- | --- |
| Hero-Container y / h | 80 / **751** | 80 / 767 | 80 / **751** |
| H1 (Text) x / y | 285 / 372 | **160** / 394 | **285** / 371 |
| Copy `padding-left` | 285 px (= 20 % der Zeile 1425) | 140 px (= 20 % der eigenen 700er-Spalte) | 265 px = `calc(40% - 15px)` |
| Hero-Bild | 630×421, `max-width:90%`, radius `20px 0 0 20px`, rechtsbuendig | 700×467, 100 %, radius 0, zentriert | **630×421**, 90 %, `20px 0 0 20px`, rechtsbuendig |
| Zeilen-Abstand unten | 30 px (`3f2a91d` margin-bottom) | 0 | 30 px |
| Sektion `cards` | 874 (services & use-cases) | **750** / **774** | **874** / **874** |

Ursachen:
- `Hero.module.css`: `.page .copy { padding-left: 20% }` — Elementor-Prozent-Padding
  bezieht sich auf die **Zeile** (1425 → 285), im POC auf die eigene 350/700er-Spalte (140).
- Hero-Bild ohne die Original-Regeln `max-width:90%`, `border-radius:20px 0 0 20px`,
  `text-align:end`; dadurch 70 px zu breit und 16 px zu hoch.
- `CardGrid.tsx`: `const branchen = usable.length > 6` — die Karten-Optik (feste Bildhoehe
  280 px, Rahmen, gap 30, Sektion padding 80/10) bekamen nur `branchen` (16 Karten) und
  `features` (7). `services` (4) und `use-cases` (5) fielen auf die nackte Kachel zurueck
  (Bild mit eigenem Seitenverhaeltnis → Sektion 750 bzw. 774 statt 874). Das Original
  nutzt fuer alle vier dasselbe Loop-Template `elementor-2717` (`ece6b44`): Karte 448×342,
  Bild 446×280 (`object-fit: cover`), gap 30 (`_context/parity/orig-hubs-cards-1440.json`).

## 2. Aenderungen

- `src/blocks/index.ts` — Hero-`variant`-Select um `hub` erweitert
  ("Uebersicht/Hub: Verlauf 60 %, Bild 90 % rechts, Text 20 % eingerueckt").
- `src/seed/import-all.ts` — `HUB_HERO_SLUGS = {branchen, features, services, use-cases}`
  setzt `hero.variant = 'hub'` (neben `LIGHT_HERO_SLUGS`).
- `src/components/blocks/Hero.tsx` — `toneClass` kennt `s.hub` (dunkler Ton wie `page`,
  `data-variant="hub"`, `data-tone="dark"`).
- `src/components/blocks/Hero.module.css` — `.hub`-Regeln: 2-Spalten-Grid + `margin-bottom:30px`,
  `.copy padding-left: calc(40% - 15px)`, `.media justify-content:flex-end`,
  `.imgSized max-width:90%`, `.img border-radius:20px 0 0 20px`; @1024: 1 Spalte, Bild
  zentriert/90 %/radius 20 (media mit -10px Rand, damit 90 % von 390 = 351 px wie im Original),
  Copy padding-left 10px; @767 Copy padding 0. `.page` (Detailseiten) bleibt unangetastet —
  die Original-Detailseiten mit Template `21e02e0` haben dieselbe Geometrie, andere
  Hero-Templates (`services/*` 58df9dab, `kontakt`) aber nicht, deshalb Lane-scoped auf `hub`.
- `src/components/blocks/CardGrid.tsx` — statisches Loop-Raster bekommt immer die
  `.branchen`-Optik (Karussell-Zweig unberuehrt; `data-block="cards"` gibt es sonst nur
  auf der Startseite als Karussell).
- `src/payload-types.ts` — generiert (Variant-Union enthaelt `hub`).
- `scripts/verify-fix-hubs.py` — Playwright-Messung 1440 + 390 (H1-Anzahl, Hero-/Bild-/CTA-/
  Copy-Geometrie, Sektionsfolge, docHeight), schreibt `_context/parity/verify-fix-hubs.json`
  und `_context/parity/shots-hubs/*`.
- Belege: `_context/parity/orig-hubs-1440.json`, `orig-hubs-390.json`,
  `orig-hubs-cards-1440.json` (Live-DOM Original), `verify-fix-hubs.json` (POC nachher),
  Screenshots `shots-hubs/{desktop,mobile}-<slug>.png` (+ `-head.png`, `cmp-*.png`).

SEO-Struktur unveraendert: **1 H1 pro Seite** (`<h1 id="hero-title">` im Hero), 3×
`application/ld+json` inkl. `BreadcrumbList` auf allen 4 Seiten, `aria-labelledby="hero-title"`.

## 3. Verifikation

| Schritt | Ergebnis |
| --- | --- |
| `NODE_ENV=development npx tsx scripts/bootstrap-db.ts` | Schema bereit (sqlite), Exit 0 |
| `npm run build` | **Exit 0** |
| `npm run seed:all` | **44/44** importiert, `failed: 0` (`import-all-report.json`) |
| `next start -p 3072` + `python scripts/verify-fix-hubs.py` | Exit 0, Werte unten |

Hinweis: `unstable_cache` in `src/lib/cms/getPage.ts` ueberlebt Builds (`.next/cache`);
nach dem Seed muss `.next/cache` geloescht und neu gebaut werden, sonst wird der alte
Seiten-Stand prerendert (Seite zeigt weiter `data-variant="page"`).

### Kopfbereich (alle 4 Hubs identisch, 1440)

| Groesse | Original | POC nachher |
| --- | --- | --- |
| H1-Anzahl | 1 | **1** |
| Header | 80 px | 80 px |
| Hero | y 80, h 751, bottom 831 | y 80, h **751**, bottom 831 |
| H1 Text / Groesse / Farbe | 48px/56px/600 `#f6f6f6` | 48px/56px/600 `rgb(246,246,246)` |
| H1 x / y | 285 / 372 | **285** / 371 |
| CTA | x285 y458 337×50 `#e50812` | x285 y457 337×53 `#e50812` (Hoehe +3 px, Button-Lane) |
| Hero-Bild | x795 y230 630×421 radius 20/0/0/20 maxW 90 % | x790 y230 **630×421** radius 20/0/0/20 maxW 90 % (5 px links wegen 1420er-Inner) |

### Mobil 390

| Groesse | Original | POC nachher |
| --- | --- | --- |
| Header / Hero | 100 / y100 h582 bottom682 | 100 / y100 h582 bottom682 |
| H1 | x10 y190 29px/40px | x10 y179 29px/40px (11 px hoeher) |
| Hero-Bild | x20 y338 351×234 radius 20 maxW 90 % | x20 y339 **351×234** radius 20 maxW 90 % |
| CTA | 370×48 (volle Breite, `elementor-mobile-align-justify`) | 311×51 (auto-breit, Button-Lane) |

### Hoehen und Sektionsfolge

Sektionsfolge POC = `hero` → `cards` (danach Footer) — identisch zum Original
(`21e02e0` → `ece6b44` → Footer) auf allen 4 Seiten. Kein zusaetzliches Hero-Bild-Double.

| Seite | Orig Hero | POC Hero | Orig Cards | POC Cards | Orig docH | POC vorher | POC nachher |
| --- | --- | --- | --- | --- | --- | --- | --- |
| /branchen/ | 751 | **751** | 2362 | **2362** | 3903 | 3902 | **3886** |
| /features/ | 751 | **751** | 1246 | **1246** | 2787 | 2786 | **2770** |
| /services/ | 751 | **751** | 874 | **874** | 2370 | 2311 | **2398** |
| /use-cases/ | 751 | **751** | 874 | **874** | 2415 | 2334 | **2398** |

Die Restdifferenz der Dokumenthoehe ist der **Footer** (globale Komponente, andere Lane):
Orig-Footer 665–713 px je Seite, POC 713–724 px (−17 bis +28 je Seite). Hero und
Loop-Sektion stimmen auf allen vier Seiten auf den Pixel.

Mobil (Vollseite; Orig = orig-jina, da kein Live-Mobil-Export):

| Seite | Orig | POC vorher | POC nachher |
| --- | --- | --- | --- |
| /branchen/ | 8205 | 8230 | 8230 (+25) |
| /features/ | 4857 | 4882 | 4882 (+25) |
| /services/ | 3696 | 3377 | **3766** (+70) |
| /use-cases/ | 4213 | 3707 | **4158** (−55) |

(Die +25 auf branchen/features und die Reste auf services/use-cases sind Footer bzw.
Karten-Caption; Hero-Mobil 582 px = Original, Cards-Sektion mobil 1618 / 2010 statt
vorher 1209 / 1539.)

### Vision-Check

- `shots-hubs/cmp-branchen.png` (oben Orig, unten POC): Heading, CTA, Bildgroesse, Radius,
  Hero-Bandhoehe und Navigation stimmen; einzige sichtbare Abweichung: Bild 5 px weiter
  links (1420er-Inner vs. 1425 Viewport-Inhalt).
- `shots-hubs/cmp-mobil-use-cases.png` (links Orig, rechts POC): Bandhoehe/Gradient,
  Reihenfolge, Bildgroesse und Radius stimmen; POC-Inhalt sitzt minimal hoeher (H1 11 px),
  CTA nicht volle Breite (Button-Lane), Header "Menu"-Abstand minimal enger.

## 4. Offen (nicht diese Lane)

- Mobile CTA ist im Original volle Breite (`elementor-mobile-align-justify`) — Button-Lane.
- CTA-Hoehe 53 statt 50 px (Desktop) — Button-Lane.
- Footer-Hoehen weichen je Seite um −17 bis +28 px ab — globale Lane.
- Detailseiten mit Hero-Template `21e02e0` (branchen/*, features/*, pricing, ueber-uns)
  haben dieselbe Copy-/Bild-Geometrie wie die Hubs, laufen aber noch auf `variant: 'page'`
  (140 px statt 285 px Einzug, 100 %-Bild ohne Radius). Fix liegt bereit (`.hub`-Regeln),
  Scope hier bewusst auf die 4 Hubs begrenzt.
