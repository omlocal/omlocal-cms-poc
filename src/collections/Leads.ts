import type { CollectionConfig } from 'payload'

/**
 * Leads aus den Website-Formularen (/kontakt/, /terminbuchen/).
 *
 * Schreiben ausschliesslich ueber den Endpoint POST /api/formulare (Local API,
 * overrideAccess). REST-create ist gesperrt (access.create = false), damit
 * niemand Captcha/Validierung umgeht.
 *
 * Lead-Ziel ist Brevo Contacts (Liste 3) - kein Mailversand. Deshalb traegt der
 * Lead den Sync-Zustand unter `brevo`, kein `mail.*`.
 */
export const Leads: CollectionConfig = {
  slug: 'leads',
  labels: { singular: 'Lead', plural: 'Leads' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['createdAt', 'form', 'name', 'firma', 'email', 'anzahl_filialen', 'status', 'brevo.status'],
    group: 'Vertrieb',
    description:
      'Formular-Leads. Schreiben nur ueber POST /api/formulare; hier nur lesen/pflegen (Status, Brevo-Sync).',
  },
  access: {
    // Oeffentliches Schreiben nur ueber den Endpoint - nie direkt per REST.
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'form',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Kontaktformular (/kontakt/)', value: 'kontakt' },
        { label: 'Warteliste (/terminbuchen/, < 20 Standorte)', value: 'terminbuchen' },
      ],
    },
    { name: 'name', type: 'text', required: true, maxLength: 100 },
    { name: 'firma', type: 'text', required: true, maxLength: 120 },
    { name: 'email', type: 'text', required: true, index: true, maxLength: 254 },
    { name: 'website', type: 'text', required: true, maxLength: 200 },
    { name: 'telefonnummer', type: 'text', maxLength: 30 },
    {
      name: 'anzahl_filialen',
      type: 'text',
      required: true,
      admin: { description: 'Kontakt: Selectwert (1-10 … mehr als 1000); Warteliste: Zahl 1-19 als Text' },
    },
    {
      name: 'anzahl_filialen_num',
      type: 'number',
      admin: { description: 'Nur Warteliste: Zahl 1-19 fuer Filter/Sortierung' },
    },
    { name: 'message', type: 'textarea', maxLength: 5000 },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'neu',
      index: true,
      options: [
        { label: 'Neu', value: 'neu' },
        { label: 'In Bearbeitung', value: 'in_bearbeitung' },
        { label: 'Qualifiziert', value: 'qualifiziert' },
        { label: 'Abgelehnt', value: 'abgelehnt' },
        { label: 'Spam', value: 'spam' },
      ],
    },
    {
      name: 'submissionId',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Idempotenzschluessel (UUID v4), einmal pro Formularsitzung' },
    },
    {
      name: 'consent',
      type: 'group',
      label: 'Einwilligung (Snapshot)',
      fields: [
        { name: 'given', type: 'checkbox', required: true },
        {
          name: 'text',
          type: 'textarea',
          required: true,
          admin: { description: 'Wortlaut der Checkbox zum Zeitpunkt des Absendens' },
        },
        {
          name: 'version',
          type: 'text',
          required: true,
          admin: { description: 'Version des Wortlauts, z. B. 2026-12-28' },
        },
        { name: 'at', type: 'date', required: true, admin: { description: 'Serverzeit des Absendens' } },
        {
          name: 'ipHash',
          type: 'text',
          required: true,
          index: true,
          admin: { description: 'HMAC-SHA256(IP, IP_HASH_SALT) - kein Klartext-IP' },
        },
      ],
    },
    {
      name: 'source',
      type: 'group',
      label: 'Herkunft',
      fields: [
        { name: 'pagePath', type: 'text', admin: { description: 'Pfad der Absende-Seite, z. B. /kontakt/' } },
        { name: 'referrerHost', type: 'text', admin: { description: 'Nur Host der Referrer-URL' } },
        { name: 'utmSource', type: 'text' },
        { name: 'utmMedium', type: 'text' },
        { name: 'utmCampaign', type: 'text' },
      ],
    },
    {
      name: 'brevo',
      type: 'group',
      label: 'Brevo-Kontakt-Sync',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'pending',
          index: true,
          options: [
            { label: 'Ausstehend', value: 'pending' },
            { label: 'Synchronisiert', value: 'synced' },
            { label: 'Fehlgeschlagen', value: 'failed' },
          ],
        },
        { name: 'contactId', type: 'text', admin: { description: 'Brevo-Kontakt-ID (Antwort 201)' } },
        { name: 'error', type: 'text', admin: { description: 'Letzter Fehler (HTTP-Status + Antworttext, ohne Secrets)' } },
        { name: 'attempts', type: 'number', defaultValue: 0 },
        { name: 'syncedAt', type: 'date' },
      ],
    },
  ],
}
