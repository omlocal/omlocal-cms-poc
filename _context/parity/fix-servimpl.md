# Fix: /services/implementierung/ + /services/-Hub (1:1-Feinschliff)

**Stand:** 2026-12-28 · Worktree `omlocal-cms-poc-servimpl`, Branch `fix/servimpl`, Basis `b030e29`
**Beleg vorher:** `parity/diff-v3.md` (services-implementierung 31,09 · services 28,68)
**Verifikation:** `npm run build` EXIT 0 (Next 16.3.3) · `npm run seed:all` 44/44 (0 failed, 1342 Blöcke) · `npm run seed:globals` / `seed:redirects` 5/5 · `next start -p 3222` · Playwright Chromium 1255, 1440×900 + 390×844.

---

## 1. Messgrundlage (Original)

Original ist vom Host nicht erreichbar (TCP-Block), deshalb lokaler Mirror wie in `parity/fix-globalmasse.md`:

1. **Original-HTML**: `omlocal-operativ/_context/original-snapshot/html/services.html` bzw. `services__implementierung.html` (Wayback).
2. **Original-CSS-Bundle** der Seite per r.jina.ai (`a64fe694…css` / `c5226817…css`).
3. Bilder über imgproxy `/unsafe/plain/`, Original-Webfont „hk grotesk“ als `HankenGrotesk-Variable.woff2` per Shim.
4. Playwright-DOM-Messung 1440/390 (Sektionsrechtecke, Padding, Schrift, Farben, Icon-Größen).

**Kalibrierung** (scrollHeight Mirror gegen orig-jina-Referenzbilder):

| Seite | Mirror 1440 | orig-jina 1440 | Mirror 390 | orig-jina 390 |
|---|---|---|---|---|
| `/services/implementierung/` | 5.490 | 5.487 | 9.560 | 9.556 |
| `/services/` | 2.419 | 2.374 | 3.741 | 3.696 |

Der Hub-Mirror liegt konstant +45 px über orig-jina (Footer-Interieur des Mirrors); die Kalibrierung ist damit für beide Seiten belastbar. Werkzeuge/Rohdaten: `_context/parity/servimpl/` (`prep_mirror.py`, `measure_mirror.py`, `detail.py`, `probe.py`, `measure_poc.py`, `mirror_measure.json`, `before_measure.json`, `after_measure.json`).

### Gemessene Original-Struktur (1440)

**`/services/implementierung/`** (Sektionen y/h, Höhe):

| Sektion | Original | POC vorher |
|---|---|---|
| Hero (Template 2272) | 80 / **869** | 80 / 838 |
| Logo-Leiste + Claim | 949 / 300 | 918 / 300 |
| dunkles Band „Effiziente Implementierung …“ (`#292929`) | 1.249 / **344** | 1.238 / 334 |
| Split „Datenvorbereitung und -integration …“ (Text 852 / Bild 568) | 1.594 / **912** | 1.592 / 995 |
| Split „Reibungslose Integration …“ (`#F6F6F6`, Bild links, 568/852) | 2.505 / **577** | 2.586 / 635 |
| Textsektion „Umfassender Support …“ (1.030 zentriert, Padding 140/140) | 3.082 / **634** | lose Blöcke (3221–3581, 360) |
| hellgraues Band „Schneller Erfolg …“ (`#F6F6F6`) | 3.716 / **314** | 3.581 / 304 (dunkel!) |
| CTA-Banner | 4.030 / 750 | 3.905 / 750 |
| Footer | 4.780 / 710 | 4.655 / 693 |
| **Summe** | **5.490** | 5.348 |

**`/services/`** (Hub):

| Sektion | Original | POC vorher |
|---|---|---|
| Hero (Bild 637×425 = 90 % der Spalte, Copy x = 288) | 80 / **755** | 80 / 767 (Copy x = 160, Bild 700×467) |
| Kartenraster 4 Karten, 3 Spalten, gap 30, Karte **453×342** (Bild 280, Rahmen 1 px, Radius 20, Titel linksbündig 20/20) | 835 / **874** | 847 / 750 (Karten 465/465/465/265 hoch, Titel zentriert, gap 20) |
| Footer | 1.709 / 710 | 1.618 / 693 |

## 2. Ursachen und Umsetzung

