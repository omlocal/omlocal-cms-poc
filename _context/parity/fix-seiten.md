# Fix Seiten: /terminbuchen/ (Reihenfolge, doppelter Absatz) + /ueber-uns/ (Team-Sektion)

Branch `fix/seiten` (Basis `598b53f`), Worktree `omlocal-cms-poc-seiten`.
Beleg: `omlocal-operativ/_context/parity/visuelle-bewertung-v2.md` (Befunde A.11 / A.2, P2 Nr. 7 und 9).

## Befund 1 — /terminbuchen/: Absatz doppelt, Reihenfolge vertauscht

**Ursache (nicht im Formular, sondern im Import):** Der Hero-Block hat `heading = "Demo-Termin buchen"`
(H1, im Original die kleine rote Zeile) und zusaetzlich `subheading = "Damit wir Dir die bestmoegliche
Loesung …"`. Genau dieser Satz steht im Content aber schon als eigener `richText`-Block (im Original
das text-editor-Widget im Helden-Container). Ergebnis im POC:
`H1 (rot) → Absatz → H2 "Buche jetzt Deinen Demo-Termin" → Absatz` (Absatz zweimal, H1 nicht vor dem
Absatz). `TerminChoice`/`FormSection` waren unbeteiligt — der Warteliste-Intro ist `hidden` bis zur
Auswahl "Weniger als 20 Standorte".

**Fix** (`src/seed/import-all.ts`, `applyHeroOverride`): Ein `hero.subheading` aus `parity-hero.json`
wird nur noch gesetzt, wenn derselbe Text (Tags entfernt, Whitespace normalisiert) nicht bereits als
`richText`-Block der Seite existiert. Sonst bleibt der Hero ohne Sub (Grund steht im Report:
`hero-Block vorhanden, Lead steht schon als richText-Block -> subheading nicht doppelt gesetzt`).

Damit rendert /terminbuchen/: `H1 "Demo-Termin buchen"` → `H2 "Buche jetzt Deinen Demo-Termin"` →
`P "Damit wir Dir die bestmoegliche Loesung …"` — 1:1 wie im Original (`original-snapshot/html/terminbuchen.html`,
orig-Screenshot: rote Zeile → grosse Ueberschrift → Absatz).

**Nebenwirkung (gewollt):** `/kontakt/` hat denselben Fehler (Hero-Sub = "Lass uns wissen, wie wir Dir
helfen koennen …", der Satz steht im Original EINMAL als Absatz nach der Ueberschrift
"Dein Weg zu erfolgreichem Local Marketing"). Auch dort ist der doppelte Absatz jetzt weg.
`coverage.heroSubheadingFromParity`: 25 → 24; nur diese zwei Seiten sind betroffen (`hero.why` im Report).

## Befund 2 — /ueber-uns/: Team-Sektion ohne Portraets, einspaltig, Name doppelt

**Ursache:** Die Elementor-Spalten (Bild-Widget mit figcaption = Name → Divider → Text-Widget Bio)
kommen aus dem HTML-Import als je drei `richText`-Bloecke an: `[Bild-Link, Name-Zeile, Bio]`.
Folgen: der Name steht als eigene Zeile **und** nochmal fett am Bio-Anfang; die Portraets sind
`<img>`-Hotlinks auf `omlocal.de/...-150x150.jpg` (laden im POC nicht); alles steht einspaltig
untereinander.

**Fix (ohne neuen Payload-Blocktyp, nur `src/seed/**` + `src/components/blocks/**`):**
1. `src/seed/import-all.ts`, `normalizeTeamSection()` (laeuft vor dem Medien-Import):
   erkennt die Tripel `[richText mit genau einem Bild, richText Name, richText Bio der mit "<Name>," beginnt]`,
   ab zwei direkt aufeinanderfolgenden Mitgliedern, und baut sie um auf
   - `image { externalUrl: Vollbild-URL, alt = caption = Name }` → der Medien-Import holt daraus die
     vorhandenen Media-Docs 19/20 (`thorsten_loth.jpg`, `christoph_ehrke.jpg`, gleiche Dateien wie in
     `data/media`) und setzt die Relation;
   - `richText` Bio mit entferntem fuehrenden, fetten Namen (der Name steht jetzt EINMAL, als Caption).
