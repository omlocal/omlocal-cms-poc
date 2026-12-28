'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import s from './Header.module.css'

export type NavChild = { label: string; url: string }
export type NavItem = { label: string; url: string; children: NavChild[] }

type Props = {
  logoSrc: string | null
  logoWidth: number
  logoHeight?: number
  logoAlt: string
  nav: NavItem[]
  ctaLabel: string
  ctaUrl: string
}

const norm = (p: string) => (p.endsWith('/') ? p : `${p}/`)

/**
 * Header-Client-Insel: Sticky-Schatten, Mega-Panel (Klick, aria-expanded),
 * mobiles Slide-Out (<=1024 px). Menue-Inhalte kommen serialisierbar vom Server.
 */
export function SiteHeader({ logoSrc, logoWidth, logoHeight, logoAlt, nav, ctaLabel, ctaUrl }: Props) {
  const pathname = usePathname()
  const [stuck, setStuck] = useState(false)
  const [mobileStuck, setMobileStuck] = useState(false)
  const [openIdx, setOpenIdx] = useState<number | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerSub, setDrawerSub] = useState<number | null>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setStuck(y > 1)
      // Mobil (<=1024): der Header scrollt weg; sobald er oben raus ist, erscheint
      // eine separate feste rote Leiste (Original .ctheadbgcolor, 100 px, z 99).
      const h = headerRef.current?.offsetHeight ?? 100
      setMobileStuck(y > h - 1)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenIdx(null)
        setDrawerOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenIdx(null)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const close = useCallback(() => {
    setOpenIdx(null)
    setDrawerOpen(false)
  }, [])

  const currentPath = norm(pathname || '/')

  return (
    <>
    <header
      ref={headerRef}
      className={`${s.header} ${stuck ? s.stuck : ''}`}
      data-site-header
      data-stuck={stuck ? 'true' : 'false'}
    >
      <div className={s.inner}>
        <Link href="/" className={s.logo} aria-label="OMlocal! Startseite" onClick={close}>
          {logoSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoSrc}
              alt={logoAlt}
              width={logoWidth}
              height={logoHeight ?? 45}
              className={s.logoImg}
              style={{ ['--logo-w' as string]: `${logoWidth}px` }}
            />
          ) : (
            <span className={s.logoText}>
              OM<em>local!</em>
            </span>
          )}
        </Link>

        <nav className={s.nav} aria-label="Hauptnavigation" ref={navRef}>
          <ul className={s.list}>
            {nav.map((item, i) => {
              const isActive = currentPath === norm(item.url)
              const hasChildren = item.children.length > 0
              const open = openIdx === i
              const panelId = `mega-${i}`
              return (
                <li
                  key={`${item.label}-${i}`}
                  className={s.item}
                  onMouseLeave={() => (open ? setOpenIdx(null) : undefined)}
                >
                  {hasChildren ? (
                    <>
                      <button
                        type="button"
                        className={`${s.trigger} ${open ? s.triggerOpen : ''}`}
                        aria-expanded={open}
                        aria-controls={panelId}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => setOpenIdx(open ? null : i)}
                      >
                        {item.label}
                        <span className={s.chevron} aria-hidden="true" />
                      </button>
                      <div id={panelId} className={s.panel} hidden={!open}>
                        <Link href={item.url} className={s.panelHead} onClick={close}>
                          {item.label}
                        </Link>
                        <ul className={s.panelGrid}>
                          {item.children.map((c) => (
                            <li key={c.url}>
                              <Link href={c.url} className={s.panelLink} onClick={close}>
                                {c.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  ) : (
                    <Link
                      href={item.url}
                      className={s.link}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={close}
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              )
            })}
            <li className={s.ctaItem}>
              <Link
                href={ctaUrl}
                className={currentPath === norm(ctaUrl) ? s.ctaActive : s.cta}
                onClick={close}
              >
                {ctaLabel}
              </Link>
            </li>
          </ul>
        </nav>

        <button
          type="button"
          className={s.burger}
          aria-expanded={drawerOpen}
          aria-controls="mobile-nav"
          onClick={() => setDrawerOpen((v) => !v)}
        >
          <span className={s.burgerIcon} aria-hidden="true" />
          {drawerOpen ? 'Schließen' : 'Menü'}
        </button>
      </div>

      {drawerOpen ? (
        <>
          <div className={s.overlay} onClick={close} aria-hidden="true" />
          <div id="mobile-nav" className={s.drawer}>
            <div className={s.drawerHead}>
              <span className={s.drawerTitle}>Menü</span>
              <button type="button" className={s.drawerClose} onClick={close}>
                Schließen
              </button>
            </div>
            <ul className={s.drawerList}>
              {nav.map((item, i) => {
                const hasChildren = item.children.length > 0
                const openSub = drawerSub === i
                return (
                  <li key={`m-${item.label}-${i}`}>
                    {hasChildren ? (
                      <>
                        <button
                          type="button"
                          className={s.drawerTrigger}
                          aria-expanded={openSub}
                          aria-controls={`mega-m-${i}`}
                          onClick={() => setDrawerSub(openSub ? null : i)}
                        >
                          {item.label}
                        </button>
                        <ul id={`mega-m-${i}`} className={s.drawerSub} hidden={!openSub}>
                          <li>
                            <Link href={item.url} onClick={close}>
                              Alle {item.label}
                            </Link>
                          </li>
                          {item.children.map((c) => (
                            <li key={c.url}>
                              <Link href={c.url} onClick={close}>
                                {c.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <Link href={item.url} className={s.drawerLink} onClick={close}>
                        {item.label}
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
            <Link href={ctaUrl} className={s.drawerCta} onClick={close}>
              {ctaLabel}
            </Link>
          </div>
        </>
      ) : null}
    </header>
    {mobileStuck ? (
      <div className={s.mobileBar} data-mobile-bar>
        <div className={s.inner}>
          <Link href="/" className={s.logo} aria-label="OMlocal! Startseite" onClick={close}>
            {logoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoSrc}
                alt={logoAlt}
                width={logoWidth}
                height={logoHeight ?? 45}
                className={s.logoImg}
                style={{ ['--logo-w' as string]: `${logoWidth}px` }}
              />
            ) : (
              <span className={s.logoText}>
                OM<em>local!</em>
              </span>
            )}
          </Link>
          <button
            type="button"
            className={s.burger}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav"
            onClick={() => setDrawerOpen((v) => !v)}
          >
            <span className={s.burgerIcon} aria-hidden="true" />
            {drawerOpen ? 'Schließen' : 'Menü'}
          </button>
        </div>
      </div>
    ) : null}
    </>
  )
}
