# Fix Use-Cases: Hub + 5 Detailseiten (Sektionen unterhalb des Seitenkopfs)

Branch `fix/usecases` (Basis `b030e29`), Worktree `omlocal-cms-poc-usecases`.
Beleg: `omlocal-operativ/_context/parity/diff-v3.md` (use-cases 32,93 / Mobil −506 px;
Detailseiten 19,76–25,10), Vergleichsbilder `_context/abnahme/orig-jina/use-cases*.png`
(+ `mobil/`) und `_context/visualdiff/shots/integration-2026-12-28-v3/use-cases*-{desktop,mobile}.png`.

**Nicht angefasst:** Seitenkopf der 4 Hubs inkl. `/use-cases/`-Hero (andere Lane `fix/hubs`);
`Hero.*`, Header. CTA-Banner, Footer und Logo-Leiste waren bereits korrekt und blieben
unveraendert (nur Logo-Leisten-Abstand auf Use-Cases-Detailseiten auf 0 gesetzt).

## Messgrundlage

- **Original-HTML:** `omlocal-operativ/_context/original-snapshot/html/use-cases*.html`
- **Original-CSS:** `omlocal-operativ/_context/parity/breakpoints/wb_css/` — `f0f9705f…css`
  ist der exakte Stylesheet-Hash des News-Snapshots und deckt alle Detailseiten-Basisregeln
  ab; `3087e2f4…css` fuer den Hub. (r.jina.ai liefert derzeit eine Cloudflare-Challenge;
  die Wayback-Bundles lagen lokal vor.)
- **Original-Mirror:** `prep_mirror.py` (HTML + CSS + Font + lokale POC-Media), gerendert und
  gemessen mit `measure_orig.py` (`orig.json`), Desktop 1440 + Mobil 390.
- **Pixel-Gegenprobe:** `orig-jina`-Vollseiten (Sektionsbaender, Kartenmasse, Akkordeon-Leisten).
- **POC-Messung:** `measure_poc.py` (`poc-before.json` / `poc-after.json`,
  Screenshots `shots-after/`), Komponenten-Detail `probe_parts.py`.

Werkzeuge/Rohdaten: `_context/parity/usecases/`.

## Befunde (Original → vorher → nachher)

### 1. Hub `/use-cases/`: Kartenraster

Original (orig-jina 1440/390 + Pixelmessung): weisse Sektion, Padding 80/80, Raster max. 1420,
gap 30, 3 Spalten; Karte **453×342** (mobil **370×362**), 1-px-Rahmen #292929, Radius 20,
Schatten, Bild **280 px** hoch, Titelzeile Padding 20/30 linksbuendig 20/20 600.
POC hatte 5 Karten ohne Rahmen/Radius, variabel hohe Bilder (210–344), Titel zentriert,
gap 20, kein Sektions-Padding, 20 px Abstand zum Footer.

Fix: `CardGrid.tsx` nutzt das `/branchen/`-Kartenlayout jetzt ab 5 Karten (Branchen 16,
Features 7, Use-Cases 5; Services 4 unveraendert); `CardGrid.module.css`: feste Kartenhoehe
342 (mobil 362).

| Seite/Viewport | vorher | nachher | Original |
|---|---|---|---|
| `/use-cases/` 1440 gesamt | 2317 | **2414** | 2419 |
| `/use-cases/` 390 gesamt | 3707 | **4238** | 4213 |
| Karten-Sektion 1440 / 390 | 774 / 1539 | **874 / 2090** | 874 / 2090 |
| Karte 1440 / 390 | 453×370 / 370×249–320 | **453×342 / 370×362** | 453×342 / 370×362 |

### 2. Detailseiten: Splits „Herausforderungen“ + „Wie OMlocal! …“

Original (Mirror 1440/390): Sektion Padding **60/60**; Spalten **60/40** (Text/Bild) bzw.
**40/60** (Bild/Text), kein Gap, Spalten-Padding 10/25; H2 32/32; Widget-Abstaende 20,
Text-Widget mit 14 px Nachlauf, Button 40 px unter der Icon-Liste (60 px hoch, mobil 58);
mobil Bild **ueber** dem Text, Innenbreite 350.
POC: Padding 40/40, 50/50-Spalten mit 60 px Gap, Bild 670 statt 543 breit, H2 32/36.8,
Icon-Boxen 40/48 mit 40-px-Icons (Original 28/33.6, Icon 50), Icon-Liste 562 statt 382 hoch.

Fix (`SplitSection.module.css`, `IconBoxGrid.module.css`, `globals.css`, alle Regeln unter
`main[data-page-slug^='use-cases']`): Spaltenverhaeltnis/Padding, Flex-Spalte gap 20,
H2/H3-Masse, Icon-Boxen 50 px + Titel 28/33.6 + Absatz 20/30 + 20 px Listenabstand,
mobil Bild oben und 350 px Inhaltsspalte, Logo-Leiste ohne Abstand.

Masse 1440 (vorher → nachher = Original):

| Seite | P2 Herausforderungen | P3 Wie OMlocal! |
|---|---|---|
| brand-management | 928 → **829** (829) | 897 → **789** (792) |
| customer-service | 976 → **829** (830) | 897 → **743** (742) |
| filial-marketing | 946 → **767** (767) | 837 → **608** (597) |
| local-recruiting | 946 → **769** (769) | 746 → **647** (647) |
| news-angebotskommunikation | 935 → **801** (801) | 897 → **715** (715) |

Masse 390 (vorher → nachher = Original):

