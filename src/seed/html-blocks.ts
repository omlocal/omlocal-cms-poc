/**
 * Elementor-HTML -> Payload-Blocks (Import aller Seiten).
 *
 * Quelle: data/wp-pages-raw.json = WP-REST `content.rendered` je Seite
 *   (GET /wp-json/wp/v2/pages?per_page=100&_fields=id,slug,link,parent,menu_order,modified,title,content,template, 2026-12-28).
 *
 * Vorgehen: Widgets werden ueber `data-widget_type="..."` gefunden und ueber
 * Div-Tiefenzaehlung exakt abgegrenzt (verschachtelte Widgets in
 * `template.default` werden dabei uebersprungen und im Template-Zweig separat
 * behandelt). Jeder Widget-Typ wird auf einen der 10 bestehenden Blocks
 * abgebildet; was nicht abbildbar ist, wird gezaehlt (Gap-Liste) statt erfunden.
 *
 * Mapping (Widget -> Block):
 *   heading.default                     -> heading (h1 -> hero)
 *   text-editor.default                 -> richText
 *   image.default                       -> image (externalUrl = IST-URL)
 *   icon-box.default (aufeinanderfolgend) -> iconBoxGrid (ein Grid je Lauf)
 *   button.default                      -> button
 *   call-to-action.default              -> ctaBanner
 *   accordion.default                   -> accordion
 *   price-table.default                 -> priceTable
 *   premium-addon-testimonials.default  -> testimonial (je Testimonial-Container)
 *   premium-addon-dual-header.default   -> heading (h2)            [Gap: kein Hero]
 *   template.default #2272              -> hero (H1+Text+Button+Bild als imageExternalUrl)
 *   template.default #924               -> heading (USP-Titel) + logoStrip (6 Referenz-Logos)
 *   loop-grid.post / loop-carousel.post -> image + button je Item  [Gap: ListingGrid]
 *   icon.default                        -> iconList (SVG-Anker + Modul-Icons, Icon-Font)
 *   html.default                        -> embed (eigener HTML/JS-Inhalt bzw. iframeSrc)
 *   form.default                        -> nichts                  [Gap L5 form]
 *   divider.default                     -> nichts                  [Gap L6, bewusst weg]
 *
 * Bilder: call-to-action-Widgets tragen ihr Bild nur als CSS-Hintergrund
 * (elementor-cta__bg). Damit die URL im Block-Output vorkommt, wird davor ein
 * `image`-Block mit externalUrl eingefuegt (ctaBanner hat kein Bildfeld).
 * iconBoxGrid-Items tragen das Icon als rohes <svg> in `iconSvg`; Icon-Font-
 * Widgets (<i class="icon icon-...">) setzen stattdessen `icon` (Gap-Notiz).
 */

import { ICON_FONT_CLASSES } from '../lib/iconFont'

export type Gap = { page: string; widget: string; count: number; note: string }

export type Widget = { type: string; inner: string }

const NAMED: Record<string, string> = {
  amp: '&',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  lt: '<',
  gt: '>',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  bdquo: '„',
  ldquo: '“',
  rdquo: '”',
  sbquo: '‚',
  lsquo: '‘',
  rsquo: '’',
  laquo: '«',
  raquo: '»',
  copy: '©',
  reg: '®',
  trade: '™',
  euro: '€',
  shy: '',
}

export function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => (n.toLowerCase() in NAMED ? NAMED[n.toLowerCase()] : m))
    .replace(/[\u00ad\u0080]/g, '')
}

const collapse = (s: string) => s.replace(/[ \t\r\f\v]+/g, ' ').replace(/ *\n */g, '\n').trim()

/** Sichtbarer Text aus HTML-Fragment (Absatz-/Listenstruktur bleibt als Zeilen erhalten). */
export function htmlToText(html: string): string {
  let s = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '\n• ')
    .replace(/<\/(p|div|li|h[1-6]|blockquote|tr)>/gi, '\n\n')
    .replace(/<[^>]+>/g, ' ')
  s = decodeEntities(s)
  return collapse(s)
}

const inlineText = (html: string) => htmlToText(html).replace(/\s*\n+\s*/g, ' ').trim()

const attr = (tag: string, name: string): string => {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i'))
  return m ? decodeEntities(m[1]).trim() : ''
}

/** Index des schliessenden </div> zum umgebenden <div>, ab Position `from`. */
function findDivEnd(html: string, from: number): number {
  const re = /<\/?div\b[^>]*>/gi
  re.lastIndex = from
  let depth = 1
  let m: RegExpExecArray | null
  while ((m = re.exec(html))) {
    if (m[0].startsWith('</')) {
      depth--
      if (depth === 0) return m.index
    } else {
      depth++
    }
  }
  return html.length
}

