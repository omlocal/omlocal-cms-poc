# Fix: Feature-Detailseiten mobil/Desktop (Hoehendifferenzen gegen das Original)

**Stand:** 2026-12-28 · Worktree `omlocal-cms-poc-featuresmob`, Branch `fix/featuresmob`, Basis `b030e29`
**Vorgabe:** `parity/diff-v3.md` — die 7 Feature-Detailseiten sind mobil 200–481 px zu kurz
(announcements −481, monitoring-reporting −227, local-ads −360, local-listing-management −196,
local-pages +223, storefinder −114, reputation-management −60).
**Verifikation:** `npm run build` **EXIT 0** (Next 16.3.3) · frische DB + `npm run seed:all`
**44/44** (`created 44, failed 0`), `seed:globals` 0, `seed:redirects` 0 · `next start` ·
Playwright Chromium 1255, 1440×900 + 390×844.

---

## 1. Messgrundlage (Original-Mirror)

Wie `parity/fix-globalmasse.md`:

1. **Original-HTML**: `omlocal-operativ/_context/original-snapshot/html/features__*.html` (7 Seiten).
2. **Original-CSS-Bundle je Seite** per r.jina.ai geholt (`<hash>.css`, ~0,7 MB je Seite) und im
   HTML verlinkt. **Achtung storefinder:** der im Snapshot verlinkte Bundle-Hash ist auf
   omlocal.de inzwischen 404; die aktuelle Seite liefert `61bd8b41…css` (per r.jina.ai geholt).
3. **Bilder** ueber den imgproxy-Host aus dem Snapshot (`coolify-host-0.omx.services`),
   **Original-Webfont** „hk grotesk" per `shim.css` (aus dem POC-Build).
4. Playwright-DOM-Messung bei 1440 und 390 (`_context/parity/featuresmob/`):
   `prep_mirror.py` (Mirror bauen), `measure.py` (orig|poc → `orig_measure.json` /
   `poc_measure.json`), `probe_orig_struct.py` / `probe_poc_struct.py` / `probe_sub.py`
   (Widget-/Spalten-Analyse), `detail.py` (Element-Dump), `region_compare.py` +
   `ref_bands.py` (orig-jina-Referenzbaender vs. POC-Sektionen).

**Kalibrierung:** Mirror gegen die orig-jina-Referenz (`abnahme/orig-jina/features__*.png`,
`mobil/…`): reputation-management **8561 / 5213 = Referenz** (exakt), announcements 390
8202 vs. 8428 (Differenz = im Referenzbild aufgeklappter 1. Akkordeon-Eintrag), Desktop-Seiten
±45 px. Der Mirror liefert damit die belastbaren Sektions- und Widget-Masse; die Referenz
liefert die Soll-Gesamthoehe.

### Gemessene Original-Masse (Feature-Template, alle 7 Seiten identisch)

