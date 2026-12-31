import { randomUUID } from 'crypto'
import { NextResponse } from 'next/server'

import { createFormToken } from '@/lib/forms/sign'

/**
 * GET /api/formulare/token - frisches Zeitfenster-Token (ts + HMAC-sig) und
 * submissionId fuer das native Kontaktformular. Holt der Client beim Mount,
 * damit /kontakt/ statisch bleiben kann (kein connection() in page.tsx).
 * Enthaelt keine Geheimnisse: sig ist nur gegen den Server-Secret pruefbar.
 */

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export function GET() {
  const { ts, sig } = createFormToken()
  return NextResponse.json(
    { ts, sig, submissionId: randomUUID() },
    { headers: { 'cache-control': 'no-store' } },
  )
}
