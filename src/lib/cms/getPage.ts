import type { Page } from '@/payload-types'
import { HOME_ALIASES, HOME_SLUG } from '@/lib/routing/slug'
import { getPayloadClient } from './client'

const DEPTH = 2

/** Startseiten-Alias: '' und 'startseite' zeigen auf dasselbe Dokument. */
export function normalizeSlug(slug: string | null | undefined): string {
  const s = (slug ?? '').replace(/^\/+|\/+$/g, '').toLowerCase()
  if (s === '' || (HOME_ALIASES as readonly string[]).includes(s)) return HOME_SLUG
  return s
}

/** Slug-Werte, unter denen die Startseite in der DB liegen kann. */
function homeCandidates(): string[] {
  return ['startseite', 'home', 'index', '']
}

export async function getPage(
  rawSlug: string | null | undefined,
  opts: { draft?: boolean } = {},
): Promise<Page | null> {
  const payload = await getPayloadClient()
  const slug = normalizeSlug(rawSlug)
  const candidates = slug === HOME_SLUG ? homeCandidates() : [slug]

  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { in: candidates } },
    depth: DEPTH,
    limit: 1,
    pagination: false,
    draft: opts.draft ?? false,
    overrideAccess: true,
  })
  return (docs[0] as Page | undefined) ?? null
}

/** Alle Seiten (ohne Bloecke) – fuer sitemap, generateStaticParams, Mega-Menue, Footer. */
export async function getAllPages() {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    depth: 0,
    limit: 500,
    pagination: false,
    sort: 'slug',
    select: { title: true, slug: true, parentPath: true, updatedAt: true, seo: true },
  })
  return docs as Page[]
}

export async function getAllPageSlugs(): Promise<string[]> {
  const docs = await getAllPages()
  return docs.map((d) => normalizeSlug(d.slug))
}