| Datei | Änderung |
|---|---|
| `src/components/blocks/CardGrid.tsx` (+ `.module.css` unverändert) | Neue Prop `framed`: gerahmte Kacheln (453×342, Bild 280, 1-px-Rahmen, Radius 20, Titelzeile 20/30 linksbündig, gap 30) auch unter 7 Karten. `/services/` rendert damit dieselbe Kacheloptik wie `/branchen/` (Original-Loop-Grid ist identisch). |
| `src/components/blocks/BlockRenderer.tsx` | Props `framedCards` / `textSection` an `Blocks`, durchgereicht an `CardGrid` bzw. `groupBlocks`; neue Unit `textSection` gerendert. |
| `src/components/blocks/groupBlocks.ts` | Option `textSection`: Lauf **Heading(h2) + richText + iconBoxGrid (≥ 2 Items, alle mit Text)** ohne angrenzendes Bild wird zur Unit `textSection` (Original: eigene 1.030-px-Sektion). Greift nur auf `/services/implementierung/` (Guard: kein Bild/Absatz direkt davor/danach → Split-Inhalte bleiben Splits). |
| `src/components/blocks/TextSection.tsx` + `.module.css` (neu) | Sektion Padding 140/140, Inhalt `calc(1030px + 2·pad)` mit 10 px Gutter, Flex-Spalte gap 20; enthaltene Blöcke ohne eigene Seitenränder/Margins. |
| `src/components/blocks/types.ts` | Unit-Variante `textSection`. |
| `src/components/blocks/Hero.module.css` | (a) `/services/`-Hero: Bild 90 % der Spalte rechtsbündig, Hero-Innere 1.420 px (10 px Gutter außen, kein Innenabstand) statt 1.400 + 2×10, Copy-Einzug `calc(20vw − 10px)` → H1 x = 288 (Orig-Mirror 288/256/220 bei 1440/1280/1100), Zeile mit 30 px Unterkante (Sektion 755). (b) `/services/implementierung/`-Hero (Template 2272): Spalten 45/55, Copy ohne linken Einzug dafür 40 px rechts, Bildspalte 40 px links, Bild volle Spaltenbreite (741×569, kein Radius) — nur ≥ 1025 px. |
| `src/components/blocks/SplitSection.module.css` | `/services/implementierung/`: Sektion padding 0/10, Inner 1.420 px mit Padding 60/60, Spalten 852/568 (Text/Bild je nach `data-media-side`), Gutter 25 px, Bildradius 20, H2 32/32 (einzeilig), Heading-Abstand 20 — nur ≥ 768 px. |
| `src/components/blocks/IconBoxGrid.module.css` | Bestehende Checklist-Regel (Icon 50×50 rot, 15 px, Titel 28/33.6, Zeilenabstand 20) gilt zusätzlich für `main[data-page-slug='services/implementierung']`. |
| `src/components/blocks/InfoBox.tsx` | Titel `/^Schneller Erfolg/i` → Band-Variante `muted` (hellgrau `#F6F6F6`, schwarzes Kreis-Icon, Titel 32/38.4 `#181818`) — wie die belegten Ausnahmen „Warum OMlocal!?“ / „Was sind Local Pages“. Vorher rendete die Seite hier ein dunkles `#292929`-Band. |
| `src/components/blocks/InfoBox.module.css` | `/services/implementierung/`: Band 20 px zwischen Titelblock und Absatz, Absatz 20/30 mit 14,4 margin-bottom (auch als letztes Kind), Titel 32/38.4, kein Abstand zur Folgesektion — in beiden Viewports (Original ist hier nicht mobil-abweichend). |
| `src/app/(frontend)/[[...slug]]/page.tsx` | `framedCards={pageSlug === 'services'}`, `textSection={pageSlug === 'services/implementierung'}`. |

**Bewusst nicht angefasst:** die drei Seiten der Nachbarlane (`/services/local-sea`, `/services/local-seo`, `/services/individuelle-anpassung`) — Kontrollmessung unten zeigt, dass ihre Höhen unverändert bleiben. Ebenso nicht: Footer-Interieur (693 vs. 710) und die Hero-Bilddaten.

## 3. Vorher / Nachher (Playwright, `next start -p 3222`)

Höhen in px; „Original“ = orig-jina-Referenz, in Klammern der Mirror-Wert.

| Seite | Viewport | vorher (b030e29) | nachher | Original | Δ vorher | Δ nachher |
|---|---|---|---|---|---|---|
| `/services/implementierung/` | 1440 | 5.346 | **5.494** | 5.487 (5.490) | −141 | **+7 (+4)** |
| `/services/implementierung/` | 390 | 9.043 | **9.517** | 9.556 (9.560) | −513 | **−39 (−43)** |
| `/services/` | 1440 | 2.311 | **2.404** | 2.374 (2.419) | −63 | **+30 (−15)** |
| `/services/` | 390 | 3.377 | **3.766** | 3.696 (3.741) | −319 | **+70 (+25)** |

