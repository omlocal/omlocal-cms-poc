/**
 * In-Memory-Rate-Limit pro IP-Hash (erste Schicht).
 * Bewusst einfach: ein Prozess, ein Fenster. Bei mehr als einer App-Instanz
 * wirkungslos -> dann Redis/DB-Zaehler noetig (offener Punkt im Pruefbericht).
 */

type Bucket = { hits: number[]; }

// globalThis, damit der Zaehler dev-Hot-Reload ueberlebt.
const globalKey = '__omlocal_form_rate_limit__'
const store: Map<string, Bucket> =
  (globalThis as unknown as Record<string, Map<string, Bucket>>)[globalKey] ??
  ((globalThis as unknown as Record<string, Map<string, Bucket>>)[globalKey] = new Map())

export const RATE_WINDOW_MS = Number(process.env.FORM_RATE_WINDOW_MS || 10 * 60 * 1000)
export const RATE_MAX = Number(process.env.FORM_RATE_MAX || 3)

function prune(bucket: Bucket, now: number) {
  bucket.hits = bucket.hits.filter((t) => now - t < RATE_WINDOW_MS)
}

/** true = Limit erreicht (Request ablehnen). */
export function isRateLimited(ipHash: string, now: number = Date.now()): boolean {
  const bucket = store.get(ipHash)
  if (!bucket) return false
  prune(bucket, now)
  return bucket.hits.length >= RATE_MAX
}

/** Erst nach erfolgreichem Lead-Anlegen aufrufen. */
export function recordAccepted(ipHash: string, now: number = Date.now()): void {
  const bucket = store.get(ipHash) ?? { hits: [] }
  prune(bucket, now)
  bucket.hits.push(now)
  store.set(ipHash, bucket)
}

export function resetRateLimit(): void {
  store.clear()
}
