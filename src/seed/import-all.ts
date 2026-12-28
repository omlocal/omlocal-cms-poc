/* eslint-disable no-console */
/**
 * Import ALLER zu uebernehmenden Seiten (44) nach Payload.
 *
 * Quellen:
 *   - ../omlocal-operativ/website/ist-aufnahme.json : Seitenliste (slug, link, title, id, meta[description/og:*])
 *   - data/wp-pages-raw.json                         : WP-REST content.rendered (Elementor-HTML) je Seite
 *   (kein Netz: reine lokale Dateien; Ziel = lokale SQLite-POC bzw. DATABASE_URI)
 *
 * Nicht importiert (5): test-formular, standorte-nachschreiben-zum-drucken,
 *   standorte-seiten-zum-drucken, standorte-seiten-zum-drucken-ohne-text (4x gestrichen),
 *   terminbuchen-omlocal (Owner-Entscheid offen).
 *
 * Idempotent: Upsert per slug. Aufruf: npm run seed:all
 */
import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import config from '../payload.config'
import { decodeEntities, elementorHtmlToBlocks, type Gap } from './html-blocks'
import { createMediaImporter } from './media-import'

const PROJECT = process.cwd()
// Seitenliste (slug, link, title, meta[description/og:*]) + content.rendered-HTML liegen als Kopie im Repo,
// damit der Import auch im Container (Postgres/Deploy) ohne Nachbarordner laeuft.
const IST_FILE =
  process.env.IST_AUFNAHME ||
  (fs.existsSync(path.resolve(PROJECT, 'data', 'ist-aufnahme.json'))
    ? path.resolve(PROJECT, 'data', 'ist-aufnahme.json')
    : path.resolve(PROJECT, '..', 'omlocal-operativ', 'website', 'ist-aufnahme.json'))
const RAW_FILE = process.env.PAGES_RAW || path.resolve(PROJECT, 'data', 'wp-pages-raw.json')
// Original-H1 + Hero-Bild der 25 Seiten, deren Hero NICHT im WP-REST-content steckt
// (Elementor-Theme-Builder-Hero). Abgeleitet aus der Live-DOM-Messung + cta__bg (data/parity-hero.json).
const HERO_FILE = process.env.PARITY_HERO || path.resolve(PROJECT, 'data', 'parity-hero.json')
// Text-Overrides fuer Rechtstexte (Datenschutz): ersetzt den groessten richText-Block
// der Seite 1:1 durch data/legal-overrides.json (Generator: scripts/build-legal-overrides.ts).
const LEGAL_OVERRIDES_FILE =
  process.env.LEGAL_OVERRIDES || path.resolve(PROJECT, 'data', 'legal-overrides.json')
const HERO_CTA = { label: 'Jetzt Demo-Termin buchen', url: '/terminbuchen/', variant: 'primary' }
const REPORT_FILE = path.resolve(PROJECT, 'import-all-report.json')

const EXCLUDED = new Set([
  'test-formular',
  'standorte-nachschreiben-zum-drucken',
  'standorte-seiten-zum-drucken',
  'standorte-seiten-zum-drucken-ohne-text',
  'terminbuchen-omlocal',
])

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@omlocal-poc.test'
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'PocAdmin!2026'

type IstPage = {
  id: number
  slug: string
  link: string
  parent: number
  title: string
  meta?: Record<string, string>
}
type RawPage = {
  id: number
  slug: string
  link: string
  title: { rendered: string }
  content: { rendered: string }
}
type HeroOverride = {
  url?: string
  h1: string
  // Original-Lead des Theme-Builder-/Seiten-Heros (1:1 aus dem Original). Darf Inline-
  // Markup enthalten (<b>/<br>), s. subheadingMarkup/subheadingHtml und Hero.tsx.
  subheading?: string | null
  subheadingHtml?: string | null
  subheadingMarkup?: boolean
  subheadingSource?: string
  heroImage?: string | null
  heroImageAlt?: string | null
  soloHeadingRemoved?: string | null
  h1Source?: string
  heroImageSource?: string
  has924?: boolean
  measured?: boolean
}

/** slug = originaler Pfad ohne fuehrende/abschliessende Slashes; Startseite = "startseite". */
function slugFromLink(link: string): string {
  const p = new URL(link).pathname.replace(/^\/+|\/+$/g, '')
  return p === '' ? 'startseite' : p
}

function parentPathFromLink(link: string, slug: string): string {
  if (slug === 'startseite') return '/'
  const p = new URL(link).pathname.replace(/^\/+|\/+$/g, '')
  const idx = p.lastIndexOf('/')
  return idx < 0 ? '/' : `/${p.slice(0, idx)}/`
}

const clean = (s: string) => decodeEntities(s || '').replace(/\s+/g, ' ').trim()

// ---------------------------------------------------------------- Text-Helfer (richText)

