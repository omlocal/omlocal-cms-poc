# OMlocal! – Payload CMS 3 POC (lokal, SQLite)

**Zweck:** Belegen, dass Payload CMS 3 den Elementor-Bestand von omlocal.de als Seitenmodell mit
Blocks abbilden und per REST **und** MCP bedienbar ist – ohne WordPress, ohne Docker, lokal auf
diesem Windows-Host.

**Stand:** 2026-12-28 · Ordner `C:\Users\ChristophEhrke\omlocal-cms-poc` · keine Live-Systeme,
kein Deploy, kein git push. Alle Schreibzugriffe fanden nur in diesem Ordner und nur gegen
`http://localhost:3000` statt.

**Beweis-Log:** [`poc-beweis.txt`](poc-beweis.txt) (erzeugt von `scripts/proof.sh`).

---

## 1. Ergebnis auf einen Blick

| Punkt | Status | Beleg |
|---|---|---|
| Payload 3 App läuft (Next.js 16.3.3, Turbopack, SQLite-Datei) | ✅ | `dev-server.log`, `GET /api/pages` 200 |
| Collections `pages` (Blocks), `media`, `redirects`, `users` | ✅ | `src/collections/*` |
| Globals `header`, `footer`, `settings` | ✅ | `GET /api/globals/...` 200 in `poc-beweis.txt` §6 |
| SEO-Felder an `pages` (title, description, ogImage, noindex, canonical) | ✅ | §3/§4 in `poc-beweis.txt` |
| 10 Blocks aus der Komponenten-Bibliothek | ✅ | `src/blocks/index.ts` |
| Offizielles MCP-Plugin aktiv (`@payloadcms/plugin-mcp` 3.90.0) | ✅ | §8 in `poc-beweis.txt` (8 Tools, `tools/call` find + create) |
| 3 Seiten aus `website/content/` geseedet | ✅ | §1 in `poc-beweis.txt` (3 Docs) |
| Schreiben per REST mit Login-Token | ✅ | §3 POST 201, §5 PATCH 200 |
| Schreiben ohne Token abgelehnt | ✅ | §2 POST 403 |
| Server nach dem Beweis gestoppt | ✅ | Port `[::1]:3000` danach nicht erreichbar |

---

## 2. Startbefehle

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc

npm install            # 816 MB node_modules, ca. 3 Min (nur einmal)
npm run seed           # Admin + 3 Seiten + 7 Redirects + Globals + Hero-Bild-Upload
npm run dev            # Next.js dev auf Port 3000 -> http://localhost:3000

# zweites Terminal (nur wenn der Server läuft):
bash scripts/proof.sh  # schreibt poc-beweis.txt neu (wiederholbar)
```

Weitere Skripte:

| Befehl | Wirkung |
|---|---|
| `npm run seed` | idempotent: ersetzt Seiten/Redirects per Slug, legt Admin nur an, wenn keiner existiert |
| `npm run seed:all` | importiert **alle 44** zu übernehmenden Seiten aus `data/ist-aufnahme.json` + `data/wp-pages-raw.json` (Elementor-HTML → Blocks, SEO aus `meta`), Upsert per Slug, schreibt `import-all-report.json` |
| `npx tsx src/seed/mcp-key.ts` | legt MCP-API-Key an, schreibt Klartext nach `.mcp-key.local` (nicht committen) |
| `npm run generate:types` | `src/payload-types.ts` neu erzeugen |
| `npm run generate:importmap` | Admin-ImportMap neu erzeugen (nach Änderungen an Admin-Komponenten) |
| `npm run build && npm start` | Produktionsbuild (nicht Teil des Beweises) |

**Port:** 3000 (überschreibbar: `PORT=3001 npm run dev`, dann `BASE=http://localhost:3001 bash scripts/proof.sh`).
Achtung auf diesem Host: `127.0.0.1:3000` ist bereits von einem fremden Hermes-Prozess belegt
(WhatsApp-Bridge). Next bindet deshalb `[::1]:3000`; `http://localhost:3000` funktioniert, weil
`localhost` zuerst auf IPv6 auflöst. Bei Problemen Port wechseln.

