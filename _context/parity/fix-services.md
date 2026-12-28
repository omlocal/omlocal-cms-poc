# Fix fix/services – Prozess-Sektionen, /services/local-seo, /pricing/ Inline-CTA

Basis `b030e29` (fix/integration inkl. fix/akkordeon + fix/ikonen), Branch `fix/services`.
Beleg: `_context/parity/fix-akkordeon.md` §4 (Offen), `_context/parity/fix-globalmasse.md` §4,
`omlocal-operativ/_context/parity/diff-v2.md`, `omlocal-operativ/_context/parity/fix-ikonen.md`.
Original-Referenzen: `omlocal-operativ/_context/abnahme/orig-jina/services__local-sea|local-seo|individuelle-anpassung.png`,
Mobile `omlocal-operativ/_context/visualdiff/shots/integration-2026-12-28-v2/services-local-seo-orig-mobile.png`,
Original-HTML `omlocal-operativ/_context/original-snapshot/html/services__*.html` +
Original-CSS des Post 51 (`92719d32…css`).

## 1. Befunde und Umsetzung

### a) Prozess-Sektion auf den 3 /services/-Seiten war kein Split

**Ursache (Codepfad, keine Datenlücke):**
- `groupBlocks.ts` → `qualifiesRun()` zaehlte als Split-Inhalt nur `richText`/`button`/`accordion`.
  Die Prozess-Sektionen bestehen aber aus `heading` + `iconBoxGrid` (Checkliste) → Lauf galt nie
  als qualifiziert, das Bild davor blieb Einzelblock (`data-block="image"`), Ueberschrift und
  Checkliste liefen vollbreit auf Weiss.
- Auf `/services/individuelle-anpassung/` haengen im Blockstrom zwei Sektionen aneinander
  (`Vorteile …` + `Der Customizing-Prozess …`), die im Original getrennte Container sind
  (`2429a00` grau mit Bild, `ed3677c` weiss ohne Bild). `contentRunEnd()` hat sie zusammengezogen.

**Beleg aus dem Original:**
- `services__local-seo.html`: `6cb7e75` (`background_background=classic`, `#F6F6F6`) enthaelt
  `168d62c` (Bild `local_seo_2.svg`, `--width:40%`) + `87f8499` (Heading + 4 Icon-Boxen,
  `--width:60%`); Padding 60/10, gap 0, Kinder-Padding 10/10.
- `services__local-sea.html`: `467006c` BG mit `sea_2.svg` (40 %) + Heading/3 Icon-Boxen (60 %).
- `services__individuelle-anpassung.html`: `2429a00` BG mit `customize_2.svg` + Heading
  „Vorteile …“ + 4 Icon-Boxen; danach `ed3677c` (ohne BG) „Der Customizing-Prozess …“ + 4 Icon-Boxen.
- Icon-Boxen: Haken-Icon `e-far-check-circle` 50 px (`elementor-icon` font-size 50, rote Outline,
  orig-jina Rot-BBox 48×48), Wrapper `align-items:start; gap:15px`, Titel `h3` 1.75rem = 28 px /
  line-height 1.2 / 600, Text 20/30, Eintragsabstand 20 px (Pixel-Pitch 203/174/174 px bei 1440,
  48-px-Icons bei 390).

**Umsetzung:**
- `groupBlocks.ts`: `hasBody` enthaelt jetzt `iconBoxGrid`; `contentRunEnd()` bricht vor einer
  Ueberschrift, wenn davor eine `iconBoxGrid` steht (trennt Vorteile-/Prozess-Sektion).
  Gegenprobe: `groupBlocks` ueber alle 44 Seiten vor/nach → **nur** `services/local-seo`,
  `services/local-sea`, `services/individuelle-anpassung` veraendert (kein Branchen-/Feature-Effekt;
  die 16 Branchen-„Vorteile“-Sektionen bleiben Vollbreite, weil ihr Bild zuvor vom Feature-Split
  konsumiert wird).
- `BlockRenderer.tsx`: `processBand` = Split mit `iconBoxGrid`, der direkt auf einen Split mit
  `accordion` folgt (Datenregel, kein Slug-Hardcode) → graues Band.
- `SplitSection.tsx`: neue Props `processBand` (setzt Band + Klasse `processSection`).
- `SplitSection.module.css` `.processSection`: 40/60-Split (Bild links), gap 0, Kinder-Padding 10,
  Checkliste: Icons 50 px, Spalte 50 px + 15 px Gap, Eintrags-Gap 20 px, Titel 28/1.2/600;
  mobil: Bild ueber Text (DOM-Reihenfolge), Innenpadding 0/10, Checkliste einspaltig zentriert.

### b) /services/local-seo/ Desktop-Ueberschuss (+665 px)

Der Ueberschuss sass in der nicht gruppierten Prozess-Sektion (Bild + Heading + 4er-Grid
vollbreit gestapelt, Titel durch die generische `.content h3`-Regel 40 px statt 28 px,
Icons 40 statt 50 px, 6 statt 5 Textzeilen). Mit a) ist die Sektion ein 40/60-Split:
**5546 → 5019 px** (Original 4915; Rest +104 = bestehende 3×20-px-Blockabstaende zwischen
Logo/Info/Split/CTA sowie Accordion-Split 799 vs. 738). Vorher +631, jetzt +104 (**−527**).
`/services/local-sea/`: 5273 → **4840** (Original 4836, Δ +4). `/services/individuelle-anpassung/`:
5851 → **5465** (Original 5717, Δ −252; verbleibend ist die weisse „Der Customizing-Prozess“-
Sektion, deren Original-Padding ~140/70 px groesser ist als die Standard-Blockabstaende – war
schon vorher vorhanden und ist nicht Teil dieses Auftrags).

