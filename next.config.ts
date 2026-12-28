import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  experimental: {
    // 404 als vollstaendiges Dokument mit Layout/Inhalt (src/app/global-not-found.tsx).
    // Next 16 rendert not-found sonst als leere Fehler-Shell ohne sichtbaren Text.
    globalNotFound: true,
  },
  // Kanonische URLs enden auf "/" (alle 44 Soll-URLs, 41 Sitemap-URLs im Ist).
  trailingSlash: true,
  // Next darf keinen eigenen 308 schicken: der Slash-Redirect kommt aus Traefik (301)
  // bzw. aus src/proxy.ts (Pfad-Kanonisierung).
  skipTrailingSlashRedirect: true,
  // proxy.ts bekommt den Pfad roh (sonst normalisiert Next ihn vorher auf "/x/",
  // und ein 308 von Next landet als Selbst-Redirect "/x" -> "/x").
  skipProxyUrlNormalize: true,
  poweredByHeader: false,
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 420, 640, 768, 1024, 1280, 1440, 1920, 2048],
    imageSizes: [96, 160, 240, 360, 480],
  },
  async headers() {
    return [
      {
        // Nur die App-Seiten; /admin und /api nicht anfassen.
        source: '/:path((?!api|admin|next).*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
