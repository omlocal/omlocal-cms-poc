# Fix: Startseite mobil (Höhendifferenz −1.552 px + sichtbare Mobil-Abweichungen)

**Stand:** 2026-12-28 · Worktree `omlocal-cms-poc-homemobil`, Branch `fix/homemobil`, Basis `b030e29`
**Vorgabe:** `parity/diff-v3.md` (`/` = 34,75; mobil 1.552 px zu kurz) + `parity/fix-globalmasse.md` (Restposten mobil).
**Verifikation:** `npm run build` EXIT 0 (Next 16.3.3, 52 Routen, sauberes `.next`) · `npm run seed:all` 44/44 (0 failed), `seed:globals` + `seed:redirects` Exit 0 · `next start -p 3399` · Playwright Chromium 1255, 1440×900 + 390×844.

---

## 1. Messgrundlage (Original)

Lokaler Mirror der Original-Startseite (wie fix-globalmasse):

1. `parity/breakpoints/orig_mirror/home.html` + Original-CSS-Bundle `bc5daccb…css` (per r.jina.ai geholt; das im Mirror fehlende Bundle `b21e281f…` wurde über `r.jina.ai` mit `x-respond-with: html` nachgeladen und entpackt).
2. Bilder aus dem POC-`media/` nach `uploads/` umgeschrieben (der alte imgproxy-Prefix war doppelt und lieferte Platzhalter), Original-Webfont `hk grotesk` eingebunden; fehlendes `elementor/thumbs/CA_logo-…png` ergänzt.
3. Kalibrierung 390: Mirror `scrollHeight` 14.707 gegen orig-jina-Screenshot 14.886 (**−179 px / −1,2 %**); 1440: 9.908 gegen 9.863 (+45). Damit sind alle Sektionshöhen belastbar.

**Wichtig:** Der erste Messlauf traf versehentlich Port 3211 (fremder Lane-Server `branchenmob`); alle Zahlen unten stammen vom eigenen Build auf Port 3399. Nach `seed:globals` war ein sauberer Build (`rm -rf .next`) nötig, weil Next sonst die alte, footer-lose Prerender-HTML wiederverwendet.

### Original-Struktur 390 (DOM-genau, Mirror)

| Abschnitt | y | Höhe | Merkmale |
|---|---|---|---|
| Header | 0 | 100 | rot |
| Hero | 100 | 762 | Padding 60/60 |
| Logo-Leiste | 862 | 572 | Padding 50/50, 2×3 Raster, Logo 101 (C&A 71) |
| Intro Überschrift | 1514 | 50 | 25/25 600, 80 px Abstand zur Logo-Leiste |
| Intro Absatz | 1573 | 125 | 25/25 600, 9 px nach Überschrift, 30 pb + 50 gap |
| Feature-Label 1 | 1778 | 70 | 10 px Vorlauf + Icon-Box 60 |
| Feature-Label 2–7 | ab 2838 | 140 | 80 px Vorlauf + 60; jeweils 50 px bis zur Karte |
| Feature-Karten | ab 1898 | 890 / 950 / 1010 / 890 / 980 / 1010 / 980 | Bild-Slot 200, Innen-Padding 37, Titel 25/30 mb 15, Text 20/30 + 30 px Leerzeile, Liste 300 (padding-left 40, 3 Einträge), Button 54 (mt 35); 1 px #292929, Radius 20 |
| Branchen-Karussell | 10135 | 605 | Sektion #F6F6F6, Padding 90/90, Überschrift 30, Abstand 50, Pfeile 28 px unter der Überschrift rechts, Karte 345 (Bild 275 + Titelzeile 68), Rahmen/Radius 20 |
| Referenzen-Überschrift | 10820 | 30 | 80 px Abstand zum Karussell, 20 px zum Block |
| Testimonials | 10870 | 2362 | 3 × 707 + 40 px Außenabstand je Eintrag; Textspalte 290 (40 px Einzug), Avatar 120×90, Überschrift 24/36 600 mt 25 mb 15, Absatz 20/30 + 14 px, Name/Rolle 21/25,2 bzw. 18/21,6; Sektion 80 pb |
| Footer CTA | 13311 | 259 | 80 oben, Logo 61, Button-Block 78 (10/10 Padding, Button 58), 40 unten |
| Footer Nav | 13570 | 943 | 10/10 Padding, Zeilenabstand 30, Spaltentitel 25/25 600 + 20 px, Links 20/30 mit 1,5 px Nachlauf |
| Footer Bottom | 14513 | 239 | 40 oben / 80 unten, Legal 18/27, Cookie-Button 172×45 |