### c) /pricing/ Inline-CTA „Jetzt Demo-Termin buchen“

**Bereits korrekt auf der Basis `b030e29` – keine Aenderung noetig.** Messung (Playwright, 1440 + 390):
- `a` in `[data-block="button"]`: `background-color: rgb(24, 24, 24)` = `#181818`, Farbe weiss,
  Kalender-Icon `svg viewBox="0 0 448 512"` links, 20 px (1440) / 18 px (390), Button 338×63 px.
  Identisch auf `/pricing/` und allen drei `/services/`-Seiten (18 dunkle Buttons in der DB).
- Warum es greift: Seed setzt `variant: 'dark'` fuer das globale Button-Widget `elementor-global-1184`
  (Label „Jetzt Demo-Termin buchen“); `ButtonBlock` mappt `dark` → `.dark` (`--om-ink-900` #181818,
  Hover rot) und `ButtonIcon` setzt `CalendarCheckIcon` fuer genau dieses Label.
- Die Angabe „noch rot ohne Icon“ stammt aus `fix-akkordeon.md` §4 und war der Stand **vor** dem
  Merge von `fix/ikonen` (Commit `6990302`), das `b030e29` bereits enthaelt. Die uebrigen Buttons
  auf `/pricing/` sind absichtlich rot (Hero-CTA, Footer-CTA, beide mit Icon) bzw. `#292929` ohne
  Icon (CtaBanner „Jetzt Demo buchen“, Original so).

## 2. Verifikation (echt gelaufen)

- `npx tsc --noEmit` → Exit 0
- `npm run build` → Exit 0 (Next 16.3.3, 52/52 Routen, Log `build-final.log`)
- `npm run seed:all` → `pagesExpected 44 / pagesImported 44`, `updated 44`, `created 0`, `failed 0`, `IMPORT_ALL_OK`
- `npx next start -p 3399 -H 127.0.0.1` (Port 3211 war durch eine andere Lane belegt), Playwright
  Chromium headless 1255, 1440×900 + 390×844, Messung `measure_services.py` →
  `before.json` (Basis b030e29) / `after_final.json`.

### Hoehen (px), vorher = b030e29, Original = diff-v2/globalmasse

| Seite | Viewport | vorher | nachher | Δ | Original | Δ nachher |
|---|---|---|---|---|---|---|
| /services/local-seo/ | 1440 | 5546 | **5019** | −527 | 4915 | +104 |
| /services/local-seo/ | 390 | 8945 | **9130** | +185 | 9044 | +86 |
| /services/local-sea/ | 1440 | 5273 | **4840** | −433 | 4836 | +4 |
| /services/local-sea/ | 390 | 8321 | **8447** | +126 | 8576 | −129 |
| /services/individuelle-anpassung/ | 1440 | 5851 | **5465** | −386 | 5717 | −252 |
| /services/individuelle-anpassung/ | 390 | 9525 | **9768** | +243 | 9977 | −209 |
| /pricing/ | 1440 | 4626 | 4626 | 0 | 4599 | +27 |
| /pricing/ | 390 | 7296 | 7296 | 0 | 7298 | −2 |

### Sektionen / Splits (nachher)

| Seite | Split | y | Hoehe | Hintergrund | Seite |
|---|---|---|---|---|---|
| local-seo 1440 | „Unser SEO-Prozess – So arbeiten wir“ | 2306 | 916 | `#F6F6F6` | Bild links (40 %) |
| local-sea 1440 | „Unser Local SEA-Prozess …“ | 2312 | 791 | `#F6F6F6` | Bild links |
| individuelle-anpassung 1440 | „Vorteile der individuellen Anpassung …“ | 2572 | 826 | `#F6F6F6` | Bild links |
| local-seo 390 | „Unser SEO-Prozess …“ | 3772 | 2260 | `#F6F6F6` | Bild oben, Checkliste zentriert |
| local-sea 390 | „Unser Local SEA-Prozess …“ | 3675 | 1824 | `#F6F6F6` | Bild oben |
| individuelle-anpassung 390 | „Vorteile …“ | 3808 | 2111 | `#F6F6F6` | Bild oben |

Gemessene Checkliste local-seo 1440: Icon 50×50, Icon→Text 15 px, Titel 28/33.6 600,
Text 20/30 (Zeilen 5/4/4/4), Eintraege 184/154/154/154 mit 20 px Gap, Textspalte 755 px.
`/pricing/` Inline-CTA: `rgb(24,24,24)`, Icon `448×512`, 20 px (1440) / 18 px (390).
Screenshots: `_context/parity/shots/fix-services-*-{1440,390}-process.png` und
`fix-services-pricing-inline-cta-{1440,390}.png`.

## 3. Geaenderte Dateien

- `src/components/blocks/groupBlocks.ts` – `iconBoxGrid` als Split-Inhalt, Schnitt vor Heading nach IconBoxGrid
- `src/components/blocks/BlockRenderer.tsx` – `processBand`-Datenregel (Split nach Akkordeon-Split mit IconBoxGrid)
- `src/components/blocks/SplitSection.tsx` – Props `processBand` + Klasse `processSection`
- `src/components/blocks/SplitSection.module.css` – 40/60-Split, Checkliste 50-px-Icons / 28-px-Titel, Mobil-Layout
- `import-all-report.json` – durch `seed:all` aktualisiert (44/44)
- `_context/parity/fix-services.md`, `measure_services.py`, `before.json`, `after_final.json`, `shots/fix-services-*.png`

Keine Aenderung an `ButtonBlock*` (Inline-CTA war bereits korrekt, siehe 1c).
