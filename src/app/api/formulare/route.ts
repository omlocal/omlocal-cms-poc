import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload, type Payload } from 'payload'

import { syncLeadToBrevo, type BrevoLeadInput } from '@/lib/forms/brevo'
import { isRateLimited, recordAccepted } from '@/lib/forms/rate-limit'
import {
  CONSENT_TEXT,
  CONSENT_VERSION,
  ERROR_MESSAGES,
  FORM_PATH,
  SUCCESS_MESSAGE,
  normalizeFormFields,
  submissionEnvelopeSchema,
  validateFormFields,
  type FormType,
} from '@/lib/forms/schema'
import { clientIpFromHeaders, hashIp, verifyTimestampToken } from '@/lib/forms/sign'
import { verifyTurnstile } from '@/lib/forms/turnstile'

/**
 * POST /api/formulare - Lead aus /kontakt/ oder /terminbuchen/.
 *
 * Reihenfolge: Groesse/Content-Type -> Honeypot -> Zeitfenster/Signatur ->
 * Zod -> Idempotenz (submissionId) -> Rate-Limit -> Turnstile -> Lead in
 * Payload -> Brevo-Kontakt-Sync (Liste 3, kein Mailversand).
 *
 * Antwort an den Client immer ohne interne Details.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 16 * 1024

type LeadDoc = {
  id: string | number
  form: FormType
  name: string
  firma: string
  email: string
  telefonnummer?: string | null
  anzahl_filialen: string
  message?: string | null
  createdAt: string
  source?: { pagePath?: string | null; utmSource?: string | null; utmCampaign?: string | null } | null
  brevo?: {
    status?: 'pending' | 'synced' | 'failed' | null
    contactId?: string | null
    error?: string | null
    attempts?: number | null
    syncedAt?: string | null
  } | null
}

function json(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: { 'cache-control': 'no-store' } })
}

function validationError(fieldErrors?: Record<string, string>) {
  return json(
    { ok: false, code: 'VALIDATION', message: ERROR_MESSAGES.VALIDATION, ...(fieldErrors ? { fieldErrors } : {}) },
    422,
  )
}

function toBrevoInput(doc: LeadDoc): BrevoLeadInput {
  return {
    form: doc.form,
    name: doc.name,
    firma: doc.firma,
    email: doc.email,
    telefonnummer: doc.telefonnummer,
    anzahl_filialen: doc.anzahl_filialen,
    message: doc.message,
    createdAt: doc.createdAt,
    source: doc.source,
  }
}

/** Brevo-Sync + Sync-Zustand am Lead; wirft nie. */
async function pushToBrevo(payload: Payload, doc: LeadDoc): Promise<'synced' | 'failed'> {
  const result = await syncLeadToBrevo(toBrevoInput(doc))
  const attempts = (doc.brevo?.attempts ?? 0) + 1
  const brevo = {
    status: result.status,
    contactId: result.contactId ?? doc.brevo?.contactId ?? null,
    error: result.status === 'synced' ? null : (result.error ?? 'unbekannter Fehler'),
    attempts,
    syncedAt: result.status === 'synced' ? new Date().toISOString() : (doc.brevo?.syncedAt ?? null),
  }

  if (result.status === 'failed') {
    console.error('[formulare] Brevo-Sync fehlgeschlagen', {
      leadId: String(doc.id),
      attempts,
      error: brevo.error,
    })
  }

  try {
    await payload.update({ collection: 'leads', id: doc.id, data: { brevo }, overrideAccess: true })
  } catch (err) {
    console.error('[formulare] Sync-Zustand konnte nicht am Lead gespeichert werden', {
      leadId: String(doc.id),
      error: (err as Error).message,
    })
  }

  return result.status
}

