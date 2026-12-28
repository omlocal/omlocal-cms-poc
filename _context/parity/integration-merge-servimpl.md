# Merge fix/servimpl -> fix/integration

Worktree: `C:/Users/ChristophEhrke/omlocal-cms-poc-integration`
HEAD vor dem Merge: `9bd1670` (Merge fix/featuresmob), gemerged: `eb33f13` (fix/servimpl). Kein Push, kein Deploy.

## Konfliktentscheidungen (7 Dateien)

| Datei | Konflikt | Entscheidung |
|---|---|---|
| `import-all-report.json` | Generiertes Seed-Artefakt (Zeitstempel, Pfade, Blockzahlen je Lane) | **HEAD-Fassung** uebernommen und nach `npm run seed:all` neu erzeugt (44/44, 1380 Bloecke). Kein Merge-Inhalt. |
| `src/app/(frontend)/[[...slug]]/page.tsx` | HEAD = `accordionOpenFirst`-Negativliste, servimpl = `framedCards`/`textSection` | **Beide Props** an `<Blocks>`: Akkordeon-Startzustand je Seite bleibt, `framedCards={pageSlug === 'services'}`, `textSection={pageSlug === 'services/implementierung'}` neu. |
| `src/components/blocks/BlockRenderer.tsx` | 9 Hunks: `accordionOpenFirst` (HEAD) vs. `framedCards`/`textSection` (servimpl), Unit-Cases, Typen | **Alle Props kombiniert** (`accordionOpenFirst`, `framedCards`, `textSection`) in `RenderUnit` und `Blocks`, an allen fuenf RenderUnit-Aufrufen durchgereicht; `case 'textSection'` **zusaetzlich** zu `werteBand`/`teamIntro` (beide erhalten). |
| `src/components/blocks/CardGrid.tsx` | HEAD: `branchen`-Schwelle entfernt (alle Hub-Raster gerahmt, fix/usecases); servimpl: `const branchen = usable.length > 6 \|\| framed` | **Immer gerahmt** (HEAD-Verhalten, sonst verlieren /features/ und /use-cases/ den Rahmen). Prop `framed` bleibt in der API (`void framed`, Doku-Kommentar) und wird von `BlockRenderer` weiter gesetzt. |
| `src/components/blocks/IconBoxGrid.module.css` | HEAD: Branchen-`.inner` 1030 px (fix/branchenmob); servimpl: Checklist-Regeln auch fuer `services/implementierung` | **Beides**: 1030-px-Block bleibt, `.checkItem`-Selektor gilt fuer Branchen **und** `services/implementierung`. |
| `src/components/blocks/InfoBox.tsx` | HEAD: `muted` = nur "Warum OMlocal!?", `vision` (fix/vision); servimpl: `muted` zusaetzlich "Schneller Erfolg" | **Beide**: `light` (Was sind Local Pages), `vision` (Unsere Vision), `muted` = `Warum OMlocal!?` **oder** `Schneller Erfolg`. |
| `src/components/blocks/types.ts` | HEAD: Units `werteBand` + `teamIntro`; servimpl: Unit `textSection` | **Alle drei Units** behalten. |

Automatisch gemergte Dateien mit servimpl-Anteil (ohne Konflikt, geprueft): `Hero.module.css`,
`SplitSection.module.css`, `InfoBox.module.css`, `groupBlocks.ts` (`opts.textSection`), neu
`TextSection.tsx` + `.module.css`. Alle neuen CSS-Regeln sind auf
`main[data-page-slug='services'|'services/implementierung']` gescopet, die `textSection`-Unit
greift nur mit `opts.textSection` (also nur `/services/implementierung/`).

## Zwei Nachbesserungen aus dem Merge ( beide Absichten unvereinbar ohne Fix )

1. **`InfoBox.module.css`**: servimpl setzte `.bandHead { margin-bottom: 20px }` fuer
   `services/implementierung` — die Annahme "kein Gap" gilt in `fix/integration` nicht mehr, weil
   `fix/vision` `.bandInner { gap: 20px }` eingefuehrt hat. Ergebnis waren 40 px Titel->Absatz und
   ein 364-px-Band statt 344. Regel auf `margin-bottom: 0` gesetzt (Abstand kommt aus dem Gap =
   die im Original gemessenen 20 px). Band jetzt 344 (1440) / 819 (390) wie in `fix-servimpl.md`.
2. **`CardGrid.module.css`**: servimpl hat den `/services/`-Hub mobil mit Karten 370x342
   vermessen (Raster 1.618 = 4x342 + 3x30 + 2x80), `fix/usecases` hatte 362 als feste mobile
   Kartenhoehe gesetzt (Original /use-cases/ 2.090 = 5x362 + 4x30 + 2x80). Die 362 gelten weiter
   fuer /use-cases/, /branchen/, /features/; zusaetzlich
   `main[data-page-slug='services'] .branchen .card { height: 342px }` im Mobile-Block, damit der
   Hub seine gemessene Hoehe bekommt (Raster 1.618 mobil).

## Pruefungen

