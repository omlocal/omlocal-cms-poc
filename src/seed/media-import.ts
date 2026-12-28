/* eslint-disable no-console */
/**
 * Bilder aus den Bloecken (externalUrl auf omlocal.de) nach PAYLOAD MEDIA holen.
 *
 * Warum: die 14 Branchen-Kacheln (und alle anderen Raster-Bilder) liefen ueber imgproxy,
 * der die Quelle omlocal.de parallel abrief -> Origin drosselt -> 422 "Source response is
 * incomplete" / 500, naturalWidth=0 (siehe _context/parity/perf-assets.md). Dauerhafte
 * Loesung: Bilder einmal in die Media-Collection, Bloecke zeigen auf die Media-Relation,
 * next/image liefert same-origin unter /api/media/file/... aus.
 *
 * Quellen (in dieser Reihenfolge, alles sequenziell/gedrosselt):
 *   1. data/media/<datei>            = lokaler Cache (committet) -> kein Netz noetig
 *   2. https://omlocal.de/wp-content/uploads/<datei>  (max 2 parallel, Pause, Retry+Backoff)
 *   3. ../omlocal-operativ/website/media/files/<datei> = lokaler WP-Mediathek-Spiegel
 *
 * Dateiname = Originalname ohne WP-Groessensuffix (`gastro-768x597.png` -> `gastro.png`),
 * damit die 768er/1024er-Varianten derselben Quelle EIN Media-Doc sind. Idempotent ueber
 * `filename`: existiert schon ein Media-Doc mit diesem Namen, wird er wiederverwendet.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const PROJECT = process.cwd()

export const SOURCE_ORIGIN = (process.env.MEDIA_SOURCE_ORIGIN || 'https://omlocal.de').replace(/\/+$/, '')
/** Lokaler Cache der Quelldateien (im Repo, damit der Import auch offline/im Container laeuft). */
export const CACHE_DIR = process.env.MEDIA_CACHE_DIR || path.resolve(PROJECT, 'data', 'media')
/** Spiegel der WP-Mediathek (Originaldateien in voller Groesse). */
const MIRROR_DIRS = [
  process.env.MEDIA_MIRROR_DIR,
  path.resolve(PROJECT, 'data', 'media', 'mirror'),
  path.resolve(PROJECT, '..', 'omlocal-operativ', 'website', 'media', 'files'),
  '/app/omlocal-operativ/website/media/files',
].filter((p): p is string => Boolean(p))

const MAX_PARALLEL = 2
const PAUSE_MS = 120
const RETRIES = 3
const BACKOFF_MS = 800
const TIMEOUT_MS = 12_000
/** Nach 2 timeouts/conn-errors in Folge gilt der Origin als blockiert -> nur noch Cache/Spiegel. */
const BREAKER_THRESHOLD = 2

type MediaRef = number | string | { id: number | string } | null | undefined

export type ImageRef = { url: string; alt?: string }

export type ImportedMedia = {
  url: string
  filename: string
  status: 'created' | 'exists' | 'failed'
  source?: 'cache' | 'download' | 'mirror'
  mediaId?: number | string
  bytes?: number
  error?: string
}

// ---------------------------------------------------------------- URL -> Dateiname

export function urlBasename(url: string): string {
  try {
    const p = new URL(url, SOURCE_ORIGIN).pathname
    return decodeURIComponent(p.split('/').pop() || '')
  } catch {
    return (url.split('/').pop() || '').split('?')[0]
  }
}

/** WP-Groessensuffix entfernen: `gastro-768x597.png` -> `gastro.png`. */
export function stripSizeSuffix(name: string): string {
  return name.replace(/-\d+x\d+(\.[A-Za-z0-9]+)$/, '$1')
}

let mirrorIndex: Map<string, string> | null = null

/** Alle Spiegel-Dateien (Name -> absoluter Pfad), inkl. Suche ohne Groessensuffix. */
function getMirrorIndex(): Map<string, string> {
  if (mirrorIndex) return mirrorIndex
  const idx = new Map<string, string>()
  for (const dir of MIRROR_DIRS) {
    if (!fs.existsSync(dir)) continue
    for (const f of fs.readdirSync(dir)) {
      const full = path.join(dir, f)
      if (!fs.statSync(full).isFile()) continue
      if (!idx.has(f.toLowerCase())) idx.set(f.toLowerCase(), full)
      const base = stripSizeSuffix(f).toLowerCase()
      if (base !== f.toLowerCase() && !idx.has(base)) idx.set(base, full)
    }
  }
  mirrorIndex = idx
  return idx
}

