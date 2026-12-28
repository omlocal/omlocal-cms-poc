'use client'

import { useEffect, useState } from 'react'
import s from './PriceCalculator.module.css'
import { PRICE_DEFAULT, PRICE_MAX, PRICE_MIN, PRICE_STEP, calculatePrice } from '@/lib/priceCalculator'

/** Schnellauswahl-Werte (inkl. aller Abnahme-Stuetzstellen 10/100/150/1000/5000). */
const PRESETS = [10, 20, 50, 100, 150, 200, 500, 1000, 2200, 5000]

/**
 * Preisrechner /pricing-rechner/ (Spec website/pricing-rechner-spec.md):
 * Range-Slider #locationRange (10..5000, step 10), Zaehler #locationCount,
 * Ausgaben #listingPrice / #listingStorefinderPrice in den PriceTables.
 * Die Original-Formel + DOM-IDs bleiben exakt erhalten; zusaetzlich ein
 * <select> als Schnellauswahl sowie Label/Icon-Box "Anzahl Standorte auswaehlen".
 */
export function PriceCalculator() {
  const [locations, setLocations] = useState<number>(PRICE_DEFAULT)

  const apply = (raw: number) => {
    if (!Number.isFinite(raw)) return
    const n = Math.min(PRICE_MAX, Math.max(PRICE_MIN, Math.round(raw / PRICE_STEP) * PRICE_STEP))
    setLocations(n)
  }

  // Preise in die beiden Preiskarten schreiben (Vertrag: DOM-IDs aus dem Original).
  useEffect(() => {
    const count = document.getElementById('locationCount')
    if (count) count.textContent = String(locations)
    const p1 = document.getElementById('listingPrice')
    if (p1) p1.textContent = calculatePrice(locations, 'Listing')
    const p2 = document.getElementById('listingStorefinderPrice')
    if (p2) p2.textContent = calculatePrice(locations, 'Listing & Storefinder')
  }, [locations])

  return (
    <section className={s.section} data-block="priceCalculator" aria-label="Preisrechner">
      <div className={s.labelBox}>
        <span className={s.icon} aria-hidden="true">
          <svg viewBox="0 0 512 512" width="22" height="22" focusable="false">
            <path
              fill="currentColor"
              d="M504 256c0 136.967-111.033 248-248 248S8 392.967 8 256 119.033 8 256 8s248 111.033 248 248zM227.314 387.314l184-184c6.248-6.248 6.248-16.379 0-22.627l-22.627-22.627c-6.248-6.249-16.379-6.249-22.628 0L216 308.118l-70.059-70.059c-6.248-6.248-16.379-6.248-22.628 0l-22.627 22.627c-6.248 6.248-6.248 16.379 0 22.627l104 104c6.249 6.249 16.379 6.249 22.628.001z"
            />
          </svg>
        </span>
        <span className={s.labelTitle}>Anzahl Standorte auswählen</span>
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
        <div className={s.scale} aria-hidden="true">
          <span>{PRICE_MIN}</span>
          <span>{PRICE_MAX}</span>
        </div>
      </div>

      <div className={s.selectRow}>
        <label htmlFor="locationPreset" className={s.selectLabel}>
          Schnellauswahl
        </label>
        <select
          id="locationPreset"
          className={s.select}
          value={PRESETS.includes(locations) ? String(locations) : ''}
          onChange={(e) => apply(Number(e.target.value))}
        >
          <option value="">Eigene Anzahl</option>
          {PRESETS.map((p) => (
            <option key={p} value={p}>
              {p} Standorte
            </option>
          ))}
        </select>
      </div>

      <div className={s.ctas}>
        <a href="/terminbuchen/" className={s.ctaPrimary}>
          Jetzt Demo-Termin buchen
        </a>
        <a href="/kontakt/" className={s.ctaSecondary}>
          Kontakt aufnehmen
        </a>
        <a href="/pricing/" className={s.ctaSecondary}>
          Alle Preise ansehen
        </a>
      </div>
    </section>
  )
}
