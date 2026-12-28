import crypto from 'crypto'

/**
 * Signatur fuer das Zeitfenster (Honeypot-Ergaenzung).
 * Der Server rendert das Formular, signiert `ts` mit HMAC-SHA256 und gibt
 * `ts` + `sig` an den Client. Der Endpoint prueft: Signatur gueltig und
 * Alter zwischen 3 s und 2 h.
 */

export const MIN_FILL_SECONDS = 3
export const MAX_FILL_SECONDS = 2 * 60 * 60

function secret(): string {
  // Nur serverseitig. Fallback auf PAYLOAD_SECRET, damit der POC ohne
  // zusaetzliche ENV laeuft; in Produktion FORM_HMAC_SECRET setzen.
  const s = process.env.FORM_HMAC_SECRET || process.env.PAYLOAD_SECRET || ''
  if (!s) throw new Error('FORM_HMAC_SECRET/PAYLOAD_SECRET fehlt')
  return s
}

export function signTimestamp(ts: number): string {
  return crypto.createHmac('sha256', secret()).update(String(ts)).digest('hex')
}

export function createFormToken(nowMs: number = Date.now()): { ts: number; sig: string } {
  const ts = Math.floor(nowMs / 1000)
  return { ts, sig: signTimestamp(ts) }
}

export type TokenCheck = { ok: true } | { ok: false; reason: 'ts-missing' | 'sig-invalid' | 'too-fast' | 'too-old' }

export function verifyTimestampToken(ts: number, sig: string, nowMs: number = Date.now()): TokenCheck {
  if (!Number.isFinite(ts)) return { ok: false, reason: 'ts-missing' }

  const expected = signTimestamp(ts)
  const a = Buffer.from(sig.toLowerCase(), 'utf8')
  const b = Buffer.from(expected, 'utf8')
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { ok: false, reason: 'sig-invalid' }

  const age = Math.floor(nowMs / 1000) - ts
  if (age < MIN_FILL_SECONDS) return { ok: false, reason: 'too-fast' }
  if (age > MAX_FILL_SECONDS) return { ok: false, reason: 'too-old' }
  return { ok: true }
}

/** HMAC-SHA256(IP, Salt) - nie Klartext-IP speichern oder loggen. */
export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || process.env.FORM_HMAC_SECRET || process.env.PAYLOAD_SECRET || ''
  if (!salt) throw new Error('IP_HASH_SALT/PAYLOAD_SECRET fehlt')
  return crypto.createHmac('sha256', salt).update(ip).digest('hex')
}

/** Client-IP aus Proxy-Headern (erster X-Forwarded-For-Eintrag). */
export function clientIpFromHeaders(headers: Headers): string {
  const xff = headers.get('x-forwarded-for')
  if (xff) {
    const first = xff.split(',')[0].trim()
    if (first) return first
  }
  return headers.get('x-real-ip')?.trim() || '0.0.0.0'
}