/** Kanonischer Media-Dateiname fuer eine externe URL (Spiegel-Treffer > Suffix-Strip). */
export function canonicalFilename(url: string): string {
  const b = urlBasename(url)
  const idx = getMirrorIndex()
  const hit = idx.get(b.toLowerCase()) || idx.get(stripSizeSuffix(b).toLowerCase())
  return hit ? path.basename(hit) : stripSizeSuffix(b)
}

let altIndex: Map<string, string> | null = null

/** Alt-Texte aus dem Mediathek-Spiegel (manifest.json), Fallback wenn der Block keinen hat. */
function manifestAlt(filename: string): string | undefined {
  if (!altIndex) {
    altIndex = new Map()
    for (const dir of MIRROR_DIRS) {
      const mf = path.join(path.dirname(dir), 'manifest.json')
      if (!fs.existsSync(mf)) continue
      try {
        const j = JSON.parse(fs.readFileSync(mf, 'utf8')) as {
          medien?: { datei?: string; alt_text?: string }[]
        }
        for (const m of j.medien ?? []) {
          const name = path.basename(m.datei || '').toLowerCase()
          if (name && m.alt_text && !altIndex.has(name)) altIndex.set(name, m.alt_text)
        }
      } catch {
        /* Manifest optional */
      }
      break
    }
  }
  return altIndex.get(filename.toLowerCase())
}

// ---------------------------------------------------------------- Download (gedrosselt)

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

let consecutiveOriginFailures = 0
function originBlocked(): boolean {
  return consecutiveOriginFailures >= BREAKER_THRESHOLD
}

async function validateImage(file: string): Promise<{ width?: number; height?: number } | null> {
  try {
    const st = fs.statSync(file)
    if (!st.size) return null
    const meta = await sharp(file).metadata()
    if (!meta.format) return null
    return { width: meta.width, height: meta.height }
  } catch {
    return null
  }
}

/** Einzel-Download mit Retry + Backoff, sequenziell (Aufrufer begrenzt Parallelitaet). */
async function downloadToCache(url: string, dest: string): Promise<{ ok: boolean; reason?: string }> {
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: {
          // hoeflich/identifizierbar; der Origin blockt sonst parallele Bursts
          'user-agent': 'omlocal-cms-poc-media-import/1.0 (+https://omlocal.de)',
          accept: 'image/avif,image/webp,image/png,image/jpeg,image/svg+xml,*/*;q=0.5',
        },
      })
      if (!res.ok) {
        if (res.status === 404 || res.status === 410) return { ok: false, reason: `HTTP ${res.status}` }
        throw new Error(`HTTP ${res.status}`)
      }
      const buf = Buffer.from(await res.arrayBuffer())
      if (!buf.length) throw new Error('leere Antwort')
      const ct = (res.headers.get('content-type') || '').toLowerCase()
      if (ct.startsWith('text/html')) throw new Error(`HTML statt Bild (${ct})`)
      const tmp = `${dest}.part`
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      fs.writeFileSync(tmp, buf)
      if (!(await validateImage(tmp))) {
        fs.rmSync(tmp, { force: true })
        throw new Error('Bild nicht dekodierbar')
      }
      fs.renameSync(tmp, dest)
      consecutiveOriginFailures = 0
      return { ok: true }
    } catch (e) {
      const msg = (e as Error).name === 'TimeoutError' ? `timeout ${TIMEOUT_MS} ms` : ((e as Error).message || String(e))
      const connectLevel = /timeout|fetch failed|ECONN|EAI_AGAIN|socket/i.test(msg)
      if (connectLevel) consecutiveOriginFailures++
      if (attempt === RETRIES) return { ok: false, reason: msg }
      // Backoff nur bei echten Fehlern; bei blockiertem Origin nicht weiter warten
      if (connectLevel && originBlocked()) return { ok: false, reason: msg }
      await sleep(BACKOFF_MS * 2 ** (attempt - 1))
    }
  }
  return { ok: false, reason: 'unerreichbar' }
}

function copyFromMirror(url: string, dest: string): boolean {
  const idx = getMirrorIndex()
  const b = urlBasename(url)
  const src = idx.get(b.toLowerCase()) || idx.get(stripSizeSuffix(b).toLowerCase())
  if (!src) return false
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.copyFileSync(src, dest)
  return true
}

/** Quelldatei fuer eine URL in den Cache legen (Cache > Download > Spiegel). */
async function materializeSource(
  url: string,
  filename: string,
): Promise<{ ok: boolean; source?: 'cache' | 'download' | 'mirror'; path?: string; error?: string }> {
  const dest = path.join(CACHE_DIR, filename)
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
    return { ok: true, source: 'cache', path: dest }
  }
  if (!originBlocked()) {
    const dl = await downloadToCache(url, dest)
    if (dl.ok) {
      await sleep(PAUSE_MS)
      return { ok: true, source: 'download', path: dest }
    }
    if (dl.reason) lastDownloadError = dl.reason
  }
  if (copyFromMirror(url, dest)) return { ok: true, source: 'mirror', path: dest }
  return { ok: false, error: lastDownloadError || 'weder Download noch Spiegel-Treffer' }
}
let lastDownloadError = ''

