/* eslint-disable no-console */
/**
 * Container-Start: legt das Schema an (Payload-Drizzle-Push), bevor `next start` laeuft.
 *
 * Hintergrund: Payload pusht das Schema nur, wenn NODE_ENV !== 'production'.
 * In Produktion (NODE_ENV=production) braeuchte es Migrationsdateien
 * (`payload migrate:create` gegen eine laufende Postgres-Instanz). Fuer den POC
 * uebernimmt dieser Bootstrap das einmalige Anlegen; er ist idempotent (Push ohne
 * Aenderungen = No-op).
 *
 * Aufruf im Container:  NODE_ENV=development npx tsx scripts/bootstrap-db.ts
 */
import 'dotenv/config'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const uri = process.env.DATABASE_URI || 'file:./omlocal-cms.db'
const kind = /^postgres(ql)?:\/\//i.test(uri) ? 'postgres' : 'sqlite'

async function main() {
  const payload = await getPayload({ config })
  payload.logger.info(`[bootstrap] Schema bereit (${kind})`)
  process.exit(0)
}

main().catch((e) => {
  console.error('[bootstrap] FEHLER', e)
  process.exit(1)
})
