# Fix: Branchen-Introkarte + Ueberlauf (fix/branchenkarte)

**Stand:** 2026-12-28 · Worktree `omlocal-cms-poc-branchenkarte`, Branch `fix/branchenkarte`, Basis `9adfce5` (Merge `fix/branchenmob` in `fix/integration`)
**Beleg:** `omlocal-operativ/_context/parity/review-v2-1.md` (Spa/Beauty, Gesundheitsservices), `review-v2-3.md` (Fashion, Post, Fitness, Steuerberater), `_context/abnahme/orig-jina/*.png`, `_context/original-snapshot/html/*.html`
**Verifikation:** `npx tsc --noEmit` EXIT 0 · `npx next build --webpack` EXIT 0 (52/52 Routen) · `npm run seed:all` 44/44 (0 failed, `IMPORT_ALL_OK`) · `next start -p 3211` · Playwright Chromium 1255, 1440×900 + 390×844

---

## 1. Befund am aktuellen Stand (vor jeder Aenderung)

Die Punkte 1 und 2 aus `review-v2-1.md` / `review-v2-3.md` sind auf `9adfce5` **bereits behoben** — durch die in `fix/integration` gemergten Lanes `fix/p1rest` (InfoBox-Karte vor Split erkennen, Label/Titel/hint/Pfeil), `fix/kopf`/`fix/typografie` (Label-Rolle: `SplitSection` rendert die erste Heading-Zeile vor einer H2/H3 als `.eyebrow`, 20/20/600 rot; Kicker-Rolle in `Heading.tsx` vorhanden) und `fix/branchenmob` (`soloHeadingRemoved` schont das InfoBox-Label, `groupBlocks` erkennt `/^Mit OMlocal!/`).

Nachgemessen auf frischem Seed (`measure.json`, `next start`):

| Befund (Review) | Stand `9adfce5` | Bewertung |
|---|---|---|
| „Mit OMlocal! profitierst Du von…“-Karte kaputt/fehlt, linksbuendige Ueberschrift | `[data-block=infoBox][data-variant=card]` auf **allen 16** Branchen-Detailseiten vorhanden: Karte `#F6F6F6`, Radius 15 px, Label `#E50812` 20 px/600, Hinweiszeile zentriert 20 px/600, roter Kreis-Down-Arrow (SVG 50×50, `#E50812`, `href="#weiterlesen"`) | bereits behoben |
| /branchen/fitnessstudios/: Info-Box UND rotes Label fehlen | Karte vorhanden, Label „Fitnessstudios“ rot 20 px, Pfeil vorhanden | bereits behoben |
| Eyebrow-Label gross/dunkel statt klein/rot | In allen 7 Feature-Splits je Seite: erstes Heading = `div[data-heading-label]` in `.eyebrow`, 20 px / 600 / `rgb(229, 8, 18)`; H3-Titel 28 px / `rgb(41, 41, 41)` | bereits behoben (Kicker-Rolle greift via `.eyebrow`-Override, ohne Parser-Umbau) |
| /branchen/steuerberater/ mobil horizontaler Ueberlauf (442 px bei 390) | **Bestaetigt, noch offen:** `H2 "Warum lokales Online-Marketing für Steuerberatungsunternehmen …"` — Highlight-Span „Steuerberatungsunternehmen“ ist bei 32 px **432 px** breit (x=10 → right **442**); zusaetzlich InfoBox-Titel (`scrollWidth 432` bei 308 px) → Karte 462 px / Sektion 473 px; CTA-Titel (`338` bei 296 px). `body/html` haben `overflow-x: hidden`, deshalb meldet `document.scrollWidth` 390, obwohl Elemente bis 473 px hinausragen (voller Seiten-Screenshot entspricht den 442/473 px aus dem Review). | **Ursache gefunden und behoben** |

## 2. Aenderung (nur CSS, 3 Dateien)

