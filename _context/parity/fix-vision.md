# Fix: /ueber-uns/ Vision hell + Seitenhoehe (fix/vision)

**Stand:** 2026-12-28 · Worktree `omlocal-cms-poc-vision`, Branch `fix/vision`, Basis `b030e29`
**Vorgabe:** `parity/diff-v3.md` (ueber-uns schlechteste Seite 37,08; Hoehe 4778 → 4199 = −579 px, Vision-Sektion dunkel statt weiss).
**Verifikation:** `npm run build` EXIT 0 (Next 16.3.3) · `npm run seed:all` 44/44, 0 failed · `next start -p 3291` · Headless Chrome/CDP 1440×900 + 390×844 gegen das Live-Original `https://omlocal.de/ueber-uns/` (Original ist von hier wieder erreichbar, daher direkt gemessen statt Mirror).

---

## 1. Messgrundlage Original (live, 1440 + 390)

Original-Referenz am 2026-12-28 live gemessen (Chrome headless, `vislane_ue/vis_ue_measure.py`, `vis_ue_alldump_all.py`):

| Sektion (1440) | Original top–bottom | Hoehe | bg |
|---|---|---|---|
| Header | 0–80 | 80 | #E50812 |
| Hero | 80–806 | 726 | Verlauf |
| Founders/Team | 806–1455,4 | 649,4 | #fff |
| **Unsere Mission** | **1455,4–1769,8** | **314,4** | **#292929** |
| **Unsere Vision** | **1769,8–2184,2** | **414,4** | **#fff (transparent)** |
| Unsere Werte | 2184,2–2897 | 712,8 | #F6F6F6 |
| Unser Team (Intro + Foto) | 2897–3348,2 | 451,2 | #fff |
| CTA „Nutze OMlocal!“ | 3348,2–4068,2 | 720 | #666666 |
| Footer | 4068,2–4778 | 710 | #292929 |
| **Seite gesamt** | | **4778** | |

### Original-Werte Mission/Vision (identisch 1440, 390 nur zentriert/gestapelt)

- Sektion: Padding **80 oben/unten**, **10 links/rechts** (Inhalt 1420 bei 1440), Innen-Widgets als Spalte mit **Gap 20**.
- Icon-Box: **60×60, Radius 20, Padding 15, bg #E50812, Glyph 30×30 weiss**; Gap Icon→Titel **13**.
- Titel: **32/38,4, 600**, Mission **#F6F6F6**, Vision **#292929**.
- Absatz: **20/30, 400**, Mission #fff, Vision #292929, `margin-bottom 14,4` (bleibt auch als letztes Kind).
- Vision-Button (im Band): `Jetzt Demo-Termin buchen`, **#181818, Padding 20/30, Radius 50, 20/20 600, Icon 20 (1em), Gap 5**, 328×60; Abstand Absatz-Ende → Button **54,4** (14,4 + Gap 20 + Margin-top 20).
- Mobil (390): Icon 60×60 zentriert über dem Titel, Gap 13, Titel 32/38,4 zentriert, Absatz 20/30 linksbündig; Vision-Button 302×58, 18 px, linksbündig.

## 2. Ursachen

1. `InfoBox`-Band war pauschal dunkel (`band`), Titel 30/36 weiss, Absatz 18/30, Icon-Radius 15/Glyph 34, Kopf-Margin 24, Container auf 1400 verengt, 20 px Aussenabstand; „Unsere Vision“ hatte keine helle Variante.
2. Der Vision-Button lag als eigener `button`-Block **ausserhalb** des Bandes (zentriert, 20 px darunter) statt im Band linksbündig.
3. Die übrige Höhendifferenz lag nicht in der Vision-Sektion allein: Hero (639 statt 726), Founders-Bio (18/28 statt 20/30 → −64), Werte-Band ohne graue Sektion (−176), „Unser Team“ ohne Padding/Foto (−267), CTA-Textlink als Extra-Block hinter dem Banner (+30), fehlende Footer-Spalten im Cache (−286).

## 3. Umsetzung (nur Quellcode)

