/**
 * Payload-Hooks: On-Demand-Revalidation (frontend-routes.md §9.1).
 *
 * Laufen im Next-Prozess (Admin/REST/MCP) -> revalidateTag/revalidatePath wirken
 * sofort im Route-Handler-Kontext (Next 16 fuehrt pendingRevalidatedTags am Ende
 * des Route-Handlers aus, node_modules/next/dist/server/route-modules/app-route/module.js).
 *
 * Laufen sie in einem eigenen Prozess (npm run seed:all / seed:globals als tsx),
 * gibt es keinen Next-Request-Kontext; applyRevalidation faengt das ab und meldet
 * den Fehler nur. Ist REVALIDATE_URL (+ REVALIDATE_SECRET) gesetzt, geht der Aufruf
 * dann per HTTP an POST /api/revalidate.
 */
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'
import {
  revalidateGlobal,
  revalidateMedia,
  revalidatePageSlugs,
  revalidateRedirects,
  revalidateWithFallback,
} from '@/lib/cms/revalidate'
import { clearRedirectCache } from '@/lib/routing/redirects'

/** Bewusster Opt-out pro Aufruf: req.context.disableRevalidate = true (z. B. Massen-Import). */
function skip(req: { context?: Record<string, unknown> } | undefined): boolean {
  return req?.context?.disableRevalidate === true
}

export const revalidatePageAfterChange: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  req,
}) => {
  if (skip(req)) return doc
  const slugs = [doc?.slug, previousDoc?.slug].filter(
    (s): s is string => typeof s === 'string',
  )
  const outcome = await revalidateWithFallback(revalidatePageSlugs(slugs), { slugs })
  req?.payload?.logger?.info(
    `[revalidate] page ${operation ?? 'update'} slugs=${[...new Set(slugs)].join(',') || '-'} ok=${outcome.ok} tags=${outcome.tags.join(',')} paths=${outcome.paths.join(',')}`,
  )
  return doc
}

export const revalidatePageAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  if (skip(req)) return doc
  const slugs = [doc?.slug].filter((s): s is string => typeof s === 'string')
  const outcome = await revalidateWithFallback(revalidatePageSlugs(slugs), { slugs })
  req?.payload?.logger?.info(
    `[revalidate] page delete slug=${slugs.join(',') || '-'} ok=${outcome.ok}`,
  )
  return doc
}

export const revalidateMediaAfterChange: CollectionAfterChangeHook = async ({ doc, req }) => {
  const outcome = await revalidateWithFallback(revalidateMedia(), { tags: ['media', 'pages'] })
  req?.payload?.logger?.info(`[revalidate] media change ok=${outcome.ok}`)
  return doc
}

export const revalidateMediaAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const outcome = await revalidateWithFallback(revalidateMedia(), { tags: ['media', 'pages'] })
  req?.payload?.logger?.info(`[revalidate] media delete ok=${outcome.ok}`)
  return doc
}

export const revalidateRedirectAfterChange: CollectionAfterChangeHook = async ({ doc, req }) => {
  clearRedirectCache()
  const outcome = await revalidateWithFallback(revalidateRedirects(), { tags: ['redirects'] })
  req?.payload?.logger?.info(`[revalidate] redirect change ${doc?.from ?? '-'} ok=${outcome.ok}`)
  return doc
}

export const revalidateRedirectAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  clearRedirectCache()
  const outcome = await revalidateWithFallback(revalidateRedirects(), { tags: ['redirects'] })
  req?.payload?.logger?.info(`[revalidate] redirect delete ${doc?.from ?? '-'} ok=${outcome.ok}`)
  return doc
}

export const revalidateGlobalAfterChange: GlobalAfterChangeHook = async ({
  doc,
  global,
  req,
}) => {
  const slug = (global as { slug?: string } | undefined)?.slug ?? 'unknown'
  const outcome = await revalidateWithFallback(revalidateGlobal(slug), {
    tags: ['globals', `globals:${slug}`],
    paths: ['/', '/sitemap.xml'],
  })
  req?.payload?.logger?.info(`[revalidate] global ${slug} ok=${outcome.ok}`)
  return doc
}
