import Link from 'next/link'
import type { Footer as FooterGlobal } from '@/payload-types'
import { resolveLogo } from './logo'
import s from './Footer.module.css'

/**
 * Spaltenkoepfe sind im Original KEINE Ueberschriften, sondern Links
 * (<p class="elementor-heading-title"><a href="/features/">Features</a></p>).
 * Ziel aus dem Label abgeleitet (Features -> /features/, Use cases -> /use-cases/,
 * Services -> /services/).
 */
function headingHref(label: string): string {
  return `/${label.trim().toLowerCase().replace(/\s+/g, '-')}/`
}

/**
 * Footer (frontend-spec §3): #292929, Logo 222 px | CTA rechts, Link-Spalten
 * (4. Spalte ohne Ueberschrift mit 30-px-Spacer), Bottom-Bar mit Credit,
 * Rechtslinks und Cookie-Button (Borlabs-Hook: data-consent-open).
 */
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
              {ctaLabel}
            </Link>
          </div>
        </div>

        <div className={s.cols}>
          {columns.map((col, i) => (
            <div key={col.id ?? i}>
              {col.heading?.trim() ? (
                <p className={s.colHeading}>
                  <Link href={headingHref(col.heading)} className={s.colHeadingLink}>
                    {col.heading}
                  </Link>
                </p>
              ) : (
                <div className={s.spacer} aria-hidden="true" />
              )}
              <ul className={s.links}>
                {(col.links ?? []).map((l) => (
                  <li key={l.id ?? l.url}>
                    <Link href={l.url} className={s.link}>
                      <span className={s.bullet} aria-hidden="true">
                        ›
                      </span>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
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
                <Link href={l.url} className={s.link}>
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
