import localFont from 'next/font/local'

/**
 * Hanken Grotesk (eine Quelle fuer Frontend-Layout und global-not-found).
 * next/font (Turbopack) leitet den @font-face-Familiennamen sonst vom Variablennamen ab -> "hk".
 * Alle font-family-Deklarationen im Projekt fragen aber "Hanken Grotesk" an.
 * Deshalb die Familie explizit auf "Hanken Grotesk" festnageln.
 */
export const hk = localFont({
  src: [{ path: '../fonts/HankenGrotesk-Variable.woff2', weight: '100 900', style: 'normal' }],
  declarations: [{ prop: 'font-family', value: 'Hanken Grotesk' }],
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'sans-serif'],
})
