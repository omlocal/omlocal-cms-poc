/**
 * Externe Bestandsbilder (196 image-Bloecke, externalUrl auf omlocal.de) ueber imgproxy.
 *
 * URL-Schema: {base}/unsafe/rs:fit:{width}:0/q:65/plain/{source}@webp
 *   - rs:fit:W:0  = Breite begrenzen, Hoehe folgt dem Seitenverhaeltnis (kein Upscale)
 *   - @webp       = Format als Suffix, NICHT als Pfadsegment
 *   - SVG-Quellen: kein Resize/Format (imgproxy wuerde rasterisieren), sondern
 *     `/unsafe/plain/{source}` als reiner Cache-Proxy -> bleibt Vektor (image/svg+xml).
 *
 * Fallback = Original-URL: greift, wenn IMGPROXY_DISABLED=1 gesetzt ist, keine Base
 * konfiguriert ist oder der /health-Check nicht 200 liefert (setImgproxyAvailable).
 */

export const IMGPROXY_BASE = (
  process.env.IMGPROXY_URL ?? 'https://yccx1ect9tplpuu5isnbfn3m.coolify-host-0.omx.services'
).replace(/\/+$/, '')

export const IMGPROXY_WIDTHS = [480, 960, 1440] as const
export const IMGPROXY_QUALITY = 65

/** Laufzeit-Schalter: wird pro Seiten-Render aus imgproxyEnabled() gesetzt. */
let available = true

export function setImgproxyAvailable(ok: boolean): void {
  available = ok
}

export function isImgproxyAvailable(): boolean {
  return available && !process.env.IMGPROXY_DISABLED?.startsWith('1') && !!IMGPROXY_BASE
}

/**
 * /health-Check, im Next-Data-Cache (kein `no-store`, sonst wird die Seite dynamisch).
 * revalidate = 3600 = `export const revalidate` der Seitenroute: Next nimmt das Minimum aus
 * fetch-revalidate und Route-revalidate, 300 haette die ISR-Kadenz auf 5 min verkuerzt.
 */
export async function imgproxyEnabled(): Promise<boolean> {
  if (process.env.IMGPROXY_DISABLED?.startsWith('1') || !IMGPROXY_BASE) return false
  try {
    const res = await fetch(`${IMGPROXY_BASE}/health`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(2500),
    })
    return res.ok
  } catch {
    return false
  }
}