Restdifferenzen: Footer 693 statt 710 (−17) bzw. mobil 1.466 statt 1.441 (+25) — seitenübergreifendes Footer-Thema, nicht in diesem Scope. Hub 1440: +30 = die im Original 30 px hohe Unterkante der Hero-Zeile (Sektion dann exakt 755), die in der orig-jina-Referenz fehlende Footer-Höhe gleicht das wieder aus.

### Sektionsmasse nachher (1440)

| Sektion | POC nachher | Original |
|---|---|---|
| Hero implementierung (H1 x=10, w=599, Bild 741×569 x=689) | 869 | 869 |
| Logo-Leiste + Claim | 298 | 300 |
| dunkles Band | 344 | 344 |
| Split „Datenvorbereitung“ (Textspalte 852, Bild 543 mit Radius 20) | 903 | 912 |
| Split „Reibungslose Integration“ | 588 | 577 |
| Textsektion „Umfassender Support“ (H2 x=205, w=1030, 2 Icon-Boxen à 94) | 634 | 634 |
| hellgraues Band „Schneller Erfolg“ | 314 | 314 |
| CTA-Banner | 750 | 750 |
| Hub-Hero (H1 x=288, Bild 639×427) | 757 | 755 |
| Hub-Kartenraster (4 × 453×342, Bild 280, Titelzeile 60, gap 30) | 874 | 874 |

### Sektionsmasse nachher (390)

| Sektion | POC nachher | Original |
|---|---|---|
| Hero implementierung | 855 | 892 |
| Logo-Leiste + Claim | 573 | 572 |
| dunkles Band (Titel 32/38.4, Absatz 20/30) | 818 | 819 |
| Split „Datenvorbereitung“ | 1.770 | 1.892 |
| Split „Reibungslose Integration“ | 1.132 | 1.020 |
| Textsektion „Umfassender Support“ | 1.093 | 1.133 |
| hellgraues Band „Schneller Erfolg“ | 623 | 623 |
| CTA-Banner | 1.068 | 1.068 |
| Hub-Hero | 582 | 582 |
| Hub-Kartenraster (4 × 370×342) | 1.618 | 1.618 |

### Kontrollmessung Nachbarseiten (unverändert gegenüber diff-v3)

| Seite | 1440 vorher → nachher | 390 vorher → nachher |
|---|---|---|
| `/services/local-sea/` | 5.273 → 5.273 | 8.321 → 8.321 |
| `/services/local-seo/` | 5.546 → 5.546 | 8.945 → 8.945 |
| `/services/individuelle-anpassung/` | 5.851 → 5.851 | 9.525 → 9.525 |
| `/branchen/apotheken/` | 8.880 → 8.880 | 13.067 → 13.067 |
| `/features/local-ads/` | 5.111 → 5.111 | 8.316 → 8.316 |
| `/pricing/`, `/ueber-uns/`, `/use-cases/` | 4.626 / 4.199 / 2.334 → identisch | 7.296 / 7.249 / 3.707 → identisch |

### Sichtprüfung

Screenshots (voll, 1440 + 390, Cookie-Overlay weggeklickt): `_context/parity/servimpl/after-{implementierung,hub}-{1440,390}.png` gegen `before-…` und die orig-jina-Referenzen.
Stichproben im Vision-Check: Hub-Karten jetzt 3+1 mit Rahmen/Radius, Bild 280, Titel linksbündig (vorher transparente Kacheln mit zentriertem Titel und stark unterschiedlichen Bildhöhen); Implementierung: Support-Sektion als 1.030-px-Block mit 140er Weissraum, „Schneller Erfolg“ hellgrau statt dunkel. Die Textspalten der Splits sind auf 852 px verbreitert, die H2 laufen einzeilig.

## 4. Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-servimpl
npm run build && npm run seed:all && npm run seed:globals && npm run seed:redirects
npm run start -- -p 3222 -H 127.0.0.1
# Original-Mirror: python -m http.server 8766 --bind 127.0.0.1  (in _context/parity/servimpl/orig_mirror)
python _context/parity/servimpl/measure_mirror.py _context/parity/servimpl   # Original
python _context/parity/servimpl/measure_poc.py after                          # POC + Screenshots
python _context/parity/servimpl/detail.py mirror <element-id> 1440            # Detailvergleich
```

Hinweis: `npm run seed:all` vor dem Build ausführen (die Seiten sind SSG; Globals/Footer werden beim Build eingebacken, `.next/cache` ggf. vorher löschen).
