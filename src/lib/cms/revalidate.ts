/**
 * Revalidation-Helfer: Entwerten der Next-Caches (Tag + Path) aus Payload-Hooks
 * und aus POST /api/revalidate.
 *
 * Next 16.3.3 (node_modules/next/dist/server/web/spec-extension/revalidate.d.ts):
 *   revalidateTag(tag, profile)   // profile ist PFLICHT: 'max' | { expire } | ...
 *   revalidatePath(path, type?)
 * `updateTag(tag)` gibt es nur in Server Actions, nicht im Route Handler.
 *
 * Profil-Wahl: Die Spec (frontend-routes.md §9.1) nennt `revalidateTag(tag, 'max')`.
 * 'max' markiert Eintraege nur als STALE (expire = Infinity) -> der naechste Request
 * liefert noch das alte HTML und regeneriert im Hintergrund. Fuer "Aenderung sofort
 * sichtbar" wird hier `{ expire: 0 }` benutzt: FileSystemCache.revalidateTag setzt
 * expired = now, der naechste Request rendert frisch. `revalidatePath` laeuft ohne
 * Profil und entwertet das vorgenerierte HTML sofort.
 *
 * Ausserhalb eines Next-Request-Kontexts (z. B. `npm run seed:all` als tsx-Prozess)
 * wirft revalidateTag "Invariant: static generation store missing". Das wird
 * abgefangen; ist REVALIDATE_URL + REVALIDATE_SECRET gesetzt, geht der Aufruf
 * stattdessen per HTTP an POST /api/revalidate.
 */
import { revalidatePath, revalidateTag } from 'next/cache'
import { HOME_ALIASES, HOME_SLUG, pathFromSlug } from '@/lib/routing/slug'
import { TAGS, pageTag } from './tags'

/** Sofortige Entwertung (statt SWR wie beim Profil 'max'). */
const IMMEDIATE = { expire: 0 } as const

export type RevalidateOutcome = {
  ok: boolean
  tags: string[]
  paths: string[]
  /** Fehler nur aus dem In-Process-Weg (z. B. kein Next-Kontext im Seed-Skript) */
  errors: string[]
}

/** DB-Slug -> Cache-Slug (Startseiten-Alias wird zu '') */
function cacheSlug(raw: string | null | undefined): string {
  const s = (raw ?? '').replace(/^\/+|\/+$/g, '').toLowerCase()
  if (s === '' || (HOME_ALIASES as readonly string[]).includes(s)) return HOME_SLUG
  return s
}

/**
 * Entwertet Tags + Pfade im laufenden Next-Prozess.
 * Wirft nie; Fehler landen im Outcome (und optional im HTTP-Fallback).
 */
