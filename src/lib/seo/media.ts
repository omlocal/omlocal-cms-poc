import type { Media } from '@/payload-types'

type Size = 'thumbnail' | 'card' | 'hero' | 'original'

/**
 * Payload-Upload -> relative URL ('/api/media/file/<name>').
 * Payload liefert je nach serverURL absolute URLs (http://localhost:3000/api/media/...);
 * die werden auf den Pfad reduziert, damit next/image (localPatterns) same-origin bleibt
 * und og:image ueber metadataBase auf https://omlocal.de zeigt.
 */
export function mediaUrl(m: Media | number | null | undefined, opts: { size?: Size } = {}): string | null {
  if (!m || typeof m === 'number') return null
  const size = opts.size ?? 'original'
  const url = size === 'original' ? m.url : (m.sizes?.[size]?.url ?? m.url)
  if (!url) return null
  if (/^https?:\/\//i.test(url)) {
    try {
      const u = new URL(url)
      if (u.pathname.startsWith('/api/media/')) return `${u.pathname}${u.search}`
    } catch {
      return null
    }
    return url
  }
  return url
}
