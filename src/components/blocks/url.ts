const SELF_HOSTS = ['omlocal.de', 'www.omlocal.de']

/**
 * URL-Normalisierung (block-renderer-spec §1.6):
 * 46 Buttons tragen absolute https://omlocal.de/...-URLs -> interne Pfade,
 * damit next/link greift (kein Vollseiten-Reload).
 */
export function normalizeHref(raw: string | null | undefined): string | null {
  const s = (raw ?? '').trim()
  if (!s || s === '#' || /^javascript:/i.test(s)) return null
  if (s.startsWith('mailto:') || s.startsWith('tel:')) return s
  if (s.startsWith('//')) return `https:${s}`
  if (/^https?:\/\//i.test(s)) {
    try {
      const u = new URL(s)
      if (SELF_HOSTS.includes(u.hostname)) return `${u.pathname}${u.search}${u.hash}`
      return u.toString()
    } catch {
      return null
    }
  }
  return s.startsWith('/') ? s : `/${s}`
}

export function isInternal(href: string): boolean {
  return href.startsWith('/')
}

/** '• '-Aufzaehlungen in ctaBanner-Texten -> lead + bullets (nur ab 2 Bullets). */
export function splitBullets(raw: string | null | undefined): { lead: string; bullets: string[] } {
  const text = (raw ?? '').trim()
  if (!text) return { lead: '', bullets: [] }
  const parts = text.split(/\s*•\s*/).map((p) => p.trim()).filter(Boolean)
  if (parts.length < 2) return { lead: text, bullets: [] }
  return { lead: parts[0], bullets: parts.slice(1) }
}
