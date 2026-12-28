/**
 * Slug <-> Pfad. Slug ist der Pfad ohne fuehrenden/abschliessenden Slash.
 *
 * Abweichung zur Spec (frontend-routes.md §3.1): die Startseite liegt im
 * POC-Import als slug "startseite" in der DB (import-all.ts). Statt die Daten
 * umzuschreiben, ist "startseite" ein Alias fuer die Startseite: "" und
 * "startseite" sind derselbe Pfad "/", /startseite/ wird per proxy.ts auf / geleitet.
 */
export const HOME_SLUG = ''
export const HOME_ALIASES = ['startseite', 'home', 'index'] as const

/** '/branchen/apotheken/' -> 'branchen/apotheken'; '/' -> '' */
export function slugFromPath(pathname: string): string {
  const p = pathname.replace(/^\/+|\/+$/g, '')
  const decoded = decodeURI(p).toLowerCase()
  return HOME_ALIASES.includes(decoded as (typeof HOME_ALIASES)[number]) ? HOME_SLUG : decoded
}

/** '' -> '/'; 'branchen/apotheken' -> '/branchen/apotheken/' */
export function pathFromSlug(slug: string | null | undefined): string {
  const s = (slug ?? '').replace(/^\/+|\/+$/g, '')
  if (s === '' || HOME_ALIASES.includes(s as (typeof HOME_ALIASES)[number])) return '/'
  return `/${s}/`
}

/** DB-Slug -> kanonischer Seitenpfad (Startseiten-Alias wird zu '/') */
export function canonicalPathFromDbSlug(slug: string): string {
  return pathFromSlug(slug)
}

/** Gliederung fuer Breadcrumbs / Tracking (page_type laut frontend-routes.md §3.2) */
export function sectionOf(slug: string): string | null {
  if (!slug || HOME_ALIASES.includes(slug as (typeof HOME_ALIASES)[number])) return 'start'
  if (slug === 'pricing' || slug === 'pricing-rechner') return 'pricing'
  if (slug === 'ueber-uns') return 'ueber-uns'
  if (slug === 'kontakt' || slug === 'terminbuchen') return 'kontakt'
  const first = slug.split('/')[0]
  if (slug.includes('/')) return first
  return ['branchen', 'features', 'use-cases', 'services'].includes(first) ? first : 'hub'
}

/** Segment fuer die Mega-Menue-Zuordnung: '/features/storefinder/' -> 'features' */
export function topSegment(url: string): string | null {
  const s = slugFromPath(url)
  if (!s) return null
  return s.split('/')[0]
}

/** Pfad hat Datei-Endung (dann keine Seitenroute, kein Trailing-Slash-Urteil) */
export function hasFileExtension(pathname: string): boolean {
  return /\.[a-z0-9]{2,5}$/i.test(pathname)
}
