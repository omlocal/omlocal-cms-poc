import Link from 'next/link'
import type { Footer as FooterGlobal } from '@/payload-types'
import { resolveLogo } from './logo'
import { AngleRightIcon, CalendarCheckIcon, featureIconClass } from './navIcons'
import s from './Footer.module.css'

/**
 * Footer (frontend-spec §3) — Paritaet zum Original (siehe _context/parity/footer.md):
 * #292929, Logo 222 px | CTA 328x60 rechts mit Kalender-Icon, 4 Link-Spalten
 * (Ueberschriften sind Links auf /features/, /use-cases/, /services/; 4. Spalte
 * ohne Ueberschrift, bündig zur ersten Link-Zeile), keine Trennlinie ueber der
 * Bottom-Bar, Legal 18 px links, Cookie-Button 172x45 unten links.
 * Marker: Spalte 1 icomoon-Icons (7), Spalten 2-4 angle-right-SVG (8x14).
 *
 * Spaltenkoepfe sind im Original KEINE Ueberschriften, sondern Links
 * (<p class="elementor-heading-title"><a href="/features/">Features</a></p>).
 * Ziel aus dem Label abgeleitet (Features -> /features/, Use cases -> /use-cases/,
 * Services -> /services/) — fix/kopf, Footer 0 H2.
 */
const HEADING_URLS: Record<string, string> = {
  features: '/features/',
  'use cases': '/use-cases/',
  services: '/services/',
}

function headingUrl(heading: string): string | null {
  return HEADING_URLS[heading.trim().toLowerCase()] ?? null
}

export function Footer({ footer }: { footer: FooterGlobal }) {
  const logo = resolveLogo(footer, 444, 'OMlocal!')
  const columns = footer.columns ?? []
  const ctaLabel = footer.ctaLabel?.trim() || 'Jetzt Demo-Termin buchen'
  const ctaUrl = footer.ctaUrl?.trim() || '/terminbuchen/'
  const legalLinks = footer.legalLinks ?? []
  const creditLabel = footer.creditLabel?.trim() || 'Mit ♥ im Pott fabriziert'
  const creditUrl = footer.creditUrl?.trim() || '/ueber-uns/'
  const cookieLabel = footer.cookieLabel?.trim() || 'Cookie Einstellungen'
  // Cookie-Button: im Original oeffnet er den Borlabs-Dialog (Hook `data-consent-open`).
  // Der POC hat (noch) keinen Consent-Manager - ohne Handler waere der Button tot
  // (Klick bewirkt nichts, kein Dialog, kein DOM-Element). Er wird deshalb nur
  // gerendert, wenn ein CMP konfiguriert ist (NEXT_PUBLIC_CONSENT_MANAGER=1); dann
  // haengt er wie im Original am Borlabs-Hook. Siehe
  // _context/parity/fix-formulare-optik.md (Abschnitt Cookie-Button).
  const hasConsentManager = process.env.NEXT_PUBLIC_CONSENT_MANAGER === '1'

  return (
    <footer className={s.footer} data-site-footer>
      <div className={s.inner}>
        <div className={s.top}>
          <Link href="/" className={s.logoLink} aria-label="OMlocal! Startseite">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo.src}
                alt={logo.alt}
                width={logo.width}
                height={logo.height}
                className={s.logoImg}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span className={s.logoText}>OMlocal!</span>
            )}
          </Link>
          <div className={s.ctaWrap}>
            <Link href={ctaUrl} className={s.cta}>
              <CalendarCheckIcon className={s.ctaIcon} />
              <span>{ctaLabel}</span>
            </Link>
          </div>
        </div>

        <div className={s.cols}>
          {columns.map((col, i) => {
            const heading = col.heading?.trim() ?? ''
            const href = heading ? headingUrl(heading) : null
            return (
              <div key={col.id ?? i}>
                {heading ? (
                  // Kein <h2>: Original rendert die Spaltenkoepfe als <p><a> (fix/kopf)
                  href ? (
                    <p className={s.colHeading}>
                      <Link href={href}>{heading}</Link>
                    </p>
                  ) : (
                    <p className={s.colHeading}>{heading}</p>
                  )
                ) : (
                  <div className={s.spacer} aria-hidden="true" />
                )}
                <ul className={s.links}>
                  {(col.links ?? []).map((l) => {
                    const iconCls = featureIconClass(l.url)
                    return (
                      <li key={l.id ?? l.url}>
                        <Link href={l.url} className={s.link}>
                          {iconCls ? (
                            <i className={`icon ${iconCls} ${s.markerFont}`} aria-hidden="true" />
                          ) : (
                            <AngleRightIcon className={s.markerSvg} />
                          )}
                          <span className={s.linkLabel}>{l.label}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      </div>

      <div className={s.bottom}>
        <div className={s.bottomInner}>
          <ul className={s.legal}>
            <li>
              <Link href={creditUrl} className={`${s.link} ${s.creditLink}`}>
                {creditLabel.split('♥').map((part, idx, arr) => (
                  <span key={idx}>
                    {part}
                    {idx < arr.length - 1 ? (
                      <span className={s.heart} aria-hidden="true">
                        ♥
                      </span>
                    ) : null}
                  </span>
                ))}
              </Link>
            </li>
            {legalLinks.map((l) => (
              <li key={l.id ?? l.url}>
                <Link href={l.url} className={`${s.link} ${s.legalLink}`}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          {hasConsentManager ? (
            <button type="button" className={s.cookie} data-consent-open>
              {cookieLabel}
            </button>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
