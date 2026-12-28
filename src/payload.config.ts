import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Leads } from './collections/Leads'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Redirects } from './collections/Redirects'
import { Users } from './collections/Users'
import { Footer } from './globals/Footer'
import { Header } from './globals/Header'
import { Settings } from './globals/Settings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// DB per ENV: DATABASE_URI=postgres://... -> Postgres (Produktion/Coolify),
// sonst SQLite-Datei (lokaler Fallback).
const databaseURI = process.env.DATABASE_URI || 'file:./omlocal-cms.db'
const usePostgres = /^postgres(ql)?:\/\//i.test(databaseURI)

const PAYLOAD_SECRET =
  process.env.PAYLOAD_SECRET ||
  (process.env.NODE_ENV === 'production' ? '' : 'dev-only-secret-change-me')

if (!PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET fehlt (ENV). In Produktion zwingend setzen.')
}

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' – OMlocal! CMS (POC)',
    },
  },
  collections: [Pages, Media, Redirects, Leads, Users],
  globals: [Header, Footer, Settings],
  editor: lexicalEditor(),
  secret: PAYLOAD_SECRET,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: usePostgres
    ? postgresAdapter({
        pool: {
          connectionString: databaseURI,
          ssl: process.env.DATABASE_SSL === 'false' ? false : undefined,
        },
        push: process.env.PAYLOAD_DB_PUSH !== 'false',
      })
    : sqliteAdapter({
        client: {
          url: databaseURI,
        },
        // Wie bei Postgres: PAYLOAD_DB_PUSH=false verhindert den Drizzle-Push beim Start.
        // Workaround fuer den bekannten SQLite-Fehler "index ... already exists" (README §9).
        push: process.env.PAYLOAD_DB_PUSH !== 'false',
      }),
  sharp,
  serverURL: SERVER_URL,
  cors: [SERVER_URL],
  csrf: [SERVER_URL],
  plugins: [
    mcpPlugin({
      collections: {
        pages: {
          enabled: { find: true, create: true, update: true, delete: false },
          description:
            'Website-Seiten von omlocal.de. Felder: title, slug (Pfad ohne fuehrenden Slash), blocks (Sections: hero, heading, richText, image, iconBoxGrid, iconList, embed, button, ctaBanner, accordion, priceTable, testimonial, logoStrip), seo (title, description, ogImage, noindex).',
        },
        media: {
          enabled: { find: true, create: true, update: true, delete: false },
          description: 'Bilder/Medien mit alt-Text, Focal Point und Groessen thumbnail/card/hero.',
        },
        redirects: {
          enabled: { find: true, create: true, update: true, delete: false },
          description: 'Weiterleitungen: from (Pfad), to (Ziel), status (301/302/410).',
        },
        leads: {
          // Agenten duerfen Leads lesen, aber nicht anlegen/aendern/loeschen.
          enabled: { find: true, create: false, update: false, delete: false },
          description:
            'Formular-Leads (nur lesen): form (kontakt|terminbuchen), name, firma, email, website, telefonnummer, anzahl_filialen, anzahl_filialen_num, message, status, submissionId, consent{given,text,version,at,ipHash}, source{pagePath,referrerHost,utmSource,utmMedium,utmCampaign}, brevo{status,contactId,error,attempts,syncedAt}, createdAt.',
        },
      },
      globals: {
        header: {
          enabled: { find: true, update: true },
          description: 'Header: Logo, Hauptnavigation (Label + URL), Kontakt-CTA.',
        },
        footer: {
          enabled: { find: true, update: true },
          description: 'Footer: Logo, Link-Spalten, Rechtstext.',
        },
        settings: {
          enabled: { find: true, update: true },
          description: 'Website-Einstellungen inkl. Default-Meta und Marken-Tokens.',
        },
      },
    }),
  ],
})
