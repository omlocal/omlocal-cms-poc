/**
 * Bereinigung fuer rohes SVG-Markup (Feld `iconSvg` an iconBoxGrid-Items, Contract
 * Block-Renderer/Schema: das Original-SVG wird 1:1 uebernommen, aber nie ungefiltert
 * in dangerouslySetInnerHTML).
 *
 * Whitelist-Ansatz (nicht Blacklist):
 *  - nur <svg>, <path>, <g>, <circle>, <rect>, <line>, <polyline>, <polygon>, <defs>, <use>
 *  - nur Attribute aus einer festen Liste, keine on*-Handler, keine style-/id-/class-Attribute
 *  - href/xlink:href/src nur als lokale Referenz (#id) -> keine javascript:-/data:-URLs
 *  - alles hinter dem ersten </svg> wird verworfen
 *  - Textinhalt wird escaped (Icons enthalten keinen Text)
 */

const ALLOWED_TAGS = new Set([
  'svg',
  'path',
  'g',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'defs',
  'use',
])

/** Tags, die nie Inhalt haben (werden als <tag/> geschlossen). */
const VOID_TAGS = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'use'])

/** Attributnamen klein geschrieben; der HTML-Parser biegt viewbox/preserveaspectratio zurueck. */
const ALLOWED_ATTRS = new Set([
  'viewbox',
  'width',
  'height',
  'fill',
  'fill-opacity',
  'fill-rule',
  'clip-rule',
  'clip-path',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-opacity',
  'opacity',
  'transform',
  'd',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'points',
  'preserveaspectratio',
  'xmlns',
  'xmlns:xlink',
  'href',
  'xlink:href',
  'version',
  'role',
  'aria-hidden',
  'focusable',
])

const DANGEROUS_SCHEME = /^(javascript|vbscript|data)\s*:/i
const LOCAL_REF = /^#[A-Za-z_][\w:.-]*$/

const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escapeAttr = (s: string) => escapeText(s).replace(/"/g, '&quot;')

const ATTR_RE = /([a-zA-Z_:][a-zA-Z0-9_:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g
const TAG_RE = /<(\/?)([a-zA-Z][a-zA-Z0-9:_-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g

function sanitizeAttrs(raw: string): string {
  let out = ''
  ATTR_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = ATTR_RE.exec(raw))) {
    const name = m[1].toLowerCase()
    const value = m[2] ?? m[3] ?? m[4] ?? ''
    if (name.startsWith('on')) continue
    if (!ALLOWED_ATTRS.has(name)) continue
    const compact = value.replace(/[\s\u0000-\u001f]/g, '')
    if (DANGEROUS_SCHEME.test(compact)) continue
    if ((name === 'href' || name === 'xlink:href') && !LOCAL_REF.test(value.trim())) continue
    // Kein CSS-Ausbruch moeglich machen (url(...)/expression(...) in Praesentationsattributen).
    if (/url\s*\(/i.test(value) && !/^url\(\s*#[^)]+\)$/.test(value.trim())) continue
    out += ` ${name}="${escapeAttr(value)}"`
  }
  return out
}

/**
 * Gibt bereinigtes `<svg>…</svg>` zurueck oder null, wenn nichts Brauchbares uebrig bleibt.
 */
export function sanitizeSvg(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null
  const start = raw.search(/<svg[\s/>]/i)
  if (start < 0) return null
  const lower = raw.toLowerCase()
  const end = lower.indexOf('</svg>', start)
  const body = end > 0 ? raw.slice(start, end + '</svg>'.length) : raw.slice(start)

  let out = ''
  const stack: string[] = []
  let hasRoot = false

  TAG_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = TAG_RE.exec(body))) {
    // Textinhalt zwischen den Tags faellt weg (Icons tragen keinen Text; verhindert, dass
    // Inhalte wie "alert(1)" aus einem entfernten <script> als Text im SVG landen).
    const closing = m[1] === '/'
    const name = m[2].toLowerCase()
    const attrRaw = m[3] ?? ''

    if (!ALLOWED_TAGS.has(name)) continue

    if (closing) {
      if (name === 'svg') {
        // Rest des Dokuments abschneiden: das erste </svg> beendet das Icon.
        while (stack.length) out += `</${stack.pop()}>`
        break
      }
      if (stack[stack.length - 1] === name) {
        stack.pop()
        out += `</${name}>`
      }
      continue
    }

    if (name === 'svg') {
      if (hasRoot) continue
      hasRoot = true
      let attrs = sanitizeAttrs(attrRaw)
      if (!/aria-hidden/i.test(attrs)) attrs += ' aria-hidden="true"'
      if (!/focusable/i.test(attrs)) attrs += ' focusable="false"'
      out += `<svg${attrs}>`
      stack.push('svg')
      continue
    }

    let attrs = sanitizeAttrs(attrRaw)
    if (!hasRoot) continue
    const selfClosing = VOID_TAGS.has(name) || /\/\s*$/.test(attrRaw)
    if (selfClosing) {
      out += `<${name}${attrs}/>`
    } else {
      out += `<${name}${attrs}>`
      stack.push(name)
    }
  }

  if (!hasRoot) return null
  while (stack.length) out += `</${stack.pop()}>`
  return out
}

/** Erkennt, ob ein String SVG-Markup ist (fuer den Fallback auf das alte icon-Feld). */
export function looksLikeSvg(value?: string | null): boolean {
  return !!value && /<svg[\s/>]/i.test(value)
}
