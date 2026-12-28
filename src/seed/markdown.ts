/**
 * Minimaler Markdown -> Payload-Blocks-Konverter fuer den POC.
 *
 * Quelle: website/content/<slug>.md (WP-REST-Text-Export, Markdown mit Frontmatter).
 * Regeln (bewusst heuristisch, siehe README "Was nicht abgedeckt ist"):
 *  - H1            -> hero (H1 + erster Absatz + erster Link + erstes Bild)
 *  - H2            -> heading h2, bzw. Sektions-Wrapper fuer accordion / iconBoxGrid
 *  - H3/H4         -> heading h3/h4
 *  - "**Lead**\nText" -> Icon-Box-Item (iconBoxGrid)
 *  - "Hier steht ein Zitat + Bild + ### Name + #### Rolle" -> testimonial
 *  - ![alt](url)   -> image (externalUrl, weil Medien noch nicht migriert sind)
 *  - [Label](url)  -> button
 *  - uebrige Absaetze/Listen -> richText (ein Block pro Absatzgruppe)
 */

export type MdNode =
  | { type: 'heading'; level: number; text: string }
  | { type: 'para'; text: string }
  | { type: 'image'; alt: string; url: string }
  | { type: 'link'; label: string; url: string }
  | { type: 'bullet'; text: string }
  | { type: 'boldlead'; lead: string; text: string }

export type ParsedPage = {
  frontmatter: Record<string, string>
  title: string
  slug: string
  blocks: any[]
  stats: Record<string, number>
}

const strip = (s: string) => s.replace(/\r/g, '').trim()

export function parseFrontmatter(raw: string): { fm: Record<string, string>; body: string } {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/)
  if (!m) return { fm: {}, body: raw }
  const fm: Record<string, string> = {}
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i < 0) continue
    fm[line.slice(0, i).trim()] = line
      .slice(i + 1)
      .trim()
      .replace(/^"(.*)"$/, '$1')
  }
  return { fm, body: raw.slice(m[0].length) }
}

export function tokenize(body: string): MdNode[] {
  const nodes: MdNode[] = []
  const lines = body.split('\n')
  let i = 0
  const paraBuf: string[] = []

  const flushPara = () => {
    if (paraBuf.length) {
      const text = strip(paraBuf.join(' '))
      if (text) nodes.push({ type: 'para', text })
      paraBuf.length = 0
    }
  }

  while (i < lines.length) {
    const line = strip(lines[i])

    if (!line) {
      flushPara()
      i++
      continue
    }

    const h = line.match(/^(#{1,4})\s+(.*)$/)
    if (h) {
      flushPara()
      nodes.push({ type: 'heading', level: h[1].length, text: h[2].trim() })
      i++
      continue
    }

    const img = line.match(/^!\[(.*?)\]\((.*?)\)$/)
    if (img) {
      flushPara()
      nodes.push({ type: 'image', alt: img[1], url: img[2] })
      i++
      continue
    }

    const link = line.match(/^\[(.*?)\]\((.*?)\)$/)
    if (link) {
      flushPara()
      nodes.push({ type: 'link', label: link[1], url: link[2] })
      i++
      continue
    }

    const bullet = line.match(/^[-*]\s+(.*)$/)
    if (bullet) {
      flushPara()
      nodes.push({ type: 'bullet', text: bullet[1] })
      i++
      continue
    }

    const boldLead = line.match(/^\*\*(.+?)\*\*\s*$/)
    if (boldLead) {
      flushPara()
      nodes.push({ type: 'boldlead', lead: boldLead[1].trim(), text: '' })
      i++
      continue
    }

    paraBuf.push(line)
    i++
  }
  flushPara()

  // boldlead mit dem direkt folgenden Absatz verbinden
  for (let k = 0; k < nodes.length - 1; k++) {
    const n = nodes[k]
    const next = nodes[k + 1]
    if (n.type === 'boldlead' && next.type === 'para') {
      n.text = next.text
      nodes.splice(k + 1, 1)
    }
  }

  return nodes
}

export function richText(paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: paragraphs.map((p) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        children: [
          { type: 'text', text: p, format: 0, version: 1, detail: 0, mode: 'normal', style: '' },
        ],
      })),
    },
  }
}

const simpleText = (s: string) => s.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim()

/** Text ohne Markdown-Links/Bold, fuer Felder die nur Text erlauben. */
const plain = (nodes: MdNode[], limit = 200): string =>
  simpleText(
    nodes
      .map((n) => {
        if (n.type === 'heading') return n.text
        if (n.type === 'para' || n.type === 'bullet') return n.text
        if (n.type === 'link') return n.label
        if (n.type === 'boldlead') return n.lead
        return ''
      })
      .filter(Boolean)
      .join(' '),
  ).slice(0, limit)

type Section = { title: string | null; nodes: MdNode[] }

function splitSections(nodes: MdNode[]): Section[] {
  const sections: Section[] = []
  let current: Section = { title: null, nodes: [] }
  for (const n of nodes) {
    if (n.type === 'heading' && n.level === 2) {
      sections.push(current)
      current = { title: n.text, nodes: [] }
    } else {
      current.nodes.push(n)
    }
  }
  sections.push(current)
  return sections.filter((s) => s.title !== null || s.nodes.length > 0)
}

