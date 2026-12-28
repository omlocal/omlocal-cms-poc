import type {
  ButtonBlockT,
  CtaBannerBlockT,
  HeadingBlockT,
  IconBoxGridBlockT,
  IconListBlockT,
  ImageBlockT,
  InfoBoxIcon,
  InfoBoxT,
  PageBlock,
  PriceTableBlockT,
  RichTextBlockT,
  TeamMemberT,
  TestimonialBlockT,
  Unit,
} from './types'

const keyOf = (b: PageBlock, i: number) => b.id ?? `${b.blockType}-${i}`

/** Blocktypen, die zu einer zweispaltigen Text/Bild-Sektion gehoeren koennen. */
const SPLIT_CONTENT = new Set(['heading', 'richText', 'iconList', 'iconBoxGrid', 'button', 'accordion'])

/** Einzelne Icon-Box ohne Text ist ein Intro-Titel ("Was sind Local Ads?"), kein Split-Inhalt. */
function isSoloIconBox(b: PageBlock): boolean {
  if (b.blockType !== 'iconBoxGrid') return false
  const items = (b as { items?: { text?: string | null }[] }).items ?? []
  return items.length === 1 && !(items[0]?.text ?? '').trim()
}

const isSplitContent = (b: PageBlock | undefined): boolean =>
  !!b && SPLIT_CONTENT.has(b.blockType as string) && !isSoloIconBox(b)

/** Bild, das direkt vor einem ctaBanner steht, ist die CTA-Bildspalte (Elementor call-to-action). */
const isCtaImage = (blocks: PageBlock[], idx: number): boolean =>
  blocks[idx]?.blockType === 'image' && blocks[idx + 1]?.blockType === 'ctaBanner'

/**
 * Endindex eines zusammenhaengenden Inhalts-Laufs ab start (exklusiv).
 * Ein neuer Feature-Block beginnt mit einem Icon-Badge (iconList) vor einer Ueberschrift:
 * der laufende Lauf endet davor, damit Intro-Absaetze nicht das naechste Feature schlucken.
 */
function contentRunEnd(blocks: PageBlock[], start: number): number {
  let j = start
  let hasHeading = false
  while (j < blocks.length && isSplitContent(blocks[j])) {
    const t = blocks[j].blockType as string
    if (
      j > start &&
      t === 'iconList' &&
      blocks[j + 1]?.blockType === 'heading' &&
      hasHeading
    ) {
      break
    }
    // Accordion-Sektion endet vor der naechsten Ueberschrift: im Original folgt nach
    // dem Akkordeon eine eigene (weisse) Sektion (z. B. "Wie OMlocal! ..." auf
    // /features/announcements/, orig-jina), keine Fortsetzung der grauen Split-Sektion.
    if (
      j > start &&
      t === 'heading' &&
      blocks.slice(start, j).some((x) => x.blockType === 'accordion')
    ) {
      break
    }
    // Info-Box-Karte (fix/p1rest) beginnt mit Label-Heading + Titel-Heading (h2) + Absatz:
    // der Lauf endet davor, damit die Karte nicht in einer Split-Sektion verschwindet.
    // Titel MUSS h2 sein: Branchen-Features haben h3 unter dem Label und bleiben Splits.
    if (
      j > start &&
      t === 'heading' &&
      (blocks[j] as { level?: string | null }).level === 'h2' &&
      isInfoLabel((blocks[j] as { text?: string | null }).text) &&
      blocks[j + 1]?.blockType === 'heading' &&
      (blocks[j + 1] as { level?: string | null }).level === 'h2' &&
      blocks[j + 2]?.blockType === 'richText'
    ) {
      break
    }
    // Prozess-/Vorteils-Sektion endet vor der naechsten Ueberschrift, wenn davor eine
    // Icon-Box-Gruppe stand: im Original beginnt dann eine eigene Sektion (z. B.
    // /services/individuelle-anpassung/: grauer Split "Vorteile ..." mit Bild, danach
    // weisse Sektion "Der Customizing-Prozess" ohne Bild).
    if (
      j > start &&
      t === 'heading' &&
      blocks[j - 1]?.blockType === 'iconBoxGrid'
    ) {
      break
    }
    if (t === 'heading') hasHeading = true
    j++
  }
  return j
}