**Datenbank:** SQLite-Datei `omlocal-cms.db` im Projektordner (`@payloadcms/db-sqlite`, libsql-Client,
kein Docker, kein Postgres). Schema wird im Dev-Modus per `push` angelegt.

**`.env`** (liegt lokal, ist in `.gitignore`):

```
DATABASE_URI=file:./omlocal-cms.db
PAYLOAD_SECRET=local-dev-only-secret-not-for-production
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
```

---

## 3. Admin-Login (nur lokale Dev-Credentials)

| | |
|---|---|
| Admin-URL | http://localhost:3000/admin |
| E-Mail | `admin@omlocal-poc.test` |
| Passwort | `PocAdmin!2026` |
| Override | `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` vor `npm run seed` setzen |

Diese Zugangsdaten sind **nur** für den lokalen POC gedacht, es gibt keine Secrets im Repo.
Der MCP-API-Key liegt im Klartext in `.mcp-key.local` (gitignored) und wird von Payload
verschlüsselt in der Collection `payload-mcp-api-keys` gespeichert.

---

## 4. Datenmodell

### Collections (`src/collections/`)

| Collection | Felder | Zugriff (POC) |
|---|---|---|
| `pages` | `title`, `slug` (unique, Pfad ohne Slash), `parentPath`, `wpId`, `blocks` (10 Blocktypen), `seo{title, description, ogImage→media, noindex, canonical}` | read öffentlich, write nur angemeldet |
| `media` | Upload mit `alt`, `caption`, `sourceUrl`; Focal Point; Größen `thumbnail` 480×320, `card` 1024×819, `hero` 2048 | read öffentlich, write nur angemeldet |
| `redirects` | `from` (unique), `to` (Pflicht außer Status 410), `status` 301/302/410, `note` | read öffentlich, write nur angemeldet |
| `users` | Auth (E-Mail + Passwort), `name`, `role` (admin/editor/agent) | nur angemeldet |
| `payload-mcp-api-keys` | vom MCP-Plugin erzeugt: `user`, `label`, `apiKey`, Capability-Checkboxen je Collection/Global | Plugin-Default (Eigentümer-Rechte) |

### Globals (`src/globals/`)