## 2. Ursachen (vorher, Stand b030e29, 390)

| Bereich | POC vorher | Original | Δ |
|---|---|---|---|
| Intro (Überschrift + Absatz) | 96 + 140 mt + 192 = 428 | 50 + 9 + 125 + 30 = 214 | +214 zu hoch, Label 1 daher 124 px zu spät |
| Feature-Labels | 60 + 20 mb (alle) | 70 (erster) / 140 (2–7), 50 bis Karte | Labels 2–7 je −60, Zuordnung verschoben |
| Feature-Karten | Block mit 60/60 Band-Padding, Karte 842 | kein Band-Padding, Karte 890 | +120 Band, innen −48 (kein 30-px-Absatz, Liste 284 statt 300, Radius 16/kein Rahmen) |
| Karussell | Padding 50, Pfeile in der Titelzeile, Karte 327 (Bild 288, Titel 20) | Padding 90, Pfeile 28 darunter, Karte 345 (Bild 275, Titel 23/27,6, Rahmen/Radius) | −124 |
| Referenzen/Testimonials | Überschrift 32 (+20), Block 1859 (3 × 593 + 2 × 40), Textbreite 370, Avatar 120×120 | 110 + 20, Block 2362 (3 × 707 + 40er Ränder), Textbreite 290, Avatar 120×90, Überschrift 24/36 600 | −661 (Textbreite, Avatar, Zeilenhöhe, Abstände) |
| Footer | CTA-Block 139 + 55 mt, Spaltentitel 39/39 + 16 mb, Links 33, Bottom 63 pb | CTA 259 (78er Button-Block), 40 mt, Titel 25/25 + 20, Links 31,5, Bottom 239 | +70 |
| **Summe** | **13.334** | **14.886 (orig-jina) / 14.707 (Mirror)** | **−1.552 / −1.373** |

## 3. Umsetzung

| Datei | Änderung (nur `@media (max-width: 767px)`, Startseite über `main[data-page-type='start']`) |
|---|---|
| `src/app/(frontend)/globals.css` | Startseiten-Mobilblock: Logo-Leiste ohne margin-bottom; Intro mt 80 / Überschrift 25/25 / mb 9 / Absatz 25/25 / mb 80; Labels `margin: 50px 0` + `padding-top: 10px` (erster) bzw. `80px` nach Karte (`ctaBanner + iconBoxGrid`); Karten-Band `padding: 0` + transparenter Grund; Karte 1 px #292929 / Radius 20; Absatz mb 30; Liste `margin: 0; padding-left: 40px; list-style: disc`, `li` ohne mb; Karussell `margin-top: 90px`, `padding: 90px 0`; dessen `.top` untereinander, Pfeile 28 px rechts darunter (mt 10, mb 12); Karussell-Karte 1 px/Rahmen 20, Bild 275 hoch mit oberen Radien 20, Titelzeile Padding 20, Titel 23/27,6; Überschrift „Erstklassige Referenzen" mt 80; Testimonial-Block mb 80, `ul` gap 0, `li` margin 40 px 0, `figure` Padding 0 40 px, Avatar 120×90, Überschrift 24/36 600 + 25/15, Absatz mb 14. |
| `src/components/layout/Footer.module.css` | Mobil: `.top` gap 0, `.ctaWrap` Padding 10 px 0; `.cols` mt 40 + Padding 10 px 0; `.colHeading` 25/25 + mb 20; `.spacer` 25/45; `.links li` pb 1,5; `.bottomInner` pb 80. (Footer ist im Original auf allen Seiten identisch; Desktop unverändert.) |

