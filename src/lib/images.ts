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

/** srcSet mit Breiten-Deskriptoren; undefined fuer SVG (Vektor, eine Groesse reicht). */
export function imgproxySrcSet(
  sourceUrl: string,
  widths: readonly number[] = IMGPROXY_WIDTHS,
  opts: { quality?: number; format?: 'webp' | 'png' | 'none' } = {},
): string | undefined {
  if (!isAbsoluteHttp(sourceUrl) || isSvgSource(sourceUrl) || !isImgproxyAvailable()) return undefined
  return widths.map((w) => `${imgproxyUrl(sourceUrl, w, opts)} ${w}w`).join(', ')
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
const KNOWN_DIMS: Record<string, { width: number; height: number }> = {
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
