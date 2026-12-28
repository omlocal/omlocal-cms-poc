# Merge fix/featuresmob -> fix/integration

Worktree: `C:/Users/ChristophEhrke/omlocal-cms-poc-integration`
HEAD vor dem Merge: `d6f2bce` (Merge fix/usecases), gemerged: `f1f839e` (fix/featuresmob).
Kein Push, kein Deploy.

## Konfliktentscheidungen (5 Dateien)

| Datei | Konflikt | Entscheidung |
|---|---|---|
| `src/app/(frontend)/[[...slug]]/page.tsx` | 1 Hunk: HEAD = `accordionOpenFirst` als Negativliste der 3 Use-Cases-Detailseiten; featuresmob = `pageSlug !== 'features/reputation-management'` | **Beide Bedingungen in einer Liste** (`!['use-cases/customer-service','use-cases/filial-marketing','use-cases/news-angebotskommunikation','features/reputation-management'].includes(pageSlug)`). Damit startet /features/reputation-management/ ohne offenen Eintrag, alle anderen Feature-Seiten mit Eintrag 1 offen, Use-Cases wie bisher. |
| `src/app/(frontend)/globals.css` | 2 Hunks (grosse Insertion am Dateiende): HEAD = Startseiten-Mobilblock, Branchen-Regeln (74 px), Use-Cases-Block (Logo-Leiste, 140/140 + 1030 px zentriert); featuresmob = kompletter Feature-Block (InfoBox 32/38.4 + 20/30, Icon-Box-Listen, `cards`->Liste, „Wie OMlocal\" 140/140 + 1030er Spalte, Akkordeon-Sektion, Desktop-Spalten 543/827) | **Beide behalten, in Reihenfolge HEAD-Block (unveraendert, inkl. Use-Cases-Klammer korrekt geschlossen) -> Feature-Block (1:1 aus `f1f839e`)**. Feature-Regeln sind komplett auf `main[data-page-type='features']` gescopet, Use-Cases/Branchen/Start-Regeln auf `data-page-slug`/`data-page-type`, keine Ueberschneidung. Klammerbilanz 106/106. |
| `src/components/blocks/Accordion.tsx` | 2 Hunks: Prop-Name `openFirst` (HEAD) vs. `defaultOpenFirst` (featuresmob), JSDoc | **Ein Name: `openFirst`** (HEAD, Default `true`), JSDoc beider Seiten zusammengefuehrt. Inhaltliche Aenderung von featuresmob war nur das Durchreichen — im Namen bereits abgebildet. |
| `src/components/blocks/SplitSection.tsx` | 3 Hunks: `processBand` (fix/services) vs. `defaultOpenFirst`, Prop-Doku | **Beide Props** (`processBand = false`, `accordionOpenFirst = true`), Aufruf `<Accordion openFirst={accordionOpenFirst} />`. Zusaetzlich den beim Auto-Merge doppelt vorhandenen JSX-Prop `accordionOpenFirst` an `<ContentBlock>` entfernt. |
| `src/components/blocks/BlockRenderer.tsx` | 6 Hunks: Default-Prop `accordionOpenFirst = true` (HEAD) vs. ohne Default, doppelte Typzeile, `processBand`, Accorderon-Prop-Durchreichung, JSDoc | **HEAD-Verhalten (Default `true`) + featuresmob-Doku**: `openFirst` an beiden `<Accordion>`-Stellen, `processBand` weiter durchgereicht, doppelte Typ-/JSX-Props entfernt (sonst TS2300/TS17001). |

Automatisch gemergte Dateien mit featuresmob-Anteil (ohne Konflikt): keine weiteren Code-Dateien —
die Branch-Aenderungen lagen genau in diesen fuenf Dateien.

## Pruefungen

- `grep '^<<<<<<< '` (Baum ohne node_modules/.next/.git) = **0**
- `npx tsc --noEmit` = **EXIT 0**
- `rm -rf .next/cache && npm run build` = **EXIT 0** (Next 16.3.3, 52/52 Seiten)
- `npm run seed:all` -> `IMPORT_ALL_OK`, **pagesImported 44 / 44**, created 0, updated 44, failed 0
- `npm run seed:globals` = EXIT 0, `npm run seed:redirects` = EXIT 0 (5 Redirects)

## Hoehen-Smoke (Playwright, Chromium 1255, 1440x900 / 390x844)

Skript: `_context/parity/smoke-merge-featuresmob.py` (Rohwerte: `_context/parity/smoke-merge-featuresmob.json`),
Server `next start -p 3191 -H 127.0.0.1`.

| Seite | 1440 | Orig 1440 | Δ | 390 | Orig 390 | Δ | h1 | Overflow | kaputte Bilder | Akkordeon offen |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 9087 | — | — | 14734 | — | — | 1/1 | 0 | 0 | — |
| `/branchen/apotheken/` | 8912 | 8926 | −14 | 13132 | 13173 | −41 | 1/1 | 0 | 0 | — |
| `/features/local-ads/` | 5249 | 5245 | **+4** | 8562 | 8676 | **−114** | 1/1 | 0 | 0 | 1/5 |
| `/features/reputation-management/` | 5241 | 5213 | **+28** | 8526 | 8561 | **−35** | 1/1 | 0 | 0 | **0/5** |
| `/use-cases/` | 2398 | 2419 | −21 | 4190 | 4213 | −23 | 1/1 | 0 | 0 | — |
| `/use-cases/brand-management/` | 4902 | 4866 | +36 | 8663 | 8729 | −66 | 1/1 | 0 | 0 | 1/5 |
| `/ueber-uns/` | 4761 | 4778 | −17 | 7783 | 7844 | −61 | 1/1 | 0 | 0 | — |
| `/pricing/` | 4605 | — | — | 7223 | — | — | 1/1 | 0 | 0 | — |

Alle 16 Messungen: genau 1 `h1`, 0 horizontaler Overflow, 0 kaputte Bilder.

Zusatzcheck Akkordeon-Startzustand ueber alle 12 Detailseiten (`_context/parity/accordion_state_check.py`):
`/features/reputation-management/` 0/5 offen (1440 + 390), uebrige 6 Feature-Seiten je 1 offen;
`/use-cases/customer-service|filial-marketing|news-angebotskommunikation/` 0 offen,
`brand-management` + `local-recruiting` 1 offen — wie im Original.

Nicht-Feature-Seiten sind gegenueber dem Stand vor diesem Merge **unveraendert**
(`/` 9087/14734, apotheken 8912/13132, use-cases 2398/4190, ueber-uns 4761/7783, pricing 4605/7223 =
Werte aus `integration-merge-usecases.md`).

### Einordnung der Feature-Deltas (keine Merge-Regression)

Sektionsvergleich `/features/local-ads/` + `/features/reputation-management/` gegen die
featuresmob-Baseline (`_context/parity/featuresmob/poc_measure.json`, Skript
`featuresmob/section_compare_integration.py`): die Feature-Sektionen sind hoehengleich
(local-ads 1440: Split 624, Icon-Box-Liste 431, CTA 720 — identisch; Abweichungen nur):

| Ursache | Δ 1440 | Δ 390 | Herkunft |
|---|---|---|---|
| Logo-Leiste 298 -> 300 | +2 | — | bereits gemergt (fix/hubs) |
| InfoBox-Band 378 -> 374 / 729 -> 726 | −4 | −3 | bereits gemergt (InfoBox-Band, `fix/vision`) |
| Split „Bedeutung/Warum\" 878 -> 875 / 1756 -> 1754 | −3 | −2 | bereits gemergt (Split-Feinschliff) |
| 20-px-Abstand InfoBox -> Folge-Sektion entfaellt (je InfoBox-Band) | −20 | −20 (−40 bei 2 Baendern) | bereits gemergt; Original hat dort 0 px (Restposten §5 in `fix-featuresmob.md`) |
| Footer mobil 1466 -> 1418 | — | −48 | `fix/homemobil` (Original 1441 mobil) |

Summe local-ads: −25 (1440) / −73 (390) gegen die featuresmob-Eigenmessung (5274 / 8635) = gemessen
5249 / 8562. Reputation analog −46 / −96 (dort zwei InfoBox-Baender). Alle Posten schieben in
Richtung Original; die verbleibende Differenz zu orig (local-ads mobil −114, reputation mobil −35)
ist die bekannte Hero-/Footer-Restdifferenz aus fix/globalmasse + fix/homemobil, nicht Teil dieses Merges.

## Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-integration
npm run build && npm run seed:all && npm run seed:globals && npm run seed:redirects
npm run start -- -p 3191 -H 127.0.0.1
python _context/parity/smoke-merge-featuresmob.py http://127.0.0.1:3191 _context/parity/smoke-merge-featuresmob.json
python _context/parity/accordion_state_check.py http://127.0.0.1:3191
python _context/parity/featuresmob/section_compare_integration.py http://127.0.0.1:3191
```
