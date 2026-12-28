/**
 * Cache-Tag-Konstanten fuer die On-Demand-Revalidation (frontend-routes.md §9.2).
 *
 * Lesen setzt die Tags (unstable_cache in src/lib/cms/*), Schreiben entwertet sie
 * (Payload-Hooks in src/hooks/revalidate.ts bzw. POST /api/revalidate).
 */
export const TAGS = {
  /** Alle Seiten-Reads (getPage + getAllPages) */
  pages: 'pages',
  /** Sitemap-Daten (getAllPages) */
  sitemap: 'sitemap',
  /** Redirect-Tabelle */
  redirects: 'redirects',
  /** Medien (alt/crops) */
  media: 'media',
  /** Alle Globals zusammen */
  globals: 'globals',
  /** Einzelne Globals: 'globals:<slug>' */
  global: (slug: string) => `globals:${slug}`,
  /** Einzelne Seite: 'page:<slug>' (Startseite: slug = '') */
  page: (slug: string) => `page:${slug}`,
} as const

export function pageTag(slug: string): string {
  return `page:${slug}`
}