// ---------------------------------------------------------------- Payload

async function findMediaByFilename(payload: any, filename: string): Promise<any | null> {
  const res = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    pagination: false,
  })
  return res.totalDocs > 0 ? res.docs[0] : null
}

/**
 * Serialisierung pro Dateiname: zwei parallele Worker, die 768er- und 1024er-Variante
 * derselben Quelle gleichzeitig hochladen, wuerden sonst zwei Docs anlegen (Payload
 * benennt die Datei dann in `-1`/`-2` um). Mit Lock bleibt es bei EINEM Media-Doc.
 */
const filenameLocks = new Map<string, Promise<unknown>>()
function withFilenameLock<T>(filename: string, fn: () => Promise<T>): Promise<T> {
  const prev = filenameLocks.get(filename) ?? Promise.resolve()
  const run = prev.then(fn, fn)
  filenameLocks.set(
    filename,
    run.then(
      () => undefined,
      () => undefined,
    ),
  )
  return run
}

/** Media-Doc sicherstellen (idempotent ueber filename). */
export async function ensureMediaDoc(
  payload: any,
  url: string,
  alt?: string,
): Promise<ImportedMedia> {
  const filename = canonicalFilename(url)
  return withFilenameLock(filename, () => ensureMediaDocLocked(payload, url, filename, alt))
}