/** Alle Widgets in DOM-Reihenfolge; verschachtelte Widgets (in template.default) werden uebersprungen. */
export function findWidgets(html: string): Widget[] {
  const out: Widget[] = []
  const re = /<div\b[^>]*data-widget_type="([^"]+)"[^>]*>/gi
  let pos = 0
  let m: RegExpExecArray | null
  while (true) {
    re.lastIndex = pos
    m = re.exec(html)
    if (!m) break
    const start = m.index + m[0].length
    const end = findDivEnd(html, start)
    out.push({ type: m[1].trim(), inner: html.slice(start, end) })
    pos = end
  }
  return out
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
        children: p
          .split('\n')
          .flatMap((line, i) =>
            i === 0
              ? [{ type: 'text', text: line, format: 0, version: 1, detail: 0, mode: 'normal', style: '' }]
              : [
                  { type: 'linebreak', version: 1 },
                  { type: 'text', text: line, format: 0, version: 1, detail: 0, mode: 'normal', style: '' },
                ],
          )
          .filter((n) => n.type !== 'text' || (n as any).text !== ''),
      })),
    },
  }
}

function parseHeading(inner: string): { level: string; text: string; highlight?: string } | null {
  const m = inner.match(
    /<(h[1-6]|div|p|span)\b[^>]*class="[^"]*elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/\1>/i,
  )
  if (!m) return null
  const tag = m[1].toLowerCase()
  const text = inlineText(m[2])
  if (!text) return null
  // Elementor-Farbspan (--e-global-color-accent) wie im Original zweifarbig erhalten:
  // der/her die Akzent-Teile werden als `highlight` gespeichert, sofern sie im Text vorkommen.
  let highlight: string | undefined
  const spanRe = /<span\b[^>]*style="[^"]*e-global-color-accent[^"]*"[^>]*>([\s\S]*?)<\/span>/gi
  const parts: string[] = []
  let sm: RegExpExecArray | null
  while ((sm = spanRe.exec(m[2]))) {
    const t = inlineText(sm[1])
    if (t) parts.push(t)
  }
  if (parts.length) {
    const joined = parts.join(' ')
    if (text.includes(joined)) highlight = joined
    else if (parts.length === 1 && text.includes(parts[0])) highlight = parts[0]
  }
  return {
    level: /^h[1-6]$/.test(tag) ? tag : 'h2',
    text,
    ...(highlight ? { highlight } : {}),
  }
}

function parseImage(inner: string): { url: string; alt: string } | null {
  const m = inner.match(/<img\b[^>]*>/i)
  if (!m) return null
  const url = attr(m[0], 'src') || attr(m[0], 'data-src')
  if (!url) return null
  return { url, alt: attr(m[0], 'alt') }
}

function parseIconBox(inner: string): any | null {
  const t = inner.match(/<h[1-6][^>]*class="[^"]*elementor-icon-box-title[^"]*"[^>]*>([\s\S]*?)<\/h[1-6]>/i)
  const title = t ? inlineText(t[1]) : ''
  if (!title) return null
  const d = inner.match(/<p[^>]*class="[^"]*elementor-icon-box-description[^"]*"[^>]*>([\s\S]*?)<\/p>/i)
  const text = d ? inlineText(d[1]) : ''
  const icon = parseIconBoxIcon(inner)
  return {
    ...(icon.iconSvg ? { iconSvg: icon.iconSvg } : {}),
    ...(icon.iconName ? { icon: icon.iconName } : {}),
    title,
    text,
  }
}

/**
 * Icon eines icon-box-Widgets: rohes inline <svg> (Elementor-Font-Icon-SVG) oder
 * Icon-Font-Klasse (<i class="icon icon-LocaAds--black">).
 * Achtung: die Wrapper-Klasse "icon-box-wrapper" ist kein Icon-Name (frueheres Parser-Artefakt).
 */
function parseIconBoxIcon(inner: string): { iconSvg?: string; iconName?: string } {
  const box = inner.match(/<div[^>]*class="[^"]*elementor-icon-box-icon[^"]*"[^>]*>([\s\S]*?)<\/div>/i)
  const scope = box ? box[1] : inner.slice(0, 2000)
  const svg = scope.match(/<svg[\s\S]*?<\/svg>/i)
  if (svg) return { iconSvg: svg[0].trim() }
  const i = scope.match(/<i\b[^>]*class="([^"]*)"[^>]*>/i)
  if (i) {
    const cls = i[1]
      .split(/\s+/)
      .filter((c) => /^icon-/.test(c) && c !== 'icon-box-wrapper' && !/^icon-box\b/.test(c))
    if (cls.length) return { iconName: cls[0] }
  }
  return {}
}