| Datei | Änderung |
|---|---|
| `src/components/blocks/InfoBox.module.css` | Band auf Originalmasse: Padding 80/0, Inner volle Breite + 10 px Rand, Flex-Spalte Gap 20, Kopf ohne Margin, Gap 13, Badge 60×60 Padding 15 Radius 20 Glyph 30, Titel 32/38,4 #F6F6F6, Absatz 20/30 mb 14,4 (auch letztes Kind), kein 20-px-Aussenabstand. Neue Variante `.bandVision` (weiss, Titel/Absatz #292929, rotes Icon bleibt) und `.bandCta`/`.bandCtaBtn` (Pill #181818, Gap 5, 20/20 → mobil 18). `.bandLight` (/features/local-pages/) auf Originalmasse gebracht (Icon 100×100 Radius 0 Padding 25, Titel direkt daneben, Padding 10/0, Sektion 274 statt 374). Mobil-Overrides (Titel 30/36, Absatz 18/30, Gap 12) entfernt. |
| `src/components/blocks/InfoBox.tsx` | `Unsere Vision` → helle Variante (`bandVision`, `data-tone="light"`); optionaler `box.cta` rendert den Pill-Button mit Kalender-Icon im Band. |
| `src/components/blocks/groupBlocks.ts` | Band konsumiert einen direkt folgenden `button`-Block als `box.cta`. Neue Einheiten: `werteBand` (H2 „Unsere Werte“ + Hakenliste), `teamIntro` (H2 „Unser Team …“ + Unterzeile + Absatz + Vollbild-Foto). CTA konsumiert einen direkt folgenden reinen Link-`richText` als Beschreibungs-Link. |
| `src/components/blocks/BlockRenderer.tsx`, `types.ts` | Rendern der neuen Einheiten, `CtaBanner link`-Prop. |
| `src/components/blocks/WerteBand.tsx/.module.css` (neu) | Graues Band #F6F6F6, Inhalt 1030 zentriert, Padding 140/0, H2 32/32 + 20, Haken 50×50 / Gap 15 / Titel 28/33,6 / Absatz 20/30 / Eintrags-Gap 20; mobil Icon über Titel zentriert. |
| `src/components/blocks/TeamIntro.tsx/.module.css` (neu) | Padding 80/10/0, Textspalte 1030 zentriert (Padding 10/0, Gap 20), H2 32/32, Unterzeile 20/20 600 rot, Absatz 20/30 zentriert, Teamfoto 1420×164,8. |
| `src/components/blocks/Team.module.css` | Founders auf Original: Grid-Padding 60/10, Spalten-Padding 10/25/10/0 bzw. 10/0/10/25, Name 20/28 ohne Margin, Trennlinie 274×3 (Widget 7 px), Bio 20/30 + 14,4; mobil Padding 60/0, Zelle 10, keine Trennlinie. |
| `src/components/blocks/Hero.module.css` + `ButtonBlock.module.css` | Icon-Hoehe 1em (Button 50/60 statt 52,8/62,8); /ueber-uns/-spezifisch (`main[data-page-type='ueber-uns']`): Hero-Reihe Margin-bottom 30, Textspalte 278 px eingerueckt (x=288), mobil Padding 80, Copy-Padding 10, Button volle Breite, Bild 90 % (5 % Rand). |
| `src/components/blocks/CtaBanner.tsx/.module.css` | Textlink aus der CTA-Beschreibung (`link`) als rote Zeile 20/30 unter dem Absatz (p mb 14,4) → CTA-Innenmass 346,4 = Original. |
| `src/lib/cms` (keine Aenderung) | Hinweis: `unstable_cache` der Globals lag im `.next/cache` eines Builds von vor `seed:globals`; `rm -rf .next/cache` vor dem Build noetig, sonst Footer-Spalten leer (0 px). |

## 4. Vorher / Nachher (live gemessen, 1440 + 390)

| Seite/Viewport | vorher (b030e29) | nachher | Original | Δ nachher |
|---|---|---|---|---|
| `/ueber-uns/` 1440 | 3.913* | **4.761** | 4.778 | **−17** |
| `/ueber-uns/` 390 | 6.252* | **7.831** | 7.844 | **−13** |

\* ohne Footer-Spalten (unseeded Globals); mit `seed:globals` entspricht der Vorher-Stand dem diff-v3-Wert 4.199 → **−579 px** abgebaut.

### Sektionshoehen /ueber-uns/ nachher (1440 = Original, 390)

| Sektion | Original 1440 | POC 1440 | Original 390 | POC 390 |
|---|---|---|---|---|
| Hero | 80–806 (726) | **80–806 (726)** | 100–901,1 (801,1) | 100–893 (793) |
| Founders | 806–1455,4 (649,4) | **806–1455 (649)** | 901,1–2559,9 (1658,8) | 893–2522 (1629) |
| Mission | 1455,4–1769,8 (314,4) | **1455–1770 (314)** | 2559,9–3105,7 (545,8) | 2522–3068 (546) |
| Vision | 1769,8–2184,2 (414,4) | **1770–2184 (414)** | 3105,7–3749 (643,3) | 3068–3711 (643) |
| Werte | 2184,2–2897 (712,8) | **2184–2897 (713)** | 3749–4987,3 (1238,3) | 3711–4949 (1238) |
| Team-Intro | 2897–3348,2 (451,2) | **2897–3348 (451)** | 4987,3–5500,6 (513,3) | 4949–5462 (513) |
| CTA | 3348,2–4068,2 (720) | **3348–4068 (720)** | 5500,6–6403 (902,4) | 5462–6364 (902) |
| Footer | 4068,2–4778 (710) | 4068–4761 (693) | 6403–7844 (1441) | 6365–7831 (1466) |
| **Gesamt** | **4778** | **4761 (−17)** | **7844** | **7831 (−13)** |

Der gesamte Main-Inhalt (80–4068) ist bei 1440 **pixelgenau** (3988 px). Die Restdifferenz sitzt ausschliesslich im geteilten Footer (693 vs. 710; Mobil 1466 vs. 1441) und in der Founders-Bio-Mobilzeile (Name im Original zusaetzlich fett am Bio-Anfang → eine Zeile mehr; POC zeigt den Namen bewusst nur als Bildunterschrift).

