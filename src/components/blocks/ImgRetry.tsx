'use client'

import { useEffect } from 'react'

/**
 * Retry fuer Bestandsbilder ueber imgproxy.
 *
 * Beobachtung (bildauszeichnung.md B7, hier reproduziert): imgproxy antwortet unter
 * paralleler Last mit 422/500, sequenziell mit 200 - ein <img> bleibt dann dauerhaft
 * kaputt, weil der Browser einen Fehlschlag nicht wiederholt. Dieses Skript faengt den
 * error-Event (capture, delegiert) fuer alle <img data-img-retry> ab:
 *   1./2. Versuch: fehlgeschlagene Variante mit Cache-Buster erneut anfordern
 *   3.  Versuch:  Original-URL (data-img-fallback, omlocal.de) statt imgproxy
 * danach ist Schluss (kein Endlos-Loop).
 *
 * Kein State, kein Markup - haengt nur einen Listener an document.
 */
const MAX_RETRIES = 2

export function ImgRetry() {
  useEffect(() => {
    const tries = new WeakMap<HTMLImageElement, number>()

    const onError = (e: Event) => {
      const el = e.target
      if (!(el instanceof HTMLImageElement)) return
      if (!el.hasAttribute('data-img-retry')) return
      const n = tries.get(el) ?? 0
      if (n >= MAX_RETRIES) return
      tries.set(el, n + 1)
      // srcset entfernen: sonst waehlt der Browser beim naechsten Laden wieder denselben
      // (fehlgeschlagenen) Kandidaten und ignoriert das neue src.
      el.removeAttribute('srcset')

      if (n === 0) {
        const current = el.currentSrc || el.src
        if (!current) return
        const url = new URL(current, window.location.href)
        url.searchParams.set('imgretry', String(Date.now()))
        el.src = url.toString()
        return
      }
      const fb = el.getAttribute('data-img-fallback')
      if (fb && el.currentSrc !== fb) {
        el.src = fb
        return
      }
      // Kein Fallback mehr: noch einmal mit Cache-Buster probieren.
      const current = el.currentSrc || el.src
      if (!current) return
      const url = new URL(current, window.location.href)
      url.searchParams.set('imgretry', String(Date.now()))
      el.src = url.toString()
    }

    document.addEventListener('error', onError, true)
    return () => document.removeEventListener('error', onError, true)
  }, [])

  return null
}
