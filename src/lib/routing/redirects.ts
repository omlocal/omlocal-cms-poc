/**
 * Redirect-Tabelle aus der Payload-Collection `redirects` (301/302/410).
 * Wird von src/proxy.ts bei jedem Request gelesen, aber pro Prozess kurz gecacht.
 */
import { getPayloadClient } from '@/lib/cms/client'

export type RedirectHit = { to: string; status: 301 | 302 | 410 }

const TTL_MS = 60_000

type RedirectCache = { at: number; map: Map<string, RedirectHit> }

// Cache am globalThis halten, damit Proxy-Bundle und Route-Handler-Bundle (Payload-
// Hooks rufen clearRedirectCache()) sich DENSELBEN Cache teilen (gleicher Node-Prozess).
const GLOBAL_KEY = '__omlocalRedirectCache'
const globalStore = globalThis as typeof globalThis & { [GLOBAL_KEY]?: RedirectCache | null }
function getCache(): RedirectCache | null {
  return globalStore[GLOBAL_KEY] ?? null
}
function setCache(next: RedirectCache | null) {
  globalStore[GLOBAL_KEY] = next
}

/** '/Test-Formular' -> '/test-formular/' (klein, fuehrender+abschliessender Slash) */
export function normalizeFrom(from: string): string {
  const s = (from ?? '').trim().toLowerCase()
  if (!s) return ''
  const withLead = s.startsWith('/') ? s : `/${s}`
  return withLead.endsWith('/') ? withLead : `${withLead}/`
}

export async function getActiveRedirects(): Promise<Map<string, RedirectHit>> {
  const cache = getCache()
  if (cache && Date.now() - cache.at < TTL_MS) return cache.map

  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'redirects',
    limit: 500,
    pagination: false,
    depth: 0,
  })

  const map = new Map<string, RedirectHit>()
  for (const d of docs) {
    const from = normalizeFrom(d.from)
    const status = Number(d.status) as 301 | 302 | 410
    const to = (d.to ?? '').trim()
    if (!from) continue
    if (status !== 410) {
      if (!to) continue
      if (normalizeFrom(to) === from) continue // Selbst-Redirect = Schleife -> verwerfen
    }
    map.set(from, { to, status })
  }

  setCache({ at: Date.now(), map })
  return map
}

/** Entwertet die In-Process-Tabelle (Redirect-Hooks, Tests/Skripte). */
export function clearRedirectCache() {
  setCache(null)
}
