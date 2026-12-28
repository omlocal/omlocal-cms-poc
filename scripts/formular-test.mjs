#!/usr/bin/env node
/**
 * Endpoint-Test fuer POST /api/formulare (POC, lokale SQLite).
 *
 * Annahmen:
 *  - Server laeuft (npm run dev / npm start) unter BASE (Default http://localhost:3000)
 *  - .env enthaelt PAYLOAD_SECRET und FORM_HMAC_SECRET (sonst Fallback PAYLOAD_SECRET)
 *  - BREVO_API_KEY ist leer -> Lead wird gespeichert, Brevo-Sync schlaegt nachvollziehbar fehl
 *  - Admin-Login fuer Gegenpruefung der Leads per REST (SEED-Credentials)
 *
 * Aufruf: node scripts/formular-test.mjs   (aus dem Repo-Root)
 * Ergebnis: Konsole + formular-test-report.json
 *
 * WICHTIG: Im Shell darf BREVO_API_KEY NICHT exportiert sein. Ein exportierter
 * Key ueberschreibt die leere Variable aus .env (Next laedt .env nur, wenn der
 * Schluessel nicht schon gesetzt ist) und der Test wuerde echte Brevo-Kontakte
 * anlegen. Das Skript bricht in dem Fall ab (ausser FORM_TEST_REAL_BREVO=1).
 */

import 'dotenv/config'
import crypto from 'node:crypto'
import fs from 'node:fs'

if (process.env.BREVO_API_KEY?.trim() && process.env.FORM_TEST_REAL_BREVO !== '1') {
  console.error(
    'ABBRUCH: BREVO_API_KEY ist im Shell-Env gesetzt. Erst "unset BREVO_API_KEY" (leerer Key = Test erwartet brevo failed), sonst entstehen echte Brevo-Kontakte. Fuer einen echten Sync-Test: FORM_TEST_REAL_BREVO=1 setzen.',
  )
  process.exit(3)
}

const BASE = process.env.BASE || 'http://localhost:3000'
const SECRET = process.env.FORM_HMAC_SECRET || process.env.PAYLOAD_SECRET || ''
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@omlocal-poc.test'
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'PocAdmin!2026'
const RUN = Date.now().toString(36)

if (!SECRET) {
  console.error('FORM_HMAC_SECRET/PAYLOAD_SECRET fehlt (ENV).')
  process.exit(1)
}

const results = []
let token = null
let acceptedLeads = 0

function sign(ts) {
  return crypto.createHmac('sha256', SECRET).update(String(ts)).digest('hex')
}

function tokenPair(ageSeconds = 10) {
  const ts = Math.floor(Date.now() / 1000) - ageSeconds
  return { ts, sig: sign(ts) }
}

function baseFields(overrides = {}) {
  return {
    name: 'Mara Mustermann',
    firma: 'Muster Apotheke GmbH',
    email: `Poc-Test-${RUN}@Example.test`,
    telefonnummer: '+49 203 123456',
    website: 'https://muster-apotheke.example',
    anzahl_filialen: '11-100',
    message: 'Bitte um Rückruf.',
    datenschutz: true,
    ...overrides,
  }
}

function payload({ form = 'kontakt', fields, overrides = {}, ageSeconds = 10, sig, submissionId } = {}) {
  const { ts, sig: goodSig } = tokenPair(ageSeconds)
  return {
    form,
    submissionId: submissionId || crypto.randomUUID(),
    ts,
    sig: sig || goodSig,
    hp: '',
    form_fields: fields || baseFields(),
    source: {
      pagePath: form === 'kontakt' ? '/kontakt/' : '/terminbuchen/',
      utmSource: 'poc-test',
      utmCampaign: 'formular-bau',
    },
    ...overrides,
  }
}

async function api(path, init = {}) {
  const res = await fetch(BASE + path, init)
  const text = await res.text()
  let json = null
  try {
    json = JSON.parse(text)
  } catch {
    /* kein JSON */
  }
  return { status: res.status, json, text }
}

