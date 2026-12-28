/* eslint-disable no-console */
/**
 * Importiert die Redirect-Matrix (website/redirects.csv) in die Payload-Collection `redirects`.
 *
 * Quelle: data/redirects.csv (Kopie von ../omlocal-operativ/website/redirects.csv,
 *         ueberschreibbar per REDIRECTS_CSV). Spalten: from,to,status,grund (UTF-8, gequotet).
 *
 * Verhalten:
 *   - Upsert per `from` (normalisiert: klein, fuehrender + abschliessender Slash)
 *   - Zeilen mit status 410 haben kein Ziel (to leer)
 *   - Stale-Redirects (from nicht in der CSV) werden entfernt, damit die Collection
 *     exakt der CSV-Matrix entspricht (Slash-/Case-Regeln macht der Proxy, nicht die DB)
 *   - Report: redirect-import-report.json im Projektroot
 *
 * Idempotent. Aufruf: npm run seed:redirects
 */
import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import config from '../payload.config'
import { normalizeFrom } from '../lib/routing/redirects'

const PROJECT = process.cwd()
const REPO_CSV = path.resolve(PROJECT, 'data', 'redirects.csv')
const OPERATIV_CSV = path.resolve(PROJECT, '..', 'omlocal-operativ', 'website', 'redirects.csv')
const CSV_FILE =
  process.env.REDIRECTS_CSV ||
  (fs.existsSync(REPO_CSV) ? REPO_CSV : OPERATIV_CSV)
const REPORT_FILE = path.resolve(PROJECT, process.env.REDIRECTS_REPORT || 'redirect-import-report.json')

type CsvRow = { from: string; to: string; status: 301 | 302 | 410; grund: string }