/** Reiner Text eines richText-Block-Inhalts (alle text-Knoten, Whitespace normalisiert). */
function richTextPlain(content: unknown): string {
  const out: string[] = []
  const walk = (n: any) => {
    if (!n || typeof n !== 'object') return
    if (typeof n.text === 'string') out.push(n.text)
    if (Array.isArray(n.children)) for (const c of n.children) walk(c)
  }
  walk((content as any)?.root ?? content)
  return clean(out.join(' '))
}

/** Ein Absatz mit ausschliesslich Text-Knoten? -> reiner Text, sonst null. */
function richTextPlainParagraph(block: any): string | null {
  if (block?.blockType !== 'richText') return null
  const kids = block.content?.root?.children
  if (!Array.isArray(kids) || kids.length !== 1 || kids[0]?.type !== 'paragraph') return null
  const ch = kids[0].children ?? []
  if (!ch.length || ch.some((n: any) => n.type !== 'text' && n.type !== 'linebreak')) return null
  return clean(ch.map((n: any) => n.text ?? '').join(''))
}

/** Absatz mit GENAU einem Bild (direkt oder in einem Link) - Elementor-Bild-Widget. */
function richTextSingleImage(
  block: any,
): { src: string; href?: string; alt?: string } | null {
  if (block?.blockType !== 'richText') return null
  const kids = block.content?.root?.children
  if (!Array.isArray(kids) || kids.length !== 1 || kids[0]?.type !== 'paragraph') return null
  const ch = kids[0].children ?? []
  if (ch.length !== 1) return null
  const node = ch[0]
  const imgNode =
    node?.type === 'image'
      ? node
      : node?.type === 'link' &&
          (node.children ?? []).length === 1 &&
          node.children[0]?.type === 'image'
        ? node.children[0]
        : null
  if (!imgNode?.src) return null
  const href = node?.type === 'link' ? (node.fields?.url ?? node.url ?? undefined) : undefined
  return { src: String(imgNode.src), href: href ? String(href) : undefined, alt: imgNode.alt }
}

/**
 * /ueber-uns/: Gruender-/Team-Sektion (zwei Portraits, zweispaltig, Trennlinie).
 *
 * Das Original besteht aus zwei Elementor-Spalten mit je
 *   Bild-Widget (runder Portrait + figcaption = Name)  ->  Divider  ->  Text-Widget (Bio, beginnt fett mit dem Namen)
 * Der HTML-Import macht daraus je Mitglied drei richText-Bloecke: [Bild-Link, Name-Zeile, Bio].
 * Diese Form ist einspaltig, der Name steht doppelt (eigene Zeile + fett am Bio-Anfang) und
 * die Portraits haengen als Hotlink auf omlocal.de (laden im POC nicht).
 *
 * Umbau auf die regulaeren Blocktypen (kein neuer Payload-Blocktyp):
 *   image  { externalUrl: Vollbild-URL, caption: Name, alt: Name }   (Medien-Import holt das Bild)
 *   richText { Bio ohne den doppelten Namen am Anfang }
 * groupBlocks() erkennt die Folge [image mit caption, richText] x >= 2 als Team-Sektion
 * (kind 'team') und rendert sie zweispaltig mit runden Portraits.
 */
function normalizeTeamSection(blocks: any[]): { members: string[] } {
  const triples: { at: number; name: string; image: { src: string; href?: string; alt?: string } }[] =
    []
  for (let i = 0; i + 2 < blocks.length; i++) {
    const img = richTextSingleImage(blocks[i])
    if (!img) continue
    const name = richTextPlainParagraph(blocks[i + 1])
    if (!name || name.length > 60) continue
    const bio = blocks[i + 2]
    const bioPlain = richTextPlain(bio?.content)
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    if (!new RegExp(`^${escaped}\\s*,`).test(bioPlain)) continue
    triples.push({ at: i, name, image: img })
    i += 2
  }
  // Nur echte Team-Sektionen: mindestens zwei Mitglieder, die direkt aufeinander folgen.
  const runs: typeof triples[] = []
  for (const t of triples) {
    const last = runs[runs.length - 1]
    if (last && t.at === last[last.length - 1].at + 3) last.push(t)
    else runs.push([t])
  }
  const run = runs.find((r) => r.length >= 2)
  if (!run) return { members: [] }

  const members = run.map((t) => t.name)
  const replaced = new Map<number, any[]>()
  for (const t of run) {
    const bio = blocks[t.at + 2]
    // Fuehrenden, fett gesetzten Namen aus der Bio entfernen (der Name steht als Bild-Caption).
    const para = bio?.content?.root?.children?.[0]
    const kids: any[] = Array.isArray(para?.children) ? para.children : []
    if (
      kids[0]?.type === 'text' &&
      typeof kids[0].format === 'number' &&
      (kids[0].format & 1) !== 0 &&
      clean(kids[0].text ?? '') === t.name
    ) {
      kids.shift()
      const next = kids[0]
      if (next?.type === 'text' && typeof next.text === 'string') {
        next.text = next.text.replace(/^[,\s]+/, '')
      }
      para.children = kids
    }
    replaced.set(t.at, [
      {
        blockType: 'image',
        externalUrl: t.image.href || t.image.src,
        alt: t.image.alt || t.name,
        caption: t.name,
      },
      bio,
    ])
  }
  const out: any[] = []
  for (let i = 0; i < blocks.length; i++) {
    const rep = replaced.get(i)
    if (rep) {
      out.push(...rep)
      i += 2 // Bild-/Namens-/Bio-Triple ersetzt
      continue
    }
    out.push(blocks[i])
  }
  blocks.length = 0
  blocks.push(...out)
  return { members }
}

