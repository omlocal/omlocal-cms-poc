'use client'

import { useEffect, useState } from 'react'
import s from './PriceCalculator.module.css'
import { PRICE_DEFAULT, PRICE_MAX, PRICE_MIN, PRICE_STEP, calculatePrice } from '@/lib/priceCalculator'

/**
 * Preisrechner /pricing-rechner/ — Layout 1:1 wie das Original (Elementor):
 * Icon-Box (Haken-Kreis 50 px + "Anzahl Standorte auswählen"), Zeile
 * "Anzahl Standorte: N", Range-Slider #locationRange (10..5000, step 10).
 * Die Preise landen per DOM-ID in den Preiskarten (#listingPrice /
 * #listingStorefinderPrice), Formel unveraendert aus lib/priceCalculator.
 */
export function PriceCalculator() {
  const [locations, setLocations] = useState<number>(PRICE_DEFAULT)

  const apply = (raw: number) => {
    if (!Number.isFinite(raw)) return
    const n = Math.min(PRICE_MAX, Math.max(PRICE_MIN, Math.round(raw / PRICE_STEP) * PRICE_STEP))
    setLocations(n)
  }

  useEffect(() => {
    const p1 = document.getElementById('listingPrice')
    if (p1) p1.textContent = calculatePrice(locations, 'Listing')
    const p2 = document.getElementById('listingStorefinderPrice')
    if (p2) p2.textContent = calculatePrice(locations, 'Listing & Storefinder')
  }, [locations])

  return (
    <section className={s.section} data-block="priceCalculator" aria-label="Preisrechner">
      <div className={s.iconBox}>
        <span className={s.icon} aria-hidden="true">
          <svg viewBox="0 0 512 512" width="50" height="50" focusable="false">
            <path
              fill="currentColor"
              d="M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.249-16.379-6.249-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.249 16.379 6.249 22.628.001z"
            />
          </svg>
        </span>
        <div className={s.iconTitle}>
          <span>Anzahl Standorte auswählen</span>
        </div>
      </div>

      <p className={s.countLine}>
        Anzahl Standorte: <span id="locationCount">{locations}</span>
      </p>

      <div className={s.rangeWrap}>
        <input
          type="range"
          id="locationRange"
          className={s.range}
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={PRICE_STEP}
          value={locations}
          onChange={(e) => apply(Number(e.target.value))}
          aria-label="Anzahl Standorte"
          aria-valuetext={`${locations} Standorte`}
        />
      </div>
    </section>
  )
}
