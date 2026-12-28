# Visueller Diff v3: Integrationsstand `b030e29` vs. Original (orig-jina)

Lauf `integration-2026-12-28-v3` · Werkzeug `_context/visualdiff/visual_diff.py`
Vorlauf: `integration-2026-12-28-v2` (`f912ef7`, Ø 34,88) · Bericht `parity/diff-v2.md`

## Stand

| | |
|---|---|
| Getesteter Commit | `b030e29` (fix/integration = `4f6299c` fix/seiten + Merge `1040476` fix/akkordeon + Merge `6990302` fix/ikonen; dazwischen seit v2: `02fc23d`, `598b53f` fix/globalmasse) |
| Build | `npm run build` (Next 16.3.3) aus sauberem `git archive b030e29`, 52/52 Routen, **EXIT 0**; `next start -p 3311 -H 127.0.0.1` |
| Snapshot | `C:/Users/ChristophEhrke/omlocal-cms-poc-integration-vis` neu aus `git archive b030e29` aufgebaut; `node_modules`/`.env`/`media` übernommen, DB **neu** (alte DB hatte Schema ohne `heading.highlight` → Build-Fehler; alte Datei als `omlocal-cms.db.pre-v3.bak` gesichert) |
| Seed | `npm run seed:all` → **44/44** importiert (`created 44, failed 0`, 1342 Blöcke), `seed:globals` Exit 0, `seed:redirects` 5/5 (`removed 0`, Exit 0), `import-all-report.json` neu erzeugt |
| Seiten | 42 Sitemap-URLs = **41 bewertete Seiten** (Desktop 1440×900 + Mobil 390×844) + `pricing-rechner` (ohne Original-Referenz) |
| Referenzen | 82/82 orig-jina-Bilder aufgelöst (alle 41 Seiten, Desktop + Mobil; `orig_source = orig-jina`) |
| Capture | 84/84 POC-Shots OK, 0 Fehler, 0 abgeschnittene Varianten (`truncated_* = false`) |
| Lauf-Ordner | `_context/visualdiff/runs/integration-2026-12-28-v3/` (`results.jsonl`, `stats.json`, `report.html`, `run.json`, `orig-refs.json`, `text/`) |
| Screenshots | `_context/visualdiff/shots/integration-2026-12-28-v3/` (84 POC-PNGs, Referenz-PNGs, Vorschauen in `preview/`) |
| Server | am Ende beendet (Port 3311) |

Werkzeug-`stats.json` zählt 42 Seiten inkl. `pricing-rechner` (Ø 25,85, Score 75,48 = wertloser 1440×900-Fallback, keine orig-jina-Referenz). `pricing-rechner` ist aus allen Zahlen unten ausgeschlossen — wie in v2.

## Ergebnis in Zahlen

- **41/41 bewertete Seiten: 40 STARK, 1 DEUTLICH** (offizielle Schwellen: OK < 1,5 · LEICHT < 5 · DEUTLICH < 12 · STARK ≥ 12). Kein OK, kein LEICHT auf Seitenebene.
- Score (Maximum aus Desktop/Mobil): Ø **24,64** · Median **23,99** · bester **8,83** (`terminbuchen`) · schlechtester **37,08** (`ueber-uns`).
- Desktop (n=41): Ø **20,49** · Median **20,33** · bestes **3,89** (`terminbuchen`, LEICHT) · schlechtestes **37,08** (`ueber-uns`).
- Mobil (n=41): Ø **24,14** · Median **23,94** · bestes **7,98** (`features`, DEUTLICH) · schlechtestes **34,75** (`home`).
- Vorlauf v2: Ø **34,88** · Median **35,76** (Desktop Ø 23,29 · Mobil Ø 34,81). **Veränderung: Ø −10,24** (Median −11,77); Desktop Ø 23,29 → 20,49 (−2,80), Mobil Ø 34,81 → 24,14 (−10,67).

### Verteilung nach Schwellen (41 Seiten; OK < 1,5 · LEICHT < 5 · DEUTLICH < 12 · STARK ≥ 12)

| Basis | OK | LEICHT | DEUTLICH | STARK |
|---|---|---|---|---|
| Seitenscore (max. Desktop/Mobil) | 0 | 0 | 1 | 40 |
| nur Desktop | 0 | 1 | 0 | 40 |
| nur Mobil | 0 | 0 | 2 | 39 |

**Also: 0 OK, 0 LEICHT, 1 DEUTLICH (`terminbuchen`), 40 STARK** (Seitenscore). Auf Viewport-Ebene: Desktop 1× LEICHT (`terminbuchen` 3,89), Mobil 2× DEUTLICH (`features` 7,98, `terminbuchen` 8,83), alle übrigen STARK.

## Vergleich zu `integration-2026-12-28-v2` (Ø 34,88)