/** Alle Bild-URLs, die ein Block-Output referenziert (image, hero-Bild, logoStrip). */
function blockImageUrls(blocks: any[], opts: { skipHeroImage?: boolean } = {}): Set<string> {
  const out = new Set<string>()
  for (const b of blocks) {
    if (typeof b?.externalUrl === 'string' && b.externalUrl) out.add(b.externalUrl)
    if (!opts.skipHeroImage && typeof b?.imageExternalUrl === 'string' && b.imageExternalUrl) {
      out.add(b.imageExternalUrl)
    }
    if (b?.blockType === 'logoStrip') {
      for (const l of b.logos ?? []) if (l?.externalUrl) out.add(l.externalUrl)
    }
    if (typeof b?.avatarExternalUrl === 'string' && b.avatarExternalUrl) out.add(b.avatarExternalUrl)
  }
  return out
}

/** Alle Bild-URLs im Elementor-HTML: <img src> + CSS-Hintergruende (elementor-cta__bg). */
function rawImageUrls(html: string): Set<string> {
  const out = new Set<string>()
  const reImg = /<img\b[^>]*\ssrc="([^"]+)"/gi
  let m: RegExpExecArray | null
  while ((m = reImg.exec(html))) out.add(decodeEntities(m[1]).trim())
  const reBg = /background-image:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/gi
  while ((m = reBg.exec(html))) out.add(decodeEntities(m[1]).trim())
  return out
}

/**
 * Theme-Builder-Hero ergaenzen: Original-H1 (data/parity-hero.json) an Position 0,
 * Subheading aus dem Original (1:1, inkl. Inline-Markup), CTA aus den Screenshots belegt,
 * Hero-Bild als imageExternalUrl. KEIN zusaetzlicher image-Block hinter dem hero:
 * der Medien-Import setzt hero.image aus imageExternalUrl, der Hero rendert das Bild
 * selbst (sonst steht dasselbe Bild zweimal auf der Seite, s. Struktur-Paritaet).
 * Steht bereits ein hero-Block (Seiten-Hero aus dem Elementor-HTML, z. B. /kontakt/,
 * /terminbuchen/), wird NUR der leere subheading (und ggf. der Alt-Text) ergaenzt -
 * H1/CTA/Bild bleiben, wie die Konvertierung sie erzeugt hat.
 */
function applyHeroOverride(
  blocks: any[],
  ov: HeroOverride | undefined,
): {
  heroInserted: boolean
  why?: string
  heroImageAsImageBlock: boolean
  soloHeadingRemoved?: string | null
  subheading?: 'set'
} {
  if (!ov) return { heroInserted: false, heroImageAsImageBlock: false }
  const existing = blocks.find((b) => b?.blockType === 'hero')
  if (existing) {
    // Original-Alt-Text nachziehen, wenn er fehlt (Textparitaet, fix/a11y.md D2).
    if (ov.heroImageAlt && !String(existing.imageAlt ?? '').trim()) {
      existing.imageAlt = ov.heroImageAlt
    }
    // Original-Lead ergaenzen, wenn der bestehende Hero keinen hat (fix/hero-lead).
    // /terminbuchen/: der Lead-Text ("Damit wir Dir die bestmoegliche Loesung ...") steht im
    // Original im HELDEN-Container HINTER der grossen Ueberschrift und ist im Content ein
    // eigener text-editor-Block. Der Import hat beides: Hero ohne subheading + richText-Block
    // mit genau diesem Text. Ihn zusaetzlich als hero.subheading zu setzen zeigt den Absatz
    // doppelt (einmal ueber, einmal unter der Ueberschrift) -> nur setzen, wenn derselbe Text
    // nicht schon als richText-Block auf der Seite steht.
    const subText = ov.subheading?.trim()
    if (subText && !existing.subheading?.trim()) {
      const wanted = clean(subText.replace(/<[^>]+>/g, ' '))
      const alreadyInContent = blocks.some(
        (b) => b?.blockType === 'richText' && richTextPlain(b.content) === wanted,
      )
      if (alreadyInContent) {
        return {
          heroInserted: false,
          why: 'hero-Block vorhanden, Lead steht schon als richText-Block -> subheading nicht doppelt gesetzt',
          heroImageAsImageBlock: false,
        }
      }
      existing.subheading = subText
      return {
        heroInserted: false,
        why: 'hero-Block vorhanden, subheading ergaenzt',
        heroImageAsImageBlock: false,
        subheading: 'set',
      }
    }
    return { heroInserted: false, why: 'hero-Block bereits vorhanden', heroImageAsImageBlock: false }
  }
  // Solo-Heading-Block mit nur dem Branchennamen entfernen (im Original ein div-Label,
  // kein <h2>; die Konvertierung macht daraus einen heading-Block -> Dopplung zur Hero-H1).
  // Nicht entfernen, wenn der Block das Label der Info-Box-Karte ist (heading + heading h2 +
  // richText, z. B. "Zahnarztpraxen" auf /branchen/zahnaerzte/): dort ist es Inhalt, kein
  // Hero-Duplikat (fix/branchenmob).
  let soloHeadingRemoved: string | null = null
  const soloText = (ov.soloHeadingRemoved ?? '').trim()
  const isInfoBoxLabel = (i: number): boolean => {
    const a = blocks[i]
    const b = blocks[i + 1]
    const c = blocks[i + 2]
    return (
      a?.blockType === 'heading' &&
      b?.blockType === 'heading' &&
      c?.blockType === 'richText'
    )
  }
  if (soloText) {
    for (let i = blocks.length - 1; i >= 0; i--) {
      const b = blocks[i]
      if (b?.blockType === 'heading' && String(b.text ?? '').trim() === soloText && !isInfoBoxLabel(i)) {
        blocks.splice(i, 1)
        soloHeadingRemoved = soloText
      }
    }
  }
  const hero: any = {
    blockType: 'hero',
    heading: ov.h1,
    ...(ov.subheading?.trim() ? { subheading: ov.subheading.trim() } : {}),
    ctas: [{ ...HERO_CTA }],
    variant: 'page',
  }
  if (ov.subheading?.trim()) hero.subheading = ov.subheading.trim()
  if (ov.heroImage) {
    hero.imageExternalUrl = ov.heroImage
    if (ov.heroImageAlt) hero.imageAlt = ov.heroImageAlt
  }
  blocks.unshift(hero)
  return {
    heroInserted: true,
    heroImageAsImageBlock: false,
    soloHeadingRemoved,
    ...(hero.subheading ? { subheading: 'set' as const } : {}),
  }
}

