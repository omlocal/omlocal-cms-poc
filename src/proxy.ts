import { NextResponse, type NextRequest } from 'next/server'
import { canonicalizePath } from '@/lib/routing/canonical'
import { getActiveRedirects, normalizeFrom } from '@/lib/routing/redirects'
import { isKnownPath } from '@/lib/seo/knownPath'

/**
 * Next 16: Datei heisst proxy.ts (nicht middleware.ts), Node-Runtime.
 * Zustaendig: Pfad-Kanonisierung (Case, //, /startseite, Slash-Form) und
 * Redirect-/410-Tabelle aus der Payload-Collection `redirects`.
 * http->https, www->apex, HSTS und der 301-Trailing-Slash liegen in Traefik.
 */
const SKIP = /^\/(api|admin|_next|preview|preview-exit)(\/|$)/

function gone(): NextResponse {
  const html = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Seite dauerhaft entfernt – OMlocal!</title>
<style>body{margin:0;font-family:"Hanken Grotesk",system-ui,sans-serif;color:#292929;background:#fff}
main{max-width:720px;margin:0 auto;padding:80px 20px}h1{font-size:40px;line-height:1.2;font-weight:600;margin:0 0 20px}
p{font-size:20px;margin:0 0 24px}a{display:inline-block;padding:15px 30px;border-radius:50px;background:#E50812;color:#fff;text-decoration:none;font-size:20px;font-weight:500}
a:hover{background:#292929}</style></head>
<body><main><h1>Diese Seite wurde dauerhaft entfernt.</h1>
<p>Der Inhalt ist nicht mehr verfuegbar (HTTP 410).</p>
<a href="/">Zur Startseite</a></main></body></html>`
  return new NextResponse(html, {
    status: 410,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'x-robots-tag': 'noindex',
      'cache-control': 'public, max-age=3600',
    },
  })
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (SKIP.test(pathname)) return NextResponse.next()

  // 1) Pfad-Kanonisierung
  const canonical = canonicalizePath(pathname)
  if (canonical.kind === 'gone') return gone()
  if (canonical.kind === 'redirect') {
    // Location manuell setzen: NextResponse.redirect entfernt bei trailingSlash:true
    // den Slash wieder aus dem Location-Header (waere eine Redirect-Schleife).
    const target = new URL(`${canonical.to}${request.nextUrl.search}`, request.nextUrl.origin).toString()
    // Pfad-Kanonisierung (Slash, Case, //, /startseite) = 301 laut redirects.md §4/§7.
    // Nicht-GET/HEAD behalten 308, damit Methode/Body erhalten bleiben.
    const method = request.method.toUpperCase()
    const status = method === 'GET' || method === 'HEAD' ? 301 : 308
    return new Response(null, { status, headers: { location: target } })
  }

  // 2) Redirect-Tabelle (301/302/410) aus Payload
  try {
    const map = await getActiveRedirects()
    const hit = map.get(normalizeFrom(pathname))
    if (hit) {
      if (hit.status === 410) return gone()
      const status = hit.status === 302 ? 302 : 301
      const location = hit.to.startsWith('http')
        ? hit.to
        : new URL(`${hit.to}${request.nextUrl.search}`, request.nextUrl.origin).toString()
      return new Response(null, { status, headers: { location } })
    }
  } catch (err) {
    // DB nicht erreichbar -> Seite rendert normal (404/200), kein 500 im Proxy
    console.error('[proxy] redirects lookup failed', err)
  }

  // 3) Unbekannter Seitenpfad -> 404 mit Inhalt.
  //    Next 16 rendert notFound() aus der Catch-all-Route nur als leere Fehler-Shell
  //    (0 sichtbare Zeichen, 0 Links; auch not-found.tsx/global-not-found aendern das nicht).
  //    Darum: unbekannte Pfade auf /404/ rewriten und Status 404 setzen - die Adresszeile
  //    bleibt die angefragte URL, das Dokument ist die volle Seite mit Menue + Footer.
  if (!pathname.startsWith('/404') && pathname !== '/' && pathname !== '') {
    try {
      if (!(await isKnownPath(pathname))) {
        return NextResponse.rewrite(new URL('/404/', request.url), { status: 404 })
      }
    } catch (err) {
      // DB nicht erreichbar -> normal weiter, Seite rendert 404 (Shell) statt 500
      console.error('[proxy] known-path lookup failed', err)
    }
  }

  // 4) Query-Strings: der POC rendert sie als Startseite (200) - das Original hat dort
  //    eine echte Suche (/?s=test, noindex) bzw. 404 (/?p=1, /?page_id=2).
  //    Die Suche fehlt im POC, darum hier mindestens X-Robots-Tag: noindex, damit
  //    kein Query-Soft-200 als eigenstaendige Seite indexiert wird.
  if (request.nextUrl.search) {
    const res = NextResponse.next()
    res.headers.set('X-Robots-Tag', 'noindex')
    return res
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Statische Dateien ausnehmen; wp-*.xml (z. B. /wp-sitemap.xml) und Schriftarten
    // (woff/woff2/ttf) durchlassen, damit WordPress-410 und Header-Regeln greifen.
    '/((?!_next/static|_next/image|favicon.ico|(?!wp-).*\\.(?:svg|png|jpg|jpeg|webp|avif|ico|woff|woff2|ttf|txt|xml)$).*)',
  ],
}
