import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import {
  applyRevalidation,
  revalidateEverything,
  revalidatePageSlugs,
} from '@/lib/cms/revalidate'
import { normalizeSlug } from '@/lib/cms/getPage'

/**
 * POST /api/revalidate – manueller/agentischer Zweitweg (frontend-routes.md §8.2).
 *
 * Header:  x-revalidate-secret: <REVALIDATE_SECRET>
 * Body:    { "slug": "branchen/apotheken" }        -> eine Seite (page:<slug>, pages, sitemap, /pfad/, /sitemap.xml)
 *          { "slugs": ["a", "b"] }                 -> mehrere Seiten
 *          { "tags": ["pages"], "paths": ["/x/"] } -> rohe Tags/Pfade
 *          {}                                       -> alles (Seiten, Globals, Redirects, Media, Layout)
 * Antwort: 200 { ok, tags, paths, errors } | 401 bei fehlendem/falschem Secret | 400 bei ungueltigem Body
 */

export const dynamic = 'force-dynamic'

function unauthorized() {
  return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
}

function sameSecret(given: string, expected: string): boolean {
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export async function POST(req: Request) {
  const expected = process.env.REVALIDATE_SECRET
  const given = req.headers.get('x-revalidate-secret') ?? ''
  if (!expected || !given || !sameSecret(given, expected)) return unauthorized()

  let body: Record<string, unknown> = {}
  try {
    const parsed = await req.json()
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) body = parsed as Record<string, unknown>
  } catch {
    // leerer Body ist erlaubt -> "alles"
  }

  const rawSlugs: string[] = []
  if (typeof body.slug === 'string') rawSlugs.push(body.slug)
  if (Array.isArray(body.slug)) {
    for (const s of body.slug) if (typeof s === 'string') rawSlugs.push(s)
  }
  if (Array.isArray(body.slugs)) {
    for (const s of body.slugs) if (typeof s === 'string') rawSlugs.push(s)
  }
  const tags = Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === 'string') : []
  const paths = Array.isArray(body.paths) ? body.paths.filter((p): p is string => typeof p === 'string') : []

  const hasPageInput = rawSlugs.length > 0
  const hasRawInput = tags.length > 0 || paths.length > 0

  if (!hasPageInput && !hasRawInput && body.slug !== undefined) {
    return NextResponse.json({ ok: false, error: 'Bad slug' }, { status: 400 })
  }

  let outcome
  if (hasPageInput) {
    // 'startseite' / '/' / '' -> '' (Startseite, Tag 'page:')
    outcome = revalidatePageSlugs(rawSlugs.map((s) => normalizeSlug(s)))
    if (hasRawInput) {
      const extra = applyRevalidation(tags, paths)
      outcome = {
        ok: outcome.ok && extra.ok,
        tags: [...new Set([...outcome.tags, ...extra.tags])],
        paths: [...new Set([...outcome.paths, ...extra.paths])],
        errors: [...outcome.errors, ...extra.errors],
      }
    }
  } else if (hasRawInput) {
    outcome = applyRevalidation(tags, paths)
  } else {
    outcome = revalidateEverything()
  }

  return NextResponse.json(outcome, { status: outcome.ok ? 200 : 500 })
}

export async function GET() {
  return NextResponse.json({ ok: false, error: 'Method Not Allowed' }, { status: 405 })
}