function postForm(body, ip = '203.0.113.7') {
  return api('/api/formulare', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })
}

/** Liest ts/sig/submissionId aus der gerenderten Seite (RSC-Props, escaped JSON). */
function tokenFromHtml(html) {
  const ts = /\\"ts\\":(\d+)/.exec(html)?.[1]
  const sig = /\\"sig\\":\\"([0-9a-f]{64})\\"/i.exec(html)?.[1]
  const submissionId = /submissionId\\":\\"([0-9a-f-]{36})\\"/i.exec(html)?.[1]
  return { ts: ts ? Number(ts) : undefined, sig, submissionId }
}

function check(id, name, expected, actual, pass, extra) {
  results.push({ id, name, expected, actual, pass, ...(extra ? { extra } : {}) })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${id}  ${name}  (erwartet ${expected}, ist ${actual})`)
}

async function main() {
  // --- Login fuer Gegenpruefung -------------------------------------------
  const login = await api('/api/users/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  token = login.json?.token || null
  check('T0', 'Admin-Login fuer Lead-Gegenpruefung', 200, login.status, login.status === 200 && Boolean(token))

  // ===================== A. Negative Faelle (kein Lead) ====================
  const neg = [
    ['N1', 'Pflichtfelder fehlen (name/firma/email/website leer)', payload({ fields: baseFields({ name: '', firma: '', email: '', website: '' }) }), 422],
    ['N2', 'Select "Bitte auswählen" (Kontakt)', payload({ fields: baseFields({ anzahl_filialen: 'Bitte auswählen' }) }), 422],
    ['N3', 'Select "99-100" (nicht in Whitelist)', payload({ fields: baseFields({ anzahl_filialen: '99-100' }) }), 422],
    ['N4', 'website="javascript:alert(1)"', payload({ fields: baseFields({ website: 'javascript:alert(1)' }) }), 422],
    ['N5', 'Unbekanntes Feld role=admin (strict)', payload({ fields: baseFields({ role: 'admin' }) }), 422],
    ['N6', 'datenschutz=false', payload({ fields: baseFields({ datenschutz: false }) }), 422],
    ['N7', 'Warteliste anzahl_filialen=20 (Grenze)', payload({ form: 'terminbuchen', fields: baseFields({ anzahl_filialen: 20 }) }), 422],
    ['N8', 'Warteliste anzahl_filialen=0', payload({ form: 'terminbuchen', fields: baseFields({ anzahl_filialen: 0 }) }), 422],
    ['N9', 'Warteliste anzahl_filialen=7.5 (keine Ganzzahl)', payload({ form: 'terminbuchen', fields: baseFields({ anzahl_filialen: 7.5 }) }), 422],
    ['N10', 'Honeypot hp="x" gefuellt', payload({ overrides: { hp: 'x' } }), 422],
    ['N11', 'ts zu frisch (0 s alt)', payload({ ageSeconds: 0 }), 422],
    ['N12', 'ts zu alt (3 h)', payload({ ageSeconds: 3 * 60 * 60 }), 422],
    ['N13', 'Signatur manipuliert', payload({ sig: 'a'.repeat(64) }), 422],
    ['N14', 'unbekanntes Formular "newsletter"', payload({ form: 'newsletter' }), 422],
    ['N15', 'submissionId kein UUID', payload({ submissionId: 'nicht-uuid' }), 422],
  ]

  for (const [id, name, body, expected] of neg) {
    const res = await postForm(body)
    const ok = res.status === expected && res.json?.ok === false
    check(id, name, expected, res.status, ok, res.json?.fieldErrors ? { fieldErrors: res.json.fieldErrors } : undefined)
  }

  // ===================== B. Happy Paths + Lead-Inhalt ======================
  const email = `poc-test-${RUN}@example.test`
  const kontaktBody = payload({ fields: baseFields({ email: email.toUpperCase() }) })
  const r1 = await postForm(kontaktBody)
  const kontaktOk = r1.status === 200 && r1.json?.ok === true && Boolean(r1.json?.leadId)
  check('H1', 'Kontakt Happy Path', 200, r1.status, kontaktOk)
  if (kontaktOk) acceptedLeads++

  const leadId = r1.json?.leadId
  let lead = null
  if (leadId && token) {
    const g = await api(`/api/leads/${leadId}`, { headers: { Authorization: `JWT ${token}` } })
    lead = g.json
    const brevoOk =
      lead.brevo?.status === 'failed' &&
      typeof lead.brevo?.error === 'string' &&
      lead.brevo.error.includes('BREVO_API_KEY') &&
      lead.brevo?.attempts === 1
    check('H2', 'Lead gespeichert: form=kontakt, status=neu, email kleingeschrieben', 'kontakt/neu', `${lead.form}/${lead.status}/${lead.email}`, lead.form === 'kontakt' && lead.status === 'neu' && lead.email === email)
    check('H3', 'Brevo-Sync: status=failed, attempts=1, Fehler nennt BREVO_API_KEY', 'failed/1', `${lead.brevo?.status}/${lead.brevo?.attempts}`, brevoOk, { error: lead.brevo?.error })
    check(
      'H4',
      'Consent-Snapshot (given/text/version/at/ipHash)',
      '5 Felder',
      Object.keys(lead.consent || {}).length,
      lead.consent?.given === true &&
        lead.consent?.text?.includes('Datenschutzerklärung') &&
        lead.consent?.version === '2026-12-28' &&
        Boolean(lead.consent?.at) &&
        /^[0-9a-f]{64}$/.test(lead.consent?.ipHash || ''),
    )
    check('H5', 'Herkunft: source.pagePath=/kontakt/, utmSource=poc-test', '/kontakt/', String(lead.source?.pagePath), lead.source?.pagePath === '/kontakt/' && lead.source?.utmSource === 'poc-test' && lead.source?.utmCampaign === 'formular-bau')
    check('H6', 'anzahl_filialen=11-100, telefonnummer gespeichert', '11-100', String(lead.anzahl_filialen), lead.anzahl_filialen === '11-100' && lead.telefonnummer === '+49 203 123456')
    check('H7', 'Kein mail.*-Feld am Lead (kein Mailversand)', 'kein mail', lead.mail === undefined ? 'kein mail' : 'mail vorhanden', lead.mail === undefined)
    check('H8', 'submissionId am Lead = Request', kontaktBody.submissionId, lead.submissionId, lead.submissionId === kontaktBody.submissionId)
  }

  // --- Idempotenz ---
  const r2 = await postForm(kontaktBody)
  check('H9', 'Idempotenz: gleicher Submit erneut', `200 leadId=${leadId}`, `${r2.status} leadId=${r2.json?.leadId}`, r2.status === 200 && r2.json?.leadId === leadId)
  if (token) {
    const q = await api(
      `/api/leads?where[submissionId][equals]=${encodeURIComponent(kontaktBody.submissionId)}&limit=10&depth=0`,
      { headers: { Authorization: `JWT ${token}` } },
    )
    check('H10', 'Idempotenz: genau 1 Lead zu submissionId', 1, q.json?.totalDocs, q.json?.totalDocs === 1)
    const after = await api(`/api/leads/${leadId}`, { headers: { Authorization: `JWT ${token}` } })
    check('H11', 'Idempotenz: Brevo-Retry erhoeht attempts (Lead bleibt failed ohne Key)', 'attempts=2', `attempts=${after.json?.brevo?.attempts}`, after.json?.brevo?.attempts === 2 && after.json?.brevo?.status === 'failed')
  }

  // --- Warteliste ---
  const terminBody = payload({ form: 'terminbuchen', fields: baseFields({ email: `poc-warteliste-${RUN}@example.test`, anzahl_filialen: '7' }) })
  const r3 = await postForm(terminBody)
  const terminOk = r3.status === 200 && Boolean(r3.json?.leadId)
  check('H12', 'Warteliste Happy Path (anzahl_filialen=7)', 200, r3.status, terminOk)
  if (terminOk) acceptedLeads++
  if (terminOk && token) {
    const g = await api(`/api/leads/${r3.json.leadId}`, { headers: { Authorization: `JWT ${token}` } })
    const d = g.json
    check('H13', 'Warteliste: form=terminbuchen, anzahl_filialen="7", anzahl_filialen_num=7', 'terminbuchen/7/7', `${d.form}/${d.anzahl_filialen}/${d.anzahl_filialen_num}`, d.form === 'terminbuchen' && d.anzahl_filialen === '7' && d.anzahl_filialen_num === 7)
  }

  // --- REST create verboten ---
  const direct = await api('/api/leads', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { Authorization: `JWT ${token}` } : {}) },
    body: JSON.stringify({ form: 'kontakt', name: 'Direkt', firma: 'Direkt', email: 'direkt@example.test', website: 'https://x.example', anzahl_filialen: '1-10', submissionId: crypto.randomUUID(), consent: { given: true, text: 'x', version: 'x', at: new Date().toISOString(), ipHash: 'x' } }),
  })
  check('H14', 'Direktes REST-POST /api/leads (auch mit Token) verboten', 403, direct.status, direct.status === 403)

  // --- Lesen ohne Login verboten ---
  const anon = await api('/api/leads?limit=1')
  check('H15', 'REST-Lesen /api/leads ohne Login verboten', '401/403', anon.status, anon.status === 401 || anon.status === 403)

  // ===================== C. Rate-Limit (3 akzeptierte Leads / 10 min / IP) =
  // Bisher akzeptiert: H1 + H12. Jetzt den dritten und vierten Versuch.
  const rateStatuses = []
  for (let i = 0; i < 3; i++) {
    const b = payload({ fields: baseFields({ email: `poc-rate-${RUN}-${i}@example.test` }) })
    const r = await postForm(b)
    rateStatuses.push(r.status)
    if (r.status === 200) acceptedLeads++
  }
  check(
    'R1',
    `Rate-Limit: ab 3 akzeptierten Leads je IP-Hash kommt 429 (vorher akzeptiert: ${acceptedLeads - rateStatuses.filter((s) => s === 200).length})`,
    '200 dann 429',
    rateStatuses.join(','),
    rateStatuses.includes(429) && rateStatuses[0] === 200 && rateStatuses[rateStatuses.length - 1] === 429,
  )
  const rl = await postForm(payload({ fields: baseFields({ email: `poc-rate-extra-${RUN}@example.test` }) }))
  check('R2', 'Rate-Limit: weitere Anfrage bleibt 429, code=RATE', '429/RATE', `${rl.status}/${rl.json?.code}`, rl.status === 429 && rl.json?.code === 'RATE')

  // ===================== D. Frontend ======================================
  const kPage = await api('/kontakt')
  const kHtml = kPage.text
  check(
    'F1',
    'GET /kontakt/ 200, Select mit 5 Optionen, Consent-Checkbox, ts/sig/submissionId',
    200,
    kPage.status,
    kPage.status === 200 &&
      kHtml.includes('Bitte auswählen') &&
      kHtml.includes('mehr als 1000') &&
      kHtml.includes('Datenschutzerklärung') &&
      kHtml.includes('submissionId') &&
      kHtml.includes('form_fields[name]'),
  )
  const tPage = await api('/terminbuchen')
  const tHtml = tPage.text
  check(
    'F2',
    'GET /terminbuchen/ 200, Warteliste, number 1-19',
    200,
    tPage.status,
    tPage.status === 200 && tHtml.includes('Wartelisten') && tHtml.includes('type="number"') && tHtml.includes('max="19"'),
  )
  const wrongMethod = await api('/api/formulare')
  check('F3', 'GET /api/formulare -> 405', 405, wrongMethod.status, wrongMethod.status === 405)

  // Next normalisiert Trailing-Slash per 308 auf die Route ohne Slash (POC: trailingSlash nicht gesetzt)
  const slash = await fetch(BASE + '/kontakt/', { redirect: 'manual' })
  check('F4', 'GET /kontakt/ -> 308 auf /kontakt (Next-Default trailingSlash=false)', 308, slash.status, slash.status === 308)

  // ===================== U. Client-Vertrag: Token aus gerenderter Seite ==
  // Simuliert den Absendeweg der React-Komponente: ts/sig/submissionId kommen
  // aus dem HTML der Seite, optionale Felder werden als leerer String gesendet.
  await new Promise((r) => setTimeout(r, 3500))
  const kTok = tokenFromHtml(kHtml)
  check('U0', 'ts/sig/submissionId aus /kontakt-HTML lesbar', '3 Werte', Object.values(kTok).filter(Boolean).length, Boolean(kTok.ts && kTok.sig && kTok.submissionId))
  const u1 = await postForm(
    {
      form: 'kontakt',
      ...kTok,
      hp: '',
      source: { pagePath: '/kontakt', referrerHost: undefined },
      form_fields: {
        name: 'UI Test',
        firma: 'UI Test GmbH',
        email: `poc-ui-${RUN}@example.test`,
        telefonnummer: '',
        website: 'https://ui-test.example',
        anzahl_filialen: 'mehr als 1000',
        message: '',
        datenschutz: true,
      },
    },
    '198.51.100.9',
  )
  check('U1', 'Submit mit Seiten-Token + leeren optionalen Feldern (/kontakt)', 200, u1.status, u1.status === 200 && Boolean(u1.json?.leadId))

  const tTok = tokenFromHtml(tHtml)
  const u2 = await postForm(
    {
      form: 'terminbuchen',
      ...tTok,
      hp: '',
      source: { pagePath: '/terminbuchen' },
      form_fields: {
        name: 'UI Warteliste',
        firma: 'UI Warteliste GmbH',
        email: `poc-ui-wl-${RUN}@example.test`,
        telefonnummer: '',
        website: 'https://ui-warteliste.example',
        anzahl_filialen: '5',
        message: '',
        datenschutz: true,
      },
    },
    '198.51.100.9',
  )
  check('U2', 'Submit mit Seiten-Token, anzahl_filialen als String "5" (/terminbuchen)', 200, u2.status, u2.status === 200 && Boolean(u2.json?.leadId))

  // ===================== E. Kein Key im Client-Bundle =====================
  const kontaktJs = [...kHtml.matchAll(/\/_next\/static\/chunks\/[^"']+\.js/g)].map((m) => m[0])
  let keyLeak = false
  for (const src of new Set(kontaktJs)) {
    const js = await api(src)
    if (/xkeysib-[A-Za-z0-9]/.test(js.text) || js.text.includes('BREVO_API_KEY')) keyLeak = true
  }
  check('S1', 'Client-Bundle enthaelt keinen Brevo-Key', 'kein Treffer', keyLeak ? 'TREFFER' : 'kein Treffer', !keyLeak, { geprueftChunks: new Set(kontaktJs).size })

  // ===================== Report ===========================================
  const passed = results.filter((r) => r.pass).length
  const failed = results.length - passed
  const report = { run: new Date().toISOString(), base: BASE, brevoKeySet: Boolean(process.env.BREVO_API_KEY?.trim()), total: results.length, passed, failed, results }
  fs.writeFileSync('formular-test-report.json', JSON.stringify(report, null, 2))
  console.log(`\n${passed}/${results.length} Pruefungen bestanden, ${failed} fehlgeschlagen. Report: formular-test-report.json`)
  process.exit(failed === 0 ? 0 : 1)
}

main().catch((err) => {
  console.error('Testlauf abgebrochen:', err)
  process.exit(2)
})
