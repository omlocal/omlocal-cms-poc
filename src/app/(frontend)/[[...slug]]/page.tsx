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
import { sectionOf } from '@/lib/routing/slug'

type Params = { params: Promise<{ slug?: string[] }> }

export const revalidate = 3600
// false: unbekannte Pfade matchen die Route nicht -> global-not-found (vollstaendiges SSR-404,
// umgeht den Next-16-Fehlerpfad notFound() -> leere __next_error__-Schale). Neue Seiten brauchen Rebuild.
export const dynamicParams = false

const FORM_SLUGS = new Set(['kontakt', 'terminbuchen'])

export async function generateStaticParams() {
  const slugs = await getAllPageSlugs()
  return slugs.map((slug) => ({ slug: slug === '' ? [] : slug.split('/') }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug = [] } = await params
  const page = await getPage(slug.join('/'))
  if (!page) return {}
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
      {needsH1 ? <h1 className="sr-only">{cleanTitle(page.title)}</h1> : null}
      <Blocks blocks={pageBlocks} />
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
