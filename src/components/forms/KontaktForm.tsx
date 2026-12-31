'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

/**
 * Natives Kontaktformular /kontakt/ - Markup, Feldnamen, Labels, Platzhalter,
 * Select-Optionen und Reihenfolge 1:1 wie das Elementor-Original (omlocal.de,
 * form name="kontaktform", gemessen per Playwright 1440/390).
 *
 * - Pflichtfelder wie im Original ueber `required` (Browser-Validierung) +
 *   Pflicht-Sternchen per CSS (.elementor-mark-required).
 * - Datenschutz: Pflicht-Checkbox mit Link auf /datenschutz/ VOR dem Senden.
 * - Versand: POST /api/formulare (Zod, Honeypot, HMAC-Zeitfenster, Rate-Limit,
 *   optional Turnstile, Lead in Payload, Brevo-Kontakt-Sync serverseitig).
 *   Kein Key im Frontend; ts/sig/submissionId kommen von GET /api/formulare/token.
 * - Serverfehler: pro Feld .elementor-help-inline, gesamt .elementor-message-danger
 *   (Elementor-Klassen wie im Original), Fokus auf das erste Fehlerfeld.
 */

type FieldKey = 'name' | 'firma' | 'email' | 'telefonnummer' | 'website' | 'anzahl_filialen' | 'message' | 'datenschutz'

const FIELD_ORDER: FieldKey[] = ['name', 'firma', 'email', 'telefonnummer', 'website', 'anzahl_filialen', 'message', 'datenschutz']

export const FILIALEN_OPTIONEN = ['1-10', '11-100', '101-500', '501-1000', 'mehr als 1000'] as const

type Token = { ts: number; sig: string; submissionId: string }

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string
      reset: (id?: string) => void
    }
  }
}

const fid = (k: FieldKey) => `form-field-${k}`

