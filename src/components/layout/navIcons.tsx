/**
 * Icons fuer Megamenue / Mobilmenue / Footer-Marker — 1:1 zum Original.
 *
 * Original nutzt zwei Quellen:
 *  1. Elementor-Custom-Icon-Font "icomoon-1" (<i class="icon icon-Listings--black">),
 *     lokal vorhanden: public/fonts/icomoon/icomoon.woff + src/app/(frontend)/icons.css
 *     → nur die 7 Feature-Eintraege der Spalte "Features" haben eigene Glyphen.
 *  2. Font-Awesome-5-Solid-SVGs (`e-fas-angle-right`, `e-far-calendar-check`) als
 *     Inline-SVG. Die Pfade sind 1:1 aus dem Original-Header/-Footer uebernommen.
 *
 * Alle anderen Eintraege (Use cases, Branchen, Services, Footer-Spalten 2-4)
 * nutzen im Original denselben angle-right-Pfeil.
 */

/** 1:1-Pfad aus dem Original (`e-fas-angle-right`, viewBox 0 0 256 512). */
export const ANGLE_RIGHT_PATH =
  'M224.3 273l-136 136c-9.4 9.4-24.6 9.4-33.9 0l-22.6-22.6c-9.4-9.4-9.4-24.6 0-33.9l96.4-96.4-96.4-96.4c-9.4-9.4-9.4-24.6 0-33.9L54.3 103c9.4-9.4 24.6-9.4 33.9 0l136 136c9.5 9.4 9.5 24.6.1 34z'

/** 1:1-Pfad aus dem Original-Footer (`e-far-calendar-check`, viewBox 0 0 448 512). */
export const CALENDAR_CHECK_PATH =
  'M400 64h-48V12c0-6.627-5.373-12-12-12h-40c-6.627 0-12 5.373-12 12v52H160V12c0-6.627-5.373-12-12-12h-40c-6.627 0-12 5.373-12 12v52H48C21.49 64 0 85.49 0 112v352c0 26.51 21.49 48 48 48h352c26.51 0 48-21.49 48-48V112c0-26.51-21.49-48-48-48zm-6 400H54a6 6 0 0 1-6-6V160h352v298a6 6 0 0 1-6 6zm-52.849-200.65L198.842 404.519c-4.705 4.667-12.303 4.637-16.971-.068l-75.091-75.699c-4.667-4.705-4.637-12.303.068-16.971l22.719-22.536c4.705-4.667 12.303-4.637 16.97.069l44.104 44.461 111.072-110.181c4.705-4.667 12.303-4.637 16.971.068l22.536 22.718c4.667 4.705 4.636 12.303-.069 16.97z'

/** Feature-Eintraege -> icomoon-Klasse des Originals (7 von 32 Eintraegen). */
const FEATURE_ICON_BY_PATH: Record<string, string> = {
  '/features/local-listing-management/': 'icon-Listings--black',
  '/features/storefinder/': 'icon-Filialfinder--black',
  '/features/local-pages/': 'icon-Local-page--black',
  '/features/local-ads/': 'icon-LocaAds--black',
  '/features/reputation-management/': 'icon-Reviews--black',
  '/features/monitoring-reporting/': 'icon-Dashboard--black',
  '/features/announcements/': 'icon-Announcements--black',
}

/** Pfad normalisieren: absolute URLs und fehlende Slashes tolerant behandeln. */
function normalizePath(url: string): string {
  let p = (url || '').trim()
  p = p.replace(/^https?:\/\/[^/]+/i, '')
  if (!p.startsWith('/')) p = `/${p}`
  if (!p.endsWith('/')) p = `${p}/`
  return p
}

/** icomoon-Klasse fuer einen Menue-/Footer-Link, sonst null (= angle-right-SVG). */
export function featureIconClass(url: string): string | null {
  return FEATURE_ICON_BY_PATH[normalizePath(url)] ?? null
}

type SvgProps = { className?: string }

/** Font-Awesome `angle-right` als Inline-SVG (Farbe ueber `color`, Groesse ueber CSS). */
export function AngleRightIcon({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 256 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d={ANGLE_RIGHT_PATH} fill="currentColor" />
    </svg>
  )
}

/** Font-Awesome `calendar-check` (regular) als Inline-SVG fuer den Footer-CTA. */
export function CalendarCheckIcon({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d={CALENDAR_CHECK_PATH} fill="currentColor" />
    </svg>
  )
}
