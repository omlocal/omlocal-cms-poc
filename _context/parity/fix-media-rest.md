# Fix Medien-Vollstaendigkeit (fix/media-rest)

Basis: `17a9da2` (Media-Import-Commit). Ziel: alle Bilder, die noch als externe URL
ueber imgproxy liefen, zusaetzlich in der Payload-Media-Collection haben und bevorzugt
same-origin `/api/media/file/...` rendern; `externalUrl` bleibt Fallback.

## 1. Bestandsaufnahme (vor dem Fix)

Die 242 Block-Bilder (`image`/`hero`/`testimonial.avatar`) waren durch `17a9da2`
bereits auf Media umgestellt (75 Media-Docs). Uebrig geblieben waren:

| Quelle | Umfang | Status vorher |
| --- | --- | --- |
| `logoStrip.logos[].externalUrl` | 204 Zeilen auf 34 Seiten, 6 distinct URLs | nur extern, kein Media-Feld im Schema → imgproxy |
| Header-/Footer-Logo (`header.logo`, `footer.logo`) | 2 Globals | `logo_id = NULL` → Fallback `HEADER_LOGO_URL` (SVG) ueber imgproxy |
| `richText`-Bildknoten | 0 | — |
| `image`/`hero`/`testimonial`-Bloecke | 242 | bereits Media (`converted` 0) |

Die 6 Logo-URLs: `ref1.png`, `ref2.png`, `ref3.png`, `ref4.png`, `ref6.png`, `CA_logo.png`
(alle `https://omlocal.de/wp-content/uploads/...`). Geprueft mit
`scripts/survey-media.mjs` (`data/media/survey-media.json`; vor dem Fix alle `MISSING`,
danach alle `HAS_MEDIA(sourceUrl)`).

## 2. Aenderungen

- `src/blocks/index.ts`: `logoStrip.logos[]` bekommt `media` (upload → media).
- `src/payload-types.ts`, `src/components/blocks/types.ts`: Typen fuer `logo.media`.
- `src/seed/media-import.ts`:
  - `collectBlockImageRefs` sammelt jetzt auch `logoStrip.logos[].externalUrl` (mit `alt`).
  - `applyBlockMedia` setzt `logo.media` (Zaehler `logoConverted`).
  - Dedupe bleibt per Quell-URL (Map) + `canonicalFilename`/`sourceUrl`-Lookup → keine
    doppelten Media-Docs; idempotent ueber `filename` und `sourceUrl`.
- `src/seed/import-media.ts`:
  - importiert zusaetzlich `HEADER_LOGO_URL` (Bestands-SVG) als Media-Doc;
  - setzt `header.logo` und `footer.logo` auf dieses Doc (nur wenn leer);
  - Report enthaelt `blocks.logoConverted` und `globals.{header,footer}`.
- `src/components/blocks/LogoStrip.tsx`: `resolveImage(logo.media, logo.externalUrl)` →
  Media hat Vorrang (`<img src="/api/media/file/...">`, width/height aus dem Media-Doc),
  imgproxy-Pfad (`/unsafe/plain` bzw. srcSet) nur noch Fallback ohne Media-Relation.
- `src/components/layout/logo.ts`: unveraendert; `resolveLogo` nimmt bereits `global.logo`
  (Media) vor dem externen Fallback. Durch die gesetzten Globals rendert Header+Footer
  jetzt `/api/media/file/omlocal-logo-weisst.svg`.
- Lokaler Quell-Cache ergaenzt (`data/media/`): `ref1/2/3/4/6.png`, `CA_logo.png`,
  `omlocal-logo-weisst.svg` (aus dem WP-Mediathek-Spiegel, damit der Import offline laeuft).
- Hilfsskripte: `scripts/survey-media.mjs` (Bestand), `scripts/crawl-imgproxy.mjs`
  (alle Routen aus sitemap.xml), `scripts/verify-media-rest.py` (Playwright 1440).

## 3. Import gegen lokale DB (`omlocal-cms.db`)

Erster Lauf (Schema-Push inklusive, `npx tsx src/seed/import-media.ts`):

```
pages 44, distinctUrls 104
mediaCreated 7, mediaExists 98, mediaFailed 0, sources { mirror: 7 }
blocks: imageBlocks 242, converted 0, heroConverted 0, avatarConverted 0,
        logoConverted 204, pagesUpdated 34
globals: header { logoSet: true, logoId: 82 }, footer { logoSet: true, logoId: 82 }
IMPORT_MEDIA_OK
```

Media-Docs gesamt danach: **82** (75 vorher + 7 neu: 6 Logos + Logo-SVG).
Zweiter Lauf (`PAYLOAD_DB_PUSH=false npx tsx src/seed/import-media.ts`):
`mediaCreated 0, logoConverted 0, pagesUpdated 0` → idempotent.
Hinweis: ein zweiter Lauf ohne `PAYLOAD_DB_PUSH=false` scheitert am bekannten
SQLite-Drizzle-Push-Fehler „index ..._order_idx already exists" (README §9); die
Datenbank ist danach konsistent (Spalte `media_id`, Index `..._media_idx` vorhanden,
204/204 Zeilen gefuellt).

## 4. Build + Gegenprobe

`npm run build` → **EXIT 0** (50/50 Static Pages, TypeScript ok).

`next start` auf :3233, Playwright 1440×900 (voller Scroll, damit Lazy-Bilder laden),
`scripts/verify-media-rest.py` → `data/media/verify-media-rest.json`:

| Route | HTTP | `<img>` | Media | imgproxy | kaputt | imgproxy-Requests |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 200 | 33 | 33 | 0 | 0 | 0 |
| `/branchen/` | 200 | 20 | 20 | 0 | 0 | 0 |
| `/features/local-ads/` | 200 | 12 | 12 | 0 | 0 | 0 |
| `/terminbuchen/` | 200 | 2 | 2 | 0 | 0 | 0 |
| `/use-cases/local-recruiting/` (logoStrip) | 200 | 12 | 12 | 0 | 0 | 0 |

- Alle `naturalWidth > 0`, keine fehlgeschlagenen Requests, keine Console-Errors.
- 10 direkte `/api/media/file/...`-Downloads parallel: 10/10 HTTP 200, Bytes > 0
  (image/png, image/jpeg). Kein imgproxy beteiligt.
- Vollcrawl aller 41 Routen aus `sitemap.xml` (`scripts/crawl-imgproxy.mjs`,
  `data/media/crawl-imgproxy.json`): **559 `<img>`, 0 imgproxy-Attribute**, 0 Non-200.

Bewusst extern geblieben: nichts. Der imgproxy-Fallback bleibt im Code
(`BlockImage`, `LogoStrip`, `resolveLogo`) fuer Bloecke ohne Media-Relation und bei
`IMGPROXY_DISABLED`/fehlender Base.
