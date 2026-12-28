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
 * Pixelmasse aus dem WP-Dateinamen (`apotheken-768x597.png` -> 768x597).
 * 196 Bildbloecke: 152 mit Massen im Namen, 43 SVG, 1 ohne (`omfire_team-footer.png`).
 * Fehlend -> null (dann keine width/height-Attribute, kein geratenes Verhaeltnis).
 */
export function imageDimsFromUrl(url: string): { width: number; height: number } | null {
  const m = /-(\d+)x(\d+)\.(?:png|jpe?g|webp|gif|avif)(?:[?#]|$)/i.exec(url)
  if (!m) return null
  const width = Number(m[1])
  const height = Number(m[2])
  if (!width || !height) return null
  return { width, height }
}
