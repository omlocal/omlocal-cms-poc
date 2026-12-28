/**
 * Bekannte Seitenpfade (pages-Slugs) fuer den 404-Fallback in src/proxy.ts.
 *
 * Hintergrund: Next 16 rendert `notFound()` aus der Catch-all-Route als leere
 * Fehler-Shell (kein sichtbarer Text, keine Links). Damit ein unbekannter Pfad
 * trotzdem das vollstaendige 404-Dokument (src/app/global-not-found.tsx, Menue +
 * Footer + Inhalt, Status 404) bekommt, rewritet der Proxy unbekannte Pfade auf
 * /_not-found/.
 *
 * Kurz gecacht (60 s) wie die Redirect-Tabelle, damit der Proxy nicht pro Request
 * in die Datenbank schaut.
 */
import { getPayloadClient } from '@/lib/cms/client'
import { HOME_ALIASES, HOME_SLUG, pathFromSlug } from '@/lib/routing/slug'

const TTL_MS = 60_000

type PathCache = { at: number; paths: Set<string> }

const GLOBAL_KEY = '__omlocalKnownPaths'
const globalStore = globalThis as typeof globalThis & { [GLOBAL_KEY]?: PathCache | null }

/** '/branchen/apotheken/' -> '/branchen/apotheken' (fuer den Vergleich mit dem Request-Pfad) */
function bare(pathname: string): string {
  const s = (pathname ?? '').toLowerCase().replace(/\/+$/, '')
  return s === '' ? '' : s
}

export async function getKnownPaths(): Promise<Set<string>> {
  const cache = globalStore[GLOBAL_KEY]
  if (cache && Date.now() - cache.at < TTL_MS) return cache.paths

  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    limit: 500,
    pagination: false,
    depth: 0,
    select: { slug: true },
  })

  const paths = new Set<string>()
  for (const d of docs) {
    const p = pathFromSlug(d.slug as string)
    paths.add(bare(p))
    paths.add(bare(p) + '/') // mit Slash, je nach Request-Form
  }
  // Startseite ist unter '/', '' und den Home-Aliasen erreichbar
  for (const a of ['', '/', ...HOME_ALIASES.map((h) => `/${h}`), `/${HOME_SLUG}`] as string[]) {
    paths.add(bare(a))
    paths.add(bare(a) + '/')
  }

  globalStore[GLOBAL_KEY] = { at: Date.now(), paths }
  return paths
}

export async function isKnownPath(pathname: string): Promise<boolean> {
  const paths = await getKnownPaths()
  return paths.has(bare(pathname))
}

/** Entwertet den In-Process-Cache (Tests/Skripte). */
export function clearKnownPathCache() {
  globalStore[GLOBAL_KEY] = null
}