function parseButton(inner: string): { label: string; url: string } | null {
  const a = inner.match(/<a\b[^>]*class="[^"]*elementor-button[^"]*"[^>]*>([\s\S]*?)<\/a>/i)
  if (!a) return null
  const url = attr(a[0].slice(0, a[0].indexOf('>') + 1), 'href')
  const span = a[1].match(/<span[^>]*class="[^"]*elementor-button-text[^"]*"[^>]*>([\s\S]*?)<\/span>/i)
  const label = inlineText(span ? span[1] : a[1])
  if (!url || !label) return null
  return { label, url }
}

function parseCta(inner: string): any | null {
  const t = inner.match(/<(h[1-6]|div|p|span)[^>]*class="[^"]*elementor-cta__title[^"]*"[^>]*>([\s\S]*?)<\/\1>/i)
  let title = t ? inlineText(t[2]) : ''
  const d = inner.match(/<div[^>]*class="[^"]*elementor-cta__description[^"]*"[^>]*>([\s\S]*?)<\/div>/i)
  const text = d ? inlineText(d[1]) : ''
  const b = inner.match(/<a\b[^>]*class="[^"]*elementor-cta__button[^"]*"[^>]*>([\s\S]*?)<\/a>/i)
  const buttonUrl = b ? attr(b[0].slice(0, b[0].indexOf('>') + 1), 'href') : ''
  const buttonLabel = b ? inlineText(b[1]) : ''
  if (!title && !text) return null
  if (!title) title = (buttonLabel || text).slice(0, 80)
  return {
    blockType: 'ctaBanner',
    title,
    text,
    ...(buttonLabel ? { buttonLabel } : {}),
    ...(buttonUrl ? { buttonUrl } : {}),
    background: 'dark',
  }
}

/**
 * CTA-Hintergrundbild (elementor-cta__bg): im Original ein CSS-Hintergrund
 * (data-elementor-bg) bzw. im Frontend ein Lazy-Background-<img>. ctaBanner hat
 * kein Bildfeld -> wird als eigener image-Block davor gefuehrt.
 */
function parseCtaBg(inner: string): { url: string; alt: string } | null {
  const bg = inner.match(/class="[^"]*elementor-cta__bg\b[^"]*"[^>]*style="[^"]*background-image:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)[^"]*"[^>]*/i)
  const any = bg ? null : inner.match(/background-image:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/i)
  const url = bg ? bg[1] : any ? any[1] : ''
  if (!url) return null
  const tagStart = bg ? bg[0] : ''
  const aria = tagStart.match(/aria-label="([^"]*)"/i) || inner.match(/aria-label="([^"]*)"/i)
  return { url: decodeEntities(url).trim(), alt: aria ? decodeEntities(aria[1]) : '' }
}

/** Referenz-Logos der Logo-Leiste (template.default #924): reine <img>, ohne Link. */
function parseLogos(inner: string): { externalUrl: string; alt?: string; url?: string }[] {
  const out: { externalUrl: string; alt?: string; url?: string }[] = []
  const re = /<img\b[^>]*>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(inner))) {
    const url = attr(m[0], 'src') || attr(m[0], 'data-src')
    if (!url) continue
    const alt = attr(m[0], 'alt')
    out.push({ externalUrl: url, ...(alt ? { alt } : {}) })
  }
  return out
}

function parseAccordion(inner: string): any[] {
  const parts = inner.split(/class="elementor-accordion-item"/i).slice(1)
  const items: { title: string; content: string }[] = []
  for (const p of parts) {
    const t = p.match(/class="elementor-accordion-title"[^>]*>([\s\S]*?)<\/a>/i)
    const c = p.match(/class="elementor-tab-content[^"]*"[^>]*>([\s\S]*?)<\/div>/i)
    const title = t ? inlineText(t[1]) : ''
    const content = c ? htmlToText(c[1]) : ''
    if (title) items.push({ title, content: content || title })
  }
  if (!items.length) return []
  return [{ blockType: 'accordion', items }]
}

