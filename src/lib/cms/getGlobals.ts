import type { Footer, Header, Setting } from '@/payload-types'
import { getPayloadClient } from './client'

/** Fällt zurueck, wenn die Globals-Tabelle im Build noch fehlt (z.B. Schema-Push steht aus). */
async function safeGlobal<T>(slug: 'settings' | 'header' | 'footer', fallback: T): Promise<T> {
  try {
    const payload = await getPayloadClient()
    return (await payload.findGlobal({ slug, depth: 2 })) as T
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
