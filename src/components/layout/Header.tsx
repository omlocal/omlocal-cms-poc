import type { Header as HeaderGlobal } from '@/payload-types'
import { resolveLogo } from './logo'
import { SiteHeader, type NavItem } from './SiteHeader'

/**
 * Header (frontend-spec §2): rotes Band, sticky, Logo 165 px, Nav rechts,
 * Kontakt-Pill. Mega-Panels kommen aus dem Global `header` (nav[].children,
 * befuellt aus website/nav-footer.json via npm run seed:globals).
 *
 * Logo: Media-Upload aus `header.logo`, sonst das weisse Bestands-SVG
 * (omlocal-logo-weisst.svg) ueber imgproxy -> <img> statt Text-Fallback.
 */
export function Header({ header }: { header: HeaderGlobal }) {
  const logoWidth = header.logoWidth ?? 165
  // Alt-Text 1:1 wie im Original (alle Seiten): "OMlocal! Logo weiß".
  const logo = resolveLogo(header, logoWidth * 2, 'OMlocal! Logo weiß')

  const nav: NavItem[] = (header.nav ?? []).map((item) => ({
    label: item.label,
    url: item.url,
    children: (item.children ?? []).map((c) => ({ label: c.label, url: c.url })),
  }))

  return (
    <SiteHeader
      logoSrc={logo?.src ?? null}
      logoWidth={logoWidth}
      logoHeight={logo ? Math.round((logoWidth * logo.height) / logo.width) : undefined}
      logoAlt={logo?.alt || 'OMlocal! Logo weiß'}
      nav={nav}
      ctaLabel={header.ctaLabel?.trim() || 'Kontakt'}
      ctaUrl={header.ctaUrl?.trim() || '/kontakt/'}
    />
  )
}
