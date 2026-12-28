import { getPayload, type Payload } from 'payload'
import config from '@/payload.config'

/**
 * Einzige Payload-Instanz pro Prozess (Local API, kein HTTP).
 * Der POC laeuft je Prozess gegen eine DB (SQLite-Datei oder Postgres-URI).
 */
let client: Promise<Payload> | null = null

export function getPayloadClient(): Promise<Payload> {
  if (!client) client = getPayload({ config })
  return client
}
