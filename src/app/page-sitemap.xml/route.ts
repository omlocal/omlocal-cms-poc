import { pageSitemapXml } from '@/lib/seo/sitemapXml'

/** Original-Pfad aus der Yoast-Sitemap (200, text/xml) - liefert dieselben 41 URLs wie /sitemap.xml. */
export const revalidate = 3600

export async function GET(): Promise<Response> {
  return new Response(await pageSitemapXml(), {
    status: 200,
    headers: {
      'content-type': 'text/xml; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