- **38 Seiten verbessert, 0 unverändert, 3 verschlechtert** (Seitenscore; Schwelle ±0,05). Die schlechteste Seite ist jetzt `ueber-uns` mit 37,08 (v2: 42,01; damals schlechteste `branchen` 48,30), der beste Wert 8,83 (`terminbuchen`, v2 15,88).
- **Größte Verbesserungen:** `pricing` −22,40 (37,84 → 15,44; Preisblock dunkel/Kreis-Checks/Stepliste), `features` −20,15 (32,59 → 12,44), `branchen` −17,57 (48,30 → 30,73; Kartenraster aus fix/globalmasse), `branchen-apotheken` −14,16 (36,09 → 21,93), `branchen-post-und-lieferdienste` −13,98, `branchen-steuerberater` −13,83, `branchen-banken-versicherungen` −13,79, `branchen-gesundheitsservices` −13,76, `branchen-lebensmitteleinzelhandel` −13,70, `branchen-hotels` −13,38.
- **Verschlechtert (alle < 2,4 Punkte, überwiegend Mobil):** `kontakt` +2,33 (16,02 → 18,35; Mobil 16,02 → 18,35, Desktop 15,40 → 12,33 besser), `services` +0,09 (28,59 → 28,68), `use-cases` +0,08 (32,85 → 32,93).
- **Alle 16 `branchen-*`-Detailseiten** liegen jetzt bei 18,98–23,58 (v2: 32,81–36,40); Desktop-Deviation 15,8–26,8, Mobil 18,9–28,5. Die Höhen sind weiterhin nah am Original (Desktop −0 bis −455 px, Mobil −236 bis −625 px).
- **Akkordeon-/Features-Seiten** (fix/akkordeon + fix/ikonen): `features-monitoring-reporting` −12,84, `features-local-ads` −12,28, `services-individuelle-anpassung` −10,41, `services-local-sea` −10,97, `services-implementierung` −10,11, `use-cases-*` −6,74 bis −11,40, `features-storefinder` −11,47, `features-local-listing-management` −9,97, `features-reputation-management` −11,57.
- **Mobil war der größte Hebel:** Ø 34,81 → 24,14 (−10,67). Treiber sind die mobilen Sektionsmaße aus fix/globalmasse (+~400–700 px Höhe auf vielen Seiten: `home` 10686 → 13334, `services-local-seo` 8236 → 8945, `pricing` 6764 → 7296, `ueber-uns` 6593 → 7249) — der POC-Mobilabstand zum Original ist dadurch deutlich kleiner.
- Capture-Methode ist identisch zu v2 (gleiches `pw_capture`), die Zahlen sind direkt vergleichbar.

## Smoke-Ergebnisse (10 Seiten × 1440/390, Server `127.0.0.1:3311`)

Hinweis: Die im Auftrag genannte URL `/features/local-monitoring-reporting/` existiert nicht (404, `errpage`); der korrekte Slug im Sitemap/DB ist **`/features/monitoring-reporting/`** — dieser wurde getestet. Rohdaten: `_context/parity/smoke-v3.json`.

- **H1=1** auf allen 20 Fällen; **Footer 0 `<h2>`** auf allen 20; **kein horizontaler Overflow** (0 px) auf allen 20.
- **0 kaputte Bilder**: kein `<img>` mit `complete && naturalWidth=0`; alle Bild-URLs liefern HTTP 200. Auf `/` sind 7 Bilder im horizontalen Branchen-Karussell lazy und außerhalb des Viewports (nicht geladen, nicht defekt).
- **Hero-Button mit Kalender-Icon:** ✓ auf jeder Seite mit Hero-CTA (18/18 Fälle; `terminbuchen`/`kontakt` haben keinen Hero-CTA).
- **'Mehr erfahren' mit Pfeil:** ButtonBlock auf `/branchen/apotheken/` 7/7 mit Pfeil-Kreis-Icon (1440 + 390). Die 7 `Mehr erfahren` auf `/` sind CtaBanner-Links — im Original (`original-snapshot/html/home.html`, `elementor-cta__button`) ebenfalls ohne Icon, also korrekt.
- **Inline-CTA #181818:** `rgb(24,24,24)` auf allen Seiten mit Button-Block (`features/local-ads`, `features/monitoring-reporting`, `pricing`, `services/local-sea`, `ueber-uns`) — je 1440 und 390.
- **'OMlocal!' rot:** `rgb(229,8,18)` auf `features/local-ads`, `features/monitoring-reporting`, `pricing`, `services/local-sea`, `ueber-uns` (je 1× OMlocal!-Highlight); `/` hat 10 rote Highlights (ohne OMlocal!), `branchen/apotheken` 3 rote Highlights.
- **Aktive Nav #292929:** `aria-current="page"` bei `branchen` (Branchen), `pricing` (Pricing), `ueber-uns` (Über uns), Farbe `rgb(41,41,41)`; auf 390 im geschlossenen Drawer (Elementfarbe geprüft, nicht sichtbar).
- **Akkordeon-Chevron links:** `features/local-ads` (5 Items), `features/monitoring-reporting` (5), `services/local-sea` (4) — Icon ist erstes Kind im `<summary>`, links vom Titel (Differenz 30 px Desktop / 22 px Mobil), `::before/::after = none`.
- **Sektionsband:** `features/*` Akkordeon-Sektion `#F6F6F6` ✓; `services/local-sea` Akkordeon-Sektion `#FFFFFF` ✓ (Original: weiss, grau erst Prozess-Sektion); InfoBox-Bänder dunkel `#292929` ✓.
- **/pricing/:** Preisband `#292929`, 2 Kreis-Checks 50×50 px, `border-radius:50%`, weiss, Haken rot; „So funktioniert es“ `data-layout="steplist"`, 3 Schritte, **0 Karten**; „Warum OMlocal!?" Band `#F6F6F6`, Titel `#181818`. Beides 1440 + 390.
- **/ueber-uns/:** Team 2 Mitglieder, Desktop `grid-template-columns: 720px 720px`, nebeneinander; 2 Porträts je 150 px, `naturalWidth 1124`, `complete`; Namen Thorsten Loth / Christoph Ehrke je 1×; Mobil 1 Spalte.
- **/terminbuchen/:** Intro-Satz sichtbar **1×**, steht nach der H1 (`h1BeforeIntro = true`) — 1440 + 390.
- **Cookie-Banner blockt Drittinhalte:** `/kontakt/` vor Consent: Overlay sichtbar, Brevo-Formular `data-brevo-state="blocked"`, 0 iframes, **0 externe Hosts** in Netzwerkanfragen. Nach „Alle akzeptieren": Consent-Cookie gesetzt, Overlay weg, Brevo-Status `loaded`, iframe von `1175672f.sibforms.com`; externe Hosts: `sibforms.com`, `assets.brevo.com`, `1175672f.sibforms.com`, `www.googletagmanager.com`.
- **Drittinhalte ohne Consent:** auf allen 10 Smoke-Seiten 0 externe Requests vor Zustimmung (`externalHosts = {}`).