/** Qualifiziert sich der Lauf [start, end) als zweispaltige Sektion? */
function qualifiesRun(blocks: PageBlock[], start: number, end: number): boolean {
  if (end - start < 2) return false
  const types = blocks.slice(start, end).map((b) => b.blockType as string)
  const hasHeading = types.includes('heading')
  // iconBoxGrid zaehlt als Inhalt: Prozess-/Vorteils-Sektionen auf den /services/-Seiten
  // bestehen aus Ueberschrift + Icon-Box-Gruppe und stehen im Original zweispaltig
  // neben dem Bild (z. B. local-seo/local-sea/individuelle-anpassung).
  const hasBody =
    types.includes('richText') ||
    types.includes('button') ||
    types.includes('accordion') ||
    types.includes('iconBoxGrid')
  return hasHeading && hasBody
}

function imageUrl(b: PageBlock | undefined): string {
  if (!b || b.blockType !== 'image') return ''
  const im = b as ImageBlockT
  if (typeof im.image === 'object' && im.image && 'url' in im.image) return String(im.image.url ?? '')
  return (im.externalUrl ?? '').trim()
}

function heroImageUrl(b: PageBlock | undefined): string {
  if (!b || b.blockType !== 'hero') return ''
  const h = b as { imageExternalUrl?: string | null; image?: unknown; externalUrl?: string | null }
  if (typeof h.image === 'object' && h.image && 'url' in (h.image as object)) {
    return String((h.image as { url?: string }).url ?? '')
  }
  return (h.imageExternalUrl ?? h.externalUrl ?? '').trim()
}

/**
 * Label-Headings im Original sind keine Ueberschriften, sondern kurze rote Labels
 * ("Zahnarztpraxen", "viele Standorte", "Filialnetz") vor einer Titel-Ueberschrift
 * (fix/p1rest, Info-Box-Erkennung).
 */
function isInfoLabel(text?: string | null): boolean {
  const s = (text ?? '').trim()
  if (!s || s.length > 32) return false
  return !/[?!.:]/.test(s)
}

/**
 * richText, der nur aus einem Absatz mit genau einem Link besteht (Original: Textlink
 * in der CTA-Beschreibung, z. B. /ueber-uns/ "Mehr über unsere Services erfahren").
 */
function richTextSingleLink(b: PageBlock | undefined): { label: string; url: string } | null {
  if (!b || b.blockType !== 'richText') return null
  const kids = (b as { content?: { root?: { children?: unknown[] } } }).content?.root?.children
  if (!Array.isArray(kids) || kids.length !== 1) return null
  const para = kids[0] as { type?: string; children?: unknown[] }
  if (para?.type !== 'paragraph' || !Array.isArray(para.children) || para.children.length !== 1) return null
  const link = para.children[0] as {
    type?: string
    fields?: { url?: string }
    url?: string
    children?: { text?: string }[]
  }
  if (link?.type !== 'link') return null
  const url = link.fields?.url ?? link.url
  const label = (link.children ?? [])
    .map((c) => c.text ?? '')
    .join('')
    .trim()
  if (!url || !label) return null
  return { label, url: String(url) }
}