/**
 * Hero-Bild-Doublette entfernen: NUR ein image-Block, der direkt NACH einem hero steht
 * und dieselbe Datei-URL wie hero.imageExternalUrl zeigt, ist ein Import-Duplikat (das
 * Hero rendert sein Bild selbst).
 *
 * Frueher wurde jeder image-Block mit Hero-URL geloescht. Damit fiel auch die
 * CTA-Bildspalte weg (image direkt VOR ctaBanner, groupBlocks kind 'cta', Backlog P-06),
 * weil das Original auf den Detailseiten dasselbe Motiv als Hero-Bild und als
 * CTA-Hintergrund (elementor-cta__bg) verwendet -> 34 Seiten ohne CTA-Foto.
 * Ein image-Block vor einem ctaBanner bleibt daher immer stehen.
 */
function dropDuplicateHeroImages(blocks: any[]): number {
  let removed = 0
  for (let i = blocks.length - 1; i >= 1; i--) {
    const b = blocks[i]
    const prev = blocks[i - 1]
    if (prev?.blockType !== 'hero') continue
    const heroUrl = typeof prev?.imageExternalUrl === 'string' ? prev.imageExternalUrl.trim() : ''
    if (!heroUrl) continue
    if (b?.blockType !== 'image' || typeof b?.externalUrl !== 'string') continue
    if (b.externalUrl.trim() !== heroUrl) continue
    blocks.splice(i, 1)
    removed++
  }
  return removed
}

/**
 * Helle Seiten-Heroes (weisser Grund, dunkle Schrift): Ton kommt NUR aus `variant` (Hero.tsx).
 * /kontakt/ ist im Original ROT und bleibt `page` (dunkel). /terminbuchen/, /impressum/,
 * /datenschutz/ haben nur eine grosse Ueberschrift auf Weiss -> `variant: 'light'`.
 */
const LIGHT_HERO_SLUGS = new Set(['terminbuchen', 'impressum', 'datenschutz'])

/**
 * Uebersichtsseiten mit dem Elementor-Hero-Template 21e02e0 (Original: Container 60vh,
 * padding 150/0, linke Spalte padding-left 20% der Zeile = 285px bei 1440, Bild in der
 * rechten Spalte max-width 90%, radius 20px 0 0 20px, rechtsbuendig). Der POC-Hero
 * (`page`) hatte padding-left 20% der *eigenen* Spalte (140px) und ein 100%-Bild ohne
 * Radius -> Text 125px zu weit links, Bild 70px zu breit, Hero 16px zu hoch.
 * Beleg: _context/parity/orig-hubs-1440.json (Live-DOM-Messung 2026-12-28).
 */
const HUB_HERO_SLUGS = new Set(['branchen', 'features', 'services', 'use-cases'])

