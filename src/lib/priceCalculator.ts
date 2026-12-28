/**
 * Preisrechner-Formel 1:1 aus dem Original (website/pricing-rechner-spec.md §2/§3).
 * Bewusst ohne React/CSS, damit Server (SSR-Startwert) und Client dieselbe
 * Berechnung nutzen und die Stuetzwerte exakt dem Original entsprechen.
 *
 * - erste Stufe mit start <= n <= end gewinnt (Grenzen inklusiv, ueberlappend)
 * - p = priceStart + (n - start) / (end - start) * (priceEnd - priceStart)
 * - total = n * multiplier * p, Ausgabe total.toFixed(0) (Ganzzahl, kein Tausenderpunkt)
 * - Fallback ausserhalb 0..5000: "0,00"
 */
export type PriceRange = { start: number; end: number; priceStart: number; priceEnd: number }
export type PricePackage = { name: string; multiplier: number; priceRanges: PriceRange[] }

export const PRICE_PACKAGES: PricePackage[] = [
  {
    name: 'Listing',
    multiplier: 1,
    priceRanges: [
      { start: 0, end: 15, priceStart: 14.5, priceEnd: 14.5 },
      { start: 15, end: 150, priceStart: 14.5, priceEnd: 4 },
      { start: 150, end: 500, priceStart: 4, priceEnd: 2.5 },
      { start: 500, end: 1000, priceStart: 2.5, priceEnd: 2 },
      { start: 1000, end: 2200, priceStart: 2, priceEnd: 1.3 },
      { start: 2200, end: 5000, priceStart: 1.3, priceEnd: 0.8 },
    ],
  },
  {
    name: 'Listing & Storefinder',
    multiplier: 1.5,
    priceRanges: [
      { start: 0, end: 15, priceStart: 14.5, priceEnd: 14.5 },
      { start: 15, end: 150, priceStart: 14.5, priceEnd: 4 },
      { start: 150, end: 500, priceStart: 4, priceEnd: 2.5 },
      { start: 500, end: 1000, priceStart: 2.5, priceEnd: 2 },
      { start: 1000, end: 2200, priceStart: 2, priceEnd: 1.3 },
      { start: 2200, end: 5000, priceStart: 1.3, priceEnd: 0.8 },
    ],
  },
]

export const PRICE_MIN = 10
export const PRICE_MAX = 5000
export const PRICE_STEP = 10
export const PRICE_DEFAULT = 10

/** Paketname (JS-Bezeichner) -> DOM-ID der Preiskarte. */
export const PRICE_ID_TO_PACKAGE: Record<string, string> = {
  listingPrice: 'Listing',
  listingStorefinderPrice: 'Listing & Storefinder',
}

function interpolatePiecewise(n: number, range: PriceRange): number {
  const intervalLength = range.end - range.start
  if (intervalLength <= 0) return range.priceStart
  const factor = (n - range.start) / intervalLength
  return range.priceStart + factor * (range.priceEnd - range.priceStart)
}

export function calculatePrice(locations: number, packageName: string): string {
  const packageData = PRICE_PACKAGES.find((p) => p.name === packageName)
  if (!packageData) return '0,00'
  const multiplier = packageData.multiplier
  for (const range of packageData.priceRanges) {
    if (locations >= range.start && locations <= range.end) {
      const pricePerLocation = interpolatePiecewise(locations, range)
      const totalPrice = locations * multiplier * pricePerLocation
      return totalPrice.toFixed(0).replace('.', ',')
    }
  }
  return '0,00'
}

/** Startwert fuer eine Preiskarte (Default 10 Standorte) oder null, wenn keine Rechner-Karte. */
export function initialPriceForId(priceId: string | null | undefined): string | null {
  const pkg = priceId ? PRICE_ID_TO_PACKAGE[priceId] : undefined
  if (!pkg) return null
  return calculatePrice(PRICE_DEFAULT, pkg)
}