function sectionToBlocks(section: Section): any[] {
  const out: any[] = []
  const title = section.title
  const nodes = section.nodes

  // 1) Accordion: H2 + >=2 x (H3 + Absatz)
  const h3Sections: { title: string; paras: string[] }[] = []
  const pre: MdNode[] = []
  let mode: 'pre' | 'h3' = 'pre'
  for (const n of nodes) {
    if (n.type === 'heading' && n.level === 3) {
      mode = 'h3'
      h3Sections.push({ title: n.text, paras: [] })
    } else if (mode === 'h3' && (n.type === 'para' || n.type === 'bullet')) {
      h3Sections[h3Sections.length - 1].paras.push(simpleText(n.type === 'para' ? n.text : n.text))
    } else if (mode === 'pre') {
      pre.push(n)
    }
  }
  const preHasNonText = pre.some((n) => n.type === 'image' || n.type === 'link' || n.type === 'boldlead')
  if (title && h3Sections.length >= 2 && !preHasNonText) {
    return [
      {
        blockType: 'accordion',
        title: simpleText(title),
        intro: pre.length ? plain(pre, 600) : undefined,
        items: h3Sections.map((s) => ({ title: simpleText(s.title), content: s.paras.join('\n\n') })),
      },
    ]
  }

  // 2) IconBoxGrid: >=2 boldleads in der Sektion
  const boldIdx = nodes.map((n, i) => (n.type === 'boldlead' ? i : -1)).filter((i) => i >= 0)
  if (title && boldIdx.length >= 2) {
    const first = boldIdx[0]
    const intro = plain(nodes.slice(0, first), 600)
    const items = boldIdx.map((idx) => {
      const n = nodes[idx] as Extract<MdNode, { type: 'boldlead' }>
      return { title: simpleText(n.lead), text: simpleText(n.text || ''), icon: '' }
    })
    const rest = nodes.slice(boldIdx[boldIdx.length - 1] + 1)
    out.push({
      blockType: 'iconBoxGrid',
      title: simpleText(title),
      intro: intro || undefined,
      columns: '3',
      items,
    })
    if (rest.length) out.push(...contentToBlocks(rest))
    return out
  }

  if (title) out.push({ blockType: 'heading', level: 'h2', text: simpleText(title) })
  out.push(...contentToBlocks(nodes))
  return out
}

function contentToBlocks(nodes: MdNode[]): any[] {
  const out: any[] = []
  let paraBuf: string[] = []

  const flush = () => {
    if (paraBuf.length) {
      out.push({ blockType: 'richText', content: richText(paraBuf) })
      paraBuf = []
    }
  }

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i]

    // Testimonial: Zitat-Absatz + Bild + H3 + H4
    if (
      n.type === 'para' &&
      /^[“„"]/.test(n.text) &&
      nodes[i + 1]?.type === 'image' &&
      nodes[i + 2]?.type === 'heading' &&
      (nodes[i + 2] as any).level === 3 &&
      nodes[i + 3]?.type === 'heading' &&
      (nodes[i + 3] as any).level === 4
    ) {
      flush()
      out.push({
        blockType: 'testimonial',
        quote: simpleText(n.text),
        name: simpleText((nodes[i + 2] as any).text),
        role: simpleText((nodes[i + 3] as any).text),
      })
      i += 3
      continue
    }

    if (n.type === 'heading') {
      flush()
      out.push({ blockType: 'heading', level: `h${n.level}`, text: simpleText(n.text) })
      continue
    }
    if (n.type === 'image') {
      flush()
      out.push({ blockType: 'image', externalUrl: n.url, alt: n.alt })
      continue
    }
    if (n.type === 'link') {
      flush()
      if (n.url.startsWith('/')) {
        out.push({ blockType: 'button', label: n.label, url: n.url, variant: 'primary' })
      } else {
        paraBuf.push(simpleText(`${n.label}: ${n.url}`))
      }
      continue
    }
    if (n.type === 'bullet') {
      paraBuf.push(`• ${simpleText(n.text)}`)
      continue
    }
    if (n.type === 'boldlead') {
      paraBuf.push(simpleText(`${n.lead}: ${n.text}`))
      continue
    }
    paraBuf.push(simpleText(n.text))
  }
  flush()

  // Letzte Sektion mit Text + Link -> zusaetzlich CTA-Banner (nur wenn genau 1 Button am Ende)
  return out
}

export function markdownToBlocks(raw: string, opts: { slug: string }): ParsedPage {
  const { fm, body } = parseFrontmatter(raw)
  const nodes = tokenize(body)
  const all: any[] = []
  const stats: Record<string, number> = {}

  // Hero aus H1 (nur Startseite hat eine H1)
  let rest = nodes
  if (nodes[0]?.type === 'heading' && (nodes[0] as any).level === 1) {
    const h1 = nodes[0] as Extract<MdNode, { type: 'heading' }>
    const after = nodes.slice(1)
    let sub = ''
    let cta: { label: string; url: string } | null = null
    let imageUrl = ''
    let consumed = 0
    for (const n of after) {
      if (n.type === 'para' && !sub) {
        sub = simpleText(n.text)
        consumed++
      } else if (n.type === 'link' && !cta) {
        cta = { label: n.label, url: n.url }
        consumed++
      } else if (n.type === 'image' && !imageUrl) {
        imageUrl = n.url
        consumed++
      } else break
    }
    all.push({
      blockType: 'hero',
      heading: simpleText(h1.text),
      subheading: sub || undefined,
      ctas: cta ? [{ label: cta.label, url: cta.url, variant: 'primary' as const }] : [],
      variant: 'home',
      _heroImageUrl: imageUrl,
    })
    rest = after.slice(consumed)
  }

  for (const section of splitSections(rest)) {
    all.push(...sectionToBlocks(section))
  }

  for (const b of all) stats[b.blockType] = (stats[b.blockType] || 0) + 1

  return {
    frontmatter: fm,
    title: fm.title || '',
    slug: opts.slug,
    blocks: all,
    stats,
  }
}
