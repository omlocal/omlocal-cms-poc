import { unstable_cache } from 'next/cache'
import type { Footer, Header, Setting } from '@/payload-types'
import { getPayloadClient } from './client'
import { TAGS } from './tags'

const TTL = 3600

type GlobalSlug = 'settings' | 'header' | 'footer'

/**
 * Liest ein Global ueber die Datenschicht mit Tags ('globals', 'globals:<slug>').
 * Wirft weiter, wenn die Tabelle fehlt -> safeGlobal faengt und liefert den Fallback
 * (ein Fehler wird von unstable_cache NICHT gecacht, der Fallback bleibt ungecacht).
 */
function readGlobal<T>(slug: GlobalSlug): Promise<T> {
  const cached = unstable_cache(
    async () => {
      const payload = await getPayloadClient()
      return (await payload.findGlobal({ slug, depth: 2 })) as T
    },
    ['cms:global', slug],
    { tags: [TAGS.globals, TAGS.global(slug)], revalidate: TTL },
  )
  return cached()
}

/** Fällt zurueck, wenn die Globals-Tabelle im Build noch fehlt (z.B. Schema-Push steht aus). */
async function safeGlobal<T>(slug: GlobalSlug, fallback: T): Promise<T> {
  try {
    return await readGlobal<T>(slug)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    // Fehlende Tabelle (42P01) im Build: leer zurueckgeben, nicht abbrechen.
    // Im Betrieb (laeuft nach bootstrap:db) gibt es die Tabelle.
    console.warn(`[cms] Global "${slug}" nicht lesbar: ${msg} — Fallback leer`)
    return fallback
  }
}

export async function getSettings(): Promise<Setting> {
  return safeGlobal<Setting>('settings', {} as Setting)
}

export async function getHeader(): Promise<Header> {
  return safeGlobal<Header>('header', { nav: [] } as unknown as Header)
}

export async function getFooter(): Promise<Footer> {
  return safeGlobal<Footer>('footer', {} as Footer)
}

export async function getGlobals(): Promise<{ settings: Setting; header: Header; footer: Footer }> {
  const [settings, header, footer] = await Promise.all([getSettings(), getHeader(), getFooter()])
  return { settings, header, footer }
}
