import { BREADCRUMBS, NAV, PAGE_EXTRA_JSONLD, SITE_ORIGIN } from './originalData'

type Json = Record<string, unknown>

/**
 * JSON-LD 1:1 wie im Original (omlocal.de, Yoast-Graph):
 *  - SiteNavigationElement-Graph (39 Items) auf jeder Seite
 *  - BreadcrumbList auf jeder Seite ausser der Startseite
 *  - zusaetzlich WebSite+Organization auf /, ContactPage auf /kontakt/,
 *    AboutPage auf /ueber-uns/ (Objekte woertlich aus dem Original, s. originalData.ts)
 *
 * Reihenfolge im <script> wie im Original: Startseite Graph zuerst, sonst Seiten-Typ zuerst.
 */
export function buildJsonLd(path: string): Json[] {
  const graph: Json[] = NAV.map((n) => ({
    '@context': 'https://schema.org/',
    '@type': 'SiteNavigationElement',
    '@id': n.id,
    name: n.name,
    url: n.url,
  }))

  const crumbs = BREADCRUMBS[path]
  if (crumbs && crumbs.length) {
    const base = SITE_ORIGIN + path
    graph.push({
      '@context': 'https://schema.org/',
      '@type': 'BreadcrumbList',
      '@id': `${base}#breadcrumb`,
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@id': c.url, name: c.name },
      })),
    })
  }

  const graphNode: Json = { '@context': 'https://schema.org/', '@graph': graph }
  const extra = (PAGE_EXTRA_JSONLD[path] ?? []) as Json[]

  return path === '/' ? [graphNode, ...extra] : [...extra, graphNode]
}

/** JSON-LD-Script-Body; '<' escapen, damit der String nicht das Script-Tag schliesst. */
export function jsonLdScript(jsonLd: Json[]): string {
  return JSON.stringify(jsonLd).replace(/</g, '\\u003c')
}