async function ensureMediaDocLocked(
  payload: any,
  url: string,
  filename: string,
  alt?: string,
): Promise<ImportedMedia> {
  try {
    const existing = await findMediaByFilename(payload, filename)
    if (existing) return { url, filename, status: 'exists', mediaId: existing.id }

    // Altbestand: Doc existiert schon unter anderem Dateinamen, aber gleicher Quell-URL
    // (z. B. Hero-Bild `..._v3-1024x619.png` aus dem ersten Import) -> wiederverwenden.
    const bySource = await payload.find({
      collection: 'media',
      where: { sourceUrl: { equals: url } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      pagination: false,
    })
    if (bySource.totalDocs > 0) {
      return { url, filename: bySource.docs[0].filename, status: 'exists', mediaId: bySource.docs[0].id }
    }

    const src = await materializeSource(url, filename)
    if (!src.ok || !src.path) return { url, filename, status: 'failed', error: src.error }

    const altText =
      (alt ?? '').trim() || manifestAlt(filename) || filename.replace(/\.[a-z0-9]+$/i, '')
    const doc = await payload.create({
      collection: 'media',
      data: { alt: altText, sourceUrl: url },
      filePath: src.path,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    return {
      url,
      filename,
      status: 'created',
      source: src.source,
      mediaId: doc.id,
      bytes: fs.statSync(src.path).size,
    }
  } catch (e) {
    return { url, filename, status: 'failed', error: (e as Error).message || String(e) }
  }
}

/** Alle URLs sequenziell (max MAX_PARALLEL) importieren; liefert url -> mediaId. */
export async function importMediaForUrls(
  payload: any,
  refs: ImageRef[],
): Promise<{ map: Map<string, number | string>; results: ImportedMedia[] }> {
  const byUrl = new Map<string, ImageRef>()
  for (const r of refs) {
    const url = (r.url || '').trim()
    if (!url || !/^https?:\/\//i.test(url)) continue
    const prev = byUrl.get(url)
    if (!prev || (!prev.alt && r.alt)) byUrl.set(url, { url, alt: r.alt })
  }
  const queue = [...byUrl.values()]
  const results: ImportedMedia[] = []
  let cursor = 0
  async function worker() {
    while (cursor < queue.length) {
      const ref = queue[cursor++]
      const res = await ensureMediaDoc(payload, ref.url, ref.alt)
      results.push(res)
      if (res.status === 'created') {
        console.log(`NEU  media/${res.mediaId}  ${res.filename}  (${res.source}, ${res.bytes} B)`)
      } else if (res.status === 'failed') {
        console.error(`ERR  ${res.filename}  ${res.error}`)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(MAX_PARALLEL, queue.length) }, () => worker()))
  const map = new Map<string, number | string>()
  for (const r of results) if (r.mediaId !== undefined) map.set(r.url, r.mediaId)
  return { map, results }
}

// ---------------------------------------------------------------- Bloecke

/**
 * Alle Bild-URLs, die Bloecke extern referenzieren (Reihenfolge = Renderer-Prioritaet):
 * image.externalUrl, hero.imageExternalUrl, testimonial.avatarExternalUrl sowie
 * logoStrip.logos[].externalUrl (ref1..ref6, CA_logo; seit dem Nachimport auch als
 * Media, damit die Logo-Leiste nicht mehr ueber imgproxy laeuft).
 */
export function collectBlockImageRefs(blocks: any[]): ImageRef[] {
  const out: ImageRef[] = []
  for (const b of blocks ?? []) {
    if (!b || typeof b !== 'object') continue
    if (b.blockType === 'image' && typeof b.externalUrl === 'string' && b.externalUrl) {
      out.push({ url: b.externalUrl, alt: b.alt })
    }
    if (b.blockType === 'hero' && typeof b.imageExternalUrl === 'string' && b.imageExternalUrl) {
      out.push({ url: b.imageExternalUrl, alt: b.imageAlt })
    }
    if (b.blockType === 'testimonial' && typeof b.avatarExternalUrl === 'string' && b.avatarExternalUrl) {
      out.push({ url: b.avatarExternalUrl })
    }
    if (b.blockType === 'logoStrip') {
      for (const l of b.logos ?? []) {
        if (l && typeof l.externalUrl === 'string' && l.externalUrl) {
          out.push({ url: l.externalUrl, alt: l.alt })
        }
      }
    }
  }
  return out
}

function isSet(v: MediaRef): boolean {
  return typeof v === 'object' ? v !== null && (v as any).id !== undefined : v !== null && v !== undefined
}

/**
 * Media-Relation in die Bloecke schreiben. externalUrl/imageExternalUrl bleiben als
 * Fallback stehen (Renderer nimmt Media, wenn vorhanden).
 */
export function applyBlockMedia(
  blocks: any[],
  map: Map<string, number | string>,
): {
  imageBlocks: number
  converted: number
  heroConverted: number
  avatarConverted: number
  logoConverted: number
} {
  let imageBlocks = 0
  let converted = 0
  let heroConverted = 0
  let avatarConverted = 0
  let logoConverted = 0
  for (const b of blocks ?? []) {
    if (!b || typeof b !== 'object') continue
    if (b.blockType === 'image') {
      imageBlocks++
      const id = typeof b.externalUrl === 'string' ? map.get(b.externalUrl) : undefined
      if (id !== undefined && !isSet(b.image)) {
        b.image = id
        converted++
      }
    } else if (b.blockType === 'hero') {
      const id = typeof b.imageExternalUrl === 'string' ? map.get(b.imageExternalUrl) : undefined
      if (id !== undefined && !isSet(b.image)) {
        b.image = id
        heroConverted++
      }
    } else if (b.blockType === 'testimonial') {
      const id = typeof b.avatarExternalUrl === 'string' ? map.get(b.avatarExternalUrl) : undefined
      if (id !== undefined && !isSet(b.avatar)) {
        b.avatar = id
        avatarConverted++
      }
    } else if (b.blockType === 'logoStrip') {
      for (const l of b.logos ?? []) {
        if (!l || typeof l !== 'object') continue
        const id = typeof l.externalUrl === 'string' ? map.get(l.externalUrl) : undefined
        if (id !== undefined && !isSet(l.media)) {
          l.media = id
          logoConverted++
        }
      }
    }
  }
  return { imageBlocks, converted, heroConverted, avatarConverted, logoConverted }
}

/**
 * Importer mit URL->Media-Cache (fuer import-all.ts: pro Seite apply() aufrufen,
 * jede URL wird nur einmal geprueft/hochgeladen).
 */
export function createMediaImporter(payload: any) {
  const map = new Map<string, number | string>()
  const results: ImportedMedia[] = []
  const stats = {
    imageBlocks: 0,
    converted: 0,
    heroConverted: 0,
    avatarConverted: 0,
    logoConverted: 0,
  }

  async function apply(blocks: any[]) {
    const refs = collectBlockImageRefs(blocks)
    const todo = refs.filter((r) => !map.has(r.url))
    if (todo.length) {
      // bekannte Docs sofort aufloesen (idempotent), dann importieren
      const res = await importMediaForUrls(payload, todo)
      for (const [k, v] of res.map) map.set(k, v)
      results.push(...res.results)
    }
    const r = applyBlockMedia(blocks, map)
    stats.imageBlocks += r.imageBlocks
    stats.converted += r.converted
    stats.heroConverted += r.heroConverted
    stats.avatarConverted += r.avatarConverted
    stats.logoConverted += r.logoConverted
    return r
  }

  return { apply, map, results, stats }
}
