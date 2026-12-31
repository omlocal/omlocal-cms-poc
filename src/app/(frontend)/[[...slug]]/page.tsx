import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Blocks } from '@/components/blocks/BlockRenderer'
import type { ImageBlockT } from '@/components/blocks/types'
import { groupBlocks } from '@/components/blocks/groupBlocks'
import { planHasH1, planHeadings } from '@/components/blocks/planHeadings'
import { FormSection } from '@/components/forms/FormSection'
import { getAllPageSlugs, getPage, normalizeSlug } from '@/lib/cms/getPage'
import { getSettings } from '@/lib/cms/getGlobals'
import { imgproxyEnabled, setImgproxyAvailable } from '@/lib/images'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { buildJsonLd, jsonLdScript } from '@/lib/seo/jsonLd'
import { pathFromSlug, sectionOf } from '@/lib/routing/slug'

type Params = { params: Promise<{ slug?: string[] }> }

export const revalidate = 3600
// dynamicParams bleibt bewusst true (Default): neue CMS-Seiten muessen ohne Rebuild
// erscheinen. Unbekannte Pfade faengt der Proxy ab (Rewrite auf /404/ mit Status 404).

const FORM_SLUGS = new Set(['kontakt', 'terminbuchen'])

export async function generateStaticParams() {
  const slugs = await getAllPageSlugs()
  return slugs.map((slug) => ({ slug: slug === '' ? [] : slug.split('/') }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug = [] } = await params
  const page = await getPage(slug.join('/'))
  // notFound() hier (statt nur im Seiten-Render) sorgt dafuer, dass Next die
  // not-found-Route rendert (global-not-found, volles Dokument, Status 404) statt
  // der leeren Fehler-Shell.
  if (!page) notFound()
  const settings = await getSettings()
  return buildMetadata(page, settings)
}

/** SEO-Titel ("Branchen - OMlocal!") -> reiner Seitentitel fuer den sr-only-H1. */
function cleanTitle(title: string): string {
  return title.replace(/\s*[-–|]?\s*OMlocal!.*$/i, '').trim() || title
}

export default async function Page({ params }: Params) {
  const { slug = [] } = await params
  const page = await getPage(slug.join('/'))
  if (!page) notFound()

  const pageSlug = normalizeSlug(page.slug)
  const isFormPage = FORM_SLUGS.has(pageSlug)

  // imgproxy-Erreichbarkeit (5-min-Data-Cache): nicht erreichbar -> Bilder fallen auf die
  // Original-URLs zurueck (src/lib/images.ts), Seite rendert trotzdem.
  setImgproxyAvailable(await imgproxyEnabled())

  // H1-Fallback: Seiten ganz ohne Hero/Heading (Loop-Hubs /branchen/, /features/, /services/,
  // /use-cases/) bekommen ein sr-only-h1 aus page.title, damit jede Seite genau eine H1 hat.
  // Die sichtbare H1 kommt sonst AUSSCHLIESSLICH aus dem hero-Block (ohne Hero: erster
  // h2-heading-Block) - siehe planHeadings().
  const blocks = page.blocks ?? []
  const plan = planHeadings(groupBlocks(blocks))
  const needsH1 = plan.h1Source === 'none' && !planHasH1(plan)

  // /terminbuchen/: Warteliste-H2 + Text stehen im Original im <20-Container und sind erst
  // nach Auswahl "Weniger als 20 Standorte" sichtbar. Sie wandern darum in die TerminChoice-Insel.
  let pageBlocks = blocks
  let wenigerIntro: ReactNode = null
  if (pageSlug === 'terminbuchen') {
    const wi = blocks.findIndex(
      (b) => b.blockType === 'heading' && (b.text ?? '').startsWith('Wir arbeiten an einer Lösung'),
    )
    if (wi >= 0) {
      wenigerIntro = <Blocks blocks={blocks.slice(wi)} allowH1Promotion={false} />
      pageBlocks = blocks.slice(0, wi)
    }
  }

  // /kontakt/: Portraet-Bild + h3 "Dein persoenlicher Ansprechpartner" stehen im Original
  // nicht als eigene Bloecke ueber dem Formular, sondern in der Ansprechpartner-Karte
  // rechts daneben -> aus der Blockliste ziehen und an die Formular-Insel geben.
  let ansprechpartner: { image?: ImageBlockT | null; caption?: string | null } | undefined
  if (pageSlug === 'kontakt') {
    const img = pageBlocks.find((b) => b.blockType === 'image')
    const cap = pageBlocks.find(
      (b) => b.blockType === 'heading' && (b.text ?? '').includes('Ansprechpartner'),
    )
    if (img) {
      ansprechpartner = {
        image: img as ImageBlockT,
        caption: cap && cap.blockType === 'heading' ? (cap.text ?? null) : null,
      }
      pageBlocks = pageBlocks.filter((b) => b !== img && b !== cap)
    }
  }

  return (
    <main
      id="hauptinhalt"
      data-page-type={sectionOf(pageSlug) ?? ''}
      data-page-slug={pageSlug}
    >
      {/* JSON-LD 1:1 wie im Original (SiteNavigationElement-Graph + BreadcrumbList,
          auf / WebSite+Organization, /kontakt/ ContactPage, /ueber-uns/ AboutPage) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(buildJsonLd(pathFromSlug(page.slug))) }}
      />
      {needsH1 ? <h1 className="sr-only">{cleanTitle(page.title)}</h1> : null}
      <Blocks
        blocks={pageBlocks}
        cardsCarousel={pageSlug === ''}
        accordionOpenFirst={
          // Original-Standardzustand je Seite (orig-jina 1440/390):
          // Use-Cases: Brand Management + Local Recruiting: erster Eintrag offen;
          // Customer Service, Filial-Marketing, News- und Angebotskommunikation: alle zu.
          // Features: /features/reputation-management/ startet ohne vorbelegt offenen Eintrag,
          // die uebrigen Feature-Seiten oeffnen Eintrag 1.
          ![
            'use-cases/customer-service',
            'use-cases/filial-marketing',
            'use-cases/news-angebotskommunikation',
            'features/reputation-management',
          ].includes(pageSlug)
        }
        framedCards={pageSlug === 'services'}
        textSection={pageSlug === 'services/implementierung'}
        labelAfterHero={isFormPage}
        startPage={pageSlug === ''}
      />
      {isFormPage ? (
        <FormSection
          variant={pageSlug === 'terminbuchen' ? 'terminbuchen' : 'kontakt'}
          wenigerIntro={wenigerIntro}
          ansprechpartner={ansprechpartner}
        />
      ) : null}
    </main>
  )
}
