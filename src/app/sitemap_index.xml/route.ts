import { sitemapIndexXml } from '@/lib/seo/sitemapXml'

/** Original-Sitemap-Index (Yoast): 200 mit einem Child page-sitemap.xml. */
export const revalidate = 3600

export async function GET(): Promise<Response> {
  return new Response(await sitemapIndexXml(), {
    status: 200,
    headers: {
      'content-type': 'text/xml; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
