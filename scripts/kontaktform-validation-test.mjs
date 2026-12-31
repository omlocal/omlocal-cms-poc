// Validierungstest /kontakt/ + POST /api/formulare - OHNE Live-Versand.
// Alle Faelle enden VOR Lead-Speicherung/Brevo-Sync (Validierung/Honeypot/Signatur).
// Usage: node scripts/kontaktform-validation-test.mjs [baseUrl]
// Playwright ist keine Projekt-Dependency: PLAYWRIGHT_MODULE=file:///.../node_modules/playwright/index.mjs setzen.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')

const BASE = process.argv[2] || 'http://127.0.0.1:3536'
const results = []
const check = (name, ok, info = '') => {
  results.push({ name, ok, info })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  ' + info : ''}`)
}

const token = async () => (await fetch(`${BASE}/api/formulare/token`, { cache: 'no-store' })).json()
const post = (body, ct = 'application/json') =>
  fetch(`${BASE}/api/formulare`, { method: 'POST', headers: { 'content-type': ct }, body: typeof body === 'string' ? body : JSON.stringify(body) })

const valid = {
  name: 'Test Person',
  firma: 'Testfirma',
  email: 'test@example.com',
  telefonnummer: '',
  website: 'https://example.com',
  anzahl_filialen: '1-10',
  message: '',
  datenschutz: true,
}

// --- API: Fehlerfaelle -----------------------------------------------------
{
  const t = await token()
  check('token: ts/sig/submissionId', Number.isInteger(t.ts) && /^[0-9a-f]{64}$/.test(t.sig) && /^[0-9a-f-]{36}$/.test(t.submissionId))

  let r = await post('x=1', 'application/x-www-form-urlencoded')
  check('API: falscher Content-Type -> 415', r.status === 415)

  r = await post('{kaputt')
  check('API: kaputtes JSON -> 400', r.status === 400)

  // leere Pflichtfelder (gueltige Signatur, aber zu frueh -> erst Envelope/Felder)
  r = await post({ form: 'kontakt', ...t, form_fields: { name: '', firma: '', email: '', website: '', anzahl_filialen: '', datenschutz: false } })
  let j = await r.json()
  check('API: leere Pflichtfelder, zu frueh -> 422 (Zeitfenster vor Feldpruefung)', r.status === 422)

  r = await post({ form: 'kontakt', ...t, hp: 'bot', form_fields: valid })
  check('API: Honeypot gefuellt -> 422 ohne Details', r.status === 422 && !(await r.json()).fieldErrors)

  r = await post({ form: 'kontakt', ...t, sig: '0'.repeat(64), form_fields: valid })
  check('API: falsche Signatur -> 422', r.status === 422)

  // zu schnell (<3 s) -> Zeitfenster greift vor Speicherung
  r = await post({ form: 'kontakt', ...t, form_fields: valid })
  check('API: Absenden < 3 s -> 422 (Zeitfenster)', r.status === 422)

  await new Promise((res) => setTimeout(res, 3500))
  const t2 = await token()
  await new Promise((res) => setTimeout(res, 3500))
  r = await post({ form: 'kontakt', ...t2, form_fields: { ...valid, email: 'kein-mail', website: 'example', anzahl_filialen: '500+', datenschutz: false } })
  j = await r.json()
  const fe = j.fieldErrors || {}
  check(
    'API: ungueltige E-Mail/Website/Select/Consent -> 422 + Feldfehler',
    r.status === 422 && fe.email && fe.website && fe.anzahl_filialen && fe.datenschutz,
    JSON.stringify(fe),
  )
  r = await post({ form: 'kontakt', ...t2, form_fields: { name: '', firma: '', email: '', website: '', anzahl_filialen: '', datenschutz: false } })
  j = await r.json()
  const fe2 = j.fieldErrors || {}
  check('API: leere Pflichtfelder -> 422 + Feldfehler je Pflichtfeld', r.status === 422 && ['name', 'firma', 'email', 'website', 'anzahl_filialen', 'datenschutz'].every((k) => fe2[k]), JSON.stringify(fe2))
  // Kein Gutfall-Test: ein gueltiger Submit wuerde Lead + echten Brevo-Kontakt schreiben.
}

// --- UI: leeres Formular -> Browser-Validierung, kein Request ---------------
{
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  let posted = 0
  page.on('request', (req) => {
    if (req.url().endsWith('/api/formulare') && req.method() === 'POST') posted++
  })
  await page.goto(`${BASE}/kontakt/`, { waitUntil: 'networkidle' })
  await page.addStyleTag({ content: '[data-consent-overlay],[class*=CookieBanner]{display:none!important}' })
  check('UI: kein "Kontaktformular laden", kein iframe', (await page.locator('text=Kontaktformular laden').count()) === 0 && (await page.locator('#formular iframe').count()) === 0)
  check('UI: Datenschutz-Checkbox required + Link /datenschutz/', await page.$eval('#form-field-datenschutz', (e) => e.required && !!e.parentElement.querySelector('a[href="/datenschutz/"]')))
  await page.click('form[name=kontaktform] button[type=submit]')
  await page.waitForTimeout(800)
  const msg = await page.$eval('#form-field-name', (e) => e.validationMessage)
  check('UI: leer absenden -> Browser-Pflichtfeldmeldung, kein POST', !!msg && posted === 0, `"${msg}"`)

  // Felder fuellen, Consent fehlt -> Browser blockiert weiterhin
  await page.fill('#form-field-name', 'Test Person')
  await page.fill('#form-field-firma', 'Testfirma')
  await page.fill('#form-field-email', 'test@example.com')
  await page.fill('#form-field-website', 'https://example.com')
  await page.selectOption('#form-field-anzahl_filialen', '1-10')
  await page.click('form[name=kontaktform] button[type=submit]')
  await page.waitForTimeout(500)
  const cmsg = await page.$eval('#form-field-datenschutz', (e) => e.validationMessage)
  check('UI: ohne Datenschutz-Haken -> blockiert, kein POST', !!cmsg && posted === 0, `"${cmsg}"`)

  // Serverseitiger Feldfehler sichtbar: Honeypot-freier Request mit Feldfehler via Intercept
  await page.route('**/api/formulare', (route) =>
    route.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ ok: false, message: 'Bitte prüfe die markierten Felder.', fieldErrors: { email: 'Bitte gib eine gültige Business-E-Mail-Adresse an.' } }) }),
  )
  await page.check('#form-field-datenschutz')
  await page.click('form[name=kontaktform] button[type=submit]')
  await page.waitForTimeout(800)
  const inline = await page.locator('#form-field-email-error').textContent().catch(() => null)
  const focused = await page.evaluate(() => document.activeElement?.id)
  check('UI: Server-Feldfehler inline + Fokus (Antwort gemockt, kein Versand)', !!inline && focused === 'form-field-email', `${inline} / focus=${focused}`)
  await browser.close()
}

const failed = results.filter((r) => !r.ok).length
console.log(`\n${results.length - failed}/${results.length} PASS`)
process.exit(failed ? 1 : 0)
