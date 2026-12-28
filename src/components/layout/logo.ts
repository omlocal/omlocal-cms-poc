import { imgproxyUrl } from '@/lib/images'
import { mediaUrl } from '@/lib/seo/media'

/**
 * Logo-Fallbacks fuer Header/Footer.
 *
 * Im Bestand ist das Logo kein Media-Upload, sondern das weisse SVG der Website:
 * https://omlocal.de/wp-content/uploads/omlocal-logo-weisst.svg (241x66, im Header
 * auf 165 px Breite, im Footer 222 px). Der imgproxy liefert SVG unveraendert als
 * `/unsafe/plain/<url>` durch (kein Rasterisieren, bleibt image/svg+xml).
 *
 * Reihenfolge: Global-Feld `logo` (Media) -> optionales externes Logo-Feld am Global
 * (`logoUrl` / `logoExternalUrl`) -> Bestands-SVG.
 */
export const HEADER_LOGO_URL = 'https://omlocal.de/wp-content/uploads/omlocal-logo-weisst.svg'
/** Native Masse des Bestands-SVGs (aus dem <img width height> des Originals). */
export const HEADER_LOGO_INTRINSIC = { width: 241, height: 66 }

type LooseGlobal = {
  logo?: unknown
  logoUrl?: string | null
  logoExternalUrl?: string | null
  logoWidth?: number | null
}

export type ResolvedLogo = { src: string; width: number; height: number; alt: string } | null

/**
 * @param global  Header-/Footer-Global (defensiv typisiert, fremde Felder erlaubt)
 * @param width   Zielbreite in px (165 Header, 222 Footer)
 * @param alt     Alt-Text des Logos. Gewinnt bewusst gegen ein abweichendes
 *                Media-alt: im Original heisst das Logo-Bild auf allen Seiten
 *                "OMlocal! Logo weiß" (1:1-Textparitaet, siehe fix-a11y.md).
 */
export function resolveLogo(global: unknown, width: number, alt: string): ResolvedLogo {
  const g = (global ?? {}) as LooseGlobal

  const media = g.logo && typeof g.logo === 'object' ? (g.logo as Record<string, unknown>) : null
  const mediaSrc = media ? mediaUrl(media as never, { size: 'original' }) : null
  if (mediaSrc) {
    return {
      src: mediaSrc,
      width: Number(media?.width) || HEADER_LOGO_INTRINSIC.width,
      height: Number(media?.height) || HEADER_LOGO_INTRINSIC.height,
      alt: alt.trim() || String(media?.alt ?? '').trim(),
    }
  }

  const external = String(g.logoUrl ?? g.logoExternalUrl ?? '').trim()
  const src = external || HEADER_LOGO_URL
  return {
    // imgproxyUrl: SVG -> /unsafe/plain/<url> (Vektor-Passthrough), Raster -> fit:2x
    src: imgproxyUrl(src, width * 2),
    width: HEADER_LOGO_INTRINSIC.width,
    height: HEADER_LOGO_INTRINSIC.height,
    alt,
  }
}