### Smoke-Tabelle 1440

| Seite | H1 | Footer-H2 | Overflow | Broken Img | Hero-Icon | Mehr-erfahren-Pfeil | Inline-CTA | Highlights rot | Nav aktiv | Akkordeon/Band | Besonderheit |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a (CtaBanner 7, Orig. ohne Icon) | n/a | ✓ 10/10 | n/a | – | – |
| `/branchen/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | n/a | ✓ 0/0 | ✓ #292929 | – | – |
| `/branchen/apotheken/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | ✓ 7/7 | – 0/7 #181818 | ✓ 3/3 | n/a | – | – |
| `/features/local-ads/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | ✓ 1/1 #181818 | ✓ 2/2 (OMlocal! ✓) | n/a | ✓ Chevron links, Band rgb(246, 246, 246) | – |
| `/features/monitoring-reporting/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | ✓ 1/1 #181818 | ✓ 2/2 (OMlocal! ✓) | n/a | ✓ Chevron links, Band rgb(246, 246, 246) | Slug korrigiert (Auftrag: local-monitoring-reporting = 404) |
| `/pricing/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | ✓ 1/1 #181818 | ✓ 2/2 (OMlocal! ✓) | ✓ #292929 | – | Band #292929, Checks 50×50 rund weiss, steplist 0 Karten, Warum-Band #F6F6F6 |
| `/services/local-sea/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | ✓ 1/1 #181818 | ✓ 2/2 (OMlocal! ✓) | n/a | ✓ Chevron links, Band rgb(255, 255, 255) | – |
| `/ueber-uns/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | ✓ 1/1 #181818 | ✓ 1/1 (OMlocal! ✓) | ✓ #292929 | – | Team 720px 720px, 2 Porträts, sideBySide=True |
| `/terminbuchen/` | 1 | 0 | 0 px | 0 | n/a (kein Hero-CTA) | n/a | n/a | ✓ 1/1 | n/a | – | Intro 1×, nach H1=True; Brevo blocked |
| `/kontakt/` | 1 | 0 | 0 px | 0 | n/a (kein Hero-CTA) | n/a | n/a | ✓ 1/1 | n/a | – | Brevo blocked, 0 externe Hosts |
### Smoke-Tabelle 390

| Seite | H1 | Footer-H2 | Overflow | Broken Img | Hero-Icon | Mehr-erfahren-Pfeil | Inline-CTA | Highlights rot | Nav aktiv | Akkordeon/Band | Besonderheit |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a (CtaBanner 7, Orig. ohne Icon) | n/a | ✓ 10/10 | n/a | – | – |
| `/branchen/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | n/a | ✓ 0/0 | ✓ #292929 (Drawer) | – | – |
| `/branchen/apotheken/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | ✓ 7/7 | – 0/7 #181818 | ✓ 3/3 | n/a | – | – |
| `/features/local-ads/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | ✓ 1/1 #181818 | ✓ 2/2 (OMlocal! ✓) | n/a | ✓ Chevron links, Band rgb(246, 246, 246) | – |
| `/features/monitoring-reporting/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | ✓ 1/1 #181818 | ✓ 2/2 (OMlocal! ✓) | n/a | ✓ Chevron links, Band rgb(246, 246, 246) | Slug korrigiert (Auftrag: local-monitoring-reporting = 404) |
| `/pricing/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | ✓ 1/1 #181818 | ✓ 2/2 (OMlocal! ✓) | ✓ #292929 (Drawer) | – | Band #292929, Checks 50×50 rund weiss, steplist 0 Karten, Warum-Band #F6F6F6 |
| `/services/local-sea/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | ✓ 1/1 #181818 | ✓ 2/2 (OMlocal! ✓) | n/a | ✓ Chevron links, Band rgb(255, 255, 255) | – |
| `/ueber-uns/` | 1 | 0 | 0 px | 0 | ✓ 1/1 | n/a | ✓ 1/1 #181818 | ✓ 1/1 (OMlocal! ✓) | ✓ #292929 (Drawer) | – | Team 370px, 2 Porträts, sideBySide=False |
| `/terminbuchen/` | 1 | 0 | 0 px | 0 | n/a (kein Hero-CTA) | n/a | n/a | ✓ 1/1 | n/a | – | Intro 1×, nach H1=True; Brevo blocked |
| `/kontakt/` | 1 | 0 | 0 px | 0 | n/a (kein Hero-CTA) | n/a | n/a | ✓ 1/1 | n/a | – | Brevo blocked, 0 externe Hosts |

## Score-Tabelle aller Seiten (sortiert nach Score)

Score = Deviation 0–100 (0,45·Pixel-Union + 0,15·Höhe + 0,20·Band-Farbe; Textkomponente entfällt, da orig-jina keine Textelemente liefert). Pixel% = `px_union_pct`. Höhe in px (Original → POC).

| # | Seite | Score | Bewertung | Dev Desk | Dev Mobil | Pixel% Desk | Pixel% Mobil | Höhe Desk | Δ Desk | Höhe Mobil | Δ Mobil | Δ v2 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `ueber-uns` | **37.08** | STARK | 37.08 | 31.65 | 52.4 | 45.4 | 4778 → 4199 | -579 | 7844 → 7249 | -595 | -4.93 |
| 2 | `home` | **34.75** | STARK | 30.25 | 34.75 | 45.2 | 49.2 | 9863 → 9924 | +61 | 14886 → 13334 | -1552 | -6.02 |
| 3 | `services-local-seo` | **33.23** | STARK | 33.23 | 26.91 | 47.8 | 40.0 | 4915 → 5546 | +631 | 9044 → 8945 | -99 | -3.89 |
| 4 | `use-cases` | **32.93** | STARK | 16.51 | 32.93 | 25.6 | 47.6 | 2419 → 2334 | -85 | 4213 → 3707 | -506 | +0.08 |
| 5 | `services-implementierung` | **31.09** | STARK | 20.33 | 31.09 | 30.1 | 45.1 | 5487 → 5346 | -141 | 9556 → 9043 | -513 | -10.11 |
| 6 | `branchen` | **30.73** | STARK | 21.12 | 30.73 | 36.0 | 44.3 | 3907 → 3902 | -5 | 8205 → 8230 | +25 | -17.57 |
| 7 | `services-local-sea` | **30.66** | STARK | 27.06 | 30.66 | 39.4 | 44.9 | 4836 → 5273 | +437 | 8576 → 8321 | -255 | -10.97 |
| 8 | `services` | **28.68** | STARK | 16.65 | 28.68 | 25.7 | 42.5 | 2374 → 2311 | -63 | 3696 → 3377 | -319 | +0.09 |
| 9 | `branchen-zahnaerzte` | **28.47** | STARK | 25.14 | 28.47 | 37.8 | 42.3 | 8926 → 8585 | -341 | 13501 → 12916 | -585 | -7.65 |
| 10 | `features-announcements` | **28.24** | STARK | 17.00 | 28.24 | 25.6 | 41.0 | 5047 → 4947 | -100 | 8428 → 7947 | -481 | -9.83 |
| 11 | `branchen-fachhandel` | **28.17** | STARK | 26.80 | 28.17 | 40.2 | 42.0 | 8926 → 8481 | -445 | 13381 → 12810 | -571 | -7.77 |
| 12 | `branchen-fitnessstudios` | **27.32** | STARK | 25.36 | 27.32 | 38.2 | 40.8 | 8881 → 8548 | -333 | 13384 → 12942 | -442 | -8.06 |
| 13 | `branchen-bildungseinrichtungen` | **26.66** | STARK | 25.42 | 26.66 | 38.0 | 40.0 | 8626 → 8279 | -347 | 12623 → 12307 | -316 | -9.74 |
| 14 | `features-monitoring-reporting` | **26.57** | STARK | 19.38 | 26.57 | 28.7 | 39.1 | 5610 → 5579 | -31 | 9726 → 9499 | -227 | -12.84 |
| 15 | `services-individuelle-anpassung` | **26.32** | STARK | 17.40 | 26.32 | 26.4 | 39.0 | 5717 → 5851 | +134 | 9977 → 9525 | -452 | -10.41 |
| 16 | `features-local-listing-management` | **26.16** | STARK | 19.66 | 26.16 | 29.1 | 38.4 | 5476 → 5529 | +53 | 9449 → 9253 | -196 | -9.97 |
| 17 | `features-local-ads` | **26.00** | STARK | 18.67 | 26.00 | 27.7 | 38.3 | 5245 → 5111 | -134 | 8676 → 8316 | -360 | -12.28 |
| 18 | `use-cases-brand-management` | **25.10** | STARK | 23.39 | 25.10 | 36.1 | 38.1 | 4866 → 4954 | +88 | 8729 → 8504 | -225 | -11.40 |
| 19 | `features-reputation-management` | **25.01** | STARK | 25.01 | 23.94 | 36.6 | 35.8 | 5213 → 5016 | -197 | 8561 → 8501 | -60 | -11.57 |
| 20 | `use-cases-customer-service` | **24.40** | STARK | 19.42 | 24.40 | 29.2 | 37.3 | 4861 → 5032 | +171 | 8348 → 8629 | +281 | -6.95 |
| 21 | `use-cases-local-recruiting` | **23.99** | STARK | 14.36 | 23.99 | 22.3 | 36.4 | 4742 → 4782 | +40 | 8021 → 7781 | -240 | -10.98 |
| 22 | `use-cases-news-angebotskommunikation` | **23.87** | STARK | 23.87 | 21.97 | 36.0 | 33.9 | 4772 → 4991 | +219 | 8213 → 8443 | +230 | -6.74 |
| 23 | `branchen-fashion-und-bekleidungshandel` | **23.58** | STARK | 20.61 | 23.58 | 31.6 | 35.8 | 8896 → 8757 | -139 | 13230 → 13055 | -175 | -12.79 |
| 24 | `branchen-gastronomie` | **23.13** | STARK | 20.54 | 23.13 | 31.5 | 35.2 | 8926 → 8787 | -139 | 13339 → 13174 | -165 | -12.54 |
| 25 | `features-storefinder` | **23.10** | STARK | 18.94 | 23.10 | 28.2 | 34.8 | 5635 → 5641 | +6 | 9389 → 9275 | -114 | -11.47 |
| 26 | `branchen-spa-und-beauty-services` | **22.92** | STARK | 20.51 | 22.92 | 31.4 | 34.9 | 8944 → 8805 | -139 | 13463 → 13298 | -165 | -13.07 |
| 27 | `branchen-autowerkstaetten` | **22.80** | STARK | 19.94 | 22.80 | 30.5 | 34.8 | 8913 → 8819 | -94 | 13325 → 13205 | -120 | -12.74 |
| 28 | `branchen-automobilhandel` | **22.50** | STARK | 20.34 | 22.50 | 31.0 | 34.3 | 8958 → 8819 | -139 | 13739 → 13574 | -165 | -12.34 |
| 29 | `branchen-hotels` | **22.04** | STARK | 20.19 | 22.04 | 31.0 | 33.7 | 8812 → 8711 | -101 | 13469 → 13358 | -111 | -13.38 |
| 30 | `features-local-pages` | **21.99** | STARK | 21.99 | 21.36 | 32.3 | 32.6 | 5001 → 4844 | -157 | 7421 → 7644 | +223 | -0.05 |
| 31 | `branchen-apotheken` | **21.93** | STARK | 15.76 | 21.93 | 24.5 | 33.7 | 8926 → 8880 | -46 | 13173 → 13067 | -106 | -14.16 |
| 32 | `branchen-banken-versicherungen` | **21.86** | STARK | 20.09 | 21.86 | 30.6 | 33.5 | 8990 → 8851 | -139 | 13407 → 13272 | -135 | -13.79 |
| 33 | `branchen-post-und-lieferdienste` | **21.78** | STARK | 20.64 | 21.78 | 31.7 | 33.4 | 8896 → 8757 | -139 | 13399 → 13264 | -135 | -13.98 |
| 34 | `branchen-gesundheitsservices` | **21.69** | STARK | 20.52 | 21.69 | 31.4 | 33.3 | 8926 → 8787 | -139 | 13525 → 13390 | -135 | -13.76 |
| 35 | `branchen-lebensmitteleinzelhandel` | **21.67** | STARK | 20.42 | 21.67 | 31.4 | 33.3 | 8821 → 8727 | -94 | 13302 → 13212 | -90 | -13.70 |
| 36 | `use-cases-filial-marketing` | **19.76** | STARK | 19.76 | 19.23 | 29.4 | 30.0 | 4758 → 4930 | +172 | 8325 → 8427 | +102 | -11.37 |
| 37 | `branchen-steuerberater` | **18.98** | STARK | 15.96 | 18.98 | 25.0 | 28.9 | 9006 → 8990 | -16 | 13631 → 13473 | -158 | -13.83 |
| 38 | `kontakt` | **18.35** | STARK | 12.33 | 18.35 | 17.6 | 26.8 | 2396 → 2341 | -55 | 3896 → 3792 | -104 | +2.33 |
| 39 | `pricing` | **15.44** | STARK | 12.22 | 15.44 | 18.9 | 24.7 | 4599 → 4626 | +27 | 7298 → 7296 | -2 | -22.40 |
| 40 | `features` | **12.44** | STARK | 12.44 | 7.98 | 20.8 | 13.5 | 2791 → 2786 | -5 | 4857 → 4882 | +25 | -20.15 |
| 41 | `terminbuchen` | **8.83** | DEUTLICH | 3.89 | 8.83 | 6.3 | 14.4 | 1395 → 1381 | -14 | 2279 → 2307 | +28 | -7.05 |

Score = Maximum aus Desktop/Mobil.

## Top 12 (schlechteste) mit Band-Hinweisen und Ursachen

Bänder = 40-px-Streifen, y ab Seitenanfang; Prozent = Ø Anteil abweichender Pixel im Bereich (Toleranz 12/255), zusammengefasste Bereiche mit ≥ 60 % Abweichung, größte zuerst (max. 5 je Viewport).

| # | Seite | Score | Höhe Desk (orig → poc) | Höhe Mobil (orig → poc) | Desktop-Bänder | Mobil-Bänder |
|---|---|---|---|---|---|---|
| 1 | `ueber-uns` | 37.08 | 4778 → 4199 (-579) | 7844 → 7249 (-595) | y 720–800 (100 %), y 1320–1440 (98 %), y 3480–4080 (95 %), y 2760–2800 (94 %), y 1760–1920 (93 %) | y 4920–5160 (99 %), y 5800–6400 (98 %), y 3120–3360 (97 %), y 2320–2560 (94 %), y 5480–5680 (86 %) |
| 2 | `home` | 34.75 | 9863 → 9924 (+61) | 14886 → 13334 (-1552) | y 3960–4000 (100 %), y 5120–5160 (100 %), y 5960–6000 (100 %), y 7160–7200 (100 %), y 4960–5000 (98 %) | y 8320–8360 (100 %), y 3040–3280 (99 %), y 6080–6120 (99 %), y 7160–7200 (99 %), y 5200–5440 (97 %) |
| 3 | `services-local-seo` | 33.23 | 4915 → 5546 (+631) | 9044 → 8945 (-99) | y 4200–4840 (98 %), y 3720–4120 (94 %), y 3480–3560 (83 %), y 1840–1920 (74 %), y 1600–1680 (63 %) | y 6880–7000 (95 %), y 5840–6760 (91 %), y 7400–7600 (91 %), y 2520–2560 (91 %), y 3000–3040 (87 %) |
| 4 | `use-cases` | 32.93 | 2419 → 2334 (-85) | 4213 → 3707 (-506) | y 1640–1720 (85 %) | y 2240–2760 (94 %), y 520–600 (86 %), y 1960–2160 (79 %), y 1600–1840 (76 %), y 2920–2960 (71 %) |
| 5 | `services-implementierung` | 31.09 | 5487 → 5346 (-141) | 9556 → 9043 (-513) | y 3600–3960 (94 %), y 4640–4800 (87 %), y 2920–3000 (75 %), y 920–960 (72 %), y 3040–3120 (64 %) | y 6520–6760 (99 %), y 7520–8120 (97 %), y 5920–6480 (96 %), y 7040–7320 (91 %), y 4400–4440 (89 %) |
| 6 | `branchen` | 30.73 | 3907 → 3902 (-5) | 8205 → 8230 (+25) | y 1680–1960 (73 %), y 1280–1560 (69 %), y 920–1200 (67 %), y 2200–2320 (67 %), y 2520–2680 (64 %) | y 3760–4000 (94 %), y 5600–5880 (93 %), y 4480–4760 (93 %), y 4880–5120 (92 %), y 6360–6600 (92 %) |
| 7 | `services-local-sea` | 30.66 | 4836 → 5273 (+437) | 8576 → 8321 (-255) | y 4120–4560 (97 %), y 3520–3840 (96 %), y 3400–3480 (86 %), y 1960–2000 (68 %) | y 6800–7120 (97 %), y 6280–6520 (96 %), y 5360–6240 (94 %), y 2440–2760 (84 %), y 3480–3640 (81 %) |
| 8 | `services` | 28.68 | 2374 → 2311 (-63) | 3696 → 3377 (-319) | y 1640–1720 (89 %) | y 1920–2280 (98 %), y 520–600 (86 %), y 1720–1800 (74 %), y 1560–1600 (69 %), y 880–960 (67 %) |
| 9 | `branchen-zahnaerzte` | 28.47 | 8926 → 8585 (-341) | 13501 → 12916 (-585) | y 7880–8240 (94 %), y 7160–7240 (83 %), y 2520–2720 (82 %), y 560–640 (62 %), y 2920–2960 (60 %) | y 11400–12040 (98 %), y 10440–10720 (94 %), y 11040–11320 (91 %), y 5200–5320 (91 %), y 4040–4320 (90 %) |
| 10 | `features-announcements` | 28.24 | 5047 → 4947 (-100) | 8428 → 7947 (-481) | y 4240–4320 (93 %), y 3520–3600 (78 %), y 1560–1600 (70 %), y 560–600 (67 %) | y 2120–2160 (100 %), y 5640–5880 (99 %), y 6440–7000 (96 %), y 640–760 (91 %), y 6120–6400 (89 %) |
| 11 | `branchen-fachhandel` | 28.17 | 8926 → 8481 (-445) | 13381 → 12810 (-571) | y 7080–7120 (99 %), y 7760–8200 (96 %), y 2400–2680 (81 %), y 560–640 (65 %), y 2840–2880 (61 %) | y 11280–11920 (98 %), y 10320–10600 (94 %), y 10920–11200 (91 %), y 8680–8960 (90 %), y 480–760 (88 %) |
| 12 | `branchen-fitnessstudios` | 27.32 | 8881 → 8548 (-333) | 13384 → 12942 (-442) | y 7840–8200 (97 %), y 2480–2680 (85 %), y 7120–7200 (78 %), y 560–640 (64 %), y 6280–6320 (61 %) | y 11440–12000 (96 %), y 10480–10760 (94 %), y 5320–5440 (93 %), y 11000–11280 (91 %), y 4160–4440 (90 %) |

**Ursachen (aus Bandlage, Höhendifferenz, Stichproben-Ansicht und bekanntem Komponentenstand):**

- **`ueber-uns` (37,08, schlechteste Seite):** Seite ist Desktop **−579 px** zu kurz (4778 → 4199), Mobil −595 px. Band **y 720–800 (100 %)** = direkt unter dem Hero (Hero/Founders-Übergang), **y 1320–1440 (98 %)** = Porträt/Bio-Zone, **y 3480–4080 (95 %)** = Footer zu früh. Zusätzlich: „Unsere Vision“ rendert im POC als dunkles Band (`#292929`), im Original auf **weiss** (Stichprobe orig-jina + v2-Befund) → trägt die Band-Farbkomponente (Desktop 21,4 %). Die Team-Sektion selbst ist korrekt (2 Spalten, 2 Porträts); verbleibende Differenz ist Tonlage Vision + Seitenhöhe/Abstände.
- **`home` (34,75):** Mobil **−1.552 px** zu kurz (14886 → 13334; v2 noch 10686) — Mobil-Bänder **y 8320–8360 (100 %)**, **y 3040–3280 (99 %)**, **y 6080–6120 / 7160–7200 (99 %)** = CTA-Karten/Logo-Leiste/Footer früh. Desktop fast höhengleich (+61 px), Abweichung sitzt in schmalen 100-%-Streifen (y 3960–4000, 5120–5160, 5960–6000, 7160–7200) = einzelne Sektionsübergänge/Abstände, nicht im Strukturaufbau.
- **`services-local-seo` (33,23):** Desktop **+631 px** zu hoch (4915 → 5546); Bänder **y 3720–4120 (94 %) und 4200–4840 (98 %)** = untere Sektionen/Footer verschoben. Ursache: Prozess-Sektion ist im POC nicht als graue Split-Sektion gruppiert (bekannt offen aus fix/akkordeon: Bild als eigener `image`-Block, Überschrift+Checkliste auf weiss) → Mehrhöhe + Farbfehler. Mobil −99 px.
- **`use-cases` (32,93):** Desktop gut (16,51), Mobil **32,93** bei −506 px Höhe (4213 → 3707): Mobil-Bänder **y 2240–2760 (94 %)**, **y 520–600 (86 %)** = Kartenraster/Übersicht (Kartenhöhe/-bildausschnitte) + Hero-Abstand. Gleiches Muster wie `branchen` (Übersichtsseiten mit Karten).
- **`services-implementierung` (31,09):** Mobil **−513 px** (9556 → 9043); Bänder **y 5920–8120 (91–99 %)** = letzte Sektionen + Footer zu früh; Desktop y 3600–3960 (94 %) = Sektion vor Footer zu hoch.
- **`branchen` (30,73):** stark verbessert (−17,57; Desktop 43,61 → 21,12), Rest: Desktop-Bänder **y 920–2320 (64–73 %)** = 3-spaltiges Kartenraster (Karten/Bildausschnitte, jetzt mit Rahmen/Radius aus fix/globalmasse), Mobil-Bänder **y 3760–6600 (92–94 %)** = mobiles Kartenraster/Footer. Höhe fast identisch (3907 → 3902; Mobil 8205 → 8230).
- **`services-local-sea` (30,66):** Desktop **+437 px** (4836 → 5273): Bänder **y 3400–3840 (86–96 %)** und **4120–4560 (97 %)** = untere Sektionen/Footer; Mobil **−255 px** mit Bändern y 5360–7120 (94–97 %) (Footer früh). Akkordeon-Band ist jetzt korrekt weiss, Chevron links.
- **`services` (28,68):** Desktop 16,65, Mobil **28,68** bei −319 px (3696 → 3377): Mobil-Bänder **y 1920–2280 (98 %)**, **y 520–600 (86 %)** = Illustrationskarten/Übersicht + Hero-Abstand (gleiches Karten-Muster wie `use-cases`/`branchen`).
- **`branchen-zahnaerzte` (28,47):** Detailseite; Desktop **−341 px** (8926 → 8585), Bänder **y 7880–8240 (94 %)** = Footer/Seitenende, **y 7160–7240 (83 %)**, **y 2520–2720 (82 %)**; Mobil **−585 px** (13501 → 12916), Bänder y 11400–12040 (98 %) etc. = Footer zu früh. Dazu orig-jina-Artefakt (fehlende Lazy-Bilder im Original).
- **`features-announcements` (28,24):** Desktop 17,00, Mobil **28,24** bei **−481 px** (8428 → 7947): Mobil-Bänder **y 5640–7000 (89–99 %)** = untere Sektionen/Footer, **y 640–760 (91 %)** = Hero/erste Sektion nach Akkordeon-Band.
- **`branchen-fachhandel` (28,17) & `branchen-fitnessstudios` (27,32):** gleiches Detailseiten-Muster: Desktop-Bänder **y 7760–8200 (96–97 %)** (Footer/Seitenende), **y 2400–2680 (81–85 %)**, **y 560–640 (64–65 %)** (Hero/InfoBox); Mobil Bänder **y 11280–12000 (96–98 %)** und **y 10320–10760 (94 %)** = Footer früh; Mobilhöhe −571 / −442 px. Plus orig-jina-Lazy-Bild-Artefakt.

