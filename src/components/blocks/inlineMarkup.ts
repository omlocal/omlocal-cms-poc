/**
 * Inline-Markup in Textfeldern (z. B. hero.subheading) rendern, ohne zu escapen
 * und ohne HTML einzuschleusen.
 *
 * Das Original setzt in einzelnen Hero-Leads Inline-Formatierung ein
 * (z. B. /ueber-uns/: "<b>Thorsten Loth</b>"). Die Felder sind Textareas, der
 * Wortlaut steht dort 1:1 inkl. Tags. Damit React die Tags nicht als Text
 * ausgibt ("<b>..."), wird hier eine strikte Whitelist angewandt:
 *   - erlaubte Tags: b, strong, em, i, br (ohne Attribute)
 *   - alles andere wird verworfen (Tag weg, Inhalt bleibt Text)
 *   - der uebrige Text wird HTML-escaped
 * Rueckgabe null = kein Inline-Markup vorhanden -> Aufrufer rendert normalen Text
 * (React escaped dann selbst).
 */
const ALLOWED = new Set(['b', 'strong', 'em', 'i', 'br'])

function escapeHtml(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Enthaelt der Wert sichtbares Inline-Markup? (fuer Entscheidung Text vs. HTML) */
export function hasInlineMarkup(raw?: string | null): boolean {
  return /<\/?(?:b|strong|em|i|br)\b[^>]*>/i.test(raw ?? '')
}

export function renderInlineMarkup(raw?: string | null): string | null {
  const s = (raw ?? '').trim()
  if (!s || !hasInlineMarkup(s)) return null
  let out = ''
  let last = 0
  const re = /<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g
  let m: RegExpExecArray | null
  while ((m = re.exec(s))) {
    out += escapeHtml(s.slice(last, m.index))
    const closing = m[1] === '/'
    const tag = m[2].toLowerCase()
    if (ALLOWED.has(tag)) out += tag === 'br' ? '<br>' : closing ? `</${tag}>` : `<${tag}>`
    // nicht erlaubtes Tag: Tag entfernen, Inhalt bleibt (Slider laeuft weiter)
    last = re.lastIndex
  }
  out += escapeHtml(s.slice(last))
  return out
}
