/* eslint-disable no-console */
/**
 * Seed der Frontend-Globals (Header/Footer/Settings) aus website/nav-footer.json
 * (IST-Struktur: 6 Hauptpunkte + Kontakt-Pill, 4 Mega-Panels, 4 Footer-Spalten,
 * Footer-CTA, Credit + Rechtslinks) und Setzen von seo.noindex fuer die drei
 * noindex-Seiten (pricing-rechner, impressum, datenschutz).
 *
 * Idempotent: updateGlobal / update per Slug. Aufruf: npm run seed:globals
 */
import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'

import config from '../payload.config'

const PROJECT = process.cwd()
const NAV_FILE = fs.existsSync(path.resolve(PROJECT, 'data', 'nav-footer.json'))
  ? path.resolve(PROJECT, 'data', 'nav-footer.json')
  : path.resolve(PROJECT, '..', 'omlocal-operativ', 'website', 'nav-footer.json')

const NOINDEX_SLUGS = ['pricing-rechner', 'impressum', 'datenschutz']

type NavChild = { label: string; url: string; mega_label?: string }
type NavItem = { label: string; url: string; children?: NavChild[] }
type NfColumn = { heading: string | null; links: { label: string; url: string }[] }

async function main() {
  const raw = JSON.parse(fs.readFileSync(NAV_FILE, 'utf8'))
  const payload = await getPayload({ config })

  // ---------- Header ----------
  const navItems: NavItem[] = raw.header.items ?? []
  const nav = navItems
    .filter((it) => it.url !== '/kontakt/')
    .map((it) => ({
      label: it.label,
      url: it.url,
      highlight: false,
      // Original-Label des WP-Menues (z. B. "Store Finder", "News- & Angebotskommunikation",
      // "Steuerberater", "Zahnärzte", "Use Case: Local Recruiting mit OMlocal!") - nicht das
      // abweichende mega_label der Elementor-Mega-Panel-Templates.
      children: (it.children ?? []).map((c) => ({
        label: c.label,
        url: c.url,
      })),
    }))

  await payload.updateGlobal({
    slug: 'header',
    data: {
      nav,
      ctaLabel: raw.header.cta?.label ?? 'Kontakt',
      ctaUrl: raw.header.cta?.url ?? '/kontakt/',
      logoWidth: 165,
    } as any,
  })
  console.log(`header: ${nav.length} Hauptpunkte, ${nav.reduce((n, i) => n + i.children.length, 0)} Panel-Eintraege`)

  // ---------- Footer ----------
  const columns = (raw.footer.columns ?? []).map((c: NfColumn) => ({
    heading: c.heading ?? null,
    links: (c.links ?? []).map((l) => ({ label: l.label, url: l.url })),
  }))

  await payload.updateGlobal({
    slug: 'footer',
    data: {
      columns,
      legalText: '© OMlocal! GmbH',
      ctaLabel: raw.footer.cta?.label ?? 'Jetzt Demo-Termin buchen',
      ctaUrl: raw.footer.cta?.url ?? '/terminbuchen/',
      creditLabel: 'Mit ♥ im Pott fabriziert',
      creditUrl: raw.footer.legal?.credit?.url ?? '/ueber-uns/',
      legalLinks: (raw.footer.legal?.links ?? []).map((l: { label: string; url: string }) => ({
        label: l.label,
        url: l.url,
      })),
      cookieLabel: raw.footer.legal?.cookie_button?.label ?? 'Cookie Einstellungen',
    } as any,
  })
  console.log(
    `footer: ${columns.length} Spalten, ${columns.reduce((n: number, c: { links: unknown[] }) => n + c.links.length, 0)} Links`,
  )

  // ---------- Settings ----------
  await payload.updateGlobal({
    slug: 'settings',
    data: {
      siteName: 'OMlocal! GmbH',
      siteUrl: 'https://omlocal.de',
      defaultMetaTitle: 'OMlocal! – Die All-in-One-Lösung für erfolgreiches Multi-Location-Marketing',
    } as any,
  })
  console.log('settings: ok')

  // ---------- noindex-Pflichtfelder ----------
  for (const slug of NOINDEX_SLUGS) {
    const found = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    const doc = found.docs[0]
    if (!doc) {
      console.log(`noindex: Seite ${slug} fehlt`)
      continue
    }
    await payload.update({
      collection: 'pages',
      id: doc.id,
      data: { seo: { ...(doc.seo as object), noindex: true } } as any,
    })
    console.log(`noindex: ${slug} = true`)
  }

  console.log('seed-globals fertig.')
  // Globals sind in Next-Caches (Layout/alle Seiten) -> nach dem Seed entwerten.
  const revUrl = (process.env.REVALIDATE_URL || '').trim()
  const revSecret = (process.env.REVALIDATE_SECRET || '').trim()
  if (revUrl) {
    if (!revSecret) {
      console.error('[revalidate] REVALIDATE_URL gesetzt, aber REVALIDATE_SECRET fehlt')
      process.exit(3)
    }
    try {
      const res = await fetch(revUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-revalidate-secret': revSecret },
        body: '{}',
        signal: AbortSignal.timeout(15000),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      console.log(`[revalidate] POST ${revUrl} -> ${res.status}`)
    } catch (e) {
      console.error('[revalidate] FEHLER nach seed-globals:', (e as Error).message)
      process.exit(3)
    }
  } else {
    console.warn('[revalidate] REVALIDATE_URL nicht gesetzt -> Revalidation uebersprungen')
  }
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