**Muster:** Die Top 12 sind jetzt gemischt — 5 Detailseiten/Übersichten (`branchen*`), 5 Services/Features (`services-local-seo`, `services-implementierung`, `services-local-sea`, `services`, `features-announcements`), dazu `home` und `ueber-uns`. Fast alle hohen Werte sind **Mobil-getrieben** (Footer/Seitenende ~400–1.550 px zu früh) oder **Desktop-Footer-/Sektionsverschiebungen** um 300–700 px; die einzige echte Farbabweichung in den Top 12 ist „Unsere Vision“ auf `ueber-uns` (dunkel statt weiss).

## Seiten unter 20

| Seite | Score | Bewertung (Schwelle) | Dev Desk | Dev Mobil | Δ v2 |
|---|---|---|---|---|---|
| `terminbuchen` | **8.83** | DEUTLICH | 3.89 | 8.83 | -7.05 |
| `features` | **12.44** | STARK | 12.44 | 7.98 | -20.15 |
| `pricing` | **15.44** | STARK | 12.22 | 15.44 | -22.40 |
| `kontakt` | **18.35** | STARK | 12.33 | 18.35 | +2.33 |
| `branchen-steuerberater` | **18.98** | STARK | 15.96 | 18.98 | -13.83 |
| `use-cases-filial-marketing` | **19.76** | STARK | 19.76 | 19.23 | -11.37 |

