#!/usr/bin/env bash
# Beweis-Lauf gegen den lokalen Dev-Server. Ergebnis: poc-beweis.txt
# Voraussetzung: npm run dev laeuft auf $BASE, npm run seed wurde ausgefuehrt.
set -uo pipefail
cd "$(dirname "$0")/.."

BASE="${BASE:-http://localhost:3000}"
OUT="poc-beweis.txt"
EMAIL="${SEED_ADMIN_EMAIL:-admin@omlocal-poc.test}"
PASSWORD="${SEED_ADMIN_PASSWORD:-PocAdmin!2026}"

log() { echo "$@" >> "$OUT"; }
hr() { log "----------------------------------------------------------------"; }

: > "$OUT"
log "================================================================================"
log "Payload CMS 3 POC - API-Beweis (lokal, SQLite, kein Docker)"
log "Erzeugt:        $(date -Iseconds)"
log "Host:           $(node -v) / npm $(npm -v)"
log "Payload:        3.90.0  (Next.js 16.3.3)"
log "Server:         $BASE"
log "Seed-Seiten:    /startseite, /features/storefinder, /branchen/apotheken"
log "================================================================================"
log ""

# ---------------------------------------------------------------------------
log "## 0) Admin-Login (POST /api/users/login) und Aufraeumen der Testseiten"
hr
LOGIN=$(curl -g -sS -m 90 -X POST "$BASE/api/users/login" -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
TOKEN=$(printf '%s' "$LOGIN" | node scripts/jget.mjs token)
if [ -z "$TOKEN" ]; then
  log "LOGIN FEHLGESCHLAGEN:"; log "$LOGIN"
  echo "Login fehlgeschlagen" >&2; exit 1
fi
log "HTTP 200 - Login ok. Token-Laenge: ${#TOKEN} Zeichen (JWT, wird nicht geloggt)"
log "Antwort (ohne Token): $(printf '%s' "$LOGIN" | node scripts/jget.mjs message)"
for s in poc-api-test poc-mcp-test; do
  OLD_ID=$(curl -g -sS -m 90 "$BASE/api/pages?where[slug][equals]=$s&limit=1&depth=0" | node scripts/jget.mjs docs.0.id)
  if [ -n "$OLD_ID" ] && [ "$OLD_ID" != "undefined" ]; then
    curl -g -sS -m 90 -X DELETE "$BASE/api/pages/$OLD_ID" -H "Authorization: JWT $TOKEN" -o /dev/null
    log "  Testseite $s (id=$OLD_ID) geloescht -> Beweis-Lauf ist wiederholbar"
  fi
done
log ""

# ---------------------------------------------------------------------------
log "## 1) GET /api/pages - oeffentlich, ohne Token"
hr
curl -g -sS -m 90 -o .proof-tmp.json -w "HTTP-Status: %{http_code}, Dauer: %{time_total}s\n" \
  "$BASE/api/pages?limit=10&depth=0&select[title]=true&select[slug]=true" >> "$OUT"
node scripts/jget.mjs totalDocs < .proof-tmp.json | sed 's/^/totalDocs: /' >> "$OUT"
head -c 1200 .proof-tmp.json >> "$OUT"; echo "" >> "$OUT"
log ""

# ---------------------------------------------------------------------------
log "## 2) POST /api/pages OHNE Token - muss abgelehnt werden"
hr
curl -g -sS -m 90 -X POST "$BASE/api/pages" -H 'Content-Type: application/json' \
  -d '{"title":"Unauthorized Test","slug":"unauthorized-test"}' \
  -w "\nHTTP-Status: %{http_code}\n" >> "$OUT"
log ""

# ---------------------------------------------------------------------------
log "## 3) POST /api/pages MIT Token - Seite anlegen (Blocks + SEO)"
hr
curl -g -sS -m 90 -X POST "$BASE/api/pages" \
  -H "Authorization: JWT $TOKEN" -H 'Content-Type: application/json' \
  -d @scripts/payload-new-page.json -o .proof-page.json -w "HTTP-Status: %{http_code}\n" >> "$OUT"
NEW_ID=$(node scripts/jget.mjs doc.id < .proof-page.json)
log "Neue Seite: id=$NEW_ID slug=$(node scripts/jget.mjs doc.slug < .proof-page.json)"
log "Blocks: $(node scripts/jget.mjs doc.blocks < .proof-page.json | head -c 900)"
log "SEO: $(node scripts/jget.mjs doc.seo < .proof-page.json)"
log ""

# ---------------------------------------------------------------------------
log "## 4) GET /api/pages/<id> - Seite wieder lesen"
hr
curl -g -sS -m 90 -o .proof-tmp.json -w "HTTP-Status: %{http_code}\n" "$BASE/api/pages/$NEW_ID?depth=0" >> "$OUT"
log "title=$(node scripts/jget.mjs title < .proof-tmp.json), slug=$(node scripts/jget.mjs slug < .proof-tmp.json), blockTypes=$(node scripts/jget.mjs blocks < .proof-tmp.json | grep -o '"blockType":"[a-zA-Z]*"' | tr '\n' ' ')"
log ""

# ---------------------------------------------------------------------------
log "## 5) PATCH /api/pages/<id> - Seite aendern"
hr
curl -g -sS -m 90 -X PATCH "$BASE/api/pages/$NEW_ID" \
  -H "Authorization: JWT $TOKEN" -H 'Content-Type: application/json' \
  -d '{"title":"POC - per API angelegt und geaendert"}' -o .proof-tmp.json \
  -w "HTTP-Status: %{http_code}\n" >> "$OUT"
log "title nach PATCH: $(node scripts/jget.mjs doc.title < .proof-tmp.json)"
log ""

# ---------------------------------------------------------------------------
log "## 6) Globals + Redirects + Media lesen"
hr
curl -g -sS -m 90 -o .proof-tmp.json -w "GET /api/globals/header -> HTTP %{http_code}\n" "$BASE/api/globals/header" >> "$OUT"
log "  Nav-Labels: $(node scripts/jget.mjs nav < .proof-tmp.json | grep -o '"label":"[^"]*"' | tr '\n' ' ')"
curl -g -sS -m 90 -o .proof-tmp.json -w "GET /api/globals/footer -> HTTP %{http_code}\n" "$BASE/api/globals/footer" >> "$OUT"
curl -g -sS -m 90 -o .proof-tmp.json -w "GET /api/globals/settings -> HTTP %{http_code}\n" "$BASE/api/globals/settings" >> "$OUT"
curl -g -sS -m 90 -o .proof-tmp.json -w "GET /api/redirects?limit=20 -> HTTP %{http_code}\n" "$BASE/api/redirects?limit=20&depth=0" >> "$OUT"
log "  Redirects totalDocs: $(node scripts/jget.mjs totalDocs < .proof-tmp.json)"
log "  $(node scripts/jget.mjs docs < .proof-tmp.json | head -c 900)"
curl -g -sS -m 90 -o .proof-tmp.json -w "GET /api/media?limit=5 -> HTTP %{http_code}\n" "$BASE/api/media?limit=5&depth=0" >> "$OUT"
log "  Media totalDocs: $(node scripts/jget.mjs totalDocs < .proof-tmp.json)"
log "  $(node scripts/jget.mjs docs.0 < .proof-tmp.json | head -c 700)"
log ""

# ---------------------------------------------------------------------------
log "## 7) Admin-Oberflaeche erreichbar"
hr
curl -g -sS -m 90 -o /dev/null -w "GET /admin -> HTTP %{http_code} (Redirect auf Login, wenn nicht eingeloggt)\n" \
  -L "$BASE/admin" >> "$OUT"
log ""

# ---------------------------------------------------------------------------
log "## 8) MCP-Plugin: POST /api/mcp (JSON-RPC 2.0, Bearer-API-Key)"
hr
if [ ! -f .mcp-key.local ]; then
  log "(kein .mcp-key.local - MCP-Tests uebersprungen; npx tsx src/seed/mcp-key.ts ausfuehren)"
else
  KEY=$(cat .mcp-key.local)
  log "-- ohne Authorization-Header (muss 401 sein)"
  curl -g -sS -m 90 -o /dev/null -w "HTTP-Status: %{http_code}\n" -X POST "$BASE/api/mcp" \
    -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
    -d '{"jsonrpc":"2.0","id":"1","method":"tools/list","params":{}}' >> "$OUT"

  log "-- tools/list mit Bearer-Key"
  curl -g -sS -m 90 -X POST "$BASE/api/mcp" \
    -H "Authorization: Bearer $KEY" -H 'Content-Type: application/json' \
    -H 'Accept: application/json, text/event-stream' \
    -d '{"jsonrpc":"2.0","id":"1","method":"tools/list","params":{}}' \
    -w "\nHTTP-Status: %{http_code}\n" -o .proof-tmp.sse >> "$OUT"
  node scripts/sse.mjs < .proof-tmp.sse | head -3 >> "$OUT"

  log "-- tools/call findPages (liest die 3 Seed-Seiten ueber MCP)"
  curl -g -sS -m 90 -X POST "$BASE/api/mcp" \
    -H "Authorization: Bearer $KEY" -H 'Content-Type: application/json' \
    -H 'Accept: application/json, text/event-stream' \
    -d '{"jsonrpc":"2.0","id":"2","method":"tools/call","params":{"name":"findPages","arguments":{"limit":3,"select":"{\"title\":true,\"slug\":true}"}}}' \
    -o .proof-tmp.sse -w "HTTP-Status: %{http_code}\n" >> "$OUT"
  node scripts/sse.mjs < .proof-tmp.sse >> "$OUT"

  log "-- tools/call createPages (legt Seite poc-mcp-test an)"
  MCP_EXISTING=$(curl -g -sS -m 90 "$BASE/api/pages?where[slug][equals]=poc-mcp-test&limit=1&depth=0" | node scripts/jget.mjs docs.0.id)
  if [ -n "$MCP_EXISTING" ] && [ "$MCP_EXISTING" != "undefined" ]; then
    curl -g -sS -m 90 -X DELETE "$BASE/api/pages/$MCP_EXISTING" -H "Authorization: JWT $TOKEN" -o /dev/null
  fi
  curl -g -sS -m 90 -X POST "$BASE/api/mcp" \
    -H "Authorization: Bearer $KEY" -H 'Content-Type: application/json' \
    -H 'Accept: application/json, text/event-stream' \
    -d '{"jsonrpc":"2.0","id":"3","method":"tools/call","params":{"name":"createPages","arguments":{"title":"POC - per MCP angelegt","slug":"poc-mcp-test","blocks":[{"blockType":"heading","level":"h2","text":"Per MCP erzeugt"}]}}}' \
    -o .proof-tmp.sse -w "HTTP-Status: %{http_code}\n" >> "$OUT"
  node scripts/sse.mjs < .proof-tmp.sse >> "$OUT"
  log "-- Gegenprobe per REST: GET /api/pages?where[slug][equals]=poc-mcp-test"
  curl -g -sS -m 90 -o .proof-tmp.json -w "HTTP-Status: %{http_code}\n" "$BASE/api/pages?where[slug][equals]=poc-mcp-test&limit=1&depth=0" >> "$OUT"
  log "  totalDocs=$(node scripts/jget.mjs totalDocs < .proof-tmp.json) id=$(node scripts/jget.mjs docs.0.id < .proof-tmp.json) title=$(node scripts/jget.mjs docs.0.title < .proof-tmp.json)"
fi

rm -f .proof-tmp.json .proof-tmp.sse .proof-page.json
log ""
log "================================================================================"
log "Ende des Beweis-Laufs"
log "================================================================================"
echo "poc-beweis.txt geschrieben ($(wc -l < "$OUT") Zeilen)"