export function applyRevalidation(tags: string[] = [], paths: string[] = []): RevalidateOutcome {
  const errors: string[] = []
  const uniqueTags = [...new Set(tags)]
  const uniquePaths = [...new Set(paths)]

  for (const tag of uniqueTags) {
    try {
      revalidateTag(tag, IMMEDIATE)
    } catch (err) {
      errors.push(`revalidateTag(${tag}): ${err instanceof Error ? err.message : String(err)}`)
    }
  }
  for (const path of uniquePaths) {
    try {
      revalidatePath(path)
    } catch (err) {
      errors.push(`revalidatePath(${path}): ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  if (errors.length > 0) {
    console.warn('[revalidate] In-Process-Entwertung nicht moeglich:', errors[0])
  }

  return { ok: errors.length === 0, tags: uniqueTags, paths: uniquePaths, errors }
}

function pathForCacheSlug(slug: string): string {
  return pathFromSlug(slug)
}

/**
 * Seiten geaendert/geloescht -> page:<slug>, pages, sitemap + Pfad + Sitemap-Route.
 * `rawSlugs` darf undefined/null enthalten (z. B. previousDoc ohne slug).
 */
export function revalidatePageSlugs(rawSlugs: (string | null | undefined)[]): RevalidateOutcome {
  const tags: string[] = [TAGS.pages, TAGS.sitemap]
  const paths: string[] = ['/sitemap.xml']

  for (const raw of rawSlugs) {
    if (raw === null || raw === undefined) continue
    const slug = cacheSlug(raw)
    tags.push(pageTag(slug))
    paths.push(pathForCacheSlug(slug))
  }

  return applyRevalidation(tags, paths)
}

/** Global (header|footer|settings) geaendert -> Layout aller Seiten + Tags. */
export function revalidateGlobal(slug: string): RevalidateOutcome {
  const tags: string[] = [TAGS.globals, TAGS.global(slug)]
  const paths: string[] = ['/', '/sitemap.xml']
  const outcome = applyRevalidation(tags, paths)
  // Layout-Cache (Header/Footer/Metadata hängen an JEDER Seite) zusaetzlich leeren.
  try {
    revalidatePath('/', 'layout')
  } catch (err) {
    outcome.errors.push(`revalidatePath(/, layout): ${err instanceof Error ? err.message : String(err)}`)
    outcome.ok = false
  }
  return outcome
}

/** Redirects geaendert -> Tag + In-Process-Tabelle im Proxy (src/lib/routing/redirects.ts). */
export function revalidateRedirects(): RevalidateOutcome {
  return applyRevalidation([TAGS.redirects], [])
}

/** Medien geaendert -> Tag + alle Seiten (Bilder haengen an beliebigen Seiten). */
export function revalidateMedia(): RevalidateOutcome {
  const outcome = applyRevalidation([TAGS.media, TAGS.pages], [])
  try {
    revalidatePath('/', 'layout')
  } catch (err) {
    outcome.errors.push(`revalidatePath(/, layout): ${err instanceof Error ? err.message : String(err)}`)
    outcome.ok = false
  }
  return outcome
}

/** Alles (ohne Slug im /api/revalidate-Body). */
export function revalidateEverything(): RevalidateOutcome {
  const outcome = applyRevalidation(
    [TAGS.pages, TAGS.sitemap, TAGS.globals, TAGS.global('header'), TAGS.global('footer'), TAGS.global('settings'), TAGS.redirects, TAGS.media],
    ['/', '/sitemap.xml'],
  )
  try {
    revalidatePath('/', 'layout')
  } catch (err) {
    outcome.errors.push(`revalidatePath(/, layout): ${err instanceof Error ? err.message : String(err)}`)
    outcome.ok = false
  }
  return outcome
}

/**
 * HTTP-Fallback fuer Aufrufe ausserhalb des Next-Prozesses (Seed-/Import-Skripte):
 * POST an REVALIDATE_URL (Default: <NEXT_PUBLIC_SERVER_URL>/api/revalidate) mit
 * Header x-revalidate-secret: REVALIDATE_SECRET. Nur wenn In-Process fehlschlug.
 */
export async function httpFallbackRevalidate(
  body: { slugs?: string[]; tags?: string[]; paths?: string[] },
): Promise<boolean> {
  const secret = process.env.REVALIDATE_SECRET
  const base = process.env.REVALIDATE_URL || process.env.NEXT_PUBLIC_SERVER_URL
  if (!secret || !base) return false
  const url = process.env.REVALIDATE_URL
    ? process.env.REVALIDATE_URL
    : `${base.replace(/\/+$/, '')}/api/revalidate`
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-revalidate-secret': secret },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(3000),
    })
    return res.ok
  } catch {
    return false
  }
}

/**
 * Gemeinsamer Einstieg fuer Hooks: erst In-Process, bei Fehler (kein Next-Kontext)
 * optional HTTP-Fallback. Gibt das Outcome zurueck (fuer Logging).
 */
export async function revalidateWithFallback(
  outcome: RevalidateOutcome,
  httpBody: { slugs?: string[]; tags?: string[]; paths?: string[] },
): Promise<RevalidateOutcome> {
  if (!outcome.ok && httpBody && (httpBody.slugs || httpBody.tags || httpBody.paths)) {
    const ok = await httpFallbackRevalidate(httpBody)
    if (ok) outcome.ok = true
  }
  return outcome
}
