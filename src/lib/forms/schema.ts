import { z } from 'zod'

/**
 * Regeln und Texte der beiden Website-Formulare.
 * Feldnamen bleiben 1:1 wie im Elementor-Bestand (form_fields[...]),
 * damit Auswertungen/Filter weiter passen.
 */

export const FORM_TYPES = ['kontakt', 'terminbuchen'] as const
export type FormType = (typeof FORM_TYPES)[number]

export const FORM_PATH: Record<FormType, string> = {
  kontakt: '/kontakt/',
  terminbuchen: '/terminbuchen/',
}

/** Select-Werte des Kontaktformulars (IMMER in dieser Schreibweise). */
export const ANZAHL_FILIALEN_OPTIONEN = [
  '1-10',
  '11-100',
  '101-500',
  '501-1000',
  'mehr als 1000',
] as const

/** Schwellenwert: Warteliste 1-19, Bookings ab 20 (Spec N5). */
export const WARTELISTE_MIN = 1
export const WARTELISTE_MAX = 19

/** Wortlaut der Pflicht-Checkbox (Ist-Wortlaut, Spec N8). */
export const CONSENT_TEXT =
  'Ich akzeptiere die Datenschutzerklärung und erlaube eine Kontaktaufnahme durch die OMlocal! GmbH'

/** Bei Wortlautaenderung hochzaehlen (wird als Snapshot am Lead gespeichert). */
export const CONSENT_VERSION = '2026-12-28'

export const SUCCESS_MESSAGE: Record<FormType, string> = {
  kontakt: 'Vielen Dank! Deine Nachricht ist bei uns eingegangen. Wir melden uns bei Dir.',
  terminbuchen:
    'Vielen Dank! Wir haben Deine Daten gespeichert und melden uns, sobald die Lösung für Unternehmen mit weniger als 20 Standorten verfügbar ist.',
}

export const ERROR_MESSAGES = {
  VALIDATION: 'Bitte prüfe die markierten Felder.',
  VERIFY: 'Die Sicherheitsprüfung hat nicht geklappt. Bitte lade die Seite neu und sende das Formular noch einmal.',
  RATE: 'Zu viele Anfragen. Bitte versuche es in ein paar Minuten noch einmal.',
  SERVER: 'Beim Senden ist ein Fehler aufgetreten. Bitte versuche es erneut oder schreibe uns an info@omlocal.de.',
} as const

const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/

const baseFields = {
  name: z
    .string({ required_error: 'Bitte gib Deinen Namen an.', invalid_type_error: 'Bitte gib Deinen Namen an.' })
    .trim()
    .min(2, 'Bitte gib Deinen Namen an.')
    .max(100, 'Der Name ist zu lang (max. 100 Zeichen).'),
  firma: z
    .string({ required_error: 'Bitte gib Dein Unternehmen an.', invalid_type_error: 'Bitte gib Dein Unternehmen an.' })
    .trim()
    .min(2, 'Bitte gib Dein Unternehmen an.')
    .max(120, 'Der Unternehmensname ist zu lang (max. 120 Zeichen).'),
  email: z
    .string({ required_error: 'Bitte gib eine gültige Business-E-Mail-Adresse an.' })
    .trim()
    .max(254, 'Die E-Mail-Adresse ist zu lang.')
    .regex(EMAIL_RE, 'Bitte gib eine gültige Business-E-Mail-Adresse an.')
    .transform((v) => v.toLowerCase()),
  telefonnummer: z
    .string()
    .trim()
    .max(30, 'Die Telefonnummer ist zu lang (max. 30 Zeichen).')
    .refine(
      (v) => v === '' || (/^[0-9+()/\- ]{5,30}$/.test(v)),
      'Bitte gib eine gültige Telefonnummer an (Ziffern, + ( ) / -).',
    )
    .optional()
    .transform((v) => (v === '' ? undefined : v)),
  website: z
    .string({ required_error: 'Bitte gib eine vollständige Website-Adresse an (mit https://).' })
    .trim()
    .max(200, 'Die Website-Adresse ist zu lang (max. 200 Zeichen).')
    .refine((v) => {
      try {
        const url = new URL(v)
        return url.protocol === 'http:' || url.protocol === 'https:'
      } catch {
        return false
      }
    }, 'Bitte gib eine vollständige Website-Adresse an (mit https://).'),
  message: z
    .string()
    .max(5000, 'Die Nachricht ist zu lang (max. 5000 Zeichen).')
    .optional()
    // Steuerzeichen entfernen, Zeilenumbrueche/Tabs behalten
    .transform((v) =>
      (v ?? '')
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .trim(),
    )
    .transform((v) => (v === '' ? undefined : v)),
  datenschutz: z.literal(true, {
    errorMap: () => ({ message: 'Bitte bestätige die Datenschutzerklärung.' }),
  }),
}

