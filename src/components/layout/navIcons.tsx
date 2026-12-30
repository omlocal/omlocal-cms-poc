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

/** 1:1-Pfad aus dem Original (`e-far-arrow-alt-circle-right`, viewBox 0 0 512 512):
 *  Icon der "Mehr erfahren"-Buttons auf den Branchen-Detailseiten. */
export const ARROW_ALT_CIRCLE_RIGHT_PATH =
  'M504 256C504 119 393 8 256 8S8 119 8 256s111 248 248 248 248-111 248-248zm-448 0c0-110.5 89.5-200 200-200s200 89.5 200 200-89.5 200-200 200S56 366.5 56 256zm72 20v-40c0-6.6 5.4-12 12-12h116v-67c0-10.7 12.9-16 20.5-8.5l99 99c4.7 4.7 4.7 12.3 0 17l-99 99c-7.6 7.6-20.5 2.2-20.5-8.5v-67H140c-6.6 0-12-5.4-12-12z'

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

/** Font-Awesome 5 `angle-down` (Box 320x512 -> 10x16), wie das Nav-Icon im Original. */
export function AngleDownIcon({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 320 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path
        d="M143 352.3L7 216.3c-9.4-9.4-9.4-24.6 0-33.9l22.6-22.6c9.4-9.4 24.6-9.4 33.9 0l96.4 96.4 96.4-96.4c9.4-9.4 24.6-9.4 33.9 0l22.6 22.6c9.4 9.4 9.4 24.6 0 33.9l-136 136c-9.2 9.4-24.4 9.4-33.8 0z"
        fill="currentColor"
      />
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

/** Font-Awesome `arrow-alt-circle-right` (regular) — Icon der "Mehr erfahren"-Buttons. */
export function ArrowAltCircleRightIcon({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d={ARROW_ALT_CIRCLE_RIGHT_PATH} fill="currentColor" />
    </svg>
  )
}