/**
 * Gruppen-Pre-Pass (block-renderer-spec §1.8), verbindlich:
 * - Loop-Karten: Lauf aus image/button, Laenge >= 4, strikt alternierend, beginnt mit image, gerade
 * - Testimonials: Lauf gleicher Typen ab Laenge 2
 * - Preis-Tabellen: Lauf priceTable ab Laenge 2
 * - CTA: image + ctaBanner -> helle CTA-Karte mit Bildspalte (imageSide alternierend)
 * - Split: Inhalts-Lauf (heading/richText/iconList/iconBoxGrid/button/accordion) mit
 *   angrenzendem image -> zweispaltige Sektion. Die Bildseite ergibt sich aus der
 *   DOM-Reihenfolge im Original: Bild vor dem Text = links, Bild nach dem Text = rechts.
 *   Dadurch alterniert das Layout automatisch (Branchen-Features, Use-Case-Bloecke).
 * - Direkt nach einem hero stehendes image mit identischer URL ist ein Import-Duplikat
 *   des Hero-Bildes und wird verworfen.
 * Alles andere bleibt Einzelblock.
 */
export function groupBlocks(
  input: PageBlock[],
  opts: { textSection?: boolean } = {},
): Unit[] {
  // Lokale Kopie: der Info-Box-Zweig ersetzt ggf. einen iconList-Block durch seinen Rest.
  const blocks = input.slice()
  const units: Unit[] = []
  let i = 0
  let ctaIndex = 0
  // Bildseite der CTA-Karte (Original-Snapshot 2026-12-28):
  // - Detailseiten mit genau einem CTA: immer `elementor-cta--layout-image-right`.
  // - Startseite mit 7 CTA-Kacheln: `image-left, right, left, right, left, right, left`
  //   (erste Kachel links, dann alternierend).
  const ctaTotal = blocks.filter((b) => b.blockType === 'ctaBanner').length

  const nextCtaSide = (): 'left' | 'right' =>
    ctaTotal === 1 ? 'right' : ctaIndex++ % 2 === 0 ? 'left' : 'right'

  while (i < blocks.length) {
    const b = blocks[i]

    // --- Team-/Gruender-Sektion (/ueber-uns/): [image mit caption, richText] x >= 2 ---
    // Der Import baut die zwei Elementor-Spalten (Portrait + figcaption + Bio) auf image
    // (caption = Name) + richText (Bio) um. Nur eine Folge von mindestens zwei solchen
    // Paaren ist eine Team-Sektion; einzelne Bild+Text-Paare bleiben normale Bloecke.
    if (b.blockType === 'image' && String((b as ImageBlockT).caption ?? '').trim()) {
      let j = i
      const members: TeamMemberT[] = []
      while (j + 1 < blocks.length) {
        const img = blocks[j]
        const bio = blocks[j + 1]
        if (img.blockType !== 'image' || bio.blockType !== 'richText') break
        const name = String((img as ImageBlockT).caption ?? '').trim()
        if (!name || name.length > 60) break
        members.push({ image: img as ImageBlockT, name, bio: bio as RichTextBlockT })
        j += 2
      }
      if (members.length >= 2) {
        units.push({ kind: 'team', members, key: `team-${keyOf(b, i)}` })
        i = j
        continue
      }
    }

    // --- Hero-Bild-Duplikat (Import legt das Hero-Bild direkt danach nochmal als image ab) ---
    if (
      b.blockType === 'image' &&
      i > 0 &&
      blocks[i - 1].blockType === 'hero' &&
      imageUrl(b) !== '' &&
      imageUrl(b) === heroImageUrl(blocks[i - 1])
    ) {
      i++
      continue
    }

    // --- Loop-Karten ---
    if (b.blockType === 'image') {
      // strikt alternierend ab i, beginnend mit image
      let j = i
      while (j < blocks.length) {
        const t = blocks[j].blockType
        if (t !== 'image' && t !== 'button') break
        if (t !== ((j - i) % 2 === 0 ? 'image' : 'button')) break
        j++
      }

      const len = j - i
      if (len >= 4 && len % 2 === 0) {
        const cards: { image: ImageBlockT; button: ButtonBlockT }[] = []
        for (let k = i; k < j; k += 2) {
          cards.push({
            image: blocks[k] as ImageBlockT,
            button: blocks[k + 1] as ButtonBlockT,
          })
        }
        units.push({ kind: 'cards', cards, key: `cards-${keyOf(b, i)}` })
        i = j
        continue
      }
    }

    // --- Team-Intro (/ueber-uns/): H2 "Unser Team – ..." + Unterzeile + Absatz + Vollbild
    // (Original: zentrierte 1030er-Spalte auf Weiss, darunter das Teamfoto ueber 1420). ---
    if (
      b.blockType === 'heading' &&
      /^Unser Team\s*[–-]\s*Deine Experten/i.test(b.text ?? '')
    ) {
      const nh = blocks[i + 1]
      const nrt = blocks[i + 2]
      const nimg = blocks[i + 3]
      if (
        nh?.blockType === 'heading' &&
        nrt?.blockType === 'richText' &&
        nimg?.blockType === 'image'
      ) {
        units.push({
          kind: 'teamIntro',
          heading: b as HeadingBlockT,
          subheading: nh as HeadingBlockT,
          text: nrt as RichTextBlockT,
          image: nimg as ImageBlockT,
          key: `teamintro-${keyOf(b, i)}`,
        })
        i += 4
        continue
      }
    }

    // --- CTA-Karte (mit vorangestelltem Bild = Bildspalte der Karte) ---
    if (b.blockType === 'image' && blocks[i + 1]?.blockType === 'ctaBanner') {
      const link = richTextSingleLink(blocks[i + 2])
      units.push({
        kind: 'cta',
        block: blocks[i + 1] as CtaBannerBlockT,
        image: b as ImageBlockT,
        imageSide: nextCtaSide(),
        ...(link ? { link } : {}),
        key: `cta-${keyOf(b, i)}`,
      })
      i += link ? 3 : 2
      continue
    }
    if (b.blockType === 'ctaBanner') {
      const link = richTextSingleLink(blocks[i + 1])
      units.push({
        kind: 'cta',
        block: b as CtaBannerBlockT,
        imageSide: nextCtaSide(),
        ...(link ? { link } : {}),
        key: `cta-${keyOf(b, i)}`,
      })
      i += link ? 2 : 1
      continue
    }

    // --- Testimonials ---
    if (b.blockType === 'testimonial') {
      let j = i
      while (j < blocks.length && blocks[j].blockType === 'testimonial') j++
      if (j - i >= 2) {
        units.push({
          kind: 'testimonials',
          blocks: blocks.slice(i, j) as TestimonialBlockT[],
          key: `testimonials-${keyOf(b, i)}`,
        })
        i = j
        continue
      }
    }

    // --- Preis-Tabellen ---
    if (b.blockType === 'priceTable') {
      let j = i
      while (j < blocks.length && blocks[j].blockType === 'priceTable') j++
      if (j - i >= 2) {
        units.push({
          kind: 'priceTables',
          blocks: blocks.slice(i, j) as PriceTableBlockT[],
          key: `priceTables-${keyOf(b, i)}`,
        })
        i = j
        continue
      }
    }

    // --- Textsektion: Ueberschrift (h2) + Absatz + Icon-Box-Liste (alle Items mit Text) ---
    // Original /services/implementierung/ (Elementor-Container 64501c5): "Umfassender Support ..."
    // steht in einer eigenen Sektion, 1030 px zentriert, Padding 140/140, Abstand 20.
    if (opts.textSection && b.blockType === 'heading' && (b as { level?: string | null }).level === 'h2') {
      const nrt = blocks[i + 1]
      const ng = blocks[i + 2]
      const gItems = ng?.blockType === 'iconBoxGrid'
        ? ((ng as { items?: { text?: string | null }[] }).items ?? [])
        : []
      if (
        nrt?.blockType === 'richText' &&
        ng?.blockType === 'iconBoxGrid' &&
        gItems.length >= 2 &&
        gItems.every((it) => (it.text ?? '').trim() !== '') &&
        // Kein Split-Inhalt: direkt davor/danach ein Bild und/oder ein weiterer Absatz ->
        // gehoert zur Zickzack-Sektion, nicht in die schmale Textsektion.
        blocks[i - 1]?.blockType !== 'image' &&
        blocks[i + 3]?.blockType !== 'image' &&
        blocks[i + 3]?.blockType !== 'richText'
      ) {
        units.push({
          kind: 'textSection',
          blocks: blocks.slice(i, i + 3),
          key: `textsection-${keyOf(b, i)}`,
        })
        i += 3
        continue
      }
    }

    // --- Info-Box Karte: Label-Heading + Titel-Heading + Absatz (+ Hinweis + Pfeil-Anker)
    // Nur echte Karten: der Titel ist h2 (14 Branchenseiten). Branchen-Features haben
    // unter dem Label eine h3 ("Effizientes Local SEO") und gehoeren in den Split-Zickzack.
    if (b.blockType === 'heading' && b.level === 'h2' && isInfoLabel(b.text)) {
      const nh = blocks[i + 1]
      const nrt = blocks[i + 2]
      if (
        nh?.blockType === 'heading' &&
        nh.level === 'h2' &&
        nrt?.blockType === 'richText' &&
        (nh.text ?? '').trim()
      ) {
        let j = i + 3
        let hint: string | null = null
        let arrow: InfoBoxT['arrow'] = null
        const hintBlock = blocks[j]
        if (hintBlock?.blockType === 'heading' && /^Mit OMlocal!/i.test(hintBlock.text ?? '')) {
          hint = hintBlock.text ?? null
          j++
        }

        const il = blocks[j]
        if (hint && il?.blockType === 'iconList') {
          const items = (il.items ?? []) as NonNullable<IconListBlockT['items']>
          const link = items.find((it) => (it.url ?? '').trim() && (it.text ?? '').trim())
          if (link) {
            arrow = {
              iconSvg: link.iconSvg ?? null,
              icon: link.icon ?? null,
              url: link.url as string,
              text: link.text ?? null,
            }
            // Restliche Items (Icon-Badge des ersten Features) bleiben im Blockstrom,
            // damit der Badge mit dem Folge-Feature in einer Split-Sektion landet.
            const remaining = items.filter((it) => it !== link)
            if (remaining.length) {
              blocks[j] = { ...il, items: remaining } as PageBlock

            } else {
              j++
            }
          }
        }
        units.push({
          kind: 'infoBox',
          key: `info-${keyOf(b, i)}`,
          box: {
            id: b.id ?? undefined,
            variant: 'card',
            label: b.text,
            title: nh.text as string,
            body: nrt as RichTextBlockT,
            hint,
            arrow,
          },
        })
        i = j
        continue
      }
    }

    // --- Werte-Band (/ueber-uns/): H2 "Unsere Werte" + Hakenliste auf hellgrauem Band ---
    if (
      b.blockType === 'heading' &&
      b.level === 'h2' &&
      /^Unsere Werte$/i.test((b.text ?? '').trim()) &&
      blocks[i + 1]?.blockType === 'iconBoxGrid'
    ) {
      units.push({
        kind: 'werteBand',
        heading: b as HeadingBlockT,
        grid: blocks[i + 1] as IconBoxGridBlockT,
        key: `werte-${keyOf(b, i)}`,
      })
      i += 2
      continue
    }

    // --- Info-Box Band: Solo-Icon-Box (1 Item ohne Text, "Was ist ...?") + Absatz
    if (b.blockType === 'iconBoxGrid') {
      const items = (b.items ?? []) as { title?: string | null; text?: string | null }[]
      const nrt = blocks[i + 1]
      if (
        items.length === 1 &&
        (items[0].title ?? '').trim() &&
        !(items[0].text ?? '').trim() &&
        nrt?.blockType === 'richText'
      ) {
        const full = (b.items ?? [])[0] as unknown as InfoBoxIcon
        // Preis-Band /pricing/ (Original 2d2dfc0): im selben dunklen Band folgen unter dem
        // Absatz eine zentrierte Check-Liste (weisse Kreis-Icons, roter Haken) und eine
        // Fussnote (* Zzgl. MwSt.). Beides nur uebernehmen, wenn wirklich eine reine
        // Check-Liste ohne eigene Ueberschrift und direkt danach ein Absatz steht.
        const nb = blocks[i + 2]
        const nfb = blocks[i + 3]
        let checks: (InfoBoxIcon & { title: string })[] | undefined
        let footnote: RichTextBlockT | undefined
        if (
          nb?.blockType === 'iconBoxGrid' &&
          !(nb.title ?? '').trim() &&
          !(nb.intro ?? '').trim() &&
          nfb?.blockType === 'richText'
        ) {
          const cItems = ((nb.items ?? []) as { title?: string | null; iconSvg?: string | null; icon?: string | null }[]).filter(
            (it) => (it.title ?? '').trim(),
          )
          const allChecks =
            cItems.length >= 2 &&
            cItems.every((it) => /check/i.test(`${it.icon ?? ''}`) || /M173\.898\s+439\.404/.test(`${it.iconSvg ?? ''}`))
          if (allChecks) {
            checks = cItems.map((it) => ({
              title: (it.title ?? '').trim(),
              iconSvg: it.iconSvg ?? null,
              icon: it.icon ?? null,
            }))
            footnote = nfb as RichTextBlockT
          }
        }
        // CTA direkt im Band (Original /ueber-uns/ "Unsere Vision": Button "Jetzt Demo-Termin buchen"
        // im weissen Band, 20 px unter dem Absatz-Widget).
        const consumed = checks ? 4 : 2
        const nextBtn = blocks[i + consumed]
        const bandCta =
          nextBtn?.blockType === 'button' && (nextBtn.label ?? '').trim() && (nextBtn.url ?? '').trim()
            ? (nextBtn as ButtonBlockT)
            : null
        units.push({
          kind: 'infoBox',
          key: `infoband-${keyOf(b, i)}`,
          box: {
            id: b.id ?? undefined,
            variant: 'band',
            title: (items[0].title ?? '').trim(),
            body: nrt as RichTextBlockT,
            icon: { iconSvg: full.iconSvg ?? null, icon: full.icon ?? null },
            checks,
            footnote,
            cta: bandCta,
          },
        })
        i += consumed + (bandCta ? 1 : 0)
        continue
      }
    }

    // --- Split: Inhalt + vorangestelltes Bild (Bild links) ---
    if (b.blockType === 'image' && !isCtaImage(blocks, i)) {
      const start = i + 1
      const end = contentRunEnd(blocks, start)
      if (qualifiesRun(blocks, start, end)) {
        const runBlocks = blocks.slice(start, end)
        units.push({
          kind: 'split',
          blocks: runBlocks,
          image: b as ImageBlockT,
          imageSide: 'left',
          feature: runBlocks.some((x) => x.blockType === 'iconList'),
          key: `split-${keyOf(b, i)}`,
        })
        i = end
        continue
      }
    }

    // --- Split: Inhalts-Lauf + nachgestelltes Bild (Bild rechts) ---
    if (isSplitContent(b)) {
      const end = contentRunEnd(blocks, i)
      if (
        qualifiesRun(blocks, i, end) &&
        end < blocks.length &&
        blocks[end].blockType === 'image' &&
        !isCtaImage(blocks, end)
      ) {
        const runBlocks = blocks.slice(i, end)
        units.push({
          kind: 'split',
          blocks: runBlocks,
          image: blocks[end] as ImageBlockT,
          imageSide: 'right',
          feature: runBlocks.some((x) => x.blockType === 'iconList'),
          key: `split-${keyOf(b, i)}`,
        })
        i = end + 1
        continue
      }
    }

    units.push({ kind: 'block', block: b, key: keyOf(b, i) })
    i++
  }

  return units
}
