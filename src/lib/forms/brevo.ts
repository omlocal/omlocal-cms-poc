/**
 * Brevo Contacts API - Lead als Kontakt in Liste 3 ("OMlocal Website Leads").
 *
 * KEIN Mailversand: es wird ausschliesslich POST /v3/contacts aufgerufen,
 * niemals /v3/smtp/email, kein payload.sendEmail.
 *
 * Der Key (BREVO_API_KEY) wird nur hier serverseitig gelesen und nie geloggt
 * oder an den Client gegeben.
 */

export const BREVO_CONTACTS_URL = 'https://api.brevo.com/v3/contacts'
export const BREVO_LIST_ID = 3
export const BREVO_TIMEOUT_MS = 8000

export type BrevoLeadInput = {
  form: 'kontakt' | 'terminbuchen'
  name: string
  firma: string
  email: string
  telefonnummer?: string | null
  anzahl_filialen: string
  message?: string | null
  createdAt: string
  source?: {
    pagePath?: string | null
    utmSource?: string | null
    utmCampaign?: string | null
  } | null
}

export type BrevoSyncResult = {
  status: 'synced' | 'failed'
  httpStatus?: number
  contactId?: string
  error?: string
}

/** Brevo-Textattribute sind begrenzt; der vollstaendige Text bleibt im Lead. */
function cap(value: string | null | undefined, max = 500): string | undefined {
  if (!value) return undefined
  const v = value.trim()
  if (!v) return undefined
  return v.length > max ? v.slice(0, max) : v
}

function splitName(name: string): { vorname?: string; nachname?: string } {
  const parts = name.trim().split(/\s+/)
  if (parts.length <= 1) return { vorname: parts[0] || undefined }
  return { vorname: parts[0], nachname: parts.slice(1).join(' ') }
}

export function buildBrevoAttributes(lead: BrevoLeadInput): Record<string, string | undefined> {
  const { vorname, nachname } = splitName(lead.name)
  // Brevo-Datumsattribute akzeptieren nur yyyy-mm-dd (UTC).
  const kontaktDatum = new Date(lead.createdAt).toISOString().slice(0, 10)

  return {
    VORNAME: cap(vorname),
    NACHNAME: cap(nachname),
    FIRMA: cap(lead.firma),
    TELEFON: cap(lead.telefonnummer ?? undefined, 100),
    FILIALEN: cap(lead.anzahl_filialen, 100),
    NACHRICHT: cap(lead.message ?? undefined, 500),
    QUELLE: lead.form,
    SEITE: cap(lead.source?.pagePath ?? undefined, 200),
    UTM_SOURCE: cap(lead.source?.utmSource ?? undefined, 200),
    UTM_CAMPAIGN: cap(lead.source?.utmCampaign ?? undefined, 200),
    KONTAKT_DATUM: kontaktDatum,
  }
}

export function buildBrevoPayload(lead: BrevoLeadInput) {
  const attributes: Record<string, string> = {}
  for (const [k, v] of Object.entries(buildBrevoAttributes(lead))) {
    if (v !== undefined) attributes[k] = v
  }
  return {
    email: lead.email.toLowerCase(),
    attributes,
    listIds: [BREVO_LIST_ID],
    updateEnabled: true,
  }
}

/**
 * Sync in Brevo Contacts. Wirft nie - gibt immer ein Ergebnis zurueck,
 * damit der Lead gespeichert bleibt und der Fehler am Lead sichtbar ist.
 * 201 = neu, 204 = aktualisiert (beides ok).
 */
export async function syncLeadToBrevo(lead: BrevoLeadInput): Promise<BrevoSyncResult> {
  const apiKey = process.env.BREVO_API_KEY?.trim()
  if (!apiKey) {
    return {
      status: 'failed',
      error: 'BREVO_API_KEY nicht gesetzt (ENV leer) - Kontakt nicht an Brevo uebermittelt',
    }
  }

  const payload = buildBrevoPayload(lead)

  try {
    const res = await fetch(BREVO_CONTACTS_URL, {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
    })

    if (res.status === 201 || res.status === 204) {
      let contactId: string | undefined
      if (res.status === 201) {
        try {
          const data = (await res.json()) as { id?: number | string }
          if (data?.id !== undefined) contactId = String(data.id)
        } catch {
          /* 201 ohne Body ist ebenfalls ok */
        }
      }
      return { status: 'synced', httpStatus: res.status, contactId }
    }

    let detail = ''
    try {
      detail = (await res.text()).slice(0, 300)
    } catch {
      detail = ''
    }
    return {
      status: 'failed',
      httpStatus: res.status,
      error: `Brevo HTTP ${res.status}${detail ? `: ${detail.replace(/\s+/g, ' ')}` : ''}`,
    }
  } catch (err) {
    const e = err as Error & { name?: string }
    const timedOut = e.name === 'TimeoutError' || e.name === 'AbortError'
    return {
      status: 'failed',
      error: timedOut
        ? `Brevo Timeout nach ${BREVO_TIMEOUT_MS / 1000}s`
        : `Brevo nicht erreichbar: ${e.name || 'Error'} ${e.message || ''}`.trim().slice(0, 300),
    }
  }
}