export function isSvgSource(url: string): boolean {
  return /\.svg(\?|#|$)/i.test(url)
}

function isAbsoluteHttp(url: string): boolean {
  return /^https?:\/\//i.test(url)
}

/**
 * imgproxy-URL fuer eine Quelle. Gibt die Original-URL zurueck, wenn
 *   - die Quelle keine absolute http(s)-URL ist (interne Media-Uploads bleiben next/image),
 *   - imgproxy nicht erreichbar/abgeschaltet ist (Fallback),
 *   - die Quelle ein SVG ist (dann `/unsafe/plain/{source}` ohne Resize/Format).
 */
export function imgproxyUrl(
  sourceUrl: string,
  width: number,
  opts: { quality?: number; format?: 'webp' | 'png' | 'none' } = {},
): string {
  if (!isAbsoluteHttp(sourceUrl)) return sourceUrl
  if (!isImgproxyAvailable()) return sourceUrl

  if (isSvgSource(sourceUrl)) {
    return `${IMGPROXY_BASE}/unsafe/plain/${sourceUrl}`
  }

  const quality = opts.quality ?? IMGPROXY_QUALITY
  const format = opts.format ?? 'webp'
  // Query im Plain-Source wuerde das @format-Suffix verschlucken (imgproxy-Pitfall):
  // dann ohne Suffix ausliefern, imgproxy waehlt das Format per Accept-Header.
  const suffix = format === 'none' || sourceUrl.includes('?') ? '' : `@${format}`
  return `${IMGPROXY_BASE}/unsafe/rs:fit:${width}:0/q:${quality}/plain/${sourceUrl}${suffix}`
}

/**
 * Masse fuer Bestandsdateien, deren Dateiname KEIN WP-Groessen-Suffix traegt
 * (Originalgroesse, Referenz-Logos, Portraits, Consent-Platzhalter).
 *
 * Quelle: width/height-Attribute im Original-HTML (data/wp-pages-raw.json) bzw.
 * WP-Media-Metadaten. OHNE diese Werte bekaemen die <img> keine width/height-Attribute
 * -> Breite/Hoehe 0 vor dem Laden -> `loading=lazy`-Bilder ausserhalb des Viewports
 * laden nie und die Seite springt beim Nachladen (CLS).
 */
export const KNOWN_DIMS: Record<string, { width: number; height: number }> = {
  // Referenz-Logos der Logo-Leiste (5x 200x130, C&A 384x210)
  'ref1.png': { width: 200, height: 130 },
  'ref2.png': { width: 200, height: 130 },
  'ref3.png': { width: 200, height: 130 },
  'ref4.png': { width: 200, height: 130 },
  'ref6.png': { width: 200, height: 130 },
  'ca_logo.png': { width: 384, height: 210 },
  // Testimonial-Portraits der Startseite
  'patrick-grunwald.jpg': { width: 500, height: 570 },
  'nico-schlottmann-e1725022764826.png': { width: 211, height: 313 },
  'nicolas-sacotte-e1728563682710.jpg': { width: 367, height: 214 },
  // Hero der Startseite (Originalgroesse ohne Suffix)
  '2024_omlocal_website_hero_v3.png': { width: 1024, height: 619 },
  // Team-/Footer-Streifen
  'omfire_team-footer.png': { width: 2050, height: 238 },
  // Inline-eingebundene SVG-Illustrationen (per <img>; WP setzte width/height)
  'local_ads_1.svg': { width: 1061, height: 507 },
  'local_ads_2.svg': { width: 762, height: 690 },
  'storefinder_1.svg': { width: 806, height: 713 },
  'storefinder_2.svg': { width: 705, height: 561 },
  'pricing_1.svg': { width: 1143, height: 663 },
  'pricing_head.svg': { width: 746, height: 721 },
  // Borlabs-Platzhalter (Microsoft Bookings) auf /terminbuchen/
  'bct-calendly-main.png': { width: 1081, height: 1081 },
}

/**
 * Pixelmasse aus dem WP-Dateinamen (`apotheken-768x597.png` -> 768x597), sonst aus
 * KNOWN_DIMS (Dateien ohne Groessen-Suffix).
 * Fehlend -> null (dann keine width/height-Attribute, kein geratenes Verhaeltnis).
 */
export function imageDimsFromUrl(url: string): { width: number; height: number } | null {
  const m = /-(\d+)x(\d+)\.(?:png|jpe?g|webp|gif|avif)(?:[?#]|$)/i.exec(url)
  if (m) {
    const width = Number(m[1])
    const height = Number(m[2])
    if (width && height) return { width, height }
  }
  const base = (url.split(/[?#]/)[0].split('/').pop() ?? '').toLowerCase()
  return KNOWN_DIMS[base] ?? null
}

/** Dateiname (klein, ohne Query) als Schluessel. */
function fileKey(url: string): string {
  const path = url.split(/[?#]/)[0]
  const seg = path.split('/').pop() ?? ''
  try {
    return decodeURIComponent(seg).toLowerCase()
  } catch {
    return seg.toLowerCase()
  }
}

/** Echte Masse: Dateiname (`-768x597.`) zuerst, sonst KNOWN_DIMS; sonst null. */
export function sourceDimsFromUrl(url: string): { width: number; height: number } | null {
  return imageDimsFromUrl(url) ?? KNOWN_DIMS[fileKey(url)] ?? null
}

/** Groesster Descriptor, der als Kandidat noch sinnvoll ist (Originalbreiten liegen darunter). */
const MAX_DESCRIPTOR = 2048

/**
 * Kandidatenbreiten fuer imgproxy: NUR Breiten <= echter Quellbreite (imgproxy skaliert
 * nicht hoch, ein groesserer Descriptor waere gelogen und ergaebe byte-identische Duplikate).
 * Die native Breite selbst kommt als Kandidat dazu, wenn sie zwischen/unter den Rasterbreiten
 * liegt (z. B. 384 bei CA_logo, 1024 bei den Mockups). Ohne bekannte Quellbreite: keine
 * Kandidaten (dann bleibt es beim Einzelbild, nie ein geratener Descriptor).
 */
export function imgproxyCandidates(
  sourceUrl: string,
  widths: readonly number[] = IMGPROXY_WIDTHS,
  naturalWidth?: number | null,
): number[] {
  if (!isAbsoluteHttp(sourceUrl) || isSvgSource(sourceUrl)) return []
  const max = naturalWidth ?? sourceDimsFromUrl(sourceUrl)?.width ?? null
  if (!max || max <= 0) return []
  const set = new Set<number>()
  for (const w of widths) if (w > 0 && w <= max) set.add(w)
  if (max <= MAX_DESCRIPTOR) set.add(max)
  return [...set].sort((a, b) => a - b)
}

/** srcSet mit Breiten-Deskriptoren; undefined fuer SVG und wenn < 2 echte Kandidaten. */
export function imgproxySrcSet(
  sourceUrl: string,
  widths: readonly number[] = IMGPROXY_WIDTHS,
  opts: { quality?: number; format?: 'webp' | 'png' | 'none' } = {},
  naturalWidth?: number | null,
): string | undefined {
  if (!isAbsoluteHttp(sourceUrl) || isSvgSource(sourceUrl) || !isImgproxyAvailable()) return undefined
  const candidates = imgproxyCandidates(sourceUrl, widths, naturalWidth)
  if (candidates.length < 2) return undefined
  return candidates.map((w) => `${imgproxyUrl(sourceUrl, w, opts)} ${w}w`).join(', ')
}

/** Breite fuer das src-Attribut (Fallback ohne srcSet): groesster echter Kandidat. */
export function imgproxySrcWidth(
  sourceUrl: string,
  widths: readonly number[] = IMGPROXY_WIDTHS,
  naturalWidth?: number | null,
): number {
  const candidates = imgproxyCandidates(sourceUrl, widths, naturalWidth)
  if (candidates.length) return candidates[candidates.length - 1]
  return 960
}

/**
 * Erlaubte Breiten des Next-Bildoptimierers (`/_next/image?w=`), muss zu next.config.ts
 * `images.deviceSizes` + `images.imageSizes` passen (dort dedupliziert, 360 stand doppelt).
 * next/image selbst deckelt die Kandidaten NICHT auf die Bildbreite: es schreibt alle
 * deviceSizes bis 2048w in den srcset, der Optimierer skaliert aber nie hoch -> Descriptor
 * groesser als die echte Datei. Deshalb bauen wir den srcset fuer Payload-Media selbst.
 */
export const NEXT_IMAGE_WIDTHS: readonly number[] = [96, 160, 240, 360, 420, 480, 640, 768, 1024, 1280, 1440, 1920, 2048]
export const NEXT_IMAGE_QUALITY = 75

/** Optimierer-URL im selben Format, das next/image erzeugt. */
export function nextImageUrl(src: string, width: number, quality: number = NEXT_IMAGE_QUALITY): string {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`
}

/**
 * srcSet fuer Payload-Media: nur Optimierer-Breiten < echter Breite, dazu das Original
 * mit seiner echten Breite als groesstem Kandidaten (Next wuerde auf 2048 hochdeklarieren).
 */
export function nextImageSrcSet(
  src: string,
  naturalWidth: number,
  quality: number = NEXT_IMAGE_QUALITY,
): string | undefined {
  if (!naturalWidth || naturalWidth <= 0) return undefined
  const widths = [...new Set(NEXT_IMAGE_WIDTHS)].filter((w) => w <= naturalWidth).sort((a, b) => a - b)
  const parts = widths.map((w) => `${nextImageUrl(src, w, quality)} ${w}w`)
  // Originalbreite nur, wenn sie keine konfigurierte Optimierer-Breite ist (z. B. 1152).
  if (!widths.includes(naturalWidth)) parts.push(`${src} ${naturalWidth}w`)
  return parts.length >= 2 ? parts.join(', ') : undefined
}
