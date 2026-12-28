# Visueller Diff v5: Integrationsstand `7a5fb5b` vs. Original (orig-jina) — Schlussmessung

Lauf `integration-2026-12-28-v5` · Werkzeug `omlocal-operativ/_context/visualdiff/visual_diff.py`
Vorläufe: v3 `b030e29` (Ø 24,64) · v4 `b4910e1` (Ø 17,05, `parity/diff-v4.md`)

## Stand

| | |
|---|---|
| Getesteter Commit | `7a5fb5b` (fix/integration, alle Branches gemergt). Seit v4 neu: fix/datenschutz `1d072f6`, Testimonial `687223e`, fix/branchenmob2 `53c77b8`, fix/featureshub `2fd58b9`, fix/akkordeonzone `7a5fb5b` (8 Dateien in `src/`, nur CSS + InfoBox/SplitSection) |
| Snapshot | `omlocal-cms-poc-integration-vis` neu aus `git archive 7a5fb5b`; `node_modules`/`.env`/`media`/`_context` übernommen; alte DB → `omlocal-cms.db.pre-v5.bak`, DB **neu**; `.next` gelöscht. (Ein hängender v4-`next start` hielt die DB gesperrt → beendet.) |
| Seed | `seed:all` **44/44** (`created 44, failed 0`, 1380 Blöcke, `IMPORT_ALL_OK`), `seed:globals` Exit 0, `seed:redirects` 5/5 (`REDIRECT_IMPORT_OK`) |
| Build | `rm -rf .next/cache` → `npm run build` **EXIT 0**, 52/52 statische Seiten |
| Server | `next start -p 3412 -H 127.0.0.1`, am Ende beendet (kein LISTEN auf 3412) |
| Referenzen | 82/82 orig-jina (41 Seiten × D/M); `pricing-rechner` (nur Cache-Ref.) ausgeschlossen wie v2–v4 |
| Capture/Compare | 42/42 Seiten, 0 Fehler; Werkzeug-`stats.json` (42 inkl. pricing-rechner): Ø 16,12 |
| Lauf | `omlocal-operativ/_context/visualdiff/runs/integration-2026-12-28-v5/` (`results.jsonl`, `stats.json`, `report.html`), Shots `shots/integration-2026-12-28-v5/`; Auswertung `v5_stats.py` |

## Ergebnis in Zahlen (41 Seiten)

| Basis | Ø | Median | bestes | schlechtestes | v4 Ø | v4 Median | Δ Ø v4 |
|---|---|---|---|---|---|---|---|
| Seitenscore (max D/M) | **14,67** | **16,24** | 3,48 `use-cases` | 29,32 `branchen` | 17,05 | 16,38 | **−2,38** |
| Desktop | **12,47** | **13,80** | 3,11 `use-cases` | 18,12 `home` | 13,30 | 15,80 | −0,83 |
| Mobil | **14,48** | **16,16** | 3,48 `use-cases` | 29,32 `branchen` | 16,85 | 16,30 | −2,37 |

**Verlauf Seitenscore Ø: v3 24,64 → v4 17,05 → v5 14,67** (−40 % ggü. v3).

### Verteilung (OK < 1,5 · LEICHT < 5 · DEUTLICH < 12 · STARK ≥ 12)

| Basis | OK | LEICHT | DEUTLICH | STARK |
|---|---|---|---|---|
| Seitenscore | 0 | 1 | 7 | 33 |
| Desktop | 0 | 4 | 12 | 25 |
| Mobil | 0 | 1 | 8 | 32 |

v4: Seitenscore 0/1/6/34 · v3: 0/0/1/40.

## Vergleich zu v4

- **13 verbessert, 0 verschlechtert**, 28 unverändert (±0,05). Die 28 unveränderten Seiten sind durch die neuen Merges nicht berührt; ihre POC-Shots sind frisch aufgenommen und byte-identisch zu v4 (geprüft u. a. `services`, `kontakt`, `use-cases`, `pricing`, `ueber-uns`: gleiche Höhen/Bandwerte) → Rendering deterministisch, Messung stabil.
- Gewinne: `features` −21,63 (Mobil 27,07 → 5,44), `features-local-pages` −10,96, `branchen` −9,49 (Mobil-Höhe 8502 → 8182, Orig 8205), `features-storefinder` −8,56, `features-monitoring-reporting` −8,34, `services-local-seo` −7,96, `features-reputation-management` −7,74, `features-local-listing-management` −7,48, `features-local-ads` −4,38, `features-announcements` −3,53, `services-local-sea` −3,36, `home` −3,09 (Desktop-Höhe 9533 → 9862, Orig 9863), `services-individuelle-anpassung` −1,19.
- Die drei v4-Regressionen (`features`, `branchen`, `features-local-pages`, mobile Hub-Kartenstapel) sind behoben.

## Top 10 mit Ursachen