function parsePriceTable(inner: string): any | null {
  const h = inner.match(/class="elementor-price-table__heading"[^>]*>([\s\S]*?)<\/(?:h[1-6]|div|span)>/i)
  const heading = h ? inlineText(h[1]) : ''
  if (!heading) return null
  const sub = inner.match(/class="elementor-price-table__subheading"[^>]*>([\s\S]*?)<\/span>/i)
  const intp = inner.match(/class="elementor-price-table__integer-part"[^>]*>([\s\S]*?)<\/span>\s*(?:<span|<\/div>)/i)
  const period = inner.match(/class="elementor-price-table__period[^"]*"[^>]*>([\s\S]*?)<\/span>/i)
  const rawPrice = intp ? inlineText(intp[1]) : ''
  const price = rawPrice ? `${rawPrice} €` : '0 €'
  const feats: { feature: string }[] = []
  const fre = /class="elementor-price-table__feature-inner"[^>]*>([\s\S]*?)<\/div>/gi
  let fm: RegExpExecArray | null
  while ((fm = fre.exec(inner))) {
    const ft = inlineText(fm[1])
    if (ft) feats.push({ feature: ft })
  }
  const b = inner.match(/<a\b[^>]*class="[^"]*elementor-price-table__button[^"]*"[^>]*>([\s\S]*?)<\/a>/i)
  const hl = /elementor-price-table__(recommended|highlighted|featured)|elementor-price-table--highlighted/i.test(inner)
  // JS-Rechner: ID des Preis-Spans (z. B. listingPrice / listingStorefinderPrice)
  const idm = inner.match(/\bid="([A-Za-z][\w-]*Price)"/i)
  const subheading = sub ? inlineText(sub[1]) : ''
  return {
    blockType: 'priceTable',
    heading,
    ...(subheading ? { subheading } : {}),
    price,
    ...(idm ? { priceId: idm[1] } : {}),
    period: period ? inlineText(period[1]) : undefined,
    features: feats,
    ...(b ? { buttonLabel: inlineText(b[1]), buttonUrl: attr(b[0].slice(0, b[0].indexOf('>') + 1), 'href') } : {}),
    highlighted: hl,
  }
}

function parseTestimonials(inner: string): any[] {
  const parts = inner.split(/class="premium-testimonial-container"/i).slice(1)
  const out: any[] = []
  for (const p of parts) {
    const name = p.match(/class="premium-testimonial-person-name"[^>]*>([\s\S]*?)<\/h[1-6]>/i)
    const role = p.match(/class="premium-testimonial-job"[^>]*>([\s\S]*?)<\/h[1-6]>/i)
    const text = p.match(/class="premium-testimonial-text-wrapper"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/i)
    const quote = text ? htmlToText(text[1]) : ''
    const nm = name ? inlineText(name[1]) : ''
    if (!nm || !quote) continue
    // Avatar liegt nur als externe URL vor (premium-testimonial-img-wrapper <img>)
    const av = p.match(/class="premium-testimonial-img-wrapper"[^>]*>[\s\S]{0,400}?<img\b[^>]*>/i)
    const avatarUrl = av ? attr(av[0].slice(av[0].lastIndexOf('<img')), 'src') : ''
    out.push({
      blockType: 'testimonial',
      quote: quote.replace(/^[\u201c\u201e"]\s*/, '').replace(/[\u201c\u201d"]\s*$/, '').trim(),
      name: nm,
      ...(role ? { role: inlineText(role[1]) } : {}),
      ...(avatarUrl ? { avatarExternalUrl: avatarUrl } : {}),
    })
  }
  return out
}

/** Loop-Items (loop-grid / loop-carousel): je Item Bild + Button(s). */
function parseLoopItems(inner: string): any[] {
  const out: any[] = []
  const parts = inner.split(/data-elementor-type="loop-item"/i).slice(1)
  for (const p of parts) {
    const img = p.match(/<img\b[^>]*>/i)
    if (img) {
      const url = attr(img[0], 'src') || attr(img[0], 'data-src')
      if (url) out.push({ blockType: 'image', externalUrl: url, alt: attr(img[0], 'alt') })
    } else {
      // Karussell-Slide: Bild als CSS background-image + aria-label
      const bg = p.match(/background-image:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/i)
      if (bg) {
        const aria = p.match(/role="img"\s+aria-label="([^"]*)"/i)
        out.push({ blockType: 'image', externalUrl: decodeEntities(bg[1]).trim(), alt: aria ? decodeEntities(aria[1]) : '' })
      }
    }
    const seen = new Set<string>()
    // Karussell-Slide: <a class="elementor-cta" href="..."> + <h2 class="elementor-cta__title">
    const ctaA = p.match(/<a\b[^>]*class="[^"]*elementor-cta\b[^"]*"[^>]*href="([^"]*)"[^>]*>/i) ||
      p.match(/<a\b[^>]*href="([^"]*)"[^>]*class="[^"]*elementor-cta\b[^"]*"[^>]*>/i)
    if (ctaA) {
      const t = p.match(/<h[1-6][^>]*class="[^"]*elementor-cta__title[^"]*"[^>]*>([\s\S]*?)<\/h[1-6]>/i)
      const label = t ? inlineText(t[1]) : ''
      const url = decodeEntities(ctaA[1]).trim()
      if (label && url && !seen.has(url + label)) {
        seen.add(url + label)
        out.push({ blockType: 'button', label, url, variant: 'primary' })
      }
    }
    // Titel-Link im Loop-Item
    const hm = p.match(/class="[^"]*elementor-heading-title[^"]*"[^>]*>([\s\S]*?)<\/(?:p|div|h[1-6])>/i)
    if (hm) {
      const a = hm[1].match(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/i)
      if (a) {
        const url = decodeEntities(a[1]).trim()
        const label = inlineText(a[2])
        if (url && label && !seen.has(url + label)) {
          seen.add(url + label)
          out.push({ blockType: 'button', label, url, variant: 'primary' })
        }
      }
    }
    // CTA-Buttons im Loop-Item (Karussell)
    const cre = /<a\b[^>]*class="[^"]*elementor-cta__button[^"]*"[^>]*>([\s\S]*?)<\/a>/gi
    let cm: RegExpExecArray | null
    while ((cm = cre.exec(p))) {
      const url = attr(cm[0].slice(0, cm[0].indexOf('>') + 1), 'href')
      const label = inlineText(cm[1])
      if (label && url && !seen.has(url + label)) {
        seen.add(url + label)
        out.push({ blockType: 'button', label, url, variant: 'secondary' })
      }
    }
  }
  return out
}