const kontaktSchema = z
  .object({
    ...baseFields,
    anzahl_filialen: z.enum(ANZAHL_FILIALEN_OPTIONEN, {
      errorMap: () => ({ message: 'Bitte wähle die Anzahl Deiner Filialen aus.' }),
    }),
  })
  .strict()

const terminbuchenSchema = z
  .object({
    ...baseFields,
    anzahl_filialen: z
      .union([z.string(), z.number()], {
        errorMap: () => ({ message: 'Bitte gib eine Zahl zwischen 1 und 19 ein.' }),
      })
      .transform((v) => (typeof v === 'string' ? v.trim() : String(v)))
      .refine((v) => /^\d+$/.test(v), 'Bitte gib eine Zahl zwischen 1 und 19 ein.')
      .transform((v) => Number(v))
      .refine(
        (n) => Number.isInteger(n) && n >= WARTELISTE_MIN && n <= WARTELISTE_MAX,
        'Bitte gib eine Zahl zwischen 1 und 19 ein.',
      ),
  })
  .strict()

const sourceSchema = z
  .object({
    pagePath: z.string().trim().max(200).optional(),
    referrerHost: z.string().trim().max(255).optional(),
    utmSource: z.string().trim().max(100).optional(),
    utmMedium: z.string().trim().max(100).optional(),
    utmCampaign: z.string().trim().max(100).optional(),
  })
  .strict()
  .optional()

/** Envelope des Request-Bodys (Spec §3.3). */
export const submissionEnvelopeSchema = z.object({
  form: z.enum(FORM_TYPES, { errorMap: () => ({ message: 'Unbekanntes Formular.' }) }),
  submissionId: z
    .string()
    .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i, 'Ungültige submissionId.'),
  ts: z.number().int(),
  sig: z.string().regex(/^[0-9a-f]{64}$/i, 'Ungültige Signatur.'),
  hp: z.string().optional(),
  turnstile: z.string().optional(),
  form_fields: z.record(z.unknown()),
  source: sourceSchema,
})

export type ValidatedFields = {
  form: FormType
  fields: {
    name: string
    firma: string
    email: string
    website: string
    telefonnummer?: string
    anzahl_filialen: string
    anzahl_filialen_num?: number
    message?: string
    datenschutz: true
  }
  source: {
    pagePath?: string
    referrerHost?: string
    utmSource?: string
    utmMedium?: string
    utmCampaign?: string
  }
}

export type FieldValidateResult =
  | { ok: true; data: ValidatedFields }
  | { ok: false; fieldErrors: Record<string, string> }

/** Validiert form_fields gegen das Schema der jeweiligen Formularvariante. */
export function validateFormFields(form: FormType, raw: Record<string, unknown>): FieldValidateResult {
  const schema = form === 'kontakt' ? kontaktSchema : terminbuchenSchema
  const parsed = schema.safeParse(raw)

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path.length ? issue.path.join('.') : '_form'
      if (!fieldErrors[key]) fieldErrors[key] = issue.message
    }
    return { ok: false, fieldErrors }
  }

  const v = parsed.data
  return {
    ok: true,
    data: {
      form,
      fields: {
        name: v.name,
        firma: v.firma,
        email: v.email,
        website: v.website,
        telefonnummer: v.telefonnummer,
        anzahl_filialen: String(v.anzahl_filialen),
        anzahl_filialen_num: form === 'terminbuchen' ? Number(v.anzahl_filialen) : undefined,
        message: v.message,
        datenschutz: true,
      },
      source: {},
    },
  }
}

/**
 * Legacy-Toleranz: Elementor sendet `form_fields[name]` (flache Schluessel).
 * Der Endpoint akzeptiert beides - Objekt `form_fields` (Standard) oder
 * flache `form_fields[...]`-Schluessel - und normalisiert auf ein Objekt.
 */
export function normalizeFormFields(body: Record<string, unknown>): Record<string, unknown> | null {
  const nested = body.form_fields
  if (nested && typeof nested === 'object' && !Array.isArray(nested)) {
    return nested as Record<string, unknown>
  }
  const flat: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(body)) {
    const m = /^form_fields\[(.+)\]$/.exec(key)
    if (m) flat[m[1]] = value
  }
  return Object.keys(flat).length ? flat : null
}
