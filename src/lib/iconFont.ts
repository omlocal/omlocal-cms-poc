/**
 * Whitelist der Icon-Font-Klassen des Originals (Elementor Custom Icons "icomoon-1").
 * Quelle: CSS der Website, @font-face 'icomoon' + Glyph-Regeln \e900..\e909
 * (Font lokal: public/fonts/icomoon/icomoon.woff|ttf, CSS: src/app/(frontend)/icons.css).
 *
 * Gemeinsam genutzt von Import (src/seed/html-blocks.ts, Gap-Pruefung) und
 * Renderer (src/components/blocks/*).
 */
export const ICON_FONT_CLASSES = [
  'icon-Announcements--black',
  'icon-API--black',
  'icon-Customize--black',
  'icon-Dashboard--black',
  'icon-Filialfinder--black',
  'icon-Listings--black',
  'icon-LocaAds--black',
  'icon-Local-page--black',
  'icon-Local-Ranking--black',
  'icon-Reviews--black',
] as const

const ICON_FONT_SET: ReadonlySet<string> = new Set(ICON_FONT_CLASSES)

/** Liefert den erlaubten Font-Klassennamen oder null. */
export function iconFontClass(value?: string | null): string | null {
  const v = (value ?? '').trim()
  return ICON_FONT_SET.has(v) ? v : null
}