### Vision-Sektion Farben/Masse (1440 + 390)

| Merkmal | Original | POC nachher |
|---|---|---|
| Mission Sektion | 314 px, bg rgb(41,41,41), Titel #F6F6F6 32/38,4, Absatz #fff 20/30 mb 14,4 | identisch |
| Vision Sektion | 414 px, bg #fff, Titel #292929 32/38,4, Absatz #292929 20/30 | identisch |
| Icon (beide) | 60×60, Radius 20, Padding 15, #E50812, Glyph 30×30 weiss, Gap 13 | identisch |
| Vision-Button | 328×60 @ x10, #181818, Radius 50, Padding 20/30, 20/20 600, Icon 20, Gap 5 | identisch (mobil 302×58, 18 px) |
| Screenshot-Crop 1440 (Mission+Vision) | `fix-vision/vision-orig-1440.png` | `fix-vision/vision-poc-1440.png` — **md5 identisch** (`e386b6de…`) |
| Screenshot-Crop 390 | `fix-vision/vision-orig-390.png` | `fix-vision/vision-poc-390.png` (visuell gleich, 56 Byte Diff durch 1-px-Crop-Versatz) |

Weitere Screenshots: `fix-vision/ueber-uns-main-poc-1440.png`, `ueber-uns-main-poc-390.png` (gesamter Main-Inhalt).

## 5. Andere Seiten mit InfoBox-Band (Konsistenz)

Alle `infoBox`-Bands der 44 Seiten geprueft (Liste ueber gerenderte Seiten): 39 Band-Vorkommen, davon 37 dunkel („Was ist/sind …“, „Warum …“), 1 hell /features/local-pages/, 1 hellgrau /pricing/ („Warum OMlocal!?“) + /pricing-rechner/ gleich, 1 neu hell /ueber-uns/ („Unsere Vision“).

- `/features/local-ads/` 1440 (Stellvertreter aller dunklen Bands): Sektion **374** (vorher 364), Titel 32/38,4 #F6F6F6 @x83, Icon 60×60 Radius 20 Padding 15, Absatz 20/30 #fff @x10 w1420 mb 14,4 → **1:1 Original** (orig 374, gleiche Werte).
- `/pricing/` „Warum OMlocal!?“: Sektion **314** = Original 314; Titel 32/38,4 #181818, Kreis-Icon 60×60, Absatz 20/30 #292929 → unveraendert korrekt.
- `/features/local-pages/`: Sektion **274** (vorher 374) = Original 274; Icon 100×100 Radius 0 Padding 25 #292929, Titel 32/38,4 @x110, Absatz 20/30 mb 14,4 → **1:1 Original**.
- Nur /ueber-uns/ hat einen Button direkt nach einem Band (alle uebrigen Bands sind von split/ctaBanner/infoBox/priceCalculator gefolgt) → Band-CTA-Konsum greift nur dort. Nur /ueber-uns/ hat einen reinen Link-`richText` direkt nach einem CTA → CTA-Link-Konsum greift nur dort.

## 6. Restposten (nicht in diesem Scope)

- **Footer** (geteilt): 1440 −17 px (Spaltenblock 286 vs. 298, Top-Streifen 205 vs. 200, Bottom 202 vs. 212), mobil +25 px. Footer-Lane-Thema.
- **/ueber-uns/ Founders mobil**: linke Bio 16 statt 17 Zeilen (−30 px), weil der Name im Original zusaetzlich fett am Bio-Anfang steht; POC entfernt ihn bewusst (Name nur als Caption). Desktopzeilen identisch (240/270).
- **/ueber-uns/ Hero mobil**: Bild 163→155 px? (−8 px gesamt; Hero 793 vs. 801,1 – Bildbreite 351 mit 5 % Rand, Hoehe minimal abweichend).
- **CTA-Bildspalte /ueber-uns/**: Original zeigt rechts das Buero-Foto (`omfire-omlocal-1024x477.jpg`), POC rendert den leeren 600-px-Slot (bekanntes Backlog P-06, gleiches Verhalten wie alle anderen CTA-Seiten; die Hero-Dublette wird global verworfen). Das Teamfoto sitzt jetzt korrekt in der „Unser Team“-Sektion.
- **Sektionsbreite >1440 / andere Breakpoints**: nicht neu vermessen (nur 1440 + 390 gefordert).

## 7. Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-vision
npm run build && npm run seed:all && npm run seed:globals
rm -rf .next/cache && npm run build          # Globals-Cache (Footer-Spalten) neu
npm run start -- -p 3291 -H 127.0.0.1
# Messung: C:/Users/ChristophEhrke/AppData/Local/hermes/cache/scratch/vislane_ue/
#   vis_ue_measure.py <url> <width> <out.json>   (Sektion/Icon/Titel/Absatz/Button)
#   vis_ue_landmarks.py <url> <width>            (Sektionshoehen + Footer)
#   vis_ue_shot.py <url> <width> <y0> <y1> <png> (Screenshot-Crop)
```