- Konfliktmarker im Baum: **0** (`grep '^<<<<<<< |^>>>>>>> fix/'` ueber src, _context/parity, report-json)
- `npx tsc --noEmit` = **EXIT 0**
- `rm -rf .next/cache && npm run build` = **EXIT 0** (Next 16.3.3, 52/52 Seiten) — zweimal, zuletzt nach den zwei CSS-Nachbesserungen
- `npm run seed:all` -> `IMPORT_ALL_OK`, **44 / 44**, failed 0, 1380 Bloecke (Blockzahlen = HEAD-Stand: heading 400, image 238, iconBoxGrid 82)
- `npm run seed:globals` = EXIT 0, `npm run seed:redirects` = EXIT 0 (5 Redirects)
- Build + Smoke nach dem Seeden wiederholt (Seiten sind SSG), Server `next start -p 3244 -H 127.0.0.1`

## Hoehen-Smoke (Playwright, Chromium 1255, 1440x900 / 390x844)

Skript `_context/parity/smoke_merge_servimpl.py`, Rohwerte `_context/parity/smoke-servimpl-merge.json`,
Screenshots `_context/parity/shots-servimpl-merge/`. "Baseline" = Wert aus
`integration-merge-featuresmob.md` (Stand vor diesem Merge) bzw. Zielwert aus `fix-servimpl.md`.

| Seite | 1440 | Baseline/Ziel 1440 | Δ | 390 | Baseline/Ziel 390 | Δ |
|---|---|---|---|---|---|---|
| `/services/implementierung/` | **5496** | 5494 | **+2** | **9468** | 9517 | **−49** |
| `/services/` | **2404** | 2404 | **0** | **3718** | 3766 | **−48** |
| `/features/local-ads/` | 5249 | 5249 | 0 | 8562 | 8562 | 0 |
| `/use-cases/` | 2398 | 2398 | 0 | 4190 | 4190 | 0 |
| `/branchen/apotheken/` | 8912 | 8912 | 0 | 13132 | 13132 | 0 |
| `/ueber-uns/` | 4761 | 4761 | 0 | 7783 | 7783 | 0 |
| `/` | 9087 | 9087 | 0 | 14734 | 14734 | 0 |
| `/pricing/` | 4605 | 4605 | 0 | 7223 | 7223 | 0 |
| `/services/local-sea/` (Kontrolle) | 4849 | kein Merge-Baseline (fix/services-Stand 4840) | — | 8425 | (8447) | — |

Alle 18 Messungen: genau **1 h1**, **kein horizontaler Overflow**, **0 kaputte Bilder**.

Die beiden Restsummen sind nicht servimpl-bedingt: die mobile Footer-Hoehe liegt seit
`fix/homemobil` bei 1418 statt 1466 (−48) — genau die Differenz beider Mobilwerte gegen die
Zielwerte aus `fix-servimpl.md`. Desktop `/services/implementierung/` +2 = die im Original
gemessene 30-px-Unterkante der Hub-Hero-Zeile vs. 28 in der Nachmessung.

## Struktur-Gegenprobe (servimpl-Merkmale im gemergten Stand)

Skript `_context/parity/servimpl_merge_check.py` (Rohwerte `servimpl-merge-structure.json`) und
`servimpl_band_check.py`.

| Merkmal | Ziel (fix-servimpl.md) | gemessen nach Merge |
|---|---|---|
| Hub-Karten 1440 | 453x342, Bild 280, 1-px-Rahmen #292929, Radius 20, Titel linksbuendig 20/30, gap 30 | **453x342**, Bild 280, `1px solid rgb(41,41,41)`, Radius 20, text-align left, 20 px, gap 30 |
| Hub-Kartenraster 1440 / 390 | 874 / 1618 | **874 / 1618** (mobil Karte 370x342) |
| Hub-Hero | 755-757, Bild 90 % rechtsbuendig (639x427) | **757**, Bild x=791 w=639 h=427, Spalten 710/710 |
| Implementierungs-Hero | 869; H1 x=10 w=599; Bild 741x569 | **869**; H1 x=10 w=599; Bild 741x569 x=689; Spalten 639/781 |
| Splits | 852/568, Padding 60, Gutter 25, Radius 20 | 852px/568px (bzw. 568/852), Bildradius 20, Sektionen 903 (Text rechts) / 588 (Bild links) |
| Textsektion "Umfassender Support" | 634, Padding 140/140, Inhalt 1030 zentriert (x=205) | **634**, padding 140px 0, H2 1030 @ x=205, 2 Icon-Boxen à 94 |
| Dunkles Band | 344 (1440), Typo 32/38.4 + 20/30 | **344 / 819**, Titel 32/38.4, Absatz 20/30 |
| "Schneller Erfolg" | #F6F6F6, schwarzes Kreis-Icon, 314 | **#F6F6F6**, Badge rgb(24,24,24) Radius 50 %, 314 (mobil 623) |
| Aufeinanderfolgende Baender | 20 px Titel->Absatz | 20 px (nach Nachbesserung 1) |

## Reproduktion

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc-integration
npm run build && npm run seed:all && npm run seed:globals && npm run seed:redirects
rm -rf .next/cache && npm run build
npm run start -- -p 3244 -H 127.0.0.1
python _context/parity/smoke_merge_servimpl.py http://127.0.0.1:3244 _context/parity/smoke-servimpl-merge.json --shots
python _context/parity/servimpl_merge_check.py http://127.0.0.1:3244
python _context/parity/servimpl_band_check.py http://127.0.0.1:3244
```