/**
 * Rohes Innen-HTML des Elementor-Widget-Containers (`<div class="elementor-widget-container">`).
 * Achtung: Elementor-HTML ist nicht immer wohlgeformt (z. B. Preisrechner: das
 * Container-<div> wird schon nach dem ersten <p> geschlossen, der Slider steht
 * dahinter). Deshalb NICHT ueber die Div-Tiefe schneiden, sondern nur das oeffnende
 * Container-Tag und das abschliessende Widget-</div> entfernen.
 */
function widgetContainerHtml(inner: string): string {
  const m = inner.match(/<div\b[^>]*class="[^"]*elementor-widget-container[^"]*"[^>]*>/i)
  let s = m && m.index !== undefined ? inner.slice(m.index + m[0].length) : inner
  s = s.replace(/\s*<\/div>\s*$/i, '')
  return s
}

/**
 * icon.default: freistehendes Icon-Widget (Elementor-Icon-Box ohne Text).
 * Zwei Varianten im Original:
 *  - Scroll-Anker: <a class="elementor-icon" href="#weiterlesen" title="Weiterlesen"><svg…></a>
 *  - Modul-Icon:   <div class="elementor-icon"><i class="icon icon-Listings--black"></i></div>
 */
function parseIconWidget(inner: string): any | null {
  const a = inner.match(/<a\b[^>]*class="[^"]*elementor-icon\b[^"]*"[^>]*>([\s\S]*?)<\/a>/i)
  const scope = a ? a[0] : inner
  const svg = scope.match(/<svg[\s\S]*?<\/svg>/i)
  let iconName = ''
  if (!svg) {
    const i = inner.match(/<i\b[^>]*class="([^"]*)"[^>]*>/i)
    if (i) {
      const cls = i[1]
        .split(/\s+/)
        .filter((c) => /^icon-/.test(c) && c !== 'icon-box-wrapper' && !/^icon-box\b/.test(c))
      if (cls.length) iconName = cls[0]
    }
  }
  if (!svg && !iconName) return null
  const aTag = a ? a[0].slice(0, a[0].indexOf('>') + 1) : ''
  const url = aTag ? attr(aTag, 'href') : ''
  const text = aTag ? attr(aTag, 'title') : ''
  return {
    ...(svg ? { iconSvg: svg[0].trim() } : {}),
    ...(iconName ? { icon: iconName } : {}),
    ...(text ? { text } : {}),
    ...(url ? { url } : {}),
  }
}

/**
 * html.default: freies HTML/JS-Widget. Zwei Faelle im Original:
 *  1. eigener Inhalt (Preisrechner-Slider + Inline-Script, Filial-Auswahl mit <select>):
 *     -> embed.html (Original-Markup unveraendert; Script-Policy im Renderer Embed.tsx)
 *  2. Borlabs-Consent-Wrapper um einen Drittanbieter-iframe (Microsoft Bookings): der
 *     echte iframe steckt base64-kodiert in data-borlabs-cookie-content.
 *     -> embed.iframeSrc (+ provider) = Klick-zum-Laden, KEIN Auto-Load.
 */