| Global | Inhalt |
|---|---|
| `header` | Logo, Logo-Breite (165 px), Hauptnavigation (Label + URL), CTA „Kontakt“ |
| `footer` | Logo, Link-Spalten, Rechtstext |
| `settings` | Site-Name/URL, Default-Meta, Marken-Tokens aus `design-system.md` (#E50812, #292929, #F6F6F6, Hanken Grotesk, Radius, 1420 px) |

### Blocks (`src/blocks/index.ts`)

| Block | Elementor-Entsprechung | Felder (Kurzform) |
|---|---|---|
| `hero` | `premium-addon-dual-header` (nur Startseite) | heading, subheading, ctas[], image→media, variant home/page |
| `heading` | `heading.default` | text, level h1–h4 |
| `richText` | `text-editor.default` | content (Lexical) |
| `image` | `image.default` | image→media, externalUrl (POC-Notnagel), alt, caption |
| `iconBoxGrid` | `icon-box.default` | title, intro, columns 2/3/4, items[{icon, title, text, linkLabel, linkUrl}] |
| `button` | `button.default` | label, url, variant primary/secondary |
| `ctaBanner` | `call-to-action.default` | title, text, buttonLabel, buttonUrl, background dark/light |
| `accordion` | `accordion.default` | title, intro, items[{title, content}] |
| `priceTable` | `price-table.default` | heading, price, period, features[], button, highlighted |
| `testimonial` | `premium-addon-testimonials` | quote, name, role, avatar→media |

Nicht als Block modelliert (bewusst, siehe Abschnitt 7): `html.default` (Custom-Embed),
`loop-grid.post` (ListingGrid), `form.default`, `divider`, `icon`, `template.default`
(→ Globals + Blöcke).

---

## 5. Seed-Inhalt

Quelle: `C:/Users/ChristophEhrke/omlocal-operativ/website/content/*.md` (WP-REST-Text-Export),
Konverter `src/seed/markdown.ts`, Lauf `src/seed/seed.ts`.

| Slug | Quelle | Blöcke | Verteilung |
|---|---|---|---|
| `startseite` | `startseite.md` | 61 | hero 1, heading 18, richText 25, image 6, button 7, testimonial 3, ctaBanner 1 |
| `features/storefinder` | `storefinder.md` | 17 | heading 4, richText 3, image 6, button 1, accordion 2, iconBoxGrid 1 |
| `branchen/apotheken` | `apotheken.md` | 14 | heading 3, richText 2, image 6, button 1, accordion 2 |

Konvertierungsregeln (heuristisch, im Kopf von `src/seed/markdown.ts` dokumentiert):
H1 → hero; H2 → Sektions-Wrapper; H3/H4 → heading; `**Lead**`+Absatz → Icon-Box-Item;
Zitat+Bild+H3+H4 → testimonial; `![..](..)` → image (externalUrl); `[Label](/pfad)` → button;
übrige Absätze/Listen → richText; H2 mit ≥2 H3-Unterabschnitten → accordion;
H2 mit ≥2 `**Lead**`-Items → iconBoxGrid.

Die 10 Blöcke decken die 44 übernommenen Seiten mit 1.138 Blöcken ab; Lücken (iconList, embed, form, listingGrid,
Referenz-Logos, Preis-Logik) sind in `../omlocal-operativ/website/payload-import.md` aufgeführt.

Zusätzlich:
- 1 Media-Doc: Hero-Bild `2024_OMlocal_Website_Hero_v3-1024x619.png` per öffentlichem GET von
  omlocal.de geladen, in `media/` abgelegt, 3 Größen generiert, im `hero`-Block der Startseite verlinkt.
- 7 Redirects aus der Redirect-Matrix (`migration-plan.md` 3b): 4× 410 (Test-/Druckseiten),
  3× 301 (`/terminbuchen`, `/features/storefinder`, `/terminbuchen-omlocal/`).
- Globals `header` (Nav-Labels aus `design-system.md`: Features, Use cases, Branchen, Services,
  Pricing, Über uns + CTA Kontakt), `footer`, `settings`.
- `ctaBanner` auf der Startseite ist ein Beispielblock mit IST-Text („Jetzt Demo-Termin buchen“),
  kein neu erfundener Text.

---

## 6. REST- und MCP-Bedienung

REST (automatisch für alle Collections/Globals, in `poc-beweis.txt` belegt):

```bash
curl "http://localhost:3000/api/pages?limit=10&depth=0"                  # lesen, öffentlich
curl -X POST http://localhost:3000/api/users/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@omlocal-poc.test","password":"PocAdmin!2026"}'      # -> token
curl -X POST http://localhost:3000/api/pages \
  -H "Authorization: JWT <token>" -H 'Content-Type: application/json' \
  -d @scripts/payload-new-page.json                                       # -> 201
curl "http://localhost:3000/api/globals/header"
curl "http://localhost:3000/api/redirects?limit=20"
```

MCP (Plugin `@payloadcms/plugin-mcp` 3.90.0, Endpoint `POST /api/mcp`, JSON-RPC 2.0, SSE-Antwort,
Bearer-API-Key):

```bash
KEY=$(cat .mcp-key.local)
curl -s -X POST http://localhost:3000/api/mcp \
  -H "Authorization: Bearer $KEY" -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":"1","method":"tools/list","params":{}}'
```

Konfiguriert in `src/payload.config.ts`: `pages` (find/create/update), `media` (find/create/update),
`redirects` (find/create/update), Globals `header`/`footer`/`settings` (find/update) – `delete` ist
überall aus. Ergebnis: 8 Tools
`createPages, updatePages, findPages, findMedia, findRedirects, findHeader, findFooter, findSettings`.
Ohne Key antwortet der Endpoint mit 401. Der Key wird zusätzlich über die Payload-Access-Regeln
des zugehörigen Nutzers geprüft (Agent erbt Nutzerrechte).

**Stolperstein:** Das `select`-Argument der MCP-Tools erwartet einen **JSON-String**
(`"{\"title\":true}"`), kein Objekt – sonst `Input validation error`.

GraphQL (`/api/graphql`, `/api/graphql-playground`) ist aus dem Template vorhanden, aber nicht getestet.

---

## 7. Was abgedeckt ist / was nicht

**Abgedeckt**

- Seitenmodell mit frei kombinierbaren, sortierbaren Blocks (Elementor-Sections-Ersatz), 10 Blocktypen.
- SEO-Felder pro Seite als Group (title, description, ogImage, noindex, canonical).
- Media-Uploads mit Alt-Text, Focal Point, 3 Bildgrößen.
- Redirects als Collection (Datenmodell + API).
- Header/Footer/Settings als Globals.
- Auth (Login, JWT, Sessions), Zugriffsschutz: öffentliches Lesen, Schreiben nur angemeldet.
- REST vollständig, MCP mit API-Key und Tool-Rechten pro Collection.
- Seitenanlage per Skript (Seed) **und** per REST **und** per MCP.

**Nicht abgedeckt (bewusst offen)**

| Thema | Status | Nötig für Produktion |
|---|---|---|
| Frontend/Rendering | ❌ kein Frontend-Route-Group; `/` liefert 404. Nur `/admin` und `/api/*` | Next.js-Frontend, das `pages.blocks` rendert |
| Form-Builder | ❌ Plugin nicht installiert; die 3 Formularseiten (`/kontakt/`, `/terminbuchen/`, `/test-formular/`) sind nicht migriert | `@payloadcms/plugin-form-builder`, Mail-Adapter, Captcha/reCAPTCHA, Consent |
| Redirects ausliefern | ⚠️ Collection + 7 Einträge vorhanden, aber **kein** Enforcement: kein Redirect-Plugin, keine Middleware, kein next.config-Redirect, kein Frontend | Redirect-Plugin oder Middleware + Import der 386 WP-Regeln |
| i18n / Lokalisierung | ❌ nicht aktiviert (eine Sprache, keine `localization`-Config, keine `locale`-Felder) | `localization` in der Config, falls je mehrsprachig |
| Versionierung/Drafts/Preview | ❌ kein `versions`, kein Autosave, kein Live-Preview | `versions: { drafts: true }` + Preview-URL |
| Rollen/Rechte | ⚠️ Feld `role` existiert, wird aber nicht ausgewertet; jeder angemeldete Nutzer darf schreiben | Access-Control-Funktionen je Rolle, API-Keys pro Agent |
| Medien-Migration | ⚠️ 1 von 121 Dateien; Bild-Blöcke der Seed-Seiten nutzen `externalUrl` statt Upload | Medien-Pipeline (WebP, alt-Texte, 121 Dateien) |
| `priceTable` | ⚠️ im Schema, in keiner Seed-Seite (nur `/pricing-rechner/` hat Preistabellen) | Beim Import von `/pricing-rechner/` befüllen |
| SEO-Ausgabe | ⚠️ nur Felder; keine Sitemap, robots, JSON-LD, OG-Tags | SEO-Plugin + Frontend-Metadaten |
| Suche, Nested Docs, Live-Preview, Jobs/Queue | ❌ nicht installiert | je nach Bedarf |
| Tests | ⚠️ nur der Beweis-Lauf `scripts/proof.sh`, keine Unit-/E2E-Tests | Test-Suite vor Migration |
| Mail | ⚠️ kein Adapter (Payload schreibt Mails in die Konsole, Warnung im Log) | SMTP-/Resend-Adapter für Passwort-Reset/Formulare |

---

## 8. Dauer des Setups (gemessen, Uhrzeiten 2026-12-28)

| Schritt | Zeit | Dauer |
|---|---|---|
| Kompatibilitätsrecherche (Node 20.9 vs. Payload-Versionen, sharp) | 11:00–11:11 | ca. 11 Min |
| Ordner + Template-Dateien (Scaffold von Hand statt `create-payload-app`, weil der CLI keine nicht-interaktiven DB-Flags hat) | 11:11:34 | 1 Min |
| `npm install` | 11:11:36 → 11:14:31 | 2:55 Min (816 MB `node_modules`) |
| Config, Collections, Blocks, Globals, Seed-Konverter, MCP-Key-Skript | 11:12 → 11:16 | ca. 4 Min |
| `npm run seed` (3 Seiten, 92 Blöcke, 7 Redirects, Hero-Upload) | 11:15:15 | 20 s |
| MCP-Key + `tools/list`/`tools/call`-Test | 11:16:49 | 1 Min |
| Beweis-Lauf `scripts/proof.sh` inkl. kurzer Fehlersuche (curl-Globbing, leerer `id`-Guard) | 11:18:05 | ca. 2 Min |
| **Summe von leerem Ordner bis `poc-beweis.txt`** | 11:11:34 → 11:18:05 | **ca. 6,5 Min** |
| **Summe inkl. Vorrecherche** | | **ca. 18 Min** |

---

## 9. Offene Fehler / Stolpersteine

**Offen (nicht blockierend für den POC):**

1. **Node-Version:** Der Host hat Node v20.9.0. Aktuelles Payload (3.97.0) verlangt Node
   `^22.23.5 || ^24.22.3 || >=26`. Deshalb ist alles auf **Payload 3.90.0** gepinnt – die letzte
   Version, deren `engines` `>=20.9.0` erlaubt (3.91.0 verlangt `>=20.18.1`). Ein Upgrade auf die
   aktuelle Payload-Linie braucht zuerst Node 22+ auf dem Host.
2. **`sharp` 0.35.4 läuft nicht auf Node 20.9.0:** `SyntaxError: Unexpected token 'with'`
   (`import … with { type: 'json' }` in `sharp/dist/utility.mjs`, Node unterstützt Import-Attribute
   erst ab 20.10). Gelöst durch `sharp@0.33.5` (im `package.json` gepinnt).
3. **EBADENGINE-Warnungen** beim `npm install` für zwei transitive Pakete:
   `strip-json-comments@5.1.0` (will Node >= 22), `undici@7.29.0` (will Node >= 20.18.1).
   Bisher keine Funktionsstörung beobachtet, aber unschön – verschwindet mit Node 22.
4. **SQLite-Dev-Schema-Push:** Nach einer Feldänderung (hier: `to` von `required` auf `validate`)
   versucht Drizzle, einen bestehenden Index neu anzulegen → `SQLITE_ERROR: index
   redirects_from_idx already exists`, Init bricht ab. Workaround: `omlocal-cms.db*` löschen und
   `npm run seed` neu. Für echte Migrationen `push: false` + Migrations nutzen.
5. **Port 3000 auf 127.0.0.1 belegt** (fremde Hermes-WhatsApp-Bridge). Next bindet `[::1]:3000`;
   `localhost` funktioniert, `127.0.0.1:3000` liefert 401 von der fremden App. Bei Bedarf anderen
   Port setzen (`PORT=3001`).
6. **Kein Mail-Adapter** (Log-Warnung `No email adapter provided`) → Passwort-Reset und Formulare
   funktionieren nicht out of the box.
7. **Kein Frontend** – `GET /` liefert 404. Der POC beweist Admin + API, nicht die Website.
8. **`select` bei MCP-Tools** muss ein JSON-String sein (siehe Abschnitt 6).

**Während des Baus gefunden und behoben:**

- `create-payload-app` 3.90.0 hat kein nicht-interaktives DB-Flag → Template-Dateien von Hand
  gescaffoldet (Routen/Layout/ImportMap aus `templates/blank` des Tags `v3.90.0`).
- `redirects.to` war zuerst `required` → Seed brach bei Status 410 ab (leeres Ziel). Jetzt
  `validate`: Pflicht außer bei 410.
- `curl` interpretierte `[...]`-Query-Parameter als Globbing → `-g` in `scripts/proof.sh`.
- `scripts/jget.mjs` gab `null` als `""` aus, dadurch `DELETE /api/pages/""` → 500 im Log. Behoben.

---

## 10. Deploy (Docker, Node 22, Postgres-Umschaltung)

**DB-Umschaltung per ENV** (`src/payload.config.ts`):

| `DATABASE_URI` | Adapter | Verhalten |
|---|---|---|
| `postgres://…` / `postgresql://…` | `@payloadcms/db-postgres` 3.90.0 | Postgres (Produktion, Compose). Schema-Push über `push`-Option |
| fehlt oder `file:./…` | `@payloadcms/db-sqlite` | SQLite-Datei, lokaler Fallback wie bisher |

Zusatz-ENV: `DATABASE_SSL=false` schaltet TLS für Postgres ab (nur internes Docker-Netz).
`PAYLOAD_SECRET` ist in Produktion Pflicht – die Config wirft sonst beim Start.
`PAYLOAD_DB_PUSH=false` deaktiviert den automatischen Schema-Push.

**Dateien:**

| Datei | Inhalt |
|---|---|
| `Dockerfile` | 3 Stages auf `node:22-bookworm-slim`: `deps` (`npm ci --include=optional`), `builder` (`npm run build` mit Platzhalter-Secret, keine DB nötig), `runner` (App + `node_modules`, `PORT=3000`, `HOSTNAME=0.0.0.0`, CMD `npm run bootstrap:db && npm run start:prod`) |
| `.dockerignore` | `node_modules`, `.next`, `media`, `*.db`, `.env`, `.mcp-key.local`, Logs, Doku |
| `docker-compose.yml` | `postgres` (postgres:17-alpine, Healthcheck, Volume `pgdata`) + `app` (Build aus `.`, `depends_on: service_healthy`, `DATABASE_URI=postgres://…`, Port `${APP_PORT:-3000}:3000`, Volume `media:/app/media`) |
| `.env.example` | Vorlage: `DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL` + Compose-Variablen (`POSTGRES_*`, `APP_PORT`) |
| `scripts/bootstrap-db.ts` | legt das Schema per Payload-Drizzle-Push an (läuft mit `NODE_ENV=development`, weil Payload in Produktion nicht pusht); idempotent, `npm run bootstrap:db` |

**Compose-Start:**

```bash
cd C:/Users/ChristophEhrke/omlocal-cms-poc
cp .env.example .env        # PAYLOAD_SECRET + POSTGRES_PASSWORD setzen (URL-sicher!)
docker compose up -d --build
docker compose logs -f app  # erwartet: "[bootstrap] Schema bereit (postgres)" + "Ready"
# Admin: http://localhost:3000/admin · API: http://localhost:3000/api/pages
```

Der Container führt beim Start `bootstrap:db` aus (Schema anlegen/abgleichen) und danach
`next start -p 3000 -H 0.0.0.0`. Erst-Seed (Admin, 3 Seiten, Redirects, Globals) optional:
`docker compose exec app npm run seed`.

**Coolify (gleiche Werte, kein Deploy in diesem Lauf):** Anwendung aus Git-Repo, Build Pack
Dockerfile, Port 3000, ENV `DATABASE_URI=postgres://…`, `PAYLOAD_SECRET`,
`NEXT_PUBLIC_SERVER_URL=https://<domain>`, persistente Volumes für `/app/media` und Postgres.

**Was auf diesem Host geprüft wurde (2026-12-28, Node v20.9.0, kein Docker-CLI vorhanden):**

| Prüfung | Ergebnis |
|---|---|
| `npm run build` (Next 16.3.3, Turbopack) | ✅ `EXIT=0`, 4 Routen, alle dynamisch (`ƒ`), Build braucht keine DB |
| `npm run bootstrap:db` (SQLite) | ✅ `[bootstrap] Schema bereit (sqlite)` |
| `PORT=3055 npm start` (Produktionsbuild) | ✅ `GET /api/pages?limit=1` 200, `GET /admin` 200, `Ready in 182ms` |
| `docker build` / `docker compose up` | ⚠️ **nicht ausgeführt** – auf dem Host ist kein Docker installiert. Dockerfile/Compose sind ungetestet; erwartete Stolpersteine: `sharp`-/`@next/swc-linux-x64-gnu`-Binaries (beide im `package-lock.json` enthalten), erster Start dauert bis Postgres healthy ist |
| Hinweis Node-Version | Build/Start laufen auf Node 20.9.0 mit Payload 3.90.0; das Image nutzt Node 22 (Payload-3.97-Anforderung), damit entfallen die EBADENGINE-Warnungen aus Abschnitt 9 |

**Git:** Repo initialisiert auf `main`. Remote/Push siehe Abschnitt 11.

---

## 11. Git-Repo

```bash
git status                     # Arbeitsstand
git log --oneline -1
git remote -v
```

- Keine Secrets im Repo: `.env`, `.mcp-key.local`, `*.db`, `media/`, Logs sind in `.gitignore`.
- GitHub: `gh auth status` → angemeldet als `christophehrke` (Scopes `repo`, `admin:org`),
  Org-Mitgliedschaft `omlocal` = `admin`. Remote `origin` → `github.com/omlocal/omlocal-cms-poc`
  (privat). Falls das Repo neu aufgesetzt werden muss:

```bash
gh repo create omlocal/omlocal-cms-poc --private --source=. --remote=origin --push
git push -u origin main
```

---

## 12. Dateien

```
omlocal-cms-poc/
├─ README.md                     dieses Dokument
├─ poc-beweis.txt                Beweis-Lauf (curl-Ausgaben, von scripts/proof.sh erzeugt)
├─ package.json / package-lock.json   Payload 3.90.0, Next 16.3.3, React 19.2.6, sharp 0.33.5
├─ Dockerfile / .dockerignore / docker-compose.yml   Deploy (Abschnitt 10)
├─ next.config.ts, tsconfig.json, .env, .env.example, .gitignore
├─ omlocal-cms.db                SQLite-Datenbank (gitignored)
├─ .mcp-key.local                MCP-API-Key im Klartext (gitignored)
├─ dev-server.log                Dev-Server-Log des Beweis-Laufs (gitignored)
├─ media/                        Uploads + generierte Bildgrößen (gitignored)
├─ scripts/
│  ├─ proof.sh                   Beweis-Lauf -> poc-beweis.txt
│  ├─ payload-new-page.json      Request-Body für POST /api/pages
│  ├─ jget.mjs, sse.mjs          JSON-/SSE-Auslese für die Shell
├─ src/
│  ├─ payload.config.ts          Config: SQLite, Collections, Globals, mcpPlugin
│  ├─ payload-types.ts           generierte Typen
│  ├─ collections/               Pages.ts, Media.ts, Redirects.ts, Users.ts
│  ├─ blocks/index.ts            10 Blocks
│  ├─ globals/                   Header.ts, Footer.ts, Settings.ts
│  ├─ seed/                      seed.ts, markdown.ts, mcp-key.ts
│  └─ app/(payload)/             Admin-Route, REST-Catch-all, GraphQL, Layout, ImportMap
```

Quellen für die Plattform-Doku (Stand 2026-12-28):
`https://payloadcms.com/docs/plugins/mcp`, `https://payloadcms.com/docs/fields/blocks`,
`https://payloadcms.com/docs/fields/upload`, `https://payloadcms.com/docs/plugins/overview`.
Versionsstände aus der npm-Registry (`npm view payload@<v> engines`, `peerDependencies`).
