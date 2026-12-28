#!/usr/bin/env node
/**
 * Aufraeumen nach einem Testlauf, der versehentlich mit echtem Brevo-Key lief:
 * loescht die POC-Testkontakte (poc-*@example.test) aus Brevo und die
 * zugehoerigen Leads aus der lokalen POC-SQLite.
 *
 * Aufruf: node scripts/brevo-cleanup-poc-test.mjs   (Server muss laufen, BASE setzen)
 */
import 'dotenv/config'

const BASE = process.env.BASE || 'http://localhost:3000'
const KEY = process.env.BREVO_API_KEY
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@omlocal-poc.test'
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'PocAdmin!2026'
const TEST_MAIL = /^poc-[a-z0-9-]+@example\.test$/i

if (!KEY) {
  console.error('BREVO_API_KEY fehlt im Env - nichts zu loeschen.')
  process.exit(1)
}

const login = await fetch(BASE + '/api/users/login', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
})
const { token } = await login.json()

const list = await (await fetch(BASE + '/api/leads?limit=100&depth=0', { headers: { Authorization: `JWT ${token}` } })).json()
const mine = (list.docs || []).filter((d) => TEST_MAIL.test(d.email || ''))
console.log(`Leads mit Test-Mails in der POC-DB: ${mine.length}`)

for (const lead of mine) {
  // 1. Brevo-Kontakt loeschen (Identifier = E-Mail)
  const del = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(lead.email)}`, {
    method: 'DELETE',
    headers: { 'api-key': KEY, accept: 'application/json' },
  })
  console.log(`Brevo DELETE ${lead.email} -> ${del.status}`)
  // 2. Lead aus der POC-DB loeschen
  const dl = await fetch(`${BASE}/api/leads/${lead.id}`, { method: 'DELETE', headers: { Authorization: `JWT ${token}` } })
  console.log(`Payload DELETE lead ${lead.id} -> ${dl.status}`)
}
console.log('fertig')