/**
 * Detailseiten mit dem Theme-Builder-Hero 21e02e0 (branchen/*, features/*): identische
 * Copy-/Bild-Geometrie wie die Hubs (Live-Messung Original 1440: copy padding-left 288 =
 * 20 % der Zeile, Bild max-width 90 % / radius 20px 0 0 20px, Zeile margin-bottom 30px,
 * Hero-Hoehe 825/839 je Bildformat; 390: Padding 80/0, Bild 90 % mittig, Radius 20).
 * fix/hubs hat die Regeln nur fuer die 4 Hubs gesetzt -> hier als eigene Variante 'detail'.
 */
const DETAIL_21E02E0_SLUG = /^(branchen|features)\/.+/

/**
 * Detailseiten mit dem Elementor-Template 2272 (use-cases/*, services/*, pricing):
 * ANDERES Hero-Template als 21e02e0 — Hero-Container padding 0 10px, Zeile max-width
 * 1420 mit padding 150/0, Spalten 45/55, Textspalte ohne linken Einzug (H1 bei x=10)
 * mit padding-right 40, Bildspalte padding-left 40, Bild 100 % rechtsbuendig, radius 0
 * (mobil 20). Variante 'detailBoxed'; die alte 'page'-Regel (padding-left 20 % der
 * eigenen Spalte = 140 px) setzte den Text 150 px zu weit rechts (Review v2-1,
 * Querschnitt 1: Orig x≈12 auf /use-cases/*).
 */
const DETAIL_2272_SLUGS = new Set(['pricing', 'pricing-rechner'])
const DETAIL_2272_SLUG = /^(services|use-cases)\/.+/