Lange unteilbare Komposita duerfen die Zeile nicht sprengen. `overflow-wrap: break-word` greift nur, wenn ein einzelnes Wort nicht in die Zeile passt; Zeilenumbrueche/Positionen aller anderen Texte bleiben unveraendert (nachgemessen: Höhen auf apotheken/fitnessstudios/spa identisch mit/ohne Regel, nur steuerberater +94 px durch 3 zusaetzliche Zeilen).

| Datei | Aenderung |
|---|---|
| `src/components/blocks/Heading.module.css` | `.wrap > * { overflow-wrap: break-word; }` — deckt H1/H2/H2-Token/H3/H4/Kicker und `data-heading-label`-Labels ab (`.h2` in Split/CTA/Content) |
| `src/components/blocks/InfoBox.module.css` | `.title` und `.bandTitle`: `overflow-wrap: break-word` (Karten- und Band-Titel, z. B. „Steuerberatungsunternehmen“) |
| `src/components/blocks/CtaBanner.module.css` | `.title`: `overflow-wrap: break-word` (CTA-Karte „… Entdecke OMlocal! für Steuerberatungsunternehmen“) |

Bewusst **nicht** geaendert: Parser-Level fuer die Kicker-Rolle (Label-Rendering ist bereits korrekt und die Höhenparitaet aus `fix/branchenmob` beruht darauf), InfoBox-/Arrow-Komponente, Daten/Seed.

## 3. Verifikation (Playwright, Prod-Build 127.0.0.1:3211)

Pflichtseiten, 1440 + 390 (`_context/parity/fix-branchenkarte/measure.json`, Screenshots `*-{1440,390}-infobox.png`):

| Seite | Viewport | overflowOk | scrollW/clientW | InfoBox | Label | Pfeil | Eyebrow-Labels |
|---|---|---|---|---|---|---|---|
| /branchen/fitnessstudios/ | 1440 | ja | 1440/1440 | card, `#F6F6F6`, r15, Hint 20/zentriert | „Fitnessstudios“ 20 px `rgb(229,8,18)` 600 | 1 SVG, `#E50812`, 50×50 | 7/7 20 px rot, 0 Abweichungen |
| /branchen/fitnessstudios/ | 390 | ja | 390/390 | dito | dito | dito | 7/7 |
| /branchen/steuerberater/ | 1440 | ja | 1440/1440 | card, dito | „Filialnetz“ 20 px rot | 50×50 rot | 7/7 |
| /branchen/steuerberater/ | 390 | ja | 390/390 | dito; Titel bricht jetzt im Wort, `scrollWidth==clientWidth` | dito | dito | 7/7 |
| /branchen/apotheken/ | 1440 / 390 | ja | 1440 / 390 | card, dito | „Apothekenketten“ 20 px rot | 50×50 rot | 7/7 |
| /branchen/spa-und-beauty-services/ | 1440 / 390 | ja | 1440 / 390 | card, dito | „Spa- und Beauty-Ketten“ 20 px rot | 50×50 rot | 7/7 |

- **Alle 16 Branchen-Detailseiten @390:** `overflowOk=true` (kein Element mit `right > clientWidth`, kein `scrollWidth > clientWidth`), InfoBox-Karte + rotes Label (20 px `rgb(229,8,18)`) + Kreis-Pfeil auf 16/16, 7/7 Eyebrow-Labels klein/rot je Seite.
- `document.documentElement.scrollWidth == clientWidth` bei 390 auf allen 16 Seiten (und 1440 auf den 4 Pflichtseiten).
- Visuelle Gegenprobe (Vision): `fitnessstudios-390-infobox.png`, `steuerberater-390-infobox.png` — Label oben links, zentrierte Zeile, roter Kreis-Down-Arrow, kein Text angeschnitten; Hero-Foto bei 390 x=10 / w=370 / right=380 (10 px Rand, rechte Rundung sichtbar).
- `npx tsc --noEmit` EXIT 0; `npx next build --webpack` EXIT 0; `npm run seed:all` 44/44 (0 failed).

## 4. Punkt 4 — nur geprueft, nicht geaendert (andere Lanes)

