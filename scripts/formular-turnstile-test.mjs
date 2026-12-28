#!/usr/bin/env node
/**
 * Prueft den Turnstile-Zweig des Endpoints (fail-closed).
 * Voraussetzung: Server laeuft mit gesetztem TURNSTILE_SECRET (z. B. Dummy-Wert
 * "1x0000000000000000000000000000000AA" ist ein Cloudflare-TEST-SECRET: Siteverify
 * antwortet success=true NUR fuer Test-Token; ohne/mit Dummy-Token -> success=false).
 *
 * Erwartung: ohne Token 422 VERIFY, mit Dummy-Token 422 VERIFY, kein Lead.
 *
 * Aufruf: BASE=http://localhost:3062 node scripts/formular-turnstile-test.mjs
 */
import 'dotenv/config'
import crypto from 'node:crypto'

const BASE = process.env.BASE || 'http://localhost:3000'
const SECRET = process.env.FORM_HMAC_SECRET || process.env.PAYLOAD_SECRET || ''
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@omlocal-poc.test'
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'PocAdmin!2026'

const ts = Math.floor(Date.now() / 1000) - 10
const sig = crypto.createHmac('sha256', SECRET).update(String(ts)).digest('hex')

function body(turnstile) {
  return {
    form: 'kontakt',
    submissionId: crypto.randomUUID(),
    ts,
    sig,
    hp: '',
    ...(turnstile ? { turnstile } : {}),
    form_fields: {
      name: 'Turnstile Test',
      firma: 'Turnstile Test GmbH',
      email: `poc-turnstile-${Date.now().toString(36)}@example.test`,
      telefonnummer: '',
      website: 'https://turnstile.example',
      anzahl_filialen: '1-10',
      message: '',
      datenschutz: true,
    },
  }
}

async function post(b) {
  const res = await fetch(BASE + '/api/formulare', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.55' },
    body: JSON.stringify(b),
  })
  return { status: res.status, json: await res.json().catch(() => null) }
}

const login = await fetch(BASE + '/api/users/login', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
}).then((r) => r.json())
const before = await fetch(BASE + '/api/leads?limit=1&depth=0', { headers: { Authorization: `JWT ${login.token}` } }).then((r) => r.json())

const r1 = await post(body(undefined))
const r2 = await post(body('dummy-token-kein-echtes-turnstile'))
const r3 = await post(body('XXXX.DUMMY.TOKEN.XXXX'))

const after = await fetch(BASE + '/api/leads?limit=1&depth=0', { headers: { Authorization: `JWT ${login.token}` } }).then((r) => r.json())

const results = [
  ['TS1', 'ohne Token -> 422 VERIFY', 422, r1.status, r1.json?.code === 'VERIFY'],
  ['TS2', 'Dummy-Token -> 422 VERIFY', 422, r2.status, r2.json?.code === 'VERIFY'],
  ['TS3', 'Cloudflare-Dummy-Format -> 422 VERIFY', 422, r3.status, r3.json?.code === 'VERIFY'],
  ['TS4', 'kein Lead angelegt', before.totalDocs, after.totalDocs, before.totalDocs === after.totalDocs],
]
let failed = 0
for (const [id, name, exp, act, pass] of results) {
  if (!pass) failed++
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${id}  ${name}  (erwartet ${exp}, ist ${act})`)
}
console.log(`${results.length - failed}/${results.length} bestanden`)
process.exit(failed ? 1 : 0)