function parseHtmlWidget(inner: string): any | null {
  // Fall 2: Borlabs-Content-Blocker
  const bl = inner.match(/data-borlabs-cookie-content="([A-Za-z0-9+/=\s]+)"/i)
  if (bl) {
    let decoded = ''
    try {
      decoded = Buffer.from(bl[1].replace(/\s+/g, ''), 'base64').toString('utf8')
    } catch {
      decoded = ''
    }
    const src = (decoded.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i) ?? [])
      .slice(1)
      .find(Boolean) ?? ''
    const iframeHtml = decoded.match(/<iframe\b[^>]*>/i)?.[0] ?? ''
    const heightM = iframeHtml.match(/height=['"]?(\d+)/i)
    const providerM = inner.match(/brlbs-cmpnt-cb-([a-z0-9-]+)|data-borlabs-cookie-content-blocker-id="([^"]+)"/i)
    if (src) {
      const providerRaw = (providerM && (providerM[1] || providerM[2])) || ''
      const provider = /microsoft-bookings/i.test(providerRaw) ? 'Microsoft Bookings' : providerRaw
      return {
        blockType: 'embed',
        ...(provider ? { provider } : {}),
        iframeSrc: decodeEntities(src).trim(),
        ...(heightM ? { iframeHeight: parseInt(heightM[1], 10) } : {}),
      }
    }
    return null
  }
  // Fall 1: eigener Inhalt
  let html = widgetContainerHtml(inner)
  // Elementor liefert unbalanciertes Markup: ueberzaehlige </div> entfernen, damit der
  // Block-Renderer-Wrapper nicht vorzeitig geschlossen wird.
  let depth = 0
  html = html.replace(/<\/?div\b[^>]*>/gi, (tag) => {
    if (tag.startsWith('</')) {
      if (depth === 0) return ''
      depth--
      return tag
    }
    depth++
    return tag
  })
  html = html.replace(/^\s+|\s+$/g, '')
  // WordPress-Block-Kommentare entfernen
  html = html.replace(/<!--[\s\S]*?-->/g, '')
  if (!html.trim()) return null
  // Offene <div> schliessen (z. B. Preisrechner: Elementor beendet den Widget-Container
  // schon nach dem ersten <p>, der Slider-Div bleibt offen) - sonst verschachtelt der
  // Browser die folgenden Bloecke in den Embed-Container (Hydration-Mismatch).
  const openDivs = (html.match(/<div\b/gi) ?? []).length
  const closeDivs = (html.match(/<\/div>/gi) ?? []).length
  if (openDivs > closeDivs) html += '</div>'.repeat(openDivs - closeDivs)
  return { blockType: 'embed', html: html.trim() }
}

export type ConversionResult = {
  blocks: any[]
  gaps: Gap[]
  widgetCounts: Record<string, number>
  dropped: Record<string, number>
}

