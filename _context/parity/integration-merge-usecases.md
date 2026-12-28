# Merge fix/usecases -> fix/integration

Worktree: `C:/Users/ChristophEhrke/omlocal-cms-poc-integration`
HEAD vor dem Merge: `9adfce5` (Merge fix/branchenmob), gemerged: `c9159c9` (fix/usecases).
Kein Push, kein Deploy.

## Konfliktentscheidungen (6 Dateien)

| Datei | Konflikt | Entscheidung |
|---|---|---|
| `import-all-report.json` | 3 Hunks (Kopf `generatedAt`/`sources`, `totalBlocks`) | Generiertes Artefakt: HEAD-Fassung uebernommen (`--ours`), danach durch `npm run seed:all` neu erzeugt. |
| `src/app/(frontend)/globals.css` | 1 Hunk: HEAD = Startseiten-Mobilblock (`fix/homemobil`) + Branchen-74px-Regel; usecases = Logo-Leiste/Vorteils-Sektion 140/140 + 1030px-Zentrierung fuer `use-cases` | **Beide behalten**: HEAD-Block (inkl. `@media (max-width:767px)` mit `margin-bottom: 74px`) vollstaendig, danach der use-cases-Block (`main[data-page-slug^='use-cases']`, `@media (min-width:768px)` max-width 1030 zentriert). Keine Zeile aus HEAD entfernt. |
| `src/components/blocks/BlockRenderer.tsx` | 1 Hunk: `processBand` (fix/services) vs. `accordionOpenFirst` (fix/usecases) | **Beide Props** an `<SplitSection>` uebergeben. |
| `src/components/blocks/CardGrid.tsx` | 1 Hunk: HEAD-Regel (Kartenraster fuer alle vier Hubs, padding 80/10) vs. usecases-Schwelle `usable.length >= 5` | HEAD-Kommentar/Logik behalten (deckt denselben Fall ab, ohne Sonderfall), usecases-`branchen`-Variable entfaellt; `.branchen`-Klassen bleiben am `<section>`. |
| `src/components/blocks/SplitSection.tsx` | 2 Hunks: `processBand = false` vs. `accordionOpenFirst = true` (Props + Typen) | **Beide Props/Typen** behalten (`processBand?: boolean`, `accordionOpenFirst?: boolean` Default `true`). |
| `src/components/blocks/SplitSection.module.css` | 1 Hunk am Dateiende: HEAD = Branchen-Mobilregeln (Absatz 34px, Badge 58px), usecases = kompletter Use-Cases-CSS-Block (60/60, 60/40 bzw. 40/60, Padding 10/25, H2 32/32, Text-Nachlauf 14, Button 40, Akkordeon 0) | **Beide behalten**: HEAD-Block (Branchen mobil, `@media (max-width:767px)`) bleibt zuerst und wird korrekt geschlossen, danach der Use-Cases-Block inkl. seines mobilen `@media`. Use-Cases-Regeln sind auf `main[data-page-slug^='use-cases']` gescopet, treffen Branchen also nicht. |

Automatisch gemergte Dateien mit usecases-Anteil (ohne Konflikt, unveraendert uebernommen):
`page.tsx` (`accordionOpenFirst` je Use-Cases-Seite), `Accordion.tsx` (`openFirst`), `Accordion.module.css` (gap 0),
`IconBoxGrid.module.css`, `CardGrid.module.css` (Karte 453x342 / mobil 370x362, Bild 280, Radius 20, gap 30).
`Fix/homemobil`-Footer-Regeln (`Footer.module.css`) sind unveraendert HEAD.

## Pruefungen

- `grep '<<<<<<<'` = 0 (gesamter Baum ohne node_modules/.next/.git)
- `npx tsc --noEmit` = 0
- `rm -rf .next/cache && npm run build` = EXIT 0
- `npm run seed:all` 44/44 (0 created / 44 updated / 0 failed, 1380 Bloecke) -> IMPORT_ALL_OK
- `npm run seed:globals` = EXIT 0, `npm run seed:redirects` = EXIT 0 (5 Redirects)

## Hoehen-Smoke (Playwright, Chromium 1255, 1440x900 / 390x844)

Skript: `_context/parity/smoke_merge.py` (Rohwerte: `_context/parity/smoke-merge.json`).
Geprueft je Seite: Hoehe, `h1`-Anzahl, horizontaler Overflow, kaputte Bilder.

| Seite | 1440 | Orig 1440 | Δ | 390 | Orig 390 | Δ | h1 | Status |
|---|---|---|---|---|---|---|---|---|
| `/` | 9087 | - | - | 14734 | - | - | 1/1 | ok |
| `/branchen/apotheken/` | 8912 | 8926 | -14 | 13132 | 13173 | -41 | 1/1 | ok |
| `/use-cases/` | 2398 | 2419 | -21 | 4190 | 4213 | -23 | 1/1 | ok |
| `/use-cases/brand-management/` | 4902 | 4866 | +36 | 8663 | 8729 | -66 | 1/1 | ok |
| `/features/local-ads/` | 5100 | - | - | 8289 | - | - | 1/1 | ok |
| `/ueber-uns/` | 4761 | 4778 | -17 | 7783 | 7844 | -61 | 1/1 | ok |
| `/pricing/` | 4605 | - | - | 7223 | - | - | 1/1 | ok |

Alle 14 Messungen: 0 Overflow, 0 kaputte Bilder, genau 1 `h1`.

### Einordnung der Deltas (keine Merge-Regression)

Abgleich mit den Branch-Baselines (`usecases/poc-after.json`, `branchenmob/poc_after_final.json`):

- Alle Inhaltsbloecke sind hoehengleich (±2 px durch die Hero-/LogoStrip-Feinschliffe der bereits
  gemergten Branches). Auf `/use-cases/*` betraegt die Abweichung gegen `poc-after.json` je Seite
  mobil exakt -48…-51 px, desktop 0…-16 px — und zwar ausschliesslich im **Footer**.
- Ursache: die mobilen Footer-Regeln aus `fix/homemobil` (`Footer.module.css`: `.cols margin-top 40`,
  `.links li padding-bottom 1.5px`, `.ctaWrap padding 10px 0`, `.bottomInner padding-bottom 80`) sind in
  `fix/integration` enthalten, im Use-Cases-Branch nicht. Footer mobil jetzt 1418 px statt 1466 px;
  das Original misst 1396 px (`branchenmob/orig_measure2.json`) — also **naeher** am Original.
- `logoStrip` desktop 298 -> 300 px (+2) und Hero -2…-3 px stammen aus bereits gemergten Branches
  (fix/hubs, fix/hero), nicht aus diesem Merge.

## Smoke-Ausfuehrung (Hinweis)

Port 3000 und 3070 waren von fremden Prozessen belegt (Antwort 401 bzw. fremder Build), der Prod-Start
dieses Worktrees lief auf **3187** (`next start -p 3187`); Messung gegen `http://localhost:3187`.
Playwright-Browser: `chromium-1255/chrome-win64/chrome.exe` (die vom Hermes-venv erwartete
`chromium_headless_shell-1260` fehlt, `PW_CHROMIUM`/Default im Skript gesetzt).