2. `src/components/blocks/groupBlocks.ts`: neue Einheit `kind: 'team'` fuer die Folge
   `[image mit caption, richText] x >= 2` (einzelne Bild+Text-Paare bleiben normale Bloecke).
3. `src/components/blocks/Team.tsx` + `Team.module.css` (neu), `BlockRenderer.tsx`: zweispaltiges
   Grid (2 × 720 px bei 1440, volle Breite wie das Original-`e-con-full`), dunkle Trennlinie 3 px
   exakt in der Mitte, rundes Portrait 150 × 150 (`object-fit: cover`), Name 20 px zentriert,
   rote Linie 272 × 3 px, Bio 18/28 linksbuendig; Sektions-Padding 56/60 px. Mobil: einspaltig mit
   grauer Trennlinie statt der vertikalen.
   Masse aus dem Original-Screenshot gemessen (Portrait 278–427 px, Linie 216–489 px, Divider x = 720,
   Sektion y 810–1455).

Der separate weisse Text-Band weiter unten ("Unser Team – Deine Experten im lokalen Online-Marketing",
"Gemeinsam fuer Deinen Erfolg") bleibt unberuehrt — das ist im Original eine eigene, bildlose Sektion.

## Verifikation

| Schritt | Ergebnis |
| --- | --- |
| `npx tsc --noEmit` | Exit 0 |
| `npm run build` | Exit 0 |
| `npm run seed:all` | 44/44 importiert, 0 failed (`import-all-report.json`: `pagesImported: 44`, `failed: 0`) |
| `next start -p 3066` + Playwright (`scripts/verify-fix-seiten.py`) | 1440 + 390, siehe unten |

Playwright-Messung (`_context/parity/verify-fix-seiten.json`):

**/terminbuchen/** (1440 und 390 identisch)
- Reihenfolge: `H1 "Demo-Termin buchen"` → `H2 "Buche jetzt Deinen Demo-Termin"` → `P "Damit wir Dir …"` → `H3 "Termin buchen"`
- `h1BeforeIntro: true`, Einleitungssatz sichtbar **1×** (`introVisible: 1`, `introAll: 1`)

**/ueber-uns/**
- Desktop 1440: `display: grid`, `grid-template-columns: 720px 720px`, Mitglieder bei x = 0 und x = 720,
  gleiche Oberkante (772) → zweispaltig; Trennlinie dadurch bei x = 720
- Mobil 390: eine Spalte (370 px), Mitglieder untereinander
- Portraets: 2 Bilder, `src = /api/media/file/thorsten_loth.jpg` bzw. `christoph_ehrke.jpg`,
  `complete: true`, `naturalWidth: 1124`, gerendert 150 × 150 (rund)
- Name: im Team-Bereich je **1×** (`teamNameCounts: {thorsten: 1, christoph: 1}`, pro Mitglied 1),
  kein fettes Name-Praefix mehr in der Bio (`bioBoldLead: false`)
  (Seitenweit bleibt der Name 4× — Hero, zwei Werte-Boxen, Team: unveraendert gegenueber vorher)

Screenshots (`_context/parity/shots/`): `desktop-terminbuchen.png`, `mobile-terminbuchen.png`,
`desktop-ueber-uns.png`, `mobile-ueber-uns.png` plus Ausschnitte `*-hero-crop.png` / `*-team-crop.png`.

## Geaenderte Dateien

- `src/seed/import-all.ts` — Text-Helfer, Team-Normalisierung, Hero-Lead-Dedupe, Report-Feld `team`
- `src/components/blocks/types.ts` — `TeamMemberT`, Unit-Variante `team`
- `src/components/blocks/groupBlocks.ts` — Erkennung der Team-Sektion
- `src/components/blocks/Team.tsx`, `src/components/blocks/Team.module.css` — neu
- `src/components/blocks/BlockRenderer.tsx` — `case 'team'`
- `scripts/verify-fix-seiten.py` — Verifikationsskript (Playwright, 1440 + 390)
- `import-all-report.json`, `_context/parity/verify-fix-seiten.json`, `_context/parity/shots/*` — Belege

Nicht angefasst: `src/app/(frontend)/[[...slug]]/page.tsx`, `src/components/forms/**` (dort lag
kein Fehler), `src/blocks/**` (kein Schema-Wechsel).
