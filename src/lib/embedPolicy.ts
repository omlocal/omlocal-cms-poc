/**
 * Sicherheitsrichtlinie fuer den embed-Block (Elementor `html.default`).
 * Reines TS ohne React/CSS, damit es unabhaengig testbar ist
 * (Renderer: src/components/blocks/Embed.tsx).
 *
 * Regeln:
 *  1. <script src="..."> wird nur durchgelassen, wenn die URL auf die eigene Domain
 *     (omlocal.de / www.omlocal.de) zeigt ODER exakt der expliziten Freigabe
 *     `scriptSrc` des Blocks entspricht. Sonst: Tag entfernt + Eintrag in `blocked`.
 *  2. Inline-<script> wird nur durchgelassen, wenn der Code KEINE fremde Referenz
 *     enthaelt (kein http(s)://, kein //host, kein fetch/XHR/import/sendBeacon).
 *  3. Inline-Event-Handler (onclick="…") mit fremder Referenz werden entfernt.
 *  4. Third-Party-iframes laufen NICHT hier, sondern ueber EmbedFrame (Klick-zum-Laden).
 */
const OWN_HOSTS = ['omlocal.de', 'www.omlocal.de']

export function hostOf(url: string): string | null {
  try {
    return new URL(url, 'https://omlocal.de').hostname.toLowerCase()
  } catch {
    return null
  }
}

export function isOwnUrl(url: string): boolean {
  const u = (url || '').trim()
  if (!u) return false
  if (u.startsWith('/') && !u.startsWith('//')) return true
  const h = hostOf(u)
  return !!h && OWN_HOSTS.includes(h)
}

/** Inline-Script referenziert einen fremden Host / Netzwerkzugriff? */
const EXTERNAL_REF = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}|\bfetch\s*\(|\bXMLHttpRequest\b|\bimport\s*\(|navigator\.sendBeacon/i

const SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
const SRC_ATTR = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i

export function filterEmbedHtml(
  html: string,
  opts: { scriptSrc?: string | null } = {},
): { html: string; blocked: string[] } {
  const allowedExternal = (opts.scriptSrc ?? '').trim()
  const blocked: string[] = []
  const out = (html || '').replace(SCRIPT_RE, (full, attrs: string, body: string) => {
    const srcM = attrs.match(SRC_ATTR)
    const src = srcM ? (srcM[1] ?? srcM[2] ?? srcM[3] ?? '').trim() : ''
    if (src) {
      if (isOwnUrl(src) || (allowedExternal && src === allowedExternal)) return full
      blocked.push(src)
      return ''
    }
    if (EXTERNAL_REF.test(body)) {
      blocked.push('inline-script mit externer Referenz')
      return ''
    }
    return full
  })
  const cleaned = out.replace(/\son[a-z]+\s*=\s*("([^"]*)"|'([^']*)')/gi, (full, _q, dq: string, sq: string) => {
    const v = dq ?? sq ?? ''
    if (EXTERNAL_REF.test(v)) {
      blocked.push('inline-event-handler mit externer Referenz')
      return ''
    }
    return full
  })
  return { html: cleaned, blocked }
}
