'use client'

import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

/**
 * Barrierefreies Lead-Formular fuer /kontakt/ (Select) und /terminbuchen/
 * (Warteliste, Zahl 1-19).
 *
 * - Feldnamen wie im Ist: form_fields[name], form_fields[firma], ...
 * - ts/sig/submissionId kommen vom Server (page.tsx) und werden mitgesendet.
 * - Turnstile-Widget nur, wenn ein Sitekey gesetzt ist.
 * - Fehler: Zusammenfassung role="alert", Feldfehler per aria-describedby,
 *   Fokus auf das erste Fehlerfeld. Erfolg: Bestaetigungsblock role="status".
 */

type Variant = 'kontakt' | 'terminbuchen'

type Props = {
  variant: Variant
  ts: number
  sig: string
  submissionId: string
  turnstileSiteKey?: string
}

type FieldKey = 'name' | 'firma' | 'email' | 'telefonnummer' | 'website' | 'anzahl_filialen' | 'message' | 'datenschutz'

const FIELD_ID: Record<FieldKey, string> = {
  name: 'ff-name',
  firma: 'ff-firma',
  email: 'ff-email',
  telefonnummer: 'ff-telefonnummer',
  website: 'ff-website',
  anzahl_filialen: 'ff-anzahl-filialen',
  message: 'ff-message',
  datenschutz: 'ff-datenschutz',
}

const FIELD_ORDER: FieldKey[] = [
  'name',
  'firma',
  'email',
  'telefonnummer',
  'website',
  'anzahl_filialen',
  'message',
  'datenschutz',
]

const FILIALEN_OPTIONEN = ['1-10', '11-100', '101-500', '501-1000', 'mehr als 1000'] as const

type FieldErrors = Partial<Record<FieldKey | '_form', string>>

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string
      reset: (id?: string) => void
    }
  }
}

