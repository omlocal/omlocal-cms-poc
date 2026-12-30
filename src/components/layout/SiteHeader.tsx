'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import s from './Header.module.css'
import { AngleDownIcon, AngleRightIcon, featureIconClass } from './navIcons'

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
 *
 * Parity zum Original (siehe _context/parity/megamenue.md / mobilmenue.md):
 *  - Top-Level sind echte <a href> (Hub-Seite klickbar/teilbar); Links-Klick
 *    oeffnet das Panel (wie im Original: submenuEvent = click, kein Navigieren).
 *  - Panel 720 px, auf die Nav zentriert (Original x=502..1222 bei 1440),
 *    Oeffnen/Schliessen 0.5 s ease-in-out mit 0.1 s Delay.
 *  - Eintrag: Icon 50x50 (icomoon bzw. angle-right-SVG), Hover faerbt nur das
 *    Icon #E50812 -> #292929, keine Flaeche.
 *  - Mobil: Drawer #F7F7F7 ohne Schatten, Slide von links 0.5 s, kein Titel,
 *    Untermenue = Mega-Karte.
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
      // Original: Escape schliesst nur das Desktop-Panel, nicht den mobilen Drawer.
      if (e.key === 'Escape') setOpenIdx(null)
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

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false)
    setDrawerSub(null)
  }, [])

  const currentPath = norm(pathname || '/')

  const renderMegaEntries = (children: NavChild[]) => (
    <ul
      className={s.panelGrid}
      style={{ gridTemplateRows: `repeat(${Math.max(1, Math.ceil(children.length / 2))}, auto)` }}
    >
      {children.map((c) => {
        const iconCls = featureIconClass(c.url)
        return (
          <li key={c.url}>
            <Link href={c.url} className={s.panelLink} onClick={close}>
              {iconCls ? (
                <i className={`icon ${iconCls} ${s.panelIconFont}`} aria-hidden="true" />
              ) : (
                <AngleRightIcon className={s.panelIcon} />
              )}
              <span className={s.panelLabel}>{c.label}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )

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
                      <a
                        href={item.url}
                        className={`${s.trigger} ${open ? s.triggerOpen : ''}`}
                        aria-expanded={open}
                        aria-controls={panelId}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={(e) => {
                          // Original: Klick oeffnet das Panel, statt zur Hub-Seite zu navigieren.
                          e.preventDefault()
                          setOpenIdx(open ? null : i)
                        }}
                      >
                        {item.label}
                        <AngleDownIcon className={s.chevron} />
                      </a>
                      <div id={panelId} className={`${s.panel} ${open ? s.panelOpen : ''}`}>
                        <Link href={item.url} className={s.panelHead} onClick={close}>
                          {item.label}
                        </Link>
                        {renderMegaEntries(item.children)}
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
          onClick={() => (drawerOpen ? closeDrawer() : setDrawerOpen(true))}
        >
          <span className={s.burgerIcon} aria-hidden="true" />
          {drawerOpen ? 'Schließen' : 'Menu'}
        </button>
      </div>

      <div
        className={`${s.overlay} ${drawerOpen ? s.overlayOpen : ''}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />
      <div id="mobile-nav" className={`${s.drawer} ${drawerOpen ? s.drawerOpen : ''}`} aria-hidden={!drawerOpen}>
        <button type="button" className={s.drawerClose} onClick={closeDrawer}>
          <svg className={s.closeIcon} viewBox="0 0 22 22" aria-hidden="true" focusable="false">
            <path d="M2 2 20 20M20 2 2 20" fill="none" stroke="currentColor" strokeWidth="2.5" />
          </svg>
          <span>Schließen</span>
        </button>
        <ul className={s.drawerList}>
          {nav.map((item, i) => {
            const hasChildren = item.children.length > 0
            const openSub = drawerSub === i
            const isActive = currentPath === norm(item.url)
            return (
              <li key={`m-${item.label}-${i}`}>
                {hasChildren ? (
                  <>
                    <button
                      type="button"
                      className={`${s.drawerTrigger} ${openSub ? s.drawerTriggerOpen : ''}`}
                      aria-expanded={openSub}
                      aria-controls={`mega-m-${i}`}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setDrawerSub(openSub ? null : i)}
                    >
                      {item.label}
                      <AngleRightIcon className={s.drawerChevron} />
                    </button>
                    <div id={`mega-m-${i}`} className={s.subCard} hidden={!openSub}>
                      <Link href={item.url} className={s.subHead} onClick={closeDrawer}>
                        {item.label}
                      </Link>
                      {renderMegaEntries(item.children)}
                    </div>
                  </>
                ) : (
                  <Link href={item.url} className={s.drawerLink} aria-current={isActive ? 'page' : undefined} onClick={closeDrawer}>
                    {item.label}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
        <Link href={ctaUrl} className={s.drawerCta} onClick={closeDrawer}>
          {ctaLabel}
        </Link>
      </div>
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
