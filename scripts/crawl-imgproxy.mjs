/**
 * Gegenprobe: alle Routen aus sitemap.xml abrufen und im gelieferten HTML bzw.
 * in den <img>-Attributen zaehlen, wie viele Bilder noch ueber imgproxy laufen.
 * Aufruf: node scripts/crawl-imgproxy.mjs http://127.0.0.1:3233
 */
const BASE = (process.argv[2] || 'http://127.0.0.1:3233').replace(/\/$/, '')
const sm = await (await fetch(`${BASE}/sitemap.xml`)).text()
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, ''))
const rows = []
let totalImgs = 0
let totalProxy = 0
const proxySrcs = new Set()
for (const path of locs) {
  const res = await fetch(`${BASE}${path}`)
  const html = await res.text()
  const srcs = [...html.matchAll(/<img\b[^>]*?(?:src|srcSet|srcset)="([^"]*)"/g)].map((m) => m[1])
  const imgs = (html.match(/<img\b/g) || []).length
  const proxy = srcs.filter((s) => s.includes('coolify-host-0.omx.services'))
  for (const s of proxy) proxySrcs.add(s)
  totalImgs += imgs
  totalProxy += proxy.length
  rows.push({ path, status: res.status, imgs, imgproxyAttrs: proxy.length })
}
console.log(JSON.stringify({ routes: locs.length, totalImgs, totalProxyAttrs: totalProxy, proxySrcs: [...proxySrcs], rows }, null, 2))