**6 Seiten unter 20:** `terminbuchen` (8,83, DEUTLICH), `features` (12,44), `pricing` (15,44), `kontakt` (18,35), `branchen-steuerberater` (18,98), `use-cases-filial-marketing` (19,76). Nach den offiziellen Schwellen ist nur `terminbuchen` DEUTLICH; die übrigen fünf sind STARK (≥ 12), liegen aber unter 20. Kein OK/LEICHT auf Seitenebene.

## Einordnung

- Der Integrationsstand `b030e29` verbessert den Score deutlich: **Ø 34,88 → 24,64 (−10,24)**, Median 35,76 → 23,99, Mobil Ø 34,81 → 24,14. 38 von 41 Seiten besser, 0 unverändert, 3 minimal schlechter (`kontakt` +2,33, `services` +0,09, `use-cases` +0,08).
- Die Merges wirken dort, wo sie sollten: fix/globalmasse (`branchen` −17,57, Mobilhöhen +400–700 px), fix/akkordeon (`pricing` −22,40, `features` −20,15, Akkordeon-Band 13/16 grau / 3 weiss), fix/ikonen (Band-Farbkomponente, rote Highlights, dunkler Inline-CTA), fix/seiten (`terminbuchen` Intro 1×, `ueber-uns` Team 2-spaltig).
- Smoke: **alle Pflichtpunkte erfüllt** bis auf die im Auftrag falsch benannte URL (`/features/local-monitoring-reporting/` → korrekt `/features/monitoring-reporting/`). Kein Push/Deploy.
- **Nächste Hebel (aus Bändern):** (1) Footer-/Seitenende-Höhe mobil (~400–1.550 px zu früh) — betrifft fast alle Seiten; (2) `/ueber-uns/`: „Unsere Vision“ auf weiss statt dunkel + Seitenhöhe −579 px; (3) `/services/local-seo|local-sea/`: Prozess-Sektion als graue Split-Sektion gruppieren (Höhe +430/+630 px Desktop); (4) Übersichts-Kartenraster (`home`, `branchen`, `use-cases`, `services`): Kartenhöhe/Bildausschnitte; (5) Detailseiten: Footer-Verschiebung ~300–600 px + orig-jina-Lazy-Bild-Artefakt.