export function elementorHtmlToBlocks(
  html: string,
  opts: { slug: string; heroMediaId?: number | string | null },
): ConversionResult {
  const widgets = findWidgets(html)
  const blocks: any[] = []
  const gaps: Gap[] = []
  void gaps
  const widgetCounts: Record<string, number> = {}
  const dropped: Record<string, number> = {}

  // Gaps je Seite + Widget + Notiz aggregieren (1 Eintrag pro Seite/Widget)
  const gapMap = new Map<string, Gap>()
  const gap = (widget: string, count: number, note: string) => {
    const key = `${widget}|${note}`
    const cur = gapMap.get(key)
    if (cur) cur.count += count
    else gapMap.set(key, { page: opts.slug, widget, count, note })
  }
  const drop = (k: string, n = 1) => (dropped[k] = (dropped[k] || 0) + n)

  let iconRun: any[] = []
  const flushIcons = () => {
    if (!iconRun.length) return
    if (iconRun.length === 1) {
      // Einzelne Icon-Box als 1er-Grid (Struktur erhalten)
      blocks.push({ blockType: 'iconBoxGrid', columns: '3', items: iconRun })
    } else {
      blocks.push({ blockType: 'iconBoxGrid', columns: iconRun.length >= 4 ? '4' : iconRun.length === 2 ? '2' : '3', items: iconRun })
    }
    iconRun = []
  }

  // icon.default: aufeinanderfolgende Icon-Widgets -> ein iconList-Block
  let iconListRun: any[] = []
  const flushIconList = () => {
    if (!iconListRun.length) return
    blocks.push({ blockType: 'iconList', align: 'center', items: iconListRun })
    iconListRun = []
  }

  for (let i = 0; i < widgets.length; i++) {
    const w = widgets[i]
    widgetCounts[w.type] = (widgetCounts[w.type] || 0) + 1
    if (w.type !== 'icon-box.default') flushIcons()
    if (w.type !== 'icon.default') flushIconList()

    switch (w.type) {
      case 'heading.default': {
        const h = parseHeading(w.inner)
        if (!h) { drop('heading:empty'); break }
        if (h.level === 'h1') {
          const hero: any = {
            blockType: 'hero',
            heading: h.text,
            subheading: undefined,
            ctas: [],
            variant: opts.slug === 'startseite' ? 'home' : 'page',
          }
          // Startseite: erstes Bild direkt nach dem H1 wird das Hero-Bild
          if (opts.slug === 'startseite' && opts.heroMediaId) {
            const next = widgets[i + 1]
            if (next?.type === 'image.default') {
              const img = parseImage(next.inner)
              if (img && /2024_OMlocal_Website_Hero_v3/.test(img.url)) {
                hero.image = opts.heroMediaId
                i++ // Bild-Widget konsumieren
              }
            }
          }
          blocks.push(hero)
        } else {
          blocks.push({ blockType: 'heading', level: h.level, text: h.text, ...(h.highlight ? { highlight: h.highlight } : {}) })
        }
        break
      }
      case 'text-editor.default': {
        const txt = htmlToText(w.inner)
        if (!txt) { drop('richText:empty'); break }
        const paras = txt.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
        blocks.push({ blockType: 'richText', content: richText(paras) })
        break
      }
      case 'image.default': {
        const img = parseImage(w.inner)
        if (!img) { drop('image:empty'); break }
        blocks.push({ blockType: 'image', externalUrl: img.url, alt: img.alt })
        break
      }
      case 'icon-box.default': {
        const item = parseIconBox(w.inner)
        if (item) {
          if (!item.iconSvg && !item.icon) {
            gap('icon-box.default', 1, 'icon-box ohne Icon (weder SVG noch Icon-Font-Klasse im HTML)')
          }
          iconRun.push(item)
        } else drop('iconBox:empty')
        break
      }
      case 'button.default': {
        const b = parseButton(w.inner)
        if (!b) { drop('button:empty'); break }
        blocks.push({ blockType: 'button', ...b, variant: 'primary' })
        break
      }
      case 'call-to-action.default': {
        const c = parseCta(w.inner)
        if (!c) { drop('cta:empty'); break }
        const bg = parseCtaBg(w.inner)
        if (bg) {
          // Bild des CTA-Bandes liegt nur als CSS-Hintergrund vor -> eigener image-Block davor
          blocks.push({ blockType: 'image', externalUrl: bg.url, alt: bg.alt })
          gap('call-to-action.default', 1, 'CTA-Hintergrundbild als image-Block vor dem ctaBanner gefuehrt (ctaBanner hat kein Bildfeld)')
        }
        blocks.push(c)
        break
      }
      case 'accordion.default': {
        blocks.push(...parseAccordion(w.inner))
        break
      }
      case 'price-table.default': {
        const p = parsePriceTable(w.inner)
        if (p) {
          blocks.push(p)
          gap(
            'price-table.default',
            1,
            'Preis im Original per JS berechnet; priceTable traegt Platzhalterpreis + priceId (JS-Update), Untertitel uebernommen',
          )
        } else drop('priceTable:empty')
        break
      }
      case 'premium-addon-testimonials.default': {
        const ts = parseTestimonials(w.inner)
        if (!ts.length) drop('testimonial:empty')
        blocks.push(...ts)
        break
      }
      case 'premium-addon-dual-header.default': {
        const strip = (h: string) => decodeEntities(h.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ')
        const f = w.inner.match(/premium-dual-header-first-span[^>]*>([\s\S]*?)<\/span>/i)
        const s = w.inner.match(/premium-dual-header-second-header[^>]*>([\s\S]*?)<\/span>/i)
        const firstRaw = f ? strip(f[1]) : ''
        const secondRaw = s ? strip(s[1]) : ''
        const text = (firstRaw + secondRaw).replace(/\s+/g, ' ').trim() || inlineText(w.inner)
        const highlight = secondRaw.replace(/\s+/g, ' ').trim()
        if (text) {
          blocks.push({
            blockType: 'heading',
            level: 'h2',
            text,
            ...(highlight && text.includes(highlight) ? { highlight } : {}),
          })
        }
        gap(
          'premium-addon-dual-header.default',
          1,
          'auf heading h2 abgebildet; zweiter Span als highlight (Akzentfarbe) uebernommen',
        )
        break
      }
      case 'template.default': {
        const idm = w.inner.match(/data-elementor-id="(\d+)"/i)
        const id = idm ? idm[1] : ''
        const innerWidgets = findWidgets(w.inner)
        if (id === '2272') {
          // Seiten-Hero (H1 + Text + Button + Bild) -> hero; sonst Preis-Teaser -> ctaBanner
          let title = ''
          let headingLevel = ''
          let text = ''
          let buttonLabel = ''
          let buttonUrl = ''
          for (const iw of innerWidgets) {
            if (iw.type === 'heading.default' && !title) {
              const h = parseHeading(iw.inner)
              if (h) { title = h.text; headingLevel = h.level }
            } else if (iw.type === 'text-editor.default' && !text) {
              text = inlineText(iw.inner)
            } else if (iw.type === 'button.default' && !buttonLabel) {
              const b = parseButton(iw.inner)
              if (b) { buttonLabel = b.label; buttonUrl = b.url }
            }
          }
          if (title && headingLevel === 'h1') {
            const imgw = innerWidgets.find((iw) => iw.type === 'image.default')
            const img = imgw ? parseImage(imgw.inner) : null
            const hero: any = {
              blockType: 'hero',
              heading: title,
              subheading: text || undefined,
              ctas: buttonLabel && buttonUrl ? [{ label: buttonLabel, url: buttonUrl, variant: 'primary' }] : [],
              variant: opts.slug === 'startseite' ? 'home' : 'page',
            }
            if (img && opts.heroMediaId && /2024_OMlocal_Website_Hero_v3/.test(img.url)) {
              hero.image = opts.heroMediaId
            } else if (img) {
              // Hero-Bild liegt nur extern vor (SVG/Mockup auf omlocal.de) -> externalUrl-Feld
              hero.imageExternalUrl = img.url
              if (img.alt) hero.imageAlt = img.alt
            }
            blocks.push(hero)
            gap('template.default', 1, 'Template #2272 (Hero: H1+Text+Button+Bild) auf hero abgebildet')
          } else if (title) {
            blocks.push({ blockType: 'ctaBanner', title, text, buttonLabel, buttonUrl, background: 'dark' })
            gap('template.default', 1, 'Template #2272 (Preis-Teaser) auf ctaBanner abgebildet')
          } else {
            drop('template2272:empty')
          }
        } else if (id === '924') {
          // Referenzen-Leiste: USP-Titel + 6 Logos (ref1/ref2/ref3/CA_logo/ref4/ref6)
          const hw = innerWidgets.find((iw) => iw.type === 'heading.default')
          const h = hw ? parseHeading(hw.inner) : null
          if (h)
            blocks.push({ blockType: 'heading', level: h.level, text: h.text, ...(h.highlight ? { highlight: h.highlight } : {}) })
          const logos = parseLogos(w.inner)
          if (logos.length) {
            blocks.push({ blockType: 'logoStrip', logos })
          } else {
            gap('template.default', 1, 'Template #924 (Referenzen-Leiste): keine Logo-Bilder im HTML gefunden')
          }
        } else {
          gap('template.default', 1, `unbekanntes Template #${id || '?'} nicht importiert`)
          drop('template:unknown')
        }
        break
      }
      case 'loop-grid.post':
      case 'loop-carousel.post': {
        const items = parseLoopItems(w.inner)
        blocks.push(...items)
        gap(
          w.type,
          1,
          `ListingGrid fehlt: ${items.length} Bloecke (image/button) aus gerenderten Loop-Items uebernommen`,
        )
        break
      }
      case 'icon.default': {
        const it = parseIconWidget(w.inner)
        if (it) {
          iconListRun.push(it)
          if (it.icon && !(ICON_FONT_CLASSES as readonly string[]).includes(it.icon)) {
            gap('icon.default', 1, `Icon-Font-Klasse "${it.icon}" nicht in der Whitelist (iconFont.ts) -> Icon wird nicht gerendert`)
          }
        } else drop('icon:empty')
        break
      }
      case 'html.default': {
        const e = parseHtmlWidget(w.inner)
        // /terminbuchen/: Die Filial-Weiche (select#ctfilialen + filialenAuswahl()) und der
        // Bookings-iframe kommen als consent-gated Formular-Insel (TerminChoice) - ein
        // zusaetzliches embed wuerde Select-ID und Entsperren-Button doppeln.
        const isTerminChoicePart =
          e &&
          opts.slug === 'terminbuchen' &&
          (String(e.html ?? '').includes('id="ctfilialen"') ||
            /outlook\.office365\.com\/.*bookings/i.test(String(e.iframeSrc ?? '')))
        if (e && isTerminChoicePart) {
          gap('html.default', 1, '/terminbuchen/: Weiche bzw. Bookings-iframe durch TerminChoice-Insel abgebildet (kein doppeltes Embed)')
          drop('html.default:terminbuchen')
          break
        }
        if (e) blocks.push(e)
        else drop('html:empty')
        break
      }
      case 'form.default':
        gap('form.default', 1, 'form-Block fehlt (L5: Form-Builder); Formular nicht uebernommen')
        drop('form.default')
        break
      case 'divider.default':
        gap('divider.default', 1, 'bewusst weggelassen (L6, dekorativ)')
        drop('divider.default')
        break
      case 'shortcode.default':
      case 'spacer.default':
        gap(w.type, 1, 'nur Druckseiten (gestrichen) -> verworfen')
        drop(w.type)
        break
      default:
        gap(w.type, 1, 'unbekannter Widget-Typ nicht importiert')
        drop(w.type)
        break
    }
  }
  flushIcons()
  flushIconList()

  return { blocks, gaps: [...gapMap.values()], widgetCounts, dropped }
}
