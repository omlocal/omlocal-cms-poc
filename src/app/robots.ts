import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/api/media/'],
        disallow: ['/admin', '/api/', '/preview', '/preview-exit'],
      },
    ],
    sitemap: 'https://omlocal.de/sitemap.xml',
    host: 'https://omlocal.de',
  }
}