export async function POST(request: Request) {
  // --- 1. Content-Type + Groesse -------------------------------------------
  const contentType = (request.headers.get('content-type') || '').toLowerCase()
  if (!contentType.includes('application/json')) {
    return json({ ok: false, code: 'VALIDATION', message: ERROR_MESSAGES.VALIDATION }, 415)
  }

  const raw = await request.text()
  if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) {
    return json({ ok: false, code: 'VALIDATION', message: ERROR_MESSAGES.VALIDATION }, 413)
  }

  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw) as Record<string, unknown>
  } catch {
    return json({ ok: false, code: 'VALIDATION', message: ERROR_MESSAGES.VALIDATION }, 400)
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return validationError()
  }

  // --- 2. Honeypot: muss leer sein -----------------------------------------
  if (typeof body.hp === 'string' && body.hp.trim() !== '') {
    console.warn('[formulare] abgelehnt: Honeypot gefuellt')
    return validationError()
  }

  // --- 3. Legacy-Feldnamen normalisieren (form_fields[...]) ----------------
  const fieldsRaw = normalizeFormFields(body)
  if (!fieldsRaw) return validationError()

  // --- 4. Envelope (form, submissionId, ts, sig, ...) ----------------------
  const envelope = submissionEnvelopeSchema.safeParse({ ...body, form_fields: fieldsRaw })
  if (!envelope.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of envelope.error.issues) {
      const path = issue.path.join('.')
      if (path.startsWith('form_fields')) {
        const field = path.replace(/^form_fields\.?/, '') || '_form'
        if (!fieldErrors[field]) fieldErrors[field] = issue.message
      }
    }
    return validationError(Object.keys(fieldErrors).length ? fieldErrors : undefined)
  }
  const { form, submissionId, ts, sig, turnstile, source } = envelope.data

  // --- 5. Zeitfenster (signierter ts: 3 s - 2 h) ---------------------------
  const token = verifyTimestampToken(ts, sig)
  if (!token.ok) {
    console.warn('[formulare] abgelehnt: Zeitfenster/Signatur', { reason: token.reason })
    return validationError()
  }

  // --- 6. Feld-Validierung (Zod, Whitelists) -------------------------------
  const validated = validateFormFields(form, fieldsRaw)
  if (!validated.ok) {
    return validationError(validated.fieldErrors)
  }
  const { fields } = validated.data

  const payload = await getPayload({ config })

  // --- 7. Idempotenz ueber submissionId ------------------------------------
  const existing = await payload.find({
    collection: 'leads',
    where: { submissionId: { equals: submissionId } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (existing.docs.length > 0) {
    const doc = existing.docs[0] as unknown as LeadDoc
    // Offener Sync (pending/failed) wird beim erneuten Submit nachgeholt -
    // idempotent ueber updateEnabled in Brevo.
    if (doc.brevo?.status !== 'synced') {
      await pushToBrevo(payload, doc)
    }
    return json({ ok: true, leadId: String(doc.id), message: SUCCESS_MESSAGE[form] }, 200)
  }

  // --- 8. Rate-Limit pro IP-Hash (in-memory) ------------------------------
  const ip = clientIpFromHeaders(request.headers)
  const ipHash = hashIp(ip)
  if (isRateLimited(ipHash)) {
    console.warn('[formulare] abgelehnt: Rate-Limit', { ipHash: ipHash.slice(0, 12) })
    return json({ ok: false, code: 'RATE', message: ERROR_MESSAGES.RATE }, 429)
  }

  // --- 9. Turnstile (nur wenn Secret gesetzt) -----------------------------
  const turnstileResult = await verifyTurnstile(turnstile, ip)
  if (!turnstileResult.ok) {
    console.warn('[formulare] abgelehnt: Turnstile', { reason: turnstileResult.error })
    return json({ ok: false, code: 'VERIFY', message: ERROR_MESSAGES.VERIFY }, 422)
  }

  // --- 10. Lead speichern (Local API, overrideAccess) ---------------------
  const nowIso = new Date().toISOString()
  const safeSource = {
    pagePath: source?.pagePath || FORM_PATH[form],
    referrerHost: source?.referrerHost || undefined,
    utmSource: source?.utmSource || undefined,
    utmMedium: source?.utmMedium || undefined,
    utmCampaign: source?.utmCampaign || undefined,
  }

  let lead: LeadDoc
  try {
    lead = (await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        form,
        name: fields.name,
        firma: fields.firma,
        email: fields.email,
        website: fields.website,
        telefonnummer: fields.telefonnummer,
        anzahl_filialen: fields.anzahl_filialen,
        anzahl_filialen_num: fields.anzahl_filialen_num,
        message: fields.message,
        status: 'neu',
        submissionId,
        consent: {
          given: true,
          text: CONSENT_TEXT,
          version: CONSENT_VERSION,
          at: nowIso,
          ipHash,
        },
        source: safeSource,
        brevo: { status: 'pending', attempts: 0 },
      },
    })) as unknown as LeadDoc
  } catch (err) {
    console.error('[formulare] Lead konnte nicht gespeichert werden', { error: (err as Error).message })
    return json({ ok: false, code: 'SERVER', message: ERROR_MESSAGES.SERVER }, 500)
  }

  recordAccepted(ipHash)

  // --- 11. Brevo-Kontakt-Sync (kein Mailversand) --------------------------
  await pushToBrevo(payload, lead)

  return json({ ok: true, leadId: String(lead.id), message: SUCCESS_MESSAGE[form] }, 200)
}

export function GET() {
  return json({ ok: false, code: 'METHOD_NOT_ALLOWED' }, 405)
}
