/**
 * Pfad-Kanonisierung (proxy.ts): Gross/Klein, Doppel-Slash, /startseite, Slash-Form.
 * Reihenfolge wie website/url-varianten.md §3.3.
 */
import { HOME_ALIASES, hasFileExtension } from './slug'

export type Canonical =
  | { kind: 'ok' }
  | { kind: 'redirect'; to: string }
  | { kind: 'gone' }

const WP_PATTERNS = /^\/(wp-|xmlrpc\.php|feed\/?$|wp-json|wp-sitemap)/i

export function canonicalizePath(pathname: string): Canonical {
  if (!pathname.startsWith('/')) pathname = `/${pathname}`

  // WordPress-Altpfade: dauerhaft weg (url-varianten.md §4)
  if (WP_PATTERNS.test(pathname)) return { kind: 'gone' }

  // /seo-unterstutzung/<slug>/ -> 410 (Muster, redirects.md §5 E3)
  if (/^\/seo-unterstutzung\//i.test(pathname)) return { kind: 'gone' }

  // 1) Doppel-Slashes zusammenziehen
  let p = pathname.replace(/\/{2,}/g, '/')

  // 2) Kleinschreibung
  const lower = p.toLowerCase()
  if (lower !== p) p = lower

  // 3) /startseite(/|$), /home, /index -> /
  const bare = p.replace(/^\/+|\/+$/g, '')
  if ((HOME_ALIASES as readonly string[]).includes(bare)) {
    return { kind: 'redirect', to: '/' }
  }

  // 4) Statische Dateien (sitemap.xml, robots.txt, favicon ...) unangetastet lassen
  if (hasFileExtension(p)) {
    return p === pathname ? { kind: 'ok' } : { kind: 'redirect', to: p }
  }

  // 5) Trailing Slash erzwingen (kanonische Form; 301 kommt sonst aus Traefik)
  if (!p.endsWith('/')) p = `${p}/`

  if (p === pathname) return { kind: 'ok' }
  return { kind: 'redirect', to: p }
}
