import { unstable_cache } from 'next/cache'
import type { Page } from '@/payload-types'
import { HOME_ALIASES, HOME_SLUG } from '@/lib/routing/slug'
import { getPayloadClient } from './client'
import { TAGS, pageTag } from './tags'

const DEPTH = 2
/** Fallback-TTL der Datenschicht; On-Demand ueber Tags (src/hooks/revalidate.ts). */
const TTL = 3600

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

async function findPage(slug: string, draft: boolean): Promise<Page | null> {
  const payload = await getPayloadClient()
  const candidates = slug === HOME_SLUG ? homeCandidates() : [slug]

  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { in: candidates } },
    depth: DEPTH,
    limit: 1,
    pagination: false,
    draft,
    overrideAccess: true,
  })
  return (docs[0] as Page | undefined) ?? null
}

export async function getPage(
  rawSlug: string | null | undefined,
  opts: { draft?: boolean } = {},
): Promise<Page | null> {
  const slug = normalizeSlug(rawSlug)

  // Draft-Aufrufe (Preview) nie aus dem Cache: unstable_cache kapselt nur den
  // veroeffentlichten Stand, Drafts muessen pro Request frisch gelesen werden.
  if (opts.draft) return findPage(slug, true)

  // unstable_cache (Next 16.3.3: vorhanden, aber deprecated -> 'use cache' waere die
  // Zukunft; 'use cache' braucht cacheComponents, das hier nicht aktiv ist).
  // Tags: page:<slug> (Einzelseite) + pages (alle Seiten / Listen).
  const cached = unstable_cache(
    () => findPage(slug, false),
    ['cms:page', slug],
    { tags: [pageTag(slug), TAGS.pages], revalidate: TTL },
  )
  return cached()
}

async function findAllPages() {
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

/** Alle Seiten (ohne Bloecke) – fuer sitemap, generateStaticParams, Mega-Menue, Footer. */
export async function getAllPages() {
  const cached = unstable_cache(findAllPages, ['cms:pages-all'], {
    tags: [TAGS.pages, TAGS.sitemap],
    revalidate: TTL,
  })
  return cached()
}

export async function getAllPageSlugs(): Promise<string[]> {
  const docs = await getAllPages()
  return docs.map((d) => normalizeSlug(d.slug))
}