/** Minimaler CSV-Parser (RFC 4180): Quotes, doppelte Quotes, Komma, CRLF/LF. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  const src = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
      continue
    }
    if (ch === '"') inQuotes = true
    else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      row.push(field)
      field = ''
      if (row.some((c) => c.trim() !== '')) rows.push(row)
      row = []
    } else field += ch
  }
  if (field !== '' || row.length) {
    row.push(field)
    if (row.some((c) => c.trim() !== '')) rows.push(row)
  }
  return rows
}

function readRedirectsCsv(file: string): CsvRow[] {
  if (!fs.existsSync(file)) throw new Error(`CSV nicht gefunden: ${file}`)
  const table = parseCsv(fs.readFileSync(file, 'utf8'))
  if (table.length === 0) throw new Error(`CSV ist leer: ${file}`)
  const header = table[0].map((h) => h.trim().toLowerCase())
  const idx = {
    from: header.indexOf('from'),
    to: header.indexOf('to'),
    status: header.indexOf('status'),
    grund: header.indexOf('grund'),
  }
  if (idx.from < 0 || idx.to < 0 || idx.status < 0) {
    throw new Error(`CSV-Kopfzeile muss from,to,status,grund enthalten (gefunden: ${table[0].join(',')})`)
  }
  const out: CsvRow[] = []
  for (let r = 1; r < table.length; r++) {
    const cols = table[r]
    const from = normalizeFrom(cols[idx.from] ?? '')
    const toRaw = (cols[idx.to] ?? '').trim()
    const statusNum = Number((cols[idx.status] ?? '').trim())
    const grund = idx.grund >= 0 ? (cols[idx.grund] ?? '').trim() : ''
    if (!from) throw new Error(`Zeile ${r + 1}: from fehlt`)
    if (![301, 302, 410].includes(statusNum)) {
      throw new Error(`Zeile ${r + 1}: status "${cols[idx.status]}" nicht unterstuetzt (301/302/410)`)
    }
    const status = statusNum as 301 | 302 | 410
    const to = status === 410 ? '' : normalizeFrom(toRaw)
    if (status !== 410 && !to) throw new Error(`Zeile ${r + 1}: to fehlt fuer status ${status}`)
    if (status !== 410 && to === from) throw new Error(`Zeile ${r + 1}: Selbst-Redirect ${from} -> ${to}`)
    out.push({ from, to, status, grund })
  }
  // doppelte from-Zeilen sind ein CSV-Fehler
  const seen = new Set<string>()
  for (const row of out) {
    if (seen.has(row.from)) throw new Error(`Doppelter from-Pfad in CSV: ${row.from}`)
    seen.add(row.from)
  }
  return out
}

async function main() {
  const rows = readRedirectsCsv(CSV_FILE)
  const payload = await getPayload({ config })

  const existing = await payload.find({
    collection: 'redirects',
    limit: 1000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  const existingByFrom = new Map<string, (typeof existing.docs)[number]>()
  for (const d of existing.docs) existingByFrom.set(normalizeFrom(d.from), d)

  const reportRows: {
    from: string
    to: string
    status: number
    note: string
    action: 'created' | 'updated' | 'unchanged'
    id: number | string
  }[] = []
  const removed: { id: number | string; from: string }[] = []
  let created = 0
  let updated = 0
  let unchanged = 0

  for (const row of rows) {
    const data = { from: row.from, to: row.to, status: String(row.status), note: row.grund }
    const prev = existingByFrom.get(row.from)
    if (prev) {
      const same =
        normalizeFrom(prev.to ?? '') === row.to &&
        String(prev.status) === String(row.status) &&
        (prev.note ?? '') === row.grund
      if (same) {
        unchanged++
        reportRows.push({ from: row.from, to: row.to, status: row.status, note: row.grund, action: 'unchanged', id: prev.id })
      } else {
        await payload.update({
          collection: 'redirects',
          id: prev.id,
          data: data as any,
          overrideAccess: true,
        })
        updated++
        reportRows.push({ from: row.from, to: row.to, status: row.status, note: row.grund, action: 'updated', id: prev.id })
        console.log(`UPD ${row.from} -> ${row.to || '(410)'} [${row.status}]`)
      }
    } else {
      const doc = await payload.create({
        collection: 'redirects',
        data: data as any,
        overrideAccess: true,
      })
      created++
      reportRows.push({ from: row.from, to: row.to, status: row.status, note: row.grund, action: 'created', id: doc.id })
      console.log(`NEW ${row.from} -> ${row.to || '(410)'} [${row.status}]`)
    }
  }

  // Stale: alles in der Collection, was nicht in der CSV steht (z. B. alte Seed-Duplikate
  // der Slash-Regeln) -> entfernen, CSV ist die einzige Quelle der Redirect-Matrix.
  const csvSet = new Set(rows.map((r) => r.from))
  for (const d of existing.docs) {
    const key = normalizeFrom(d.from)
    if (!csvSet.has(key)) {
      await payload.delete({ collection: 'redirects', id: d.id, overrideAccess: true })
      removed.push({ id: d.id, from: key })
      console.log(`DEL ${key} (nicht in CSV)`)
    }
  }

  const finalCount = (await payload.find({ collection: 'redirects', limit: 1000, pagination: false })).totalDocs

  const report = {
    generatedAt: new Date().toISOString(),
    csv: CSV_FILE,
    target: process.env.DATABASE_URI || '(default)',
    rowsInCsv: rows.length,
    created,
    updated,
    unchanged,
    removed: removed.length,
    removedRows: removed,
    totalInCollection: finalCount,
    rows: reportRows,
  }
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2))
  console.log(
    JSON.stringify(
      {
        csv: CSV_FILE,
        rowsInCsv: rows.length,
        created,
        updated,
        unchanged,
        removed: removed.length,
        totalInCollection: finalCount,
        report: REPORT_FILE,
      },
      null,
      2,
    ),
  )
  console.log('REDIRECT_IMPORT_OK')
  process.exit(0)
}

main().catch((err) => {
  console.error('REDIRECT_IMPORT_FAILED', err)
  process.exit(1)
})
