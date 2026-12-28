/**
 * Consent-Konfiguration (Borlabs-Parität, siehe _context/parity/consent-umsetzung.md §1/§2).
 * Alle Werte an einem Ort; Komponenten lesen nur hier.
 */

/** Version des Consent-Datensatzes (Schema). Aenderung => alle Besucher werden neu gefragt. */
export const CONSENT_VERSION = 1

/** Text-/Konfig-Version. Aenderung => alle Besucher werden neu gefragt. */
export const TEXT_VERSION = '2026-12-28.1'

/** Speicherung: Cookie (Name, 60 Tage, Version im JSON). */
export const CONSENT_COOKIE = 'omlocal-consent'
export const LIFETIME_DAYS = 60
export const LIFETIME_MS = LIFETIME_DAYS * 24 * 60 * 60 * 1000

/** GTM-Container. Wird erst nach Entscheidung geladen (siehe GTM_GROUP). */
export const GTM_ID = 'GTM-KPFMKJPK'

/**
 * Gruppe, die GTM laden darf.
 * 'statistics' (Default): GTM/GA4 erst bei Statistik-Zustimmung.
 * Abweichung vom Borlabs-Bestand (dort haengt GTM in "Essenziell" und laedt
 * schon bei "Nur essenziell"). Bewusst: rechtlich sauber, kein Google-Request
 * ohne Analytics-Einwilligung (D1 offen).
 */
export const GTM_GROUP: 'statistics' | 'essential' = 'statistics'

/** Seiten, auf denen der Einstiegsdialog nicht automatisch erscheint (Original: dialogHideDialogOnPages). */
export const HIDE_DIALOG_ON = ['/datenschutz/', '/impressum/']

export type ConsentGroupKey = 'statistics' | 'marketing' | 'externalMedia'

export type ConsentGroups = Record<ConsentGroupKey, boolean>

export const DEFAULT_GROUPS: ConsentGroups = {
  statistics: false,
  marketing: false,
  externalMedia: false,
}

export const ALL_GROUPS: ConsentGroups = {
  statistics: true,
  marketing: true,
  externalMedia: true,
}

export const GROUP_ORDER: ConsentGroupKey[] = ['statistics', 'marketing', 'externalMedia']

export const GROUP_LABELS: Record<'essential' | ConsentGroupKey, string> = {
  essential: 'Essenziell',
  statistics: 'Statistik',
  marketing: 'Marketing',
  externalMedia: 'Externe Medien',
}
