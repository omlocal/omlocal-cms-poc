# fix/home5 – Startseite `/` Runde 5 (Desktop + Mobil)

Worktree `C:/Users/ChristophEhrke/cms-home5`, Branch `fix/home5`, Basis `2c00c79`.
Referenz: LIVE https://omlocal.de/ (Playwright, Chrome, getBoundingClientRect/getComputedStyle),
POC: `npx next build --webpack` + `npx next start -p 3522`.
domgap-Kopie (nur POC geschrieben, Original unverändert) gegen `localhost:3522`.
Rohreport: `fix-home5-domgap-report.md`.

## Verifikation
- `tsc --noEmit`: 0 Fehler
- `next build --webpack`: EXIT 0
- `seed:all` 44/44 (failed 0), `seed:globals` ok, `seed:redirects` REDIRECT_IMPORT_OK
- domgap (`home-1440` / `home-390`, Score = Sev-Summe / Original-Elemente, niedriger = besser)

| Seite | Score vorher (2c00c79) | Score nachher | GEOM vorher→nachher | STIL vorher→nachher | Höhe live(2c00c79) | Höhe POC nachher | Höhe live (heute frisch gemessen) |
|---|---|---|---|---|---|---|---|
| home-1440 | 38.8 | **28.8** | 102→17 | 20→13 | 9798 | **9797** (−1) | 9818 |
| home-390 | 32.0 | **22.6** | 79→3 | 11→10 | 14822 | **14823** (+1) | 14842 |

Rest-Score besteht fast nur aus Messartefakten: Mega-Menü-Links (`a Features/Use cases/…`),
Karten-Inhalte, die domgap als ZUSATZ zählt (Original nutzt dort divs), Karussell-Autoplay
(FEHLT/ZUSATZ `Apotheken`↔`Automobilhandel`/`Banken`), Header-Logo und Farb-Vererbung auf `img`.
Hinweis: Live ist seit der 2c00c79-Messung um +20 px gewachsen (Footer-Unterkante 80 → 100 px,
Footer 665 statt 645) – nicht Startseiten-spezifisch, nicht angefasst.

## Messwerte (Original LIVE == POC, x,y wxh)

1440:
- Feature-Label-h3 (7×): **85,1423 1345x48** == live 85,1423 1345x48 (vorher 90,1423 466x48); alle 7 auf 1345 breit, y 1423/2277/3130/4032/4886/5788/6750 identisch
- Logo-Band: **20/260/500/775(C&A 130x71)/980/1220, 200x130** == live (vorher 20/240/460/705/900/1120, 180x130)
- Testimonial-Labels: **151,8560 192x36 / 604 233x36 / 1126 134x36** == live 151/604/1126, 192/233/134 x36 (y 1 px)
- Intro-Zeile 1 „Die All-in-One…“: **10,1208 1420x30** == live (vorher 20,1208 1400x30)
- Intro-Zeile 2 „OMlocal! vereinfacht…“: rendert als `<div data-heading-label>` (vorher `<h2>` → ZUSATZ 120 weg), Box 10,1247 1420x80 == live 10,1247 1420x80
- „Alle Branchen“: **10,7695 252x48** == live 252x48 (vorher 200x48)
- „Erstklassige Referenzen“: **10,8307 428x48** == live 10,8308 428x48 (vorher 339x48, −19 px zu hoch)
- Karussell-Karte: li 460x345 / a 458x343, Titel 418x28 (23/27.6 600 #3f444b, zentriert) == live 458x343/418x28
- Karussell-Sektion: 7605, Höhe 622 (live 623); Karten bei Sektion+90+48+49 == live 7793/7794
- Testimonial-Block beginnt 8376 == live 8376; Footer 9152 (live 9153); Seitenhöhe **9797 vs 9798**

390:
- Feature-Label-h3 (7×): **85,1803 295x30** (einzeilig) == live 85,1803 295x30 (vorher 90,1788 290x60, 2-zeilig)
- „Alle Branchen“: **10,10225 158x39** == live 158x39; „Erstklassige Referenzen“: **10,10857 267x39** == live 10,10856 267x39
- Testimonial-Labels: 99/79/128, 192/233/134 x36 == live
- Karussell-Karte 368x343 (Fashion-Karte 370, kein Stretch), Sektion 10135; Seitenhöhe **14823 vs 14822**

## Änderungen
- `src/app/(frontend)/globals.css`
  - Intro-Zeile 1/2: Wrap max-width none + Padding 10 (Box 1420 ab x=10); Selektoren `:is(h2,[data-heading-label])` (Zeile 2 ist jetzt div-Label).
  - Dual-Header „Alle Branchen“/„Erstklassige Referenzen“ exakt wie Original: h2 32/38.4 500 System-Stack #333 inline-block, Text in 2 Spans (hk grotesk 600, Desktop 40/48, mobil 25/30, 1. Span #292929, 2. Span Akzentrot).
  - `[data-block='cards'] h2` (38.4/500/#333) auf `[class*='head'] h2` begrenzt – traf vorher auch die Kachel-Titel (Karte +10 px, falsche Farbe/Gewicht).
  - Karussell-Kopf: `[data-carousel-top]` statt kaputtem `[class*='__top']` (CSS-Modul-Klassenname matcht nicht): Desktop margin-bottom 49 (Karten bei 7793), mobil 17 (Karten bei Sektion+90+39+51).
- `src/components/blocks/IconBoxGrid.module.css`: Startseiten-Solo-Labels volle Breite (max-width none, Padding 10), Gap 15, Titel `flex:1 1 auto` → h3 85,1423 1345x48 bzw. 85,1803 295x30.
- `src/components/blocks/LogoStrip.module.css`: Desktop-Zellen `repeat(6, minmax(0,1fr))` + Gap 20 (6×220) statt `repeat(6,200px)` + Gap 40 → Logos 200x130 auf x 20/260/500/775/980/1220. Gilt für alle Logo-Bänder (Original überall identisch).
- `src/components/blocks/Testimonials.module.css`: `.heading` display inline-block (textbreit + zentriert), Avatar-`img` border-radius 0 (rund bleibt der Wrapper).
- `src/components/blocks/CardCarousel.module.css`: figcaption text-align center, `.slideLink` color Akzent (Original-`a.elementor-cta`), `.track` align-items flex-start (kein Stretch auf die höchste Karte).
- `src/components/blocks/Heading.tsx/.module.css`: neue Prop `dualHeader` (2 Spans, Schnitt an Highlight bzw. letztem Leerzeichen); `data-heading-label` jetzt auch am Titel-Element selbst.
- `src/components/blocks/planHeadings.ts`, `types.ts`, `BlockRenderer.tsx`, `page.tsx`, `CardGrid.tsx`: `startPage`-Option; markiert Intro-Zeile 2 als Label-div und die Überschrift vor den Testimonials als Dual-Header; Karussell-Überschrift dualHeader.

## Bewusst nicht angefasst
- Karussell-Autoplay (FEHLT/ZUSATZ „Apotheken“ auf 390/1440) – nur Messartefakt, kein Layoutfehler.
- Mega-Menü-Links, Header-Logo-y, `img`-Farbvererbung (#292929 vs #333) – global/Header, nicht Startseiten-Layout.
- Live-Footer-Unterkante aktuell 100 px (2c00c79: 80) – globale Footer-Änderung auf live, außerhalb dieser Lane.