async function main() {
  const ist = JSON.parse(fs.readFileSync(IST_FILE, 'utf8')) as { pages: IstPage[] }
  const raw = JSON.parse(fs.readFileSync(RAW_FILE, 'utf8')) as RawPage[]
  const heroFile = fs.existsSync(HERO_FILE)
    ? (JSON.parse(fs.readFileSync(HERO_FILE, 'utf8')) as {
        pages: Record<string, HeroOverride>
        skipped?: { slug: string; reason: string }[]
        meta?: Record<string, unknown>
      })
    : { pages: {} as Record<string, HeroOverride> }
  const heroOverrides = heroFile.pages || {}

  const legalOverrides: Record<string, any> = fs.existsSync(LEGAL_OVERRIDES_FILE)
    ? ((JSON.parse(fs.readFileSync(LEGAL_OVERRIDES_FILE, 'utf8')) as { pages?: Record<string, any> })
        .pages ?? {})
    : {}

  /** Text-Override anwenden: groesster richText-Block wird durch den Override-Inhalt ersetzt. */
  function applyLegalOverride(blocks: any[], ov: any): { applied: boolean; nodes?: number } {
    if (!ov?.content?.root?.children) return { applied: false }
    let best = -1
    let bestLen = 0
    blocks.forEach((b, i) => {
      if (b?.blockType !== 'richText') return
      const n = b.content?.root?.children?.length ?? 0
      if (n > bestLen) {
        best = i
        bestLen = n
      }
    })
    if (best < 0) throw new Error('Override-Ziel (richText-Block) nicht gefunden')
    blocks[best] = { blockType: 'richText', content: ov.content }
    return { applied: true, nodes: ov.content.root.children.length }
  }

  const rawBySlug = new Map<string, RawPage>()
  const rawByLink = new Map<string, RawPage>()
  for (const r of raw) {
    rawBySlug.set(slugFromLink(r.link || `https://omlocal.de/${r.slug}/`), r)
    rawByLink.set(r.link, r)
  }

  const targets = ist.pages.filter((p) => !EXCLUDED.has(slugFromLink(p.link)))
  const skipped = ist.pages.filter((p) => EXCLUDED.has(slugFromLink(p.link))).map((p) => p.slug)

  const payload = await getPayload({ config })

  // Admin nur anlegen, wenn keiner existiert (wie seed.ts)
  const users = await payload.find({ collection: 'users', limit: 1 })
  if (users.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD, name: 'POC Admin', role: 'admin' },
    })
  }

  // Hero-Bild (bereits als Media-Doc vorhanden) fuer den hero-Block der Startseite
  let heroMediaId: number | string | null = null
  const heroMedia = await payload.find({
    collection: 'media',
    where: { filename: { contains: '2024_OMlocal_Website_Hero' } },
    limit: 1,
  })
  if (heroMedia.totalDocs > 0) heroMediaId = heroMedia.docs[0].id

  // Medien-Import: externe Bild-URLs -> Payload-Media (idempotent ueber Dateiname),
  // danach zeigen die Bloecke auf die Media-Relation (externalUrl bleibt Fallback).
  const mediaImporter = createMediaImporter(payload)

  const pagesReport: any[] = []
  const errors: { slug: string; error: string }[] = []
  const allGaps: Gap[] = []
  const blockTotals: Record<string, number> = {}
  const widgetTotals: Record<string, number> = {}
  let created = 0
  let updated = 0
  let totalBlocks = 0

  for (const p of targets) {
    const slug = slugFromLink(p.link)
    try {
      const r = rawByLink.get(p.link) || rawBySlug.get(slug)
      if (!r) throw new Error('keine content.rendered Quelle in data/wp-pages-raw.json')
      const html = r.content?.rendered || ''

      const conv = elementorHtmlToBlocks(html, { slug, heroMediaId })

      // Rechtstext-Override (data/legal-overrides.json): ersetzt den groessten richText-Block
      const legalRes = applyLegalOverride(conv.blocks, legalOverrides[slug])

      // Theme-Builder-Hero (Original-H1 + Hero-Bild + Lead) ergaenzen, wo er nicht im content steht
      const heroRes = applyHeroOverride(conv.blocks, heroOverrides[slug])
      // Doppeltes Hero-Bild (zusaetzlicher image-Block mit derselben Datei) entfernen
      const heroImageDupesRemoved = dropDuplicateHeroImages(conv.blocks)

      // Team-Sektion (/ueber-uns/): Bild+Name+Bio-Triples -> [image, richText] fuer die
      // zweispaltige Team-Einheit (groupBlocks kind 'team'). Laeuft VOR dem Medien-Import,
      // damit die Portraits als image-Bloecke eine Media-Relation bekommen.
      const teamRes = normalizeTeamSection(conv.blocks)

      // Expliziter Hero-Ton (fix/hero): nur die drei hellen Seiten bekommen variant 'light'
      const heroBlock = conv.blocks.find((b: any) => b?.blockType === 'hero')
      if (heroBlock && LIGHT_HERO_SLUGS.has(slug)) heroBlock.variant = 'light'
      // Hub-Eigenheiten des Original-Hero-Templates 21e02e0 (fix/hubs)
      if (heroBlock && HUB_HERO_SLUGS.has(slug)) heroBlock.variant = 'hub'
      // Detailseiten: Template 21e02e0 wie Hub-Geometrie, Template 2272 eigene Boxed-Regeln
      // (fix/herodetail). Reihenfolge: nach 'light', vor dem Media-Import.
      if (heroBlock && !HUB_HERO_SLUGS.has(slug)) {
        if (DETAIL_21E02E0_SLUG.test(slug)) heroBlock.variant = 'detail'
        else if (DETAIL_2272_SLUGS.has(slug) || DETAIL_2272_SLUG.test(slug)) {
          heroBlock.variant = 'detailBoxed'
        }
      }

      // Bilder nach Media holen + Bloecke auf die Relation umstellen (Medien-Lane)
      const mediaRes = await mediaImporter.apply(conv.blocks)

      // Bild-Abgleich: URLs im Elementor-HTML vs. URLs im Block-Output
      const rawImgs = rawImageUrls(html)
      const blockImgs = blockImageUrls(conv.blocks)
      const missingImgs = [...rawImgs].filter((u) => !blockImgs.has(u)).sort()

      const logoStripBlocks = conv.blocks.filter((b) => b?.blockType === 'logoStrip')
      const iconBoxItemsFlat = conv.blocks
        .filter((b) => b?.blockType === 'iconBoxGrid')
        .flatMap((b) => b.items ?? [])
      const iconSvgItems = iconBoxItemsFlat.filter(
        (i: any) => typeof i?.iconSvg === 'string' && i.iconSvg.trim().length > 0,
      ).length
      // Icon-Font-Items (icon = Klasse aus der Original-Font, kein SVG): icon-box + iconList
      const iconListItemsFlat = conv.blocks
        .filter((b) => b?.blockType === 'iconList')
        .flatMap((b) => b.items ?? [])
      const iconFontItems =
        iconBoxItemsFlat.filter((i: any) => !i?.iconSvg && typeof i?.icon === 'string' && i.icon.startsWith('icon-')).length +
        iconListItemsFlat.filter((i: any) => !i?.iconSvg && typeof i?.icon === 'string' && i.icon.startsWith('icon-')).length
      const iconListItems = iconListItemsFlat.length
      const embedBlocks = conv.blocks.filter((b) => b?.blockType === 'embed')

      const meta = p.meta || {}
      const title = clean(p.title)
      // KEIN 70-Zeichen-Cut: die Original-Titles sind bis 73 Zeichen lang und werden
      // 1:1 gebraucht (sonst wird aus "OMlocal!" ein "OMloc", s. _context/parity/seo-meta.md).
      const seoTitle = clean(meta['og:title'] || title)
      const seoDescription = clean(meta['description'] || meta['og:description'] || '').slice(0, 200)

      const data: Record<string, any> = {
        title,
        slug,
        parentPath: parentPathFromLink(p.link, slug),
        wpId: p.id,
        blocks: conv.blocks,
        seo: {
          title: seoTitle || title,
          description: seoDescription,
          canonical: p.link,
          // Pflicht-noindex laut frontend-routes.md §6.2 (Ist: noindex, follow)
          noindex: ['pricing-rechner', 'impressum', 'datenschutz'].includes(slug),
        },
      }

      const existing = await payload.find({
        collection: 'pages',
        where: { slug: { equals: slug } },
        limit: 1,
      })
      if (existing.totalDocs > 0) {
        await payload.update({ collection: 'pages', id: existing.docs[0].id, data: data as any })
        updated++
      } else {
        await payload.create({ collection: 'pages', data: data as any })
        created++
      }

      const stats: Record<string, number> = {}
      for (const b of conv.blocks) {
        stats[b.blockType] = (stats[b.blockType] || 0) + 1
        blockTotals[b.blockType] = (blockTotals[b.blockType] || 0) + 1
      }
      for (const [k, v] of Object.entries(conv.widgetCounts)) {
        widgetTotals[k] = (widgetTotals[k] || 0) + v
      }
      allGaps.push(...conv.gaps)
      totalBlocks += conv.blocks.length

      pagesReport.push({
        slug,
        title,
        wpId: p.id,
        blocks: conv.blocks.length,
        blockStats: stats,
        widgetCounts: conv.widgetCounts,
        dropped: conv.dropped,
        gaps: conv.gaps,
        hero: {
          inserted: heroRes.heroInserted,
          ...(heroRes.why ? { why: heroRes.why } : {}),
          heading: conv.blocks[0]?.blockType === 'hero' ? conv.blocks[0].heading : null,
          heroImageAsImageBlock: heroRes.heroImageAsImageBlock,
          ...(heroRes.soloHeadingRemoved ? { soloHeadingRemoved: heroRes.soloHeadingRemoved } : {}),
          tone: conv.blocks[0]?.blockType === 'hero' ? (conv.blocks[0].variant ?? 'page') : null,
          subheading: conv.blocks.find((b: any) => b?.blockType === 'hero')?.subheading ?? null,
          subheadingFromParity: heroRes.subheading === 'set',
          duplicateImageBlocksRemoved: heroImageDupesRemoved,
          override: heroOverrides[slug] || null,
        },
        legalOverride: legalRes.applied ? { nodes: legalRes.nodes } : null,
        team: teamRes.members.length ? { members: teamRes.members } : null,
        logoStrip: logoStripBlocks.length
          ? { blocks: logoStripBlocks.length, logos: logoStripBlocks.reduce((n: number, b: any) => n + (b.logos?.length ?? 0), 0) }
          : null,
        iconSvgItems,
        iconListItems,
        iconFontItems,
        embed: embedBlocks.length
          ? {
              blocks: embedBlocks.length,
              html: embedBlocks.filter((b: any) => b.html).length,
              iframes: embedBlocks.filter((b: any) => b.iframeSrc).length,
            }
          : null,
        imageBlocks: stats.image || 0,
        media: mediaRes,
        imageUrlsMissingInBlocks: missingImgs,
        seo: { title: seoTitle, hasDescription: Boolean(seoDescription), ogImage: meta['og:image'] || null },
      })
      console.log(`OK  ${slug.padEnd(42)} blocks=${conv.blocks.length}`)
    } catch (e) {
      const msg = (e as Error).message || String(e)
      errors.push({ slug, error: msg })
      console.error(`ERR ${slug}: ${msg}`)
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    sources: { ist: IST_FILE, raw: RAW_FILE, parityHero: HERO_FILE, legalOverrides: LEGAL_OVERRIDES_FILE },
    target: process.env.DATABASE_URI || '(default)',
    pagesExpected: targets.length,
    pagesImported: pagesReport.length,
    created,
    updated,
    failed: errors.length,
    errorRate: targets.length ? `${((errors.length / targets.length) * 100).toFixed(1)} %` : '0 %',
    errors,
    excluded: skipped,
    totalBlocks,
    blockTotals,
    widgetTotals,
    coverage: {
      pagesWithHero: pagesReport.filter((p) => (p.blockStats.hero || 0) > 0).length,
      heroInsertedFromParity: pagesReport.filter((p) => p.hero?.inserted).length,
      heroSubheadingFromParity: pagesReport.filter((p) => p.hero?.subheadingFromParity).length,
      heroDuplicateImagesRemoved: pagesReport.reduce((n, p) => n + (p.hero?.duplicateImageBlocksRemoved || 0), 0),
      pagesWithLogoStrip: pagesReport.filter((p) => Boolean(p.logoStrip)).length,
      logoStripBlocks: pagesReport.reduce((n, p) => n + (p.logoStrip?.blocks || 0), 0),
      logoStripLogos: pagesReport.reduce((n, p) => n + (p.logoStrip?.logos || 0), 0),
      iconBoxItems: pagesReport
        .flatMap((p) => Object.entries(p.widgetCounts || {}) as [string, number][])
        .filter(([k]) => k === 'icon-box.default')
        .reduce((n, [, v]) => n + v, 0),
      iconSvgItems: pagesReport.reduce((n, p) => n + (p.iconSvgItems || 0), 0),
      iconListBlocks: pagesReport.reduce((n, p) => n + (p.blockStats.iconList || 0), 0),
      iconListItems: pagesReport.reduce((n, p) => n + (p.iconListItems || 0), 0),
      iconFontItems: pagesReport.reduce((n, p) => n + (p.iconFontItems || 0), 0),
      pagesWithIconList: pagesReport.filter((p) => (p.blockStats.iconList || 0) > 0).length,
      embedBlocks: pagesReport.reduce((n, p) => n + (p.blockStats.embed || 0), 0),
      embedHtml: pagesReport.reduce((n, p) => n + (p.embed?.html || 0), 0),
      embedIframes: pagesReport.reduce((n, p) => n + (p.embed?.iframes || 0), 0),
      pagesWithEmbed: pagesReport.filter((p) => (p.blockStats.embed || 0) > 0).length,
      imageBlocks: pagesReport.reduce((n, p) => n + (p.imageBlocks || 0), 0),
      imageBlocksWithMedia: pagesReport.reduce((n, p) => n + (p.media?.converted || 0), 0),
      heroWithMedia: pagesReport.reduce((n, p) => n + (p.media?.heroConverted || 0), 0),
      avatarWithMedia: pagesReport.reduce((n, p) => n + (p.media?.avatarConverted || 0), 0),
      mediaDocsCreated: mediaImporter.results.filter((m) => m.status === 'created').length,
      mediaDocsExisting: mediaImporter.results.filter((m) => m.status === 'exists').length,
      mediaDocsFailed: mediaImporter.results.filter((m) => m.status === 'failed').length,
      pagesWithMissingImageUrls: pagesReport.filter((p) => p.imageUrlsMissingInBlocks.length > 0).length,
      missingImageUrls: pagesReport.reduce((n, p) => n + p.imageUrlsMissingInBlocks.length, 0),
      parityHeroSkipped: heroFile.skipped || [],
    },
    gapSummary: summarizeGaps(allGaps),
    pages: pagesReport,
  }
  fs.writeFileSync(REPORT_FILE, JSON.stringify(report, null, 2))

  // ISR nach dem Schreiben entwerten (sonst bleiben die beim Build erzeugten Prerender
  // bis zu 1 h stehen -> "stale ISR nach Seed"). Fehler = Exit != 0.
  try {
    await revalidateAll()
  } catch (e) {
    console.error('[revalidate] FEHLER nach Import:', (e as Error).message)
    process.exit(3)
  }

  console.log(
    JSON.stringify(
      {
        expected: targets.length,
        imported: pagesReport.length,
        created,
        updated,
        failed: errors.length,
        errorRate: report.errorRate,
        totalBlocks,
        blockTotals,
        coverage: report.coverage,
        gaps: report.gapSummary,
        report: REPORT_FILE,
      },
      null,
      2,
    ),
  )
  console.log('IMPORT_ALL_OK')
  process.exit(errors.length ? 2 : 0)
}