**Content-Bereich `#f6f6f6` vs `#ffffff`:** auf dem aktuellen Stand **stimmig**.
- Branchen-Detailseiten: Feature-Splits `rgb(246,246,246)`; orig-jina `branchen__apotheken.png` / `branchen__fitnessstudios.png`: y 2083–6842 `#f6f6f6` (7 Features, 4760 px) — deckungsgleich. „Warum …“-Abschnitt auf Branchenseiten ist weiss (orig y 1205–2082 `#ffffff`), POC `#ffffff`.
- Features-Seiten: Splitfarben wechseln weiss/grau wie im Original (z. B. `features__storefinder.png`: y 1638–2344 `#ffffff`, 2345–3142 `#f6f6f6`; POC: Split 1 weiss, Split 2 `rgb(246,246,246)`).

**„Warum …?“-Sektionen auf `/features/*` sind im POC dunkel statt hell — noch offen (nicht in diesem Lane-Scope):**
POC rendert diese InfoBox-Baender als `.band` `rgb(41,41,41)` mit rotem 60-px-Quadrat (`rgb(229,8,18)`, Radius 20 px); orig-jina zeigt an denselben Stellen ein hellgraues `#f6f6f6`-Band mit **schwarzem Kreis-Icon** (weisses `!`), schwarzer Ueberschrift und dunklem Text (Pixelprobe x=5 + Vision-Crop `storefinder` y 3840–4230):

| Seite | POC-Band | Orig-Band (orig-jina, x=5) |
|---|---|---|
| /features/local-listing-management/ „Warum ist Local Listing Management so wichtig?“ | y 3752–4096, `rgb(41,41,41)`, rotes Quadrat | y 3701–4045 `#f6f6f6` |
| /features/monitoring-reporting/ „Warum ist Monitoring & Reporting … so wichtig?“ | y 3801–4175, `rgb(41,41,41)`, rotes Quadrat | y 3805–4179 `#f6f6f6` |
| /features/reputation-management/ „Warum aktives Reputation Management so wichtig ist“ | y 3271–3615, `rgb(41,41,41)`, rotes Quadrat | y 3484–3827 `#f6f6f6` |
| /features/storefinder/ „Warum ist der Store Finder so wichtig?“ | y 3864–4208, `rgb(41,41,41)`, rotes Quadrat | y 3860–4204 `#f6f6f6`, Icon schwarzer Kreis |

Die dunklen „Was ist/sind …?“-Baender auf denselben Seiten sind dagegen korrekt (`#292929` in Orig und POC). `fix/akkordeon` hat nur „Warum OMlocal!?“ (`/pricing/`) auf hellgrau gestellt, `fix/vision` nur `/ueber-uns/` „Unsere Vision“. Empfehlung fuer eine eigene Lane: in `InfoBox.tsx` die Band-Variante fuer `/^Warum /`-Titel auf `#F6F6F6` + schwarzes 60-px-Kreis-Icon umstellen (Ausnahme: „Warum OMlocal!?“ bereits `.bandMuted`); betrifft genau die vier oben gelisteten `features/*`-Seiten.

## 5. Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-branchenkarte
python -c "import shutil; shutil.copyfile('../omlocal-cms-poc-integration/.env','.env')"   # falls nicht vorhanden
cmd //c mklink /J node_modules C:\\Users\\ChristophEhrke\\omlocal-cms-poc-integration\\node_modules
cp ../omlocal-cms-poc-integration/omlocal-cms.db omlocal-cms.db
npm run seed:all                    # 44/44, 0 failed, IMPORT_ALL_OK
npx tsc --noEmit                    # EXIT 0
npx next build --webpack            # EXIT 0, 52/52 Routen
npx next start -p 3211 -H 127.0.0.1
# Messung: AppData/Local/hermes/cache/scratch/bk_final.py (Playwright Chromium 1255)
#   -> _context/parity/fix-branchenkarte/measure.json + *-{1440,390}-infobox.png
```
