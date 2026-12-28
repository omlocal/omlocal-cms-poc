'use client'

import { useEffect } from 'react'
import { GTM_GROUP, GTM_ID, type ConsentGroups } from '@/components/consent/consentConfig'
import { read, toSignals, type ConsentRecord } from '@/components/consent/consentStore'

/**
 * Laedt GTM (GTM-KPFMKJPK) erst NACH einer Consent-Entscheidung.
 *
 * - Kein GTM, wenn keine gueltige Entscheidung vorliegt.
 * - GTM_GROUP='statistics' (Default): GTM nur, wenn Statistik zugestimmt wurde.
 *   Abweichung vom Borlabs-Bestand (dort GTM in "Essenziell"): rechtlich sauber,
 *   "Nur essenziell" erzeugt 0 Requests an Google.
 * - Consent Mode v2 Default steht inline im <head> (layout.tsx) VOR diesem Skript.
 * - Reihenfolge: erst gtag('consent','update'), dann gtm.js injizieren.
 */

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    __omlocalGtmLoaded?: boolean
  }
}

/**
 * Zusatzsignale mit Borlabs-Namen (Parität zum dataLayer des Originals).
 * Der bestehende GTM-Container kennt diese Schluessel/Tags aus Borlabs-Zeiten.
 */
const EXTRA_SIGNAL_BY_GROUP: Record<'statistics' | 'marketing' | 'externalMedia', string[]> = {
  statistics: ['borlabs_cookie_google_analytics'],
  marketing: ['borlabs_cookie_google_ads'],
  externalMedia: [
    'borlabs_cookie_youtube',
    'borlabs_cookie_microsoft_bookings',
  ],
}

function pushConsentUpdate(groups: ConsentGroups) {
  window.dataLayer = window.dataLayer || []
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments)
    }
  }
  const signals: Record<string, string> = { ...toSignals(groups) }
  // Essenzielle Dienste (Borlabs: GTM/reCAPTCHA/Bookings) und Statistik/Marketing/Medien
  signals.borlabs_cookie_google_tag_manager = 'granted'
  signals.borlabs_cookie_recaptcha = 'granted'
  for (const [group, keys] of Object.entries(EXTRA_SIGNAL_BY_GROUP)) {
    for (const k of keys) {
      signals[k] = groups[group as keyof typeof EXTRA_SIGNAL_BY_GROUP] ? 'granted' : 'denied'
    }
  }
  window.gtag('consent', 'update', signals)

  // Opt-in-Events je freigegebenem Dienst (Original: borlabs-cookie-opt-in-<service>)
  const events: Array<[string, boolean]> = [
    ['google-tag-manager', true],
    ['google-analytics', groups.statistics],
    ['google-ads', groups.marketing],
    ['youtube', groups.externalMedia],
    ['microsoft-bookings', groups.externalMedia],
  ]
  for (const [svc, granted] of events) {
    if (granted) window.dataLayer.push({ event: `borlabs-cookie-opt-in-${svc}` })
  }
}

function loadGtmOnce() {
  if (typeof window === 'undefined') return
  if (window.__omlocalGtmLoaded) return
  if (document.querySelector(`script[data-omlocal-gtm="${GTM_ID}"]`)) return
  window.__omlocalGtmLoaded = true
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`
  script.dataset.omlocalGtm = GTM_ID
  document.head.appendChild(script)
}

function applyRecord(record: ConsentRecord) {
  pushConsentUpdate(record.g)
  const allowed = GTM_GROUP === 'essential' ? true : record.g.statistics === true
  if (allowed) loadGtmOnce()
}

export function TrackingScripts() {
  useEffect(() => {
    const res = read()
    if (res.ok) applyRecord(res.record)

    const onChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ record?: ConsentRecord }>).detail
      if (detail?.record) applyRecord(detail.record)
    }
    window.addEventListener('omlocal:consent-change', onChange)
    return () => window.removeEventListener('omlocal:consent-change', onChange)
  }, [])

  return null
}
