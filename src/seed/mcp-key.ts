/* eslint-disable no-console */
/**
 * Legt einen MCP-API-Key fuer den POC an und schreibt ihn nach .mcp-key.local.
 *
 * Hintergrund: Payload speichert API-Keys verschluesselt (auth.useAPIKey). Der Klartext
 * wird beim Anlegen uebergeben (im Admin erzeugt das UI einen Zufallswert) und ist
 * danach nur ueber den Reveal-Endpunkt bzw. hier lokal bekannt.
 *
 * Aufruf: npx tsx src/seed/mcp-key.ts
 */
import 'dotenv/config'
import crypto from 'crypto'
import fs from 'fs'
import { getPayload } from 'payload'

import config from '../payload.config'

async function main() {
  const payload = await getPayload({ config })

  const admin = await payload.find({
    collection: 'users',
    where: { email: { equals: process.env.SEED_ADMIN_EMAIL || 'admin@omlocal-poc.test' } },
    limit: 1,
  })
  if (admin.totalDocs === 0) throw new Error('Kein Admin-Nutzer - zuerst npm run seed')

  const existing = await payload.find({
    collection: 'payload-mcp-api-keys' as any,
    where: { label: { equals: 'poc-agent-key' } },
    limit: 1,
  })
  if (existing.totalDocs > 0 && fs.existsSync('.mcp-key.local')) {
    console.log('MCP-Key existiert bereits (.mcp-key.local vorhanden)')
    process.exit(0)
  }

  const apiKey = `poc_${crypto.randomBytes(24).toString('hex')}`

  const doc: any = await payload.create({
    collection: 'payload-mcp-api-keys' as any,
    data: {
      user: admin.docs[0].id,
      label: 'poc-agent-key',
      apiKey,
      enableAPIKey: true,
      description: 'POC: Lesen fuer Seiten/Media/Redirects/Globals, Seiten anlegen und aendern',
      pages: { find: true, create: true, update: true, delete: false },
      media: { find: true, create: false, update: false, delete: false },
      redirects: { find: true, create: false, update: false, delete: false },
      leads: { find: true, create: false, update: false, delete: false },
      header: { find: true, update: false },
      footer: { find: true, update: false },
      settings: { find: true, update: false },
    } as any,
  })

  fs.writeFileSync('.mcp-key.local', apiKey, 'utf8')
  console.log(JSON.stringify({ id: doc.id, label: doc.label, keyFile: '.mcp-key.local' }))
  process.exit(0)
}

main().catch((e) => {
  console.error('MCP_KEY_FAILED', e)
  process.exit(1)
})
