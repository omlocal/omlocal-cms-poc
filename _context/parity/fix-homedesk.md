# Fix: Startseite Desktop – Sektionsbänder, Intro-Zeile, H2-Farbe, Bullets/Lead-ins

**Stand:** 2026-12-28 · Worktree `omlocal-cms-poc-homedesk`, Branch `fix/homedesk`, Basis `9adfce5`
**Vorgabe:** `parity/review-v2-5.md` §1 (home, Desktop): 7 dunkle `#666666`-Bänder um die Feature-Karten, Intro-Zeile, H2-Farbe, Bullets/Lead-ins.
**Verifikation:** `tsc --noEmit` EXIT 0 · `next build --webpack` EXIT 0 (sauberes `.next`) · `seed:all` 44/44 (0 failed, 1380 Blöcke) · `next start -p 3411` · Playwright Chromium 1255, 1440×900 + 390×844.

---

## 1. Messgrundlage (Original)

1. **orig-Mirror 1440**: `omlocal-operativ/_context/parity/breakpoints/orig_mirror/home.html` + CSS-Bundle
   `b21e281f…` / `4ae5da56…` (Kopie mit `.css`-Endung nötig, weil Chromium CSS ohne Endung nicht anwendet;
   Kopierschritt + Messung stehen in `_context/parity/probe_orig.py`). Liefert die DOM-genauen Werte unten.
2. **orig-jina**: `omlocal-operativ/_context/abnahme/orig-jina/home.png` (1440×9863) für Pixelproben
   (Hintergrund, Bullet-Farbe, Kartenrahmen) und Höhenvergleich.
3. **Original-Snapshot-CSS** (Elementor): Sektion `92303ea`, Intro `c4bcc48/d80e4ad/d2b3c29`,
   Karten `4704d66 … 7496ffa`.

### Original-Struktur Desktop 1440 (DOM-genau, Mirror; Sektion `92303ea` y=1128, h=6477)

| Element | Wert |
|---|---|
| Sektion | **eine** Sektion, `background: transparent` über `body #ffffff` (orig-jina: Pixel x=2/5/12/20 in der Sektion = `255,255,255`), Padding 80 oben / 90 unten, `gap: 50px`, Seitenrand 10 (Container 1420) |
| Intro-Zeile 1 (H2) | `Die All-in-One-Lösung für Multi-Location-Marketing:` · 30 px / 30 px · 600 · `#292929` · Höhe 30 |
| Intro-Zeile 2 (div) | `OMlocal! vereinfacht das Management …` · 40 px / 40 px · 600 · **`rgb(229,8,18)` (Akzentrot)** · Höhe 80 (2 Zeilen); Abstand zu Zeile 1 = 9 px, danach 30 pb + 50 gap = 80 bis Label 1 |
| Feature-Label 1 | 70 hoch (Padding-top 10 + Icon 60), Icon 60×60 `#e50812` Radius 10, Titel 40/48 600 `#292929`, 50 px bis zur Karte |
| Feature-Label 2–7 | 140 hoch (80 Vorlauf + 60 Icon), 50 px bis zur Karte |
| Feature-Karte | Box 1418 breit, `background #f9fafa`, **`border: 1px solid #bfbfbf`**, **Radius 20**, `box-shadow: 0 0 10px -5px rgba(0,0,0,.5)`; Innen-Padding 5 % / 10 % = 70,9 / 141,8; `min-height 600` (Karte 6: 640); Höhen 612/612/660/612/660/720/660 |
| Kartentitel | 40/48 600 `#3f444b`; zweite Zeile = `<br><b style="color:accent">` (fett 900, rot) |
| Beschreibung | 20/30 `#3f444b`, `margin-bottom 35` (ganzer Beschreibungsblock); darin `<br><br>` → 30 px Leerzeile vor der Liste |
| Bullet-Liste | `ul` 20/30, `list-style: disc`, `padding-left: 40px`, li 60 hoch (2 Zeilen), **Marker-Farbe = Textfarbe `#3f444b`** (orig-jina Pixelprobe x 700–780 / y 1720–1990: nur `#3f444b`, kein Rot; Mirror `::marker` = `rgb(63,68,75)`) |
| Bullet-Text | `<li><b>Konsistente Daten:</b> Einheitliche Informationen …</li>` (fettes Lead-in mit Doppelpunkt, danach normal) |
| Button | 20/20 500, Padding 15/30, `#292929`, Radius 50 |
| Abschluss | letzte Karte → 90 px (Sektion-Padding unten) → Karussell `#f6f6f6` |