export function LeadForm({ variant, ts, sig, submissionId, turnstileSiteKey }: Props) {
  const [values, setValues] = useState<Record<FieldKey, string | boolean>>({
    name: '',
    firma: '',
    email: '',
    telefonnummer: '',
    website: '',
    anzahl_filialen: '',
    message: '',
    datenschutz: false,
  })
  const [hp, setHp] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle')
  const [confirmation, setConfirmation] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')

  const formRef = useRef<HTMLFormElement>(null)
  const summaryRef = useRef<HTMLDivElement>(null)
  const confirmationRef = useRef<HTMLDivElement>(null)
  const turnstileRef = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)

  // Turnstile nur laden, wenn ein Sitekey gesetzt ist.
  useEffect(() => {
    if (!turnstileSiteKey || !turnstileRef.current) return
    const renderWidget = () => {
      if (!window.turnstile || !turnstileRef.current || widgetId.current) return
      widgetId.current = window.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        language: 'de',
        callback: (token: string) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      })
    }
    if (window.turnstile) {
      renderWidget()
      return
    }
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.defer = true
    script.onload = renderWidget
    document.head.appendChild(script)
  }, [turnstileSiteKey])

  const focusField = (key: FieldKey) => {
    const el = document.getElementById(FIELD_ID[key]) as HTMLElement | null
    el?.focus()
  }

  const setValue = (key: FieldKey, value: string | boolean) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return

    setStatus('sending')
    setErrors({})
    setFormError('')

    const params = new URLSearchParams(window.location.search)
    const source = {
      pagePath: window.location.pathname,
      referrerHost: document.referrer ? new URL(document.referrer).host : undefined,
      utmSource: params.get('utm_source') || undefined,
      utmMedium: params.get('utm_medium') || undefined,
      utmCampaign: params.get('utm_campaign') || undefined,
    }

    const body = {
      form: variant,
      submissionId,
      ts,
      sig,
      hp,
      turnstile: turnstileToken || undefined,
      source,
      form_fields: {
        name: values.name,
        firma: values.firma,
        email: values.email,
        telefonnummer: values.telefonnummer,
        website: values.website,
        anzahl_filialen: values.anzahl_filialen,
        message: values.message,
        datenschutz: values.datenschutz,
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
        code?: string
        message?: string
        fieldErrors?: Record<string, string>
      }

      if (res.ok && data.ok) {
        setConfirmation(data.message || 'Vielen Dank! Deine Nachricht ist bei uns eingegangen.')
        setStatus('success')
        // Fokus auf den Bestaetigungsblock, sobald er im DOM ist.
        window.setTimeout(() => confirmationRef.current?.focus(), 0)
        return
      }

      setStatus('idle')
      if (res.status === 422 && data.fieldErrors) {
        const mapped: FieldErrors = {}
        for (const [k, v] of Object.entries(data.fieldErrors)) {
          if ((FIELD_ORDER as string[]).includes(k)) mapped[k as FieldKey] = v
          else mapped._form = v
        }
        setErrors(mapped)
        setFormError(data.message || 'Bitte prüfe die markierten Felder.')
        window.setTimeout(() => {
          const first = FIELD_ORDER.find((k) => mapped[k])
          if (first) focusField(first)
          else summaryRef.current?.focus()
        }, 0)
      } else {
        setFormError(data.message || 'Beim Senden ist ein Fehler aufgetreten. Bitte versuche es erneut.')
      }
      // Turnstile-Token ist einmalig: nach Fehlschlag zuruecksetzen.
      if (turnstileSiteKey && window.turnstile && widgetId.current) {
        window.turnstile.reset(widgetId.current)
        setTurnstileToken('')
      }
    } catch {
      setStatus('idle')
      setFormError('Beim Senden ist ein Fehler aufgetreten. Bitte versuche es erneut oder schreibe uns an info@omlocal.de.')
    }
  }

  const errorList = FIELD_ORDER.filter((k) => errors[k])
  const invalidProps = (key: FieldKey) =>
    errors[key]
      ? { 'aria-invalid': true as const, 'aria-describedby': `${FIELD_ID[key]}-error` }
      : {}

  const renderError = (key: FieldKey) =>
    errors[key] ? (
      <p className="ff-error" id={`${FIELD_ID[key]}-error`}>
        {errors[key]}
      </p>
    ) : null

  if (status === 'success') {
    return (
      <div
        className="ff-confirmation"
        role="status"
        aria-live="polite"
        tabIndex={-1}
        ref={confirmationRef}
      >
        <h2>Danke!</h2>
        <p>{confirmation}</p>
      </div>
    )
  }

  return (
    <form className="ff" ref={formRef} onSubmit={handleSubmit} noValidate>
      {formError ? (
        <div className="ff-summary" role="alert" tabIndex={-1} ref={summaryRef}>
          <p>{formError}</p>
          {errorList.length > 0 && (
            <ul>
              {errorList.map((key) => (
                <li key={key}>
                  <a href={`#${FIELD_ID[key]}`}>{errors[key]}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      <div className="ff-row">
        <div className="ff-field">
          <label htmlFor={FIELD_ID.name}>
            Dein Name <span className="ff-req" aria-hidden="true">*</span>
            <span className="ff-sr">(Pflichtfeld)</span>
          </label>
          <input
            id={FIELD_ID.name}
            name="form_fields[name]"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            placeholder="Dein Name"
            value={values.name as string}
            onChange={(e) => setValue('name', e.target.value)}
            {...invalidProps('name')}
          />
          {renderError('name')}
        </div>

        <div className="ff-field">
          <label htmlFor={FIELD_ID.firma}>
            Dein Unternehmen <span className="ff-req" aria-hidden="true">*</span>
            <span className="ff-sr">(Pflichtfeld)</span>
          </label>
          <input
            id={FIELD_ID.firma}
            name="form_fields[firma]"
            type="text"
            autoComplete="organization"
            required
            maxLength={120}
            placeholder="Dein Unternehmen"
            value={values.firma as string}
            onChange={(e) => setValue('firma', e.target.value)}
            {...invalidProps('firma')}
          />
          {renderError('firma')}
        </div>
      </div>

      <div className="ff-row">
        <div className="ff-field">
          <label htmlFor={FIELD_ID.email}>
            Deine Business-E-Mail <span className="ff-req" aria-hidden="true">*</span>
            <span className="ff-sr">(Pflichtfeld)</span>
          </label>
          <input
            id={FIELD_ID.email}
            name="form_fields[email]"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="Deine Business-E-Mail"
            value={values.email as string}
            onChange={(e) => setValue('email', e.target.value)}
            {...invalidProps('email')}
          />
          {renderError('email')}
        </div>

        <div className="ff-field">
          <label htmlFor={FIELD_ID.telefonnummer}>Deine Telefonnummer</label>
          <input
            id={FIELD_ID.telefonnummer}
            name="form_fields[telefonnummer]"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            placeholder="Deine Telefonnummer"
            value={values.telefonnummer as string}
            onChange={(e) => setValue('telefonnummer', e.target.value)}
            {...invalidProps('telefonnummer')}
          />
          {renderError('telefonnummer')}
        </div>
      </div>

      <div className="ff-field">
        <label htmlFor={FIELD_ID.website}>
          Website Deines Unternehmens <span className="ff-req" aria-hidden="true">*</span>
          <span className="ff-sr">(Pflichtfeld)</span>
        </label>
        <input
          id={FIELD_ID.website}
          name="form_fields[website]"
          type="url"
          autoComplete="url"
          required
          maxLength={200}
          placeholder="Website Deines Unternehmens"
          value={values.website as string}
          onChange={(e) => setValue('website', e.target.value)}
          {...invalidProps('website')}
        />
        {renderError('website')}
      </div>

      <div className="ff-field">
        <label htmlFor={FIELD_ID.anzahl_filialen}>
          Wie viele Filialen hat Dein Unternehmen? <span className="ff-req" aria-hidden="true">*</span>
          <span className="ff-sr">(Pflichtfeld)</span>
        </label>
        {variant === 'kontakt' ? (
          <select
            id={FIELD_ID.anzahl_filialen}
            name="form_fields[anzahl_filialen]"
            required
            value={values.anzahl_filialen as string}
            onChange={(e) => setValue('anzahl_filialen', e.target.value)}
            {...invalidProps('anzahl_filialen')}
          >
            <option value="" disabled>
              Bitte auswählen
            </option>
            {FILIALEN_OPTIONEN.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={FIELD_ID.anzahl_filialen}
            name="form_fields[anzahl_filialen]"
            type="number"
            inputMode="numeric"
            required
            min={1}
            max={19}
            step={1}
            value={values.anzahl_filialen as string}
            onChange={(e) => setValue('anzahl_filialen', e.target.value)}
            {...invalidProps('anzahl_filialen')}
          />
        )}
        {renderError('anzahl_filialen')}
      </div>

      <div className="ff-field">
        <label htmlFor={FIELD_ID.message}>Nachricht</label>
        <textarea
          id={FIELD_ID.message}
          name="form_fields[message]"
          rows={4}
          maxLength={5000}
          placeholder="Nachricht"
          value={values.message as string}
          onChange={(e) => setValue('message', e.target.value)}
          {...invalidProps('message')}
        />
        {renderError('message')}
      </div>

      {/* Honeypot: fuer Menschen unsichtbar, muss leer bleiben */}
      <div className="ff-hp" aria-hidden="true">
        <label htmlFor="ff-hp">Bitte nicht ausfüllen</label>
        <input
          id="ff-hp"
          name="hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={hp}
          onChange={(e) => setHp(e.target.value)}
        />
      </div>

      <div className="ff-check">
        <input
          id={FIELD_ID.datenschutz}
          name="form_fields[datenschutz]"
          type="checkbox"
          required
          checked={values.datenschutz as boolean}
          onChange={(e) => setValue('datenschutz', e.target.checked)}
          {...invalidProps('datenschutz')}
        />
        <label htmlFor={FIELD_ID.datenschutz}>
          Ich akzeptiere die{' '}
          <a href="/datenschutz/" target="_blank" rel="noopener">
            Datenschutzerklärung
          </a>{' '}
          und erlaube eine Kontaktaufnahme durch die OMlocal! GmbH{' '}
          <span className="ff-req" aria-hidden="true">*</span>
          <span className="ff-sr">(Pflichtfeld)</span>
        </label>
      </div>
      {renderError('datenschutz')}

      {turnstileSiteKey ? <div className="ff-turnstile" ref={turnstileRef} /> : null}

      <button type="submit" className="ff-submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Wird gesendet…' : 'Senden'}
      </button>
    </form>
  )
}