| Seite | P2 | P3 |
|---|---|---|
| brand-management | 1738 → **1826** (1826) | 1767 → **1668** (1671) |
| customer-service | 1790 → **1806** (1806) | 1808 → **1278** (1267) |
| filial-marketing | 1669 → **1690** (1690) | 1525 → **1097** (1086) |
| local-recruiting | 1716 → **1726** (1727) | 1410 → **1318** (1327) |
| news-angebotskommunikation | 1702 → **1746** (1746) | 1732 → **1228** (1217) |

### 3. Vorteils-Sektion „Vorteile …“ (P4)

Original: Padding **140/140**, Inhalt max. **1030 px** zentriert (H2 + Icon-Liste ab x = 205),
H2 32/32, Icon-Boxen 50 px, Titel 28/33.6, Absatz 20/30, Eintraege 20 px auseinander.
POC: volle Breite 1420, H2 20/27, Icon 40, kein unteres Padding (Sektion 477 statt 653).

Fix: `globals.css` (max-width 1030 zentriert ab 768 px, padding-bottom 140,
`IconBoxGrid.module.css` Icon-Box-Masse). Nachher exakt:
Hoehe 140 + H2 + 20 + Liste + 140 = **653** (brand/news), **683** (customer), **798** (filial),
**653** (recruiting) = Original.

### 4. Akkordeon-Standardzustand (seitenindividuell im Original)

Orig-jina zeigt je Detailseite unterschiedliche Startzustaende (Pixel + Mirror):
Brand Management und Local Recruiting: **erster Eintrag offen**; Customer Service,
Filial-Marketing, News- und Angebotskommunikation: **alle zu**. Ausserdem liegen die
Eintraege ohne 10-px-Gap direkt aneinander.
Fix: `Accordion.tsx`/`SplitSection.tsx`/`BlockRenderer.tsx`/`page.tsx` — Prop
`accordionOpenFirst` (Default true, andere Seiten unveraendert), auf den Use-Cases-Seiten
gemaess Orig-Stand gesetzt; `Accordion.module.css`: `gap: 0` fuer Use-Cases.

## Verifikation

- `npm run build` → **EXIT 0** (Next 16.3.3)
- `npm run seed:all` → **44/44**, 0 failed (`IMPORT_ALL_OK`, `import-all-report.json`)
- `npm run seed:globals` (Footer/Header-Globals fuer die Messung; Footer war sonst leer)
- `next start -p 39391` + Playwright (1440×900 / 390×844), Messung aller 6 Seiten:
  `_context/parity/usecases/poc-after.json`, Screenshots `shots-after/use-cases*-{desktop,mobile}.png`

| Seite | 1440 vorher → nachher (Orig) | 390 vorher → nachher (Orig) |
|---|---|---|
| `/use-cases/` | 2317 → **2414** (2419) | 3707 → **4238** (4213) |
| `/use-cases/brand-management/` | 4954 → **4902** (4866) | 8504 → **8714** (8729) |
| `/use-cases/customer-service/` | 5032 → **4857** (4861) | 8629 → **8363** (8348) |
| `/use-cases/filial-marketing/` | 4930 → **4766** (4758) | 8427 → **8369** (8325) |
| `/use-cases/local-recruiting/` | 4782 → **4691** (4742) | 7781 → **8000** (8021) |
| `/use-cases/news-angebotskommunikation/` | 4991 → **4830** (4772) | 8443 → **8258** (8213) |

Restdifferenzen: Hero/Seitenkopf (andere Lane, ±60 px) und CTA-Banner-Hoehe auf 3 Seiten
(+15…+55 px, globales `CtaBanner` 720 statt 665/697 — nicht in diesem Scope).

**Vision-Check** (`shots-after/`): Hub 1440 = 3-spaltiges Raster, weisse Karten mit Rahmen/
Radius, Titel linksbuendig, Footer-Spalten vorhanden. Brand-Management 1440 = Logo-Leiste,
weisser Split Text links/Bild rechts, grauer Split Bild links/Akkordeon (1. offen), zentrierte
Vorteilsliste mit roten Haken, CTA, Footer. Filial-Marketing 390 = Bild ueber Text,
Icon-Boxen mit Icon ueber Text, Akkordeon zu, kein Overflow.

## Geaenderte Dateien

- `src/components/blocks/CardGrid.tsx` — Kartenlayout ab 5 Karten
- `src/components/blocks/CardGrid.module.css` — Kartenhoehen 342/362
- `src/components/blocks/SplitSection.module.css` — Use-Cases-Split-/Text-/Button-Masse
- `src/components/blocks/IconBoxGrid.module.css` — Use-Cases-Icon-Boxen (50 px, 28/33.6)
- `src/components/blocks/Accordion.module.css` — Listen-Gap 0 auf Use-Cases
- `src/components/blocks/Accordion.tsx`, `SplitSection.tsx`, `BlockRenderer.tsx`,
  `src/app/(frontend)/[[...slug]]/page.tsx` — `accordionOpenFirst` (seitenindividuell)
- `src/app/(frontend)/globals.css` — Logo-Leisten-Abstand 0, Vorteils-Sektion 1030/140
- `import-all-report.json` — Seed-Lauf 44/44
- `_context/parity/fix-usecases.md`, `_context/parity/usecases/*` — Bericht, Messungen,
  Screenshots, Mirror-/Messskripte

## Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-usecases
npm run seed:all && npm run seed:globals
rm -rf .next && npm run build          # .next/cache leeren, sonst alte Globals im Cache
npx next start -p 39391
python _context/parity/usecases/measure_poc.py http://localhost:39391 \
  _context/parity/usecases/poc-after.json _context/parity/usecases/shots-after
```