/**
 * Ein POST /api/revalidate {} an den laufenden Next-Prozess (alles: Seiten, Globals,
 * Redirects, Media, Layout). Noetig, weil Seed/Import ein eigener tsx-Prozess ist und
 * die revalidate()-Caches sonst unberuehrt bleiben (stale ISR nach Seed).
 * REVALIDATE_URL muss gesetzt sein; fehlt sie, wird nur gewarnt (lokale Testlaeufe ohne
 * laufenden Server). Ist sie gesetzt und der POST schlaegt fehl -> Exception -> Exit != 0.
 */
async function revalidateAll(): Promise<void> {
  const url = (process.env.REVALIDATE_URL || '').trim()
  const secret = (process.env.REVALIDATE_SECRET || '').trim()
  if (!url) {
    console.warn(
      '[revalidate] REVALIDATE_URL nicht gesetzt -> Revalidation uebersprungen (stale ISR moeglich)',
    )
    return
  }
  if (!secret) throw new Error('REVALIDATE_URL gesetzt, aber REVALIDATE_SECRET fehlt')
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-revalidate-secret': secret },
    body: '{}',
    signal: AbortSignal.timeout(15000),
  })
  const text = await res.text().catch(() => '')
  if (!res.ok) throw new Error(`POST ${url} -> HTTP ${res.status}: ${text.slice(0, 300)}`)
  let ok = true
  try {
    ok = (JSON.parse(text) as { ok?: boolean }).ok !== false
  } catch {
    // nicht-JSON: HTTP 2xx genuegt
  }
  if (!ok) throw new Error(`POST ${url} -> ok=false: ${text.slice(0, 300)}`)
  console.log(`[revalidate] POST ${url} -> ${res.status} ${text.slice(0, 200)}`)
}

function summarizeGaps(gaps: Gap[]) {
  const map = new Map<string, { widget: string; note: string; count: number; pages: Set<string> }>()
  for (const g of gaps) {
    const key = `${g.widget}|${g.note}`
    const cur = map.get(key) || { widget: g.widget, note: g.note, count: 0, pages: new Set<string>() }
    cur.count += g.count
    cur.pages.add(g.page)
    map.set(key, cur)
  }
  return [...map.values()]
    .map((v) => ({ widget: v.widget, note: v.note, count: v.count, pages: v.pages.size }))
    .sort((a, b) => b.count - a.count)
}

main().catch((err) => {
  console.error('IMPORT_ALL_FAILED', err)
  process.exit(1)
})