export function KontaktForm({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const [token, setToken] = useState<Token | null>(null)
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null)
  const [sending, setSending] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const turnstileRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)

  const loadToken = () =>
    fetch('/api/formulare/token', { cache: 'no-store' })
      .then((r) => r.json())
      .then((t: Token) => setToken(t))
      .catch(() => setToken(null))

  useEffect(() => {
    loadToken()
  }, [])

  useEffect(() => {
    if (!turnstileSiteKey || !turnstileRef.current) return
    const render = () => {
      if (!window.turnstile || !turnstileRef.current || widgetId.current) return
      widgetId.current = window.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        language: 'de',
        // Unsichtbar, solange keine Interaktion noetig ist -> Zeile 0 px wie Original (reCAPTCHA v3).
        appearance: 'interaction-only',
        callback: (t: string) => setTurnstileToken(t),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      })
    }
    if (window.turnstile) return render()
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    s.async = true
    s.onload = render
    document.head.appendChild(s)
  }, [turnstileSiteKey])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (sending) return
    const form = e.currentTarget
    const fd = new FormData(form)
    const get = (k: string) => String(fd.get(`form_fields[${k}]`) ?? '')

    setSending(true)
    setErrors({})
    setMessage(null)

    const params = new URLSearchParams(window.location.search)
    let referrerHost: string | undefined
    try {
      referrerHost = document.referrer ? new URL(document.referrer).host : undefined
    } catch {
      referrerHost = undefined
    }

    const body = {
      form: 'kontakt',
      submissionId: token?.submissionId ?? '',
      ts: token?.ts ?? 0,
      sig: token?.sig ?? '',
      hp: String(fd.get('hp') ?? ''),
      turnstile: turnstileToken || undefined,
      source: {
        pagePath: window.location.pathname,
        referrerHost,
        utmSource: params.get('utm_source') || undefined,
        utmMedium: params.get('utm_medium') || undefined,
        utmCampaign: params.get('utm_campaign') || undefined,
      },
      form_fields: {
        name: get('name'),
        firma: get('firma'),
        email: get('email'),
        telefonnummer: get('telefonnummer'),
        website: get('website'),
        anzahl_filialen: get('anzahl_filialen'),
        message: get('message'),
        datenschutz: fd.get('form_fields[datenschutz]') === 'on',
      },
    }

    try {
      const res = await fetch('/api/formulare', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        message?: string
        fieldErrors?: Record<string, string>
      }
      if (res.ok && data.ok) {
        form.reset()
        setMessage({ type: 'success', text: data.message || 'Vielen Dank! Deine Nachricht ist bei uns eingegangen.' })
        loadToken()
        return
      }
      const fe: Partial<Record<FieldKey, string>> = {}
      for (const [k, v] of Object.entries(data.fieldErrors ?? {})) {
        if ((FIELD_ORDER as string[]).includes(k)) fe[k as FieldKey] = v
      }
      setErrors(fe)
      setMessage({ type: 'danger', text: data.message || 'Beim Senden ist ein Fehler aufgetreten.' })
      const first = FIELD_ORDER.find((k) => fe[k])
      if (first) window.setTimeout(() => document.getElementById(fid(first))?.focus(), 0)
      if (turnstileSiteKey && window.turnstile && widgetId.current) {
        window.turnstile.reset(widgetId.current)
        setTurnstileToken('')
      }
    } catch {
      setMessage({
        type: 'danger',
        text: 'Beim Senden ist ein Fehler aufgetreten. Bitte versuche es erneut oder schreibe uns an info@omlocal.de.',
      })
    } finally {
      setSending(false)
    }
  }

  const inv = (k: FieldKey) =>
    errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `${fid(k)}-error` } : {}
  const err = (k: FieldKey) =>
    errors[k] ? (
      <span className="elementor-message elementor-message-danger elementor-help-inline" id={`${fid(k)}-error`} role="alert">
        {errors[k]}
      </span>
    ) : null

  const group = (k: string, type: string, col: 50 | 100, required: boolean) =>
    `elementor-field-type-${type} elementor-field-group elementor-column elementor-field-group-${k} elementor-col-${col}` +
    (required ? ' elementor-field-required elementor-mark-required' : '')

  const text = (k: FieldKey, label: string, type: string, col: 50 | 100, required: boolean, autoComplete: string, maxLength: number) => (
    <div className={group(k, type === 'url' ? 'url' : type === 'email' ? 'email' : 'text', col, required)}>
      <label htmlFor={fid(k)} className="elementor-field-label">
        {label}{' '}
      </label>
      <input
        size={1}
        type={type}
        name={`form_fields[${k}]`}
        id={fid(k)}
        className="elementor-field elementor-size-sm elementor-field-textual"
        placeholder={label}
        required={required}
        autoComplete={autoComplete}
        maxLength={maxLength}
        {...inv(k)}
      />
      {err(k)}
    </div>
  )

  return (
    <form className="elementor-form om-kform" method="post" name="kontaktform" aria-label="kontaktform" onSubmit={onSubmit}>
      <div className="elementor-form-fields-wrapper elementor-labels-above">
        {text('name', 'Dein Name', 'text', 50, true, 'name', 100)}
        {text('firma', 'Dein Unternehmen', 'text', 50, true, 'organization', 120)}
        {text('email', 'Deine Business-E-Mail', 'email', 50, true, 'email', 254)}
        {text('telefonnummer', 'Deine Telefonnummer', 'text', 50, false, 'tel', 30)}
        {text('website', 'Website Deines Unternehmens', 'url', 100, true, 'url', 200)}

        <div className={group('anzahl_filialen', 'select', 100, true)}>
          <label htmlFor={fid('anzahl_filialen')} className="elementor-field-label">
            Wie viele Filialen hat Dein Unternehmen?{' '}
          </label>
          <div className="elementor-field elementor-select-wrapper remove-before">
            <div className="select-caret-down-wrapper" aria-hidden="true">
              <svg className="e-font-icon-svg e-eicon-caret-down" viewBox="0 0 571.4 571.4" xmlns="http://www.w3.org/2000/svg">
                <path d="M571 393Q571 407 561 418L311 668Q300 679 286 679T261 668L11 418Q0 407 0 393T11 368 36 357H536Q550 357 561 368T571 393Z" />
              </svg>
            </div>
            <select
              name="form_fields[anzahl_filialen]"
              id={fid('anzahl_filialen')}
              className="elementor-field-textual elementor-size-sm"
              required
              defaultValue=""
              {...inv('anzahl_filialen')}
            >
              <option value="">Bitte auswählen</option>
              {FILIALEN_OPTIONEN.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
          {err('anzahl_filialen')}
        </div>

        <div className={group('message', 'textarea', 100, false)}>
          <label htmlFor={fid('message')} className="elementor-field-label">
            Nachricht
          </label>
          <textarea
            className="elementor-field-textual elementor-field elementor-size-sm"
            name="form_fields[message]"
            id={fid('message')}
            rows={4}
            maxLength={5000}
            placeholder="Nachricht"
            {...inv('message')}
          />
          {err('message')}
        </div>

        <div className="elementor-field-type-html elementor-field-group elementor-column elementor-col-100">
          <hr />
        </div>

        <div className={group('datenschutz', 'acceptance', 100, true)}>
          <label htmlFor={fid('datenschutz')} className="elementor-field-label">
            Datenschutz/Kontaktaufnahme{' '}
          </label>
          <div className="elementor-field-subgroup">
            <span className="elementor-field-option">
              <input
                type="checkbox"
                name="form_fields[datenschutz]"
                id={fid('datenschutz')}
                className="elementor-field elementor-size-sm elementor-acceptance-field"
                required
                {...inv('datenschutz')}
              />{' '}
              <label htmlFor={fid('datenschutz')}>
                Ich akzeptiere die{' '}
                <a href="/datenschutz/" target="_blank" rel="noopener">
                  <b>Datenschutzerklärung</b>
                </a>{' '}
                und erlaube eine Kontaktaufnahme durch die OMlocal! GmbH
              </label>
            </span>
          </div>
          {err('datenschutz')}
        </div>

        {/* Honeypot: fuer Menschen unsichtbar, muss leer bleiben */}
        <div className="om-kform__hp" aria-hidden="true">
          <label htmlFor="form-field-hp">Bitte nicht ausfüllen</label>
          <input id="form-field-hp" name="hp" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {/* Platz der Original-Captcha-Zeile (reCAPTCHA-Consent-Box, 180/254 px). Hier: Turnstile,
            falls Sitekey gesetzt; sonst leer (Spam-Schutz serverseitig: Honeypot + Zeitfenster + Rate-Limit). */}
        <div className="elementor-field-group elementor-column elementor-field-group-captcha elementor-col-100 om-kform__captcha">
          {turnstileSiteKey ? <div ref={turnstileRef} /> : null}
        </div>

        <div className="elementor-field-group elementor-column elementor-field-type-submit elementor-col-100 e-form__buttons">
          <button className="elementor-button elementor-size-lg" type="submit" disabled={sending}>
            <span className="elementor-button-content-wrapper">
              <span className="elementor-button-text">Senden</span>
            </span>
          </button>
        </div>

        {message ? (
          <div
            className={`elementor-message elementor-message-${message.type}`}
            role={message.type === 'danger' ? 'alert' : 'status'}
            aria-live="polite"
          >
            {message.text}
          </div>
        ) : null}
      </div>
    </form>
  )
}