Bewusst nicht angefasst: Desktop-CSS der Startseite, CtaBanner-/IconBoxGrid-/Testimonial-/CardCarousel-Komponenten (alle Regeln nur mobil + start-gescoped in `globals.css`), Hero (761 vs. 762 ✓), Logo-Leiste (573 vs. 572 ✓), CTA-Bilddaten (Backlog P-06), Karte 5 „Reputation Management" (−30 px, im Original eine Textzeile mehr).

## 4. Vorher / Nachher (Playwright, `next start -p 3399`)

| Seite | Viewport | vorher | nachher | Original | Δ nachher |
|---|---|---|---|---|---|
| `/` | 1440 | 9.923 | **9.924** | 9.863 (Mirror 9.908) | +61 (+16) |
| `/` | 390 | 13.334 | **14.734** | 14.886 (Mirror 14.707) | **−152 (−1,0 %; Mirror +27)** |

Desktop nicht verschlechtert (+1 px = Footer-Rundung/Rendering).

### Sektions-Höhen 390 (nachher vs. Original-Mirror)

| Abschnitt | POC nachher | Original | Δ |
|---|---|---|---|
| Header | 100 | 100 | 0 |
| Hero | 761 | 762 | −1 |
| Logo-Leiste | 573 | 572 | +1 |
| Intro Überschrift | 50 (@1514) | 50 (@1514) | 0 |
| Intro Absatz | 125 (@1573) | 125 (@1573) | 0 |
| Label 1 | 70 (@1778) | 70 (@1778) | 0 |
| Karte 1–4, 6, 7 | 890 / 950 / 1010 / 890 / 1010 / 980 | identisch | 0 |
| Karte 5 (Reputation) | 950 | 980 | −30 |
| Labels 2–7 | 140 | 140 | 0 |
| Karussell (Start 10108) | 606 | 605 (@10135) | +1 |
| Referenzen-Überschrift | 32 (@10824) | 30 (@10820) | +2 |
| Testimonials | 2360 | 2362 | −2 |
| Footer CTA + Nav + Bottom | 1418 | 1396 | +22 |
| **Gesamt** | **14.734** | **14.707 (Mirror) / 14.886 (orig-jina)** | **+27 / −152** |

### Sichtprüfung (Screenshots `_context/parity/shots/home-mobil-390.png`, `home-mobil-1440.png`)

- Intro 25/25 zweizeilig/5-zeilig wie Original; Label-Abstände 10/80/50; Karten mit Rahmen, Radius 20, Bild-Slot 200, roten Bullet-Punkten und 4-zeiligem Absatz; Karussell #F6F6F6 mit Padding 90, Pfeilen 28 px unter der Überschrift rechts, Karte 345 hoch mit Rahmen/Radius und Titel 23 px; Testimonials 15-zeiliger Text in 290-px-Spalte, Avatar 120×90, Überschrift 24/36; Footer-Logo/Button/Spalten wie Original.
- `h1=1`, `scrollWidth = clientWidth` (0 px Overflow) bei 390 geprüft.
- Hinweis: Der orig-jina-Screenshot zeigt wegen Lazy-Loading keine Kartenbilder/Karussellbild/Avatare; die Höhen des Mirrors (Bilder geladen) und die eigene Messung stimmen dennoch überein.

## 5. Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-homemobil
npm run seed:all && npm run seed:globals && npm run seed:redirects
rm -rf .next && npm run build
npm run start -- -p 3399 -H 127.0.0.1
# Messung/Screenshots: Playwright 1440x900 + 390x844, scrollHeight + [data-block]-Höhen
```
