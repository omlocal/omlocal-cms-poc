/**
 * Consent-Speicher: Cookie `omlocal-consent` (60 Tage, Version im JSON).
 * Kein React, keine Abhaengigkeiten. Alle Schreibzugriffe laufen hier durch.
 */
import {
  CONSENT_COOKIE,
  CONSENT_VERSION,
  DEFAULT_GROUPS,
  LIFETIME_DAYS,
  LIFETIME_MS,
  TEXT_VERSION,
  type ConsentGroups,
} from './consentConfig'

export type ConsentRecord = {
  v: number
  tv: string
  ts: string
  uid: string
  g: ConsentGroups
  path?: string
}

export type ReadResult =
  | { ok: true; record: ConsentRecord }
  | { ok: false; reason: 'missing' | 'expired' | 'version' | 'text-version' | 'corrupt' }

/** Consent-Mode-v2-Signale aus den Gruppen (alle Signale, immer vollstaendig). */
export type ConsentSignals = {
  ad_storage: 'granted' | 'denied'
  ad_user_data: 'granted' | 'denied'
  ad_personalization: 'granted' | 'denied'
  analytics_storage: 'granted' | 'denied'
  functionality_storage: 'granted' | 'denied'
  personalization_storage: 'granted' | 'denied'
  security_storage: 'granted' | 'denied'
}

export function toSignals(groups: ConsentGroups): ConsentSignals {
  return {
    ad_storage: groups.marketing ? 'granted' : 'denied',
    ad_user_data: groups.marketing ? 'granted' : 'denied',
    ad_personalization: groups.marketing ? 'granted' : 'denied',
    analytics_storage: groups.statistics ? 'granted' : 'denied',
    functionality_storage: 'granted',
    personalization_storage: 'denied',
    security_storage: 'granted',
  }
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const prefix = `${name}=`
  for (const part of document.cookie.split(';')) {
    const c = part.trim()
    if (c.startsWith(prefix)) {
      try {
        return decodeURIComponent(c.slice(prefix.length))
      } catch {
        return null
      }
    }
  }
  return null
}

export function read(): ReadResult {
  const raw = readCookie(CONSENT_COOKIE)
  if (!raw) return { ok: false, reason: 'missing' }
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return { ok: false, reason: 'corrupt' }
  }
  if (!data || typeof data !== 'object') return { ok: false, reason: 'corrupt' }
  const r = data as Partial<ConsentRecord>
  if (typeof r.v !== 'number') return { ok: false, reason: 'corrupt' }
  if (r.v !== CONSENT_VERSION) return { ok: false, reason: 'version' }
  if (r.tv !== TEXT_VERSION) return { ok: false, reason: 'text-version' }
  if (typeof r.ts !== 'string') return { ok: false, reason: 'corrupt' }
  const ts = Date.parse(r.ts)
  if (Number.isNaN(ts)) return { ok: false, reason: 'corrupt' }
  if (Date.now() - ts > LIFETIME_MS) return { ok: false, reason: 'expired' }
  if (!r.g || typeof r.g !== 'object') return { ok: false, reason: 'corrupt' }
  const g = r.g as Partial<ConsentGroups>
  const record: ConsentRecord = {
    v: CONSENT_VERSION,
    tv: TEXT_VERSION,
    ts: r.ts,
    uid: typeof r.uid === 'string' && r.uid ? r.uid : makeUid(),
    g: {
      statistics: g.statistics === true,
      marketing: g.marketing === true,
      externalMedia: g.externalMedia === true,
    },
    path: typeof r.path === 'string' ? r.path : undefined,
  }
  return { ok: true, record }
}

function makeUid(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID()
    }
  } catch {
    /* fallback unten */
  }
  return `anon-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

/** Schreibt die Entscheidung als Cookie (Name, 60 Tage, Version). Liefert den Datensatz. */
export function save(groups: ConsentGroups, path?: string): ConsentRecord {
  const prev = read()
  const record: ConsentRecord = {
    v: CONSENT_VERSION,
    tv: TEXT_VERSION,
    ts: new Date().toISOString(),
    uid: prev.ok ? prev.record.uid : makeUid(),
    g: {
      statistics: groups.statistics === true,
      marketing: groups.marketing === true,
      externalMedia: groups.externalMedia === true,
    },
    path: path ?? (typeof location !== 'undefined' ? location.pathname : undefined),
  }
  const value = encodeURIComponent(JSON.stringify(record))
  const maxAge = LIFETIME_DAYS * 24 * 60 * 60
  const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${CONSENT_COOKIE}=${value}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`
  return record
}

export function clear(): void {
  if (typeof document === 'undefined') return
  document.cookie = `${CONSENT_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`
}

export { DEFAULT_GROUPS }
