import type { Header as HeaderGlobal } from '@/payload-types'
import { mediaUrl } from '@/lib/seo/media'
import { SiteHeader, type NavItem } from './SiteHeader'

/**
 * Header (frontend-spec §2): rotes Band, sticky, Logo 165 px, Nav rechts,
 * Kontakt-Pill. Mega-Panels kommen aus dem Global `header` (nav[].children,
 * befuellt aus website/nav-footer.json via npm run seed:globals).
 */
export function Header({ header }: { header: HeaderGlobal }) {
  const logo = header.logo && typeof header.logo === 'object' ? header.logo : null
  const logoSrc = mediaUrl(logo, { size: 'original' })

  const nav: NavItem[] = (header.nav ?? []).map((item) => ({
    label: item.label,
    url: item.url,
    children: (item.children ?? []).map((c) => ({ label: c.label, url: c.url })),
  }))

  return (
    <SiteHeader
      logoSrc={logoSrc}
      logoWidth={header.logoWidth ?? 165}
      logoAlt={logo?.alt || 'OMlocal! Logo'}
      nav={nav}
      ctaLabel={header.ctaLabel?.trim() || 'Kontakt'}
      ctaUrl={header.ctaUrl?.trim() || '/kontakt/'}
    />
  )
}