| Baustein | Original 390 | Original 1440 |
|---|---|---|
| Hero | Padding 80/80, H1 29/40, Bild 351×281 (20 px Einzug) | Padding 150/150, H1 48/56, Bild 637×509 |
| InfoBox-Band | Padding 80/80, Icon 60², **Titel 32/38.4**, **Absatz 20/30** (mb 14.4) | dito (Titel 32/38.4) |
| Split (weiss) | Inhalt x=20 (w 350), H2 **32/32**, H2→Text 20 | Inhalt x=10 w 827, Bild 543 (Spalten **827/543**, gap 50) |
| Icon-Box-Liste (im Split und „Wie …") | Icon **50² zentriert ueber** dem Text, **15 px**, H3 **28/33.6** ohne mb, P 20/30, **20 px** zwischen Eintraegen | Icon 50² links, 15 px, H3 28/33.6, P 20/30, 20 px Abstand |
| Akkordeon-Sektion (grau) | Padding **60/60 nur aussen** (kein Inner-Padding), H2 32/32, H2→Akkordeon 20, Eintraege **ohne gap** (3 px Rahmen), Bild 350×317 | Spalten **Bild 543 / Text 827**, Bild 543×458, Eintraege ohne gap (56/53 px) |
| „Wie OMlocal! …"-Sektion | **140 px oben und unten**, Icon-Box-Liste | **Spalte 1030 px zentriert** (Icon x=205, Text x=270 w 965), 140/140 |
| CTA-Banner | 858 (Familie A) / 948 (local-ads) / 978 (local-pages) | 720 |
| Footer | 1441 | 665–710 |

**Akkordeon-Default:** im Original ist auf allen Feature-Seiten der **1. Eintrag offen** —
ausser `reputation-management` (orig-jina 1440 + 390: alle 5 Eintraege zu, Sichtpruefung
Referenzbild). Das ist Widget-Konfiguration (nicht im HTML enthalten), daher als Seiten-Ausnahme
in `page.tsx` gesetzt.

## 2. Ursachen und Umsetzung

Alle CSS-Regeln stehen zentral in `src/app/(frontend)/globals.css` und sind auf
`main[data-page-type='features']` begrenzt (die 7 Seiten teilen ein Elementor-Template;
andere Seitentypen bleiben unberuehrt — Stichprobe `/branchen/apotheken/`, `/services/local-sea/`,
`/use-cases/filial-marketing/`, `/pricing/`: Hoehen vor/nach identisch, Δ 0 px).

| Datei | Aenderung |
|---|---|
| `globals.css` | **InfoBox-Band:** Titel 32/38.4, Absatz 20/30 mb 14.4 (vorher 30/36 + 18/30 → −115 mobil). |
| `globals.css` | **Splits:** H2 `line-height: 1` (32/32), H2→Inhalt 20, mobil Inhalt 20 px eingerueckt (w 350). |
| `globals.css` | **Icon-Box-Listen** (`checklist`): gap 20 (vorher 26), Icon 50² + gap 15 (vorher 40+18), Titel 28/33.6 ohne mb (vorher `--fs-body` 20 bzw. Split-H3 32/38.4), mobil einspaltig mit zentriertem Icon ueber dem Text. Gilt im Split **und** in der „Wie …"-Checkliste. |
| `globals.css` | **`cards`-Variante → Icon-Box-Liste** (listing/storefinder „Herausforderungen"): Kartenrahmen/-padding weg, Icon 50², Titel 28/33.6, Listenabstand 20 (vorher 3 Karten à 393 px → +287/+225 mobil). |
| `globals.css` | **„Wie OMlocal! …"-Sektion:** 140 px oben (Heading nach Split) und 140 px unten (Checkliste), RichText→Liste ohne Widget-Abstand; Desktop zusaetzlich 1030-px-Spalte zentriert. |
| `globals.css` | **Akkordeon-Sektion:** doppeltes Padding entfernt (`.inner` 60/60 war zusaetzlich zum Sektions-Padding → −120), Heading→Akkordeon 20 (vorher 15+25), Eintraege `gap: 0` (vorher 10 → −40), Bildspalte 20 px Einzug (350 statt 370), Desktop Spalten 543/827 + Bild-Padding 10. |
| `Accordion.tsx` | Neue optionale Prop `defaultOpenFirst` (Default `true` = bisheriges Verhalten). |
| `SplitSection.tsx`, `BlockRenderer.tsx` | Prop `accordionOpenFirst` durchgereicht (Blocks → RenderUnit → SplitSection/Block → Accordion), Default `true`. |
| `page.tsx` | `accordionOpenFirst={pageSlug !== 'features/reputation-management'}` (Original dort ohne vorbelegt offenen Eintrag). |

## 3. Vorher / Nachher (Playwright, `next start -p 3317`, 1440 + 390)

Sektionshoehen in px. „vorher" = Stand `b030e29` (eigene Messung, Summen = diff-v3),
„Original" = orig-jina-Referenz (`diff-v3.md`).

### 3.1 `announcements` — 8444 (390) / 5041 (1440)

| Sektion | vorher 390 | nachher 390 | Original 390 | vorher 1440 | nachher 1440 | Original 1440 |
|---|---|---|---|---|---|---|
| Hero | 761 | 761 | 739 | 860 | 860 | 839 |
| Logo-Leiste | 573 | 573 | 572 | 298 | 298 | 300 |
| InfoBox-Band | **658** | **776** | 772 | **334** | **348** | 345 |
| Split „Warum …" | **1546** | **1648** | 1667 | **850** | **738** | 769 |
| Split „Vorteile" (Akkordeon) | **1134** | **961** | 1003 | **685** | **591** | 598 |
| „Wie …" (Heading+Text+Liste) | **811** | **1122** | 1276 | **387** | **493** | 687 |
| CTA-Banner | 858 | 858 | 858 | 720 | 720 | 720 |
| Footer | 1466 | 1466 | 1441 | 693 | 693 | 710 |
| **Seite** | **7947** | **8444** | **8428** | **4947** | **5041** | **5047** |
| **Δ** | −481 | **+16** | | −100 | **−6** | |

### 3.2 `monitoring-reporting` — 9739 (390) / 5636 (1440)

| Sektion | vorher 390 | nachher 390 | Original 390 | vorher 1440 | nachher 1440 | Original 1440 |
|---|---|---|---|---|---|---|
| Hero | 761 | 761 | 769 | 860 | 860 | 839 |
| Logo-Leiste | 573 | 573 | 572 | 298 | 298 | 300 |
| InfoBox-Band | **754** | **806** | 802 | **364** | **378** | 375 |
| Split „Warum …" | **1810** | **1793** | 1808 | **896** | **804** | 805 |
| Split „Vorteile" (Akkordeon) | **1463** | **1361** | 1418 | **827** | **712** | 753 |
| „Wie …" (Heading+Liste) | **691** | **965** | 1003 | **267** | **493** | 653 |
| InfoBox-Band 2 | 724 | 776 | 772 | 334 | 378 | 375 |
| CTA-Banner | 918 | 918 | 918 | 720 | 720 | 644* |
| Footer | 1466 | 1466 | 1441 | 693 | 693 | 710 |
| **Seite** | **9499** | **9739** | **9726** | **5579** | **5636** | **5610** |
| **Δ** | −227 | **+13** | | −31 | **+26** | |

\* Referenzband an der CTA-Kante angeschnitten (weiße Innenflaeche), tatsaechlich 720.

### 3.3 `local-ads` — 8635 (390) / 5274 (1440)

| Sektion | vorher 390 | nachher 390 | Original 390 | vorher 1440 | nachher 1440 | Original 1440 |
|---|---|---|---|---|---|---|
| Hero | 761 | 761 | 799 | 860 | 860 | 839 |
| Logo-Leiste | 573 | 573 | 572 | 298 | 298 | 300 |
| InfoBox-Band | **682** | **729** | 726 | **364** | **378** | 375 |
| Split „Bedeutung …" | **1680** | **1756** | 1773 | **942** | **878** | 873 |
| Split „Vorteile" (Akkordeon) | **1257** | **1059** | 1099 | **727** | **624** | 631 |
| „Wie …" (Heading+Text+Liste) | **749** | **1063** | 1218 | **327** | **523** | 717 |
| CTA-Banner | 948 | 948 | 948 | 720 | 720 | 678* |
| Footer | 1466 | 1466 | 1441 | 693 | 693 | 710 |
| **Seite** | **8316** | **8635** | **8676** | **5111** | **5274** | **5245** |
| **Δ** | −360 | **−41** | | −134 | **+29** | |

\* wie oben (Referenzband angeschnitten).

### 3.4 `local-pages` — 8261 (390) / 5090 (1440) — **Sonderfall, s. §5**

| Sektion | vorher 390 | nachher 390 | vorher 1440 | nachher 1440 |
|---|---|---|---|---|
| Hero | 761 | 761 | 860 | 860 |
| Logo-Leiste | 573 | 573 | 298 | 298 |
| InfoBox | **652** | **699** | **334** | **378** |
| Split „Warum …" | **1045** | **1061** | **649** | **649** |
| Split „Vorteile" (Akkordeon) | **1277** | **1145** | **715** | **630** |
| „Wie …" | **692** | **1259** | **456** | **562** |
| CTA-Banner | 978 | 978 | 720 | 720 |
| Footer | 1466 | 1466 | 693 | 693 |
| **Seite** | **7644** | **8261** | **4844** | **5090** |
| Original (orig-jina) | 7421 | | 5001 | |
| **Δ** | +223 | **+840** | −157 | **+89** |

### 3.5 Alle 7 Seiten — Gesamthoehe gegen orig-jina

| Seite | Orig 390 | vorher 390 | nachher 390 | Δ nachher | Orig 1440 | vorher 1440 | nachher 1440 | Δ nachher |
|---|---|---|---|---|---|---|---|---|
| announcements | 8428 | 7947 | **8444** | **+16** | 5047 | 4947 | **5041** | **−6** |
| monitoring-reporting | 9726 | 9499 | **9739** | **+13** | 5610 | 5579 | **5636** | **+26** |
| local-ads | 8676 | 8316 | **8635** | **−41** | 5245 | 5111 | **5274** | **+29** |
| local-listing-management | 9449 | 9253 | **9419** | **−30** | 5476 | 5529 | **5516** | **+40** |
| storefinder | 9389 | 9275 | **9411** | **+22** | 5635 | 5641 | **5682** | **+47** |
| reputation-management | 8561 | 8501 | **8622** | **+61** | 5213 | 5016 | **5287** | **+74** |
| local-pages (Sonderfall) | 7421 | 7644 | 8261 | **+840** | 5001 | 4844 | 5090 | **+89** |

**Ergebnis:** 6 von 7 Seiten liegen mobil bei |Δ| ≤ 61 px (vorher 60–481 px), davon 5 unter 60 px;
Desktop 5 von 7 unter 60 px (reputation +74, listing +40, storefinder +47). Groesste Einzelhebel:
„Wie …"-Sektion (+311/+457 px mobil), Akkordeon-Sektion (−96…−198), InfoBox-Band (+47…+115),
Icon-Box-Listen im Split (−34…−121), `cards`→Liste (−45…−287).

## 4. Regressionspruefung

`/branchen/apotheken/` 8880 / 13067, `/services/local-sea/` 5273 / 8321,
`/use-cases/filial-marketing/` 4930 / 8427, `/pricing/` 4626 / 7296 — **alle Δ 0 px** gegen
`diff-v3.md` (Regeln sind auf `data-page-type='features'` begrenzt, `Accordion`-Prop Default
`true` = bisheriges Verhalten).

## 5. Restposten (belegt)

- **local-pages (+840 mobil / +89 Desktop) — das Original ist dort selbst defekt.** Das live
  ausgelieferte CSS-Bundle `c211b282…css` (auch die aktuelle Seite verlinkt genau dieses) enthaelt
  **22 von 130 Elementor-IDs der Seite nicht** (u. a. `c0f0386` = InfoBox-Container), gepruefte
  Gegenprobe: announcements/local-ads 113/131 IDs vorhanden, local-pages nur 91/130. Folge im
  Original (orig-jina-Referenzbild + Baender): **kein dunkles InfoBox-Band** („Was sind Local
  Pages?" steht schwarz auf weiss), **kein graues Vorteile-Band**, **CTA „Fazit" auf hellgrau**
  statt `#666`, andere Paddings. Der POC rendert fuer local-pages weiter das konsistente
  Feature-Template (dunkle Baender) — ein Angleichen an die Referenzhihe wuerde bedeuten, einen
  CSS-Defekt der Live-Seite nachzubauen. Entscheidung offen (Empfehlung: Template korrekt lassen,
  Referenz fuer local-pages neu ziehen, sobald omlocal.de das Bundle neu baut).
- **reputation-management Desktop +74 / mobil +61:** Footer +28/+25 (bekannter Footer-Restposten
  aus fix/globalmasse), Hero +21, 20-px-Abstand nach Logo-Leiste und InfoBox (im Original 0).
- **Hero mobil ±38 px** je Seite (Original 739–799 je nach Lead-Laenge/Bildausschnitt, POC
  konstant 761): Hero-Padding/Bildbreite bewusst nicht angefasst, weil eine pauschale Aenderung
  (Padding 80) announcements auf +58 und local-ads auf −1 verschiebt — kein Nettogewinn.
- **Abstaende nach Logo-Leiste (20) und InfoBox (20)** sind im Original 0; ein Entfernen wuerde
  announcements/monitoring unter −60 und local-ads auf −81 druecken (Gegenrechnung), daher
  belassen.
- **Hero-Bild/CTA-Bilddaten** (P-06) unveraendert.

## 6. Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-featuresmob
npm run build && npm run seed:all && npm run seed:globals && npm run seed:redirects
npm run start -- -p 3317 -H 127.0.0.1
# Original-Mirror: python _context/parity/featuresmob/prep_mirror.py
#                  cd _context/parity/featuresmob/orig_mirror && python -m http.server 8771
# Messung: python _context/parity/featuresmob/measure.py orig|poc
#          python _context/parity/featuresmob/region_compare.py
```