**Hinweis zu den zwei Abweichungen gegenüber dem Review-Text** (Review nennt „durchgehend #f6f6f6" und der Auftrag
„rote Bullets"): beides ist im Original **nicht** so – die Sektion ist weiß (Pixelprobe + Mirror), die Bullet-Punkte
sind `#3f444b`. Umgesetzt wurde das Original (Auftrag: „Werte aus dem Original"). `#f6f6f6` ist auf der Startseite
nur die Logo-Leiste und das Branchen-Karussell.

## 2. Ursachen (vorher, Stand 9adfce5, 1440)

| Punkt | POC vorher | Original |
|---|---|---|
| Sektionsbänder | 7 × `section[data-block='ctaBanner']` mit `background: #666666`, Padding 60/60 (CtaBanner.module.css `.cta`, weil der Import allen CTA-Karten `background: 'dark'` gibt) | Karten stehen auf Weiß, kein Band, kein Padding |
| Karte | Radius 16, kein Rahmen, Grund `#f9fafa` | Radius 20, 1 px `#bfbfbf`, `#f9fafa` |
| Intro-Zeile 1 | vorhanden, aber 32 px (statt 30) | 30/30 |
| Intro-Zeile 2 (H2) | **schwarz** `#292929`, 32 px, `margin-top: 140px` (globale Regel `.blocks > [data-block='heading']:has(+ [data-block='iconBoxGrid'])`) | **rot**, 40/40, 9 px unter Zeile 1 |
| Abstände | Label 60 hoch ohne Vorlauf; Label→Karte 20; Karte→Label 0; Karte→Karussell 0 | Label 70/140; überall 50; 90 zum Karussell |
| Titel | 2 Zeilen, aber ohne `<br>`; Akzentteil 600 | `<br>` + `<b>` 900 |
| Beschreibung/Liste | `p` ohne Abstand, `ul` ohne `padding-left`/`list-style` (Reset `ul[class]{list-style:none}`), li mit 0,35em Abstand → Liste 194 statt 180 | 30 px Leerzeile, `disc`, `padding-left: 40`, li 60 |
| Bullets | Text `"• Konsistente Daten: …"` → `<li>Konsistente Daten: …</li>` ohne Fett, Marker **rot** (`::marker{color:accent}`) | `<b>Lead:</b>` + Text, Marker `#3f444b` |
| Bildspalte ohne Bild | `#666666` (Bandfarbe) | weiß |

## 3. Umsetzung

| Datei | Änderung |
|---|---|
| `src/components/blocks/CtaBanner.tsx` | (a) Titel: endet der Vortext vor dem Highlight auf `:`, wird wie im Original `<br>` davor gesetzt (Klasse `titleBr`); sonst wie bisher ein Leerzeichen. (b) Bullets: `"Lead: Rest"` wird zu `<b>Lead:</b> Rest` (erster Doppelpunkt, Prefix ≤ 40 Zeichen) – Datenmodell unverändert (Text kommt aus dem WP-Import als `"• "`-Liste). |
| `src/components/blocks/CtaBanner.module.css` | `.titleBr { display: none }` nur `<= 767 px`: mobil erzeugt der erzwungene Umbruch in Karte 4 eine Zeile mehr als der Original-Reflow (orig-Mirror 390: Titel 2-zeilig) → mobile Höhen bleiben wie in fix/homemobil. |
| `src/app/(frontend)/globals.css` | Neuer Block `@media (min-width: 768px)` nur für `main[data-page-type='start']`: Intro-Zeile 1 (30/30, 80 oben, 9 unten), Zeile 2 (40/40, rot, `margin-top: 0`, 80 nach unten), Labels (Padding-top 80, erster 10, 50 nach unten), CTA-Band (`padding: 0`, `background: transparent`, 50 Abstand, 90 vor dem Karussell), Karte (1 px `--om-line`, Radius `--om-radius-card`), `p` 30, `ul` `disc` / `padding-left 40` / `margin 0 0 35px`, `li` 0, Marker `#3f444b`, Bildspalte weiß, Akzent-Titelteil `font-weight: 900`. Zusätzlich `@media (min-width: 1025px)` für 30 px / 40 px (Tablet 768–1024: 28 px / 35 px wie das Original-Typo-Token). |

Nur Desktop-Regeln für die Startseite; `fix/homemobil`-Block (≤ 767 px) und alle anderen Seitentypen bleiben
unverändert (Stichprobe `/branchen/apotheken/`, `/features/local-ads/`, `/services/local-seo/`, `/pricing/`,
`/ueber-uns/`: CTA-Band weiter `#666666`, Padding 60, Titel ohne `<br>`, keine Listen).

## 4. Vorher / Nachher (Playwright, `next start -p 3411`)

| Seite | Viewport | vorher | nachher | Original | Δ nachher |
|---|---|---|---|---|---|
| `/` | 1440 | 9.087 | **9.532** | 9.863 (orig-jina) / 9.953 (Mirror) | **−331** (vorher −776) |
| `/` | 390 | 14.734 (fix/homemobil) | **14.766** | 14.886 (orig-jina) | **−120** (vorher −152) |

- `h1 = 1`, `scrollWidth = clientWidth` (0 px Overflow) bei 1440 und 390.
- Der mobile Mehrbetrag von +32 px kommt aus Karte 4: das (im Original vorhandene) fette Lead-in erzeugt dort
  einen Zeilenumbruch mehr als der POC-Font (orig-Mirror 390: li 90 px, POC 120 px); Delta zu 14.886 schrumpft
  trotzdem von −152 auf −120. Der Restabstand bei 1440 (−331) liegt **hinter** dem Feature-Block
  (Testimonial-Sektion: POC 645 px gegen Original 1.015 px) und ist nicht Teil dieser Lane.

### Geometrie des Feature-Blocks 1440 (relativ zu Intro-Zeile 1; POC vs. Mirror)

| Element | POC (rel) | Original (rel) | Δ |
|---|---|---|---|
| Intro-Zeile 1 | 0 (h 30) | 0 (h 30) | 0 |
| Intro-Zeile 2 | +39 (h 80) | +39 (h 80) | 0 |
| Label 1 | +199 (h 70) | +199 (h 70) | 0 |
| Karte 1 | +319 (h 614) | +320 (h 612 + 2 px Rahmen) | −1 |
| Label 2 / Karte 2 | +983 (h 140) / +1173 (h 614) | +983 (h 140) / +1174 (h 612) | 0 / −1 |
| Label 3 / Karte 3 | +1837 / +2027 (h 662) | +1836 / +2027 (h 660) | +1 / 0 |
| Label 4 / Karte 4 | +2739 / +2929 (h 614) | +2738 / +2929 (h 612) | +1 / 0 |
| Label 5 / Karte 5 | +3593 / +3783 (h 662) | +3592 / +3783 (h 660) | +1 / 0 |
| Label 6 / Karte 6 | +4495 / +4685 (h 722) | +4494 / +4685 (h 720) | +1 / 0 |
| Label 7 / Karte 7 | +5457 / +5647 (h 662) | +5456 / +5647 (h 660) | +1 / 0 |
| Karussell-Start | +6399 | +6397 | +2 |

Kartenhöhen POC = Original +2 px (Rahmen liegt hier auf der Karte, im Original auf dem Widget-Container).

### Gemessene Werte nachher (1440, `_context/parity/verify-fix-homedesk.json`)

- 7 × `section[data-block='ctaBanner']`: `background-color: rgba(0,0,0,0)`, `padding: 0/0` → Sektionsgrund weiß
  (Screenshot-Pixel (3,1430), (3,2100), (700,2120) = `255,255,255`). Kein `#666666` mehr im Feature-Block.
- Intro-Zeile 1 vorhanden: `Die All-in-One-Lösung für Multi-Location-Marketing:` · `rgb(41,41,41)` · 30 px/30 px.
- Intro-Zeile 2: `rgb(229,8,18)` · 40 px/40 px.
- Karten: `border 1px rgb(191,191,191)`, `border-radius 20px`, Grund `rgb(249,250,250)`.
- Titel: `rgb(63,68,75)` 40/48, Highlight `rgb(229,8,18)` 900, `<br>` davor.
- Listen (alle 7): `list-style: disc`, `padding-left: 40px`, 3 Einträge, `li` 60 px, Marker `rgb(63,68,75)`,
  fettes Lead-in (`Konsistente Daten:`, `Bessere Kundenerfahrung:`, `Lokale Relevanz:`, `Gezielte Werbung:`,
  `Echtzeit-Überwachung:`, `Regionale Einblicke:`, `Zielgerichtete Kommunikation:`).
- Bildspalte mit Bild: Mockup lädt (naturalWidth 2363, `object-fit: cover`, 567×612) – im Vollseiten-Shot bleibt sie
  leer, weil `next/image` lazy lädt (gleicher Artefakt wie in orig-jina); im Viewport-Shot ist das Bild da.

### Sichtprüfung (Vision, `_context/parity/shots/fix-homedesk-1440.png` + `…-390.png`)

Crop `…-1440-intro-card.png` gegen `orig-jina/home.png`: weiße Sektion ohne Band, schwarze Intro-Zeile, rote
zweizeilige H2, rotes Icon-Label, Karte mit dünnem hellgrauem Rahmen/Radius/helle rechte Spalte, Titel dunkel +
fett rot in zweiter Zeile, dunkle Bullets mit fetten Lead-ins, schwarzer Pill-Button – deckungsgleich.
Mobil 390: unverändert (Rahmen 1 px `#292929`, rote Bullets wie im fix/homemobil-Stand, kein Overflow).

## 5. Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-homedesk
npm run seed:all          # 44/44
npx tsc --noEmit          # 0
rm -rf .next && npx next build --webpack   # EXIT 0
npx next start -p 3411 -H 127.0.0.1
PYTHONIOENCODING=utf-8 python _context/parity/verify_homedesk.py http://127.0.0.1:3411
```
