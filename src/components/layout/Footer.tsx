import Link from 'next/link'
import type { Footer as FooterGlobal } from '@/payload-types'
import { ConsentOpenButton } from '@/components/consent/ConsentOpenButton'
import { resolveLogo } from './logo'
import s from './Footer.module.css'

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
  // Cookie-Button: oeffnet den Consent-Dialog (ConsentRoot, Borlabs-Parität).
  // Der fruehere Schalter NEXT_PUBLIC_CONSENT_MANAGER ist entfallen: die
  // Consent-Schicht ist jetzt immer da, der Button damit immer funktional.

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
                <h2 className={s.colHeading}>{col.heading}</h2>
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
          <ConsentOpenButton className={s.cookie} label={cookieLabel} />
        </div>
      </div>
    </footer>
  )
}
