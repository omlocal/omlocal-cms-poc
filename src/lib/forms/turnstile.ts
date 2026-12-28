/**
 * Cloudflare Turnstile - serverseitige Pruefung (Siteverify).
 *
 * Ist kein Secret gesetzt (TURNSTILE_SECRET / TURNSTILE_SECRET_KEY), wird die
 * Pruefung uebersprungen und eine Warnung geloggt (POC-Betrieb ohne Keys).
 * Mit Secret gilt fail-closed: kein Token, success=false oder Netzwerkfehler
 * -> ok:false.
 */

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const TIMEOUT_MS = 5000

export type TurnstileResult = { ok: boolean; skipped?: boolean; error?: string }

export function turnstileConfigured(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET || process.env.TURNSTILE_SECRET_KEY)
}

export async function verifyTurnstile(token: string | undefined, remoteIp?: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET || process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    console.warn('[formulare] TURNSTILE_SECRET nicht gesetzt - Turnstile-Pruefung uebersprungen (nur POC/Dev)')
    return { ok: true, skipped: true }
  }
  if (!token) return { ok: false, error: 'token-missing' }

  const body = new URLSearchParams({ secret, response: token })
  if (remoteIp && remoteIp !== '0.0.0.0') body.set('remoteip', remoteIp)

  try {
    const res = await fetch(VERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] }
    if (data.success === true) return { ok: true }
    return { ok: false, error: `siteverify: ${(data['error-codes'] || ['unknown']).join(',')}` }
  } catch (err) {
    return { ok: false, error: `siteverify-fehler: ${(err as Error).name}` }
  }
}