| # | Seite | Score | Ursache (aus Bandprofil/Höhen/Shots) |
|---|---|---|---|
| 1 | branchen | 29,32 (M) | Mobil: Hub-Hero-Bereich (Bänder 6–7 ≈ 26 %) und Kartenstapel; schlechtestes Band 61/204 (~y 2440) bei 42 % – einzelne Karte weicht in Bild/Textumbruch ab, Gesamthöhe jetzt fast gleich (−23 px) |
| 2 | services-local-sea | 21,16 (M) | Mobil 161 px zu kurz (8415 vs 8576), Desktop ab Band 5 (Hero-Unterkante) 22–34 % → Inhaltsblöcke unter dem Hero kompakter als Original, Versatz akkumuliert |
| 3 | kontakt | 19,04 (M) | Strukturell: POC hat roten Gradient-Hero statt weißem Hero (Bänder 2–5 = 100 %) und Brevo-2-Klick-Platzhalter statt sichtbarem Formular → Formularbereich 150 px kürzer (Mobil 3744 vs 3896). DSGVO-bedingt gewollt |
| 4 | branchen-steuerberater | 18,44 (M) | Wie alle `branchen-*`-Details: Hero deckungsgleich, ab Seitenmitte Akkordeon/Karten mit ±30 px Versatz (Mobil +38 px) – schlechtestes Band 279/340 im unteren Drittel |
| 5 | home | 18,12 (D) | Desktop-Höhe jetzt exakt (9862 vs 9863), aber ab Band 6 (unter Hero) 21–62 % → Hero-Bild/Slider-Inhalt und Logo-/Kartenreihen weichen pixelweise ab; Mobil 92 px kürzer |
| 6 | services-individuelle-anpassung | 16,91 (M) | Desktop 206 px, Mobil 160 px zu kurz → Blöcke unter dem Hero (Bänder 6–9 25–37 %) kompakter; ein Service-Detail-Abstand fehlt (nicht im servimpl-Fix enthalten) |
| 7 | branchen-bildungseinrichtungen | 16,81 (M) | `branchen-*`-Muster (s. #4) |
| 8 | features-local-pages | 16,64 (M) | Mobil jetzt 147 px **zu lang** (7568 vs 7421, v4 +821) – Rest-Überhang im Kartenstapel; Desktop ab unterem Drittel |
| 9 | branchen-automobilhandel | 16,51 (D) | `branchen-*`-Muster, Desktop −31 px |
| 10 | branchen-banken-versicherungen | 16,48 (D) | `branchen-*`-Muster, Desktop −31 px |

Restmuster: 16 `branchen-*`-Details liegen geschlossen bei 16,2–18,4 (ein gemeinsamer Template-Versatz von ~26–31 px im mittleren Bereich, vermutlich Akkordeon/Kartengrid) – ein Fix dort würde den Median deutlich senken.

## Alle 41 Seiten

Höhen = Orig / POC in px; Δ v4 = Seitenscore v5 − v4.

| Seite | Score | Δ v4 | Desktop / Mobil | Höhe Desktop (Orig/POC) | Höhe Mobil (Orig/POC) |
|---|---|---|---|---|---|
| branchen | 29,32 | -9,49 | 7,13 / 29,32 | 3907 / 3892 | 8205 / 8182 |
| services-local-sea | 21,16 | -3,36 | 10,92 / 21,16 | 4836 / 4811 | 8576 / 8415 |
| kontakt | 19,04 | +0,00 | 12,33 / 19,04 | 2396 / 2341 | 3896 / 3744 |
| branchen-steuerberater | 18,44 | +0,00 | 16,83 / 18,44 | 9006 / 8975 | 13631 / 13669 |
| home | 18,12 | -3,09 | 18,12 / 14,55 | 9863 / 9862 | 14886 / 14794 |
| services-individuelle-anpassung | 16,91 | -1,19 | 16,31 / 16,91 | 5717 / 5511 | 9977 / 9817 |
| branchen-bildungseinrichtungen | 16,81 | +0,00 | 16,29 / 16,81 | 8626 / 8595 | 12623 / 12596 |
| features-local-pages | 16,64 | -10,96 | 14,16 / 16,64 | 5001 / 4977 | 7421 / 7568 |
| branchen-automobilhandel | 16,51 | +0,00 | 16,51 / 16,21 | 8958 / 8927 | 13739 / 13713 |
| branchen-banken-versicherungen | 16,48 | +0,00 | 16,48 / 16,16 | 8990 / 8959 | 13407 / 13381 |
| branchen-autowerkstaetten | 16,46 | +0,00 | 16,46 / 16,20 | 8913 / 8927 | 13325 / 13344 |
| branchen-post-und-lieferdienste | 16,40 | +0,00 | 16,03 / 16,40 | 8896 / 8865 | 13399 / 13373 |
| branchen-spa-und-beauty-services | 16,38 | +0,00 | 16,09 / 16,38 | 8944 / 8913 | 13463 / 13437 |
| branchen-zahnaerzte | 16,36 | +0,00 | 16,05 / 16,36 | 8926 / 8895 | 13501 / 13475 |
| branchen-fitnessstudios | 16,35 | +0,00 | 15,87 / 16,35 | 8881 / 8895 | 13384 / 13403 |
| branchen-apotheken | 16,33 | +0,00 | 16,16 / 16,33 | 8926 / 8895 | 13173 / 13147 |
| branchen-lebensmitteleinzelhandel | 16,33 | +0,00 | 16,33 / 16,30 | 8821 / 8835 | 13302 / 13321 |
| branchen-fachhandel | 16,29 | +0,00 | 15,84 / 16,29 | 8926 / 8895 | 13381 / 13355 |
| branchen-gastronomie | 16,29 | +0,00 | 16,05 / 16,29 | 8926 / 8895 | 13339 / 13313 |
| branchen-gesundheitsservices | 16,29 | +0,00 | 15,80 / 16,29 | 8926 / 8895 | 13525 / 13499 |
| branchen-fashion-und-bekleidungshandel | 16,24 | +0,00 | 15,97 / 16,24 | 8896 / 8865 | 13230 / 13204 |
| branchen-hotels | 16,17 | +0,00 | 15,88 / 16,17 | 8812 / 8826 | 13469 / 13488 |
| ueber-uns | 15,87 | +0,00 | 9,95 / 15,87 | 4778 / 4761 | 7844 / 7783 |
| use-cases-customer-service | 15,13 | +0,00 | 5,89 / 15,13 | 4861 / 4889 | 8348 / 8352 |
| services-local-seo | 15,03 | -7,96 | 14,24 / 15,03 | 4915 / 4942 | 9044 / 9074 |
| features-announcements | 14,24 | -3,53 | 11,09 / 14,24 | 5047 / 5004 | 8428 / 8413 |
| features-monitoring-reporting | 13,80 | -8,34 | 13,80 / 11,94 | 5610 / 5610 | 9726 / 9708 |
| services-implementierung | 13,39 | +0,00 | 10,85 / 13,39 | 5487 / 5496 | 9556 / 9538 |
| features-local-listing-management | 13,21 | -7,48 | 13,21 / 12,39 | 5476 / 5493 | 9449 / 9413 |
| pricing | 13,16 | +0,00 | 13,16 / 12,64 | 4599 / 4645 | 7298 / 7263 |
| features-storefinder | 12,84 | -8,56 | 10,16 / 12,84 | 5635 / 5620 | 9389 / 9354 |
| features-local-ads | 12,63 | -4,38 | 12,63 / 12,56 | 5245 / 5237 | 8676 / 8641 |
| features-reputation-management | 12,27 | -7,74 | 10,29 / 12,27 | 5213 / 5229 | 8561 / 8569 |
| use-cases-news-angebotskommunikation | 11,50 | +0,00 | 7,76 / 11,50 | 4772 / 4799 | 8213 / 8247 |
| use-cases-filial-marketing | 10,87 | +0,00 | 8,75 / 10,87 | 4758 / 4797 | 8325 / 8359 |
| use-cases-brand-management | 10,60 | +0,00 | 8,16 / 10,60 | 4866 / 4846 | 8729 / 8703 |
| use-cases-local-recruiting | 9,95 | +0,00 | 7,87 / 9,95 | 4742 / 4725 | 8021 / 7989 |
| terminbuchen | 7,35 | +0,00 | 3,89 / 7,35 | 1395 / 1381 | 2279 / 2259 |
| features | 5,44 | -21,63 | 4,01 / 5,44 | 2791 / 2776 | 4857 / 4834 |
| services | 5,23 | +0,00 | 4,88 / 5,23 | 2374 / 2398 | 3696 / 3718 |
| use-cases | 3,48 | +0,00 | 3,11 / 3,48 | 2419 / 2404 | 4213 / 4190 |

## Smoke (Playwright, 1440 + 390, 20 Seiten)

Kriterien: HTTP 200, genau 1 h1, kein horizontaler Overflow (scrollWidth ≤ Viewport), 0 kaputte Bilder (nach Scroll-Lazyload), 0 Konsolen-/Page-Fehler. Skript `parity/smoke-v5/smoke.py`, Rohdaten `smoke-v5.json`.

**Ergebnis: 40/40 PASS.**

| Seite | 1440: HTTP / h1 / Overflow / kaputte Bilder / Konsole | 390: HTTP / h1 / Overflow / kaputte Bilder / Konsole |
|---|---|---|
| `/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/branchen/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/branchen/apotheken/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/branchen/steuerberater/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/branchen/spa-und-beauty-services/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/features/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/features/local-ads/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/features/reputation-management/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/features/local-pages/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/features/storefinder/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/services/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/services/implementierung/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/services/local-sea/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/use-cases/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/use-cases/brand-management/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/pricing/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/ueber-uns/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/terminbuchen/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/kontakt/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |
| `/datenschutz/` | 200 / 1 / 0px / 0 / 0 ✅ | 200 / 1 / 0px / 0 / 0 ✅ |

Kein Push, kein Deploy.
