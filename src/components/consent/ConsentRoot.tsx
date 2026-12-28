'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import s from './CookieBanner.module.css'
import {
  ALL_GROUPS,
  CONSENT_VERSION,
  DEFAULT_GROUPS,
  GROUP_ORDER,
  HIDE_DIALOG_ON,
  type ConsentGroups,
} from './consentConfig'
import { TEXTS } from './consentTexts'
import { read, save, toSignals, type ConsentRecord } from './consentStore'

type View = 'entry' | 'preferences'

type OpenState = {
  open: boolean
  view: View
  /** Einstiegsdialog beim Erstbesuch: fadeInDown mit 2 s Delay wie im Original. */
  delayAnimation: boolean
}

const CLOSED: OpenState = { open: false, view: 'entry', delayAnimation: false }

function normalizePath(p: string): string {
  if (!p) return '/'
  return p.endsWith('/') ? p : `${p}/`
}

function isHiddenPage(): boolean {
  if (typeof window === 'undefined') return false
  return HIDE_DIALOG_ON.includes(normalizePath(window.location.pathname))
}

function wasRevoked(prev: ConsentGroups, next: ConsentGroups): boolean {
  return (
    (prev.statistics && !next.statistics) ||
    (prev.marketing && !next.marketing) ||
    (prev.externalMedia && !next.externalMedia)
  )
}

function announce(record: ConsentRecord) {
  window.dispatchEvent(
    new CustomEvent('omlocal:consent-change', {
      detail: { record, signals: toSignals(record.g) },
    }),
  )
}

export function ConsentRoot() {
  const [state, setState] = useState<OpenState>(CLOSED)
  const [groups, setGroups] = useState<ConsentGroups>(DEFAULT_GROUPS)
  const [savedMsg, setSavedMsg] = useState('')
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const restoreFocusRef = useRef<Element | null>(null)

  const openDialog = useCallback((requested?: View) => {
    if (typeof document === 'undefined') return
    const active = document.activeElement
    if (active && active !== document.body) restoreFocusRef.current = active
    const res = read()
    if (res.ok) {
      setGroups(res.record.g)
      setState({ open: true, view: requested ?? 'preferences', delayAnimation: false })
    } else {
      setGroups(DEFAULT_GROUPS)
      setState({ open: true, view: 'entry', delayAnimation: false })
    }
  }, [])

  const closeDialog = useCallback(() => {
    setState(CLOSED)
    setSavedMsg('')
    const target = restoreFocusRef.current
    restoreFocusRef.current = null
    if (target && target instanceof HTMLElement) {
      setTimeout(() => {
        try {
          target.focus()
        } catch {
          /* Element weg */
        }
      }, 0)
    }
  }, [])

  const commit = useCallback(
    (next: ConsentGroups) => {
      const prev = read()
      const record = save(next)
      announce(record)
      // Widerruf (zuvor true -> jetzt false): neu laden, damit nachgeladene Tags stoppen
      // (Original: reloadAfterOptOut). Opt-in: kein Reload (reloadAfterOptIn:false).
      if (prev.ok && wasRevoked(prev.record.g, record.g)) {
        setSavedMsg(TEXTS.saved)
        window.location.reload()
        return
      }
      setSavedMsg(TEXTS.saved)
      closeDialog()
    },
    [closeDialog],
  )

  // --- Initialzustand + Events ---
  useEffect(() => {
    const res = read()
    if (!res.ok && !isHiddenPage()) {
      // Erstbesuch: Einstiegsdialog mit Animation-Delay
      setState({ open: true, view: 'entry', delayAnimation: true })
    }

    // Oeffentliche API fuer Tests/Agenten
    ;(window as unknown as { omlocalConsent?: unknown }).omlocalConsent = {
      open: (view?: View) => openDialog(view),
      read,
      version: CONSENT_VERSION,
    }

    const onOpen = (ev: Event) => {
      const detail = (ev as CustomEvent<{ view?: View }>).detail
      openDialog(detail?.view)
    }
    window.addEventListener('omlocal:open-consent', onOpen)

    // Delegation: jeder Klick auf [data-consent-open] oeffnet den Dialog
    // (Footer-Button und Textlinks in /datenschutz/).
    const onClick = (ev: MouseEvent) => {
      const el = ev.target instanceof Element ? ev.target.closest('[data-consent-open]') : null
      if (!el) return
      if (el instanceof HTMLAnchorElement && (el.getAttribute('href') ?? '').startsWith('#'))
        ev.preventDefault()
      openDialog(undefined)
    }
    document.addEventListener('click', onClick)

    // /datenschutz/: "Cookie Einstellungen"-Links im Text (Borlabs-Altlinks, href="#")
    // auf unseren Dialog umstellen - ohne Re-Import der Seite.
    let linkTimer: ReturnType<typeof setTimeout> | undefined
    let linkTimer2: ReturnType<typeof setTimeout> | undefined
    const bindTextLinks = () => {
      if (!normalizePath(window.location.pathname).startsWith('/datenschutz')) return
      const anchors = Array.from(document.querySelectorAll('a'))
      for (const a of anchors) {
        if (a.hasAttribute('data-consent-open')) continue
        if (a.textContent?.trim() !== 'Cookie Einstellungen') continue
        a.setAttribute('data-consent-open', 'true')
        if (!a.getAttribute('href') || a.getAttribute('href') === '#') {
          a.setAttribute('role', 'button')
          a.setAttribute('href', '#')
        }
      }
    }
    if (normalizePath(window.location.pathname).startsWith('/datenschutz')) {
      bindTextLinks()
      linkTimer = setTimeout(bindTextLinks, 800)
      linkTimer2 = setTimeout(bindTextLinks, 2000)
    }

    return () => {
      window.removeEventListener('omlocal:open-consent', onOpen)
      document.removeEventListener('click', onClick)
      if (linkTimer) clearTimeout(linkTimer)
      if (linkTimer2) clearTimeout(linkTimer2)
    }
  }, [openDialog])

  // --- Body-Lock ---
  useEffect(() => {
    if (!state.open) return
    const prevHtml = document.documentElement.style.overflow
    const prevBody = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = prevHtml
      document.body.style.overflow = prevBody
    }
  }, [state.open])

  // --- Fokus: Initialfokus + Falle ---
  useEffect(() => {
    if (!state.open) return
    const dialog = dialogRef.current
    if (!dialog) return
    const focusables = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement)

    const t = setTimeout(() => {
      const f = focusables()
      ;(f[0] ?? dialog).focus()
    }, 50)

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault()
        if (state.view === 'entry') commit(DEFAULT_GROUPS)
        else closeDialog()
        return
      }
      if (ev.key !== 'Tab') return
      const f = focusables()
      if (f.length === 0) {
        ev.preventDefault()
        dialog.focus()
        return
      }
      const first = f[0]
      const last = f[f.length - 1]
      const active = document.activeElement
      if (ev.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          ev.preventDefault()
          last.focus()
        }
      } else if (active === last || !dialog.contains(active)) {
        ev.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [state.open, state.view, commit, closeDialog])

  if (!state.open) return null

  const overlayClick = (ev: React.MouseEvent<HTMLDivElement>) => {
    if (ev.target !== ev.currentTarget) return
    if (state.view === 'entry') commit(DEFAULT_GROUPS)
    else closeDialog()
  }

  const isEntry = state.view === 'entry'

  return (
    <div
      className={s.overlay}
      data-consent-overlay
      data-animate={state.delayAnimation ? 'delay' : 'none'}
      onClick={overlayClick}
    >
      <div
        ref={dialogRef}
        className={`${s.dialog} ${isEntry ? '' : s.dialogWide}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="consent-title"
        tabIndex={-1}
        data-consent-dialog
      >
        <button
          type="button"
          className={s.close}
          aria-label={TEXTS.ariaClose}
          title={TEXTS.ariaCloseHint}
          onClick={() => (isEntry ? commit(DEFAULT_GROUPS) : closeDialog())}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path
              d="M1 1l14 14M15 1L1 15"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {isEntry ? (
          <EntryContent
            groups={groups}
            setGroups={setGroups}
            onAll={() => commit(ALL_GROUPS)}
            onSave={() => commit(groups)}
            onEssential={() => commit(DEFAULT_GROUPS)}
            onPreferences={() => setState((st) => ({ ...st, view: 'preferences' }))}
          />
        ) : (
          <PreferencesContent
            groups={groups}
            setGroups={setGroups}
            onBack={() => setState((st) => ({ ...st, view: 'entry' }))}
            onAll={() => commit(ALL_GROUPS)}
            onSave={() => commit(groups)}
            onEssential={() => commit(DEFAULT_GROUPS)}
            onPrivacyLink={closeDialog}
          />
        )}

        <div className={s.srOnly} aria-live="polite">
          {savedMsg}
        </div>
      </div>
    </div>
  )
}

function EntryContent({
  groups,
  setGroups,
  onAll,
  onSave,
  onEssential,
  onPreferences,
}: {
  groups: ConsentGroups
  setGroups: (g: ConsentGroups) => void
  onAll: () => void
  onSave: () => void
  onEssential: () => void
  onPreferences: () => void
}) {
  return (
    <>
      <h2 id="consent-title" className={s.headline}>
        {TEXTS.headline}
      </h2>
      <div className={s.body}>
        <p className={s.text}>
          <strong>{TEXTS.p1}</strong>
        </p>
        <p className={s.text}>{TEXTS.p2}</p>
        <p className={s.text}>{TEXTS.p3}</p>
        <p className={s.text}>
          {TEXTS.p4Before}
          <a className={s.link} href="/datenschutz/">
            {TEXTS.p4Link}
          </a>
        </p>
        <p className={s.text}>{TEXTS.p5}</p>
        <p className={s.text}>
          {TEXTS.p6Before}
          <button type="button" className={s.textBtn} role="button" onClick={onPreferences}>
            {TEXTS.p6Link}
          </button>
          {TEXTS.p6After}
        </p>
        <p className={s.text}>{TEXTS.p7}</p>
        <p className={s.usa}>{TEXTS.usa}</p>

        <fieldset className={s.groups}>
          <legend className={s.srOnly}>{TEXTS.ariaGroupLegend}</legend>
          <label className={s.groupItem}>
            <input
              type="checkbox"
              className={s.checkbox}
              checked
              disabled
              readOnly
              data-consent-group="essential"
            />
            Essenziell
          </label>
          {GROUP_ORDER.map((key) => (
            <label key={key} className={s.groupItem}>
              <input
                type="checkbox"
                className={s.checkbox}
                checked={groups[key]}
                data-consent-group={key}
                onChange={(e) => setGroups({ ...groups, [key]: e.target.checked })}
              />
              {key === 'statistics' ? 'Statistik' : key === 'marketing' ? 'Marketing' : 'Externe Medien'}
            </label>
          ))}
        </fieldset>

        <div className={s.buttons}>
          <button type="button" className={s.primaryBtn} data-consent-action="all" onClick={onAll}>
            {TEXTS.btnAll}
          </button>
          <button type="button" className={s.primaryBtn} data-consent-action="save" onClick={onSave}>
            {TEXTS.btnSave}
          </button>
          <button
            type="button"
            className={s.primaryBtn}
            data-consent-action="essential"
            onClick={onEssential}
          >
            {TEXTS.btnEssential}
          </button>
          <button
            type="button"
            className={s.primaryBtn}
            data-consent-action="preferences"
            onClick={onPreferences}
          >
            {TEXTS.btnDetails}
          </button>
        </div>
      </div>

      <div className={s.footer}>
        <button type="button" className={s.footerLink} onClick={onPreferences}>
          {TEXTS.footerPreferences}
        </button>
        <a className={s.footerLink} href="/datenschutz/">
          {TEXTS.footerPrivacy}
        </a>
        <a className={s.footerLink} href="/impressum/">
          {TEXTS.footerImprint}
        </a>
      </div>
    </>
  )
}

function PreferencesContent({
  groups,
  setGroups,
  onBack,
  onAll,
  onSave,
  onEssential,
  onPrivacyLink,
}: {
  groups: ConsentGroups
  setGroups: (g: ConsentGroups) => void
  onBack: () => void
  onAll: () => void
  onSave: () => void
  onEssential: () => void
  onPrivacyLink: () => void
}) {
  return (
    <>
      <div className={s.prefsHead}>
        <button type="button" className={s.back} onClick={onBack}>
          {TEXTS.back}
        </button>
        <h2 id="consent-title" className={s.prefsHeadline}>
          {TEXTS.prefsHeadline}
        </h2>
        <div className={s.prefsHeadLinks}>
          <a className={s.footerLink} href="/datenschutz/" onClick={onPrivacyLink}>
            {TEXTS.footerPrivacy}
          </a>
          <a className={s.footerLink} href="/impressum/" onClick={onPrivacyLink}>
            {TEXTS.footerImprint}
          </a>
        </div>
      </div>

      <div className={s.body}>
        <p className={s.prefsIntro}>{TEXTS.prefsIntro}</p>
        <div className={s.cards}>
          <div className={s.card}>
            <div className={s.cardHead}>
              <label className={s.cardTitle}>
                <input type="checkbox" className={s.checkbox} checked disabled readOnly />
                Essenziell
              </label>
            </div>
            <p className={s.cardDesc}>{TEXTS.groupDescriptions.essential}</p>
          </div>
          {GROUP_ORDER.map((key) => (
            <div key={key} className={s.card}>
              <div className={s.cardHead}>
                <label className={s.cardTitle}>
                  <input
                    type="checkbox"
                    className={s.checkbox}
                    checked={groups[key]}
                    data-consent-group={key}
                    onChange={(e) => setGroups({ ...groups, [key]: e.target.checked })}
                  />
                  {key === 'statistics' ? 'Statistik' : key === 'marketing' ? 'Marketing' : 'Externe Medien'}
                </label>
              </div>
              <p className={s.cardDesc}>{TEXTS.groupDescriptions[key]}</p>
            </div>
          ))}
        </div>

        <div className={s.prefsButtons}>
          <button type="button" className={s.primaryBtn} data-consent-action="save" onClick={onSave}>
            {TEXTS.prefsSave}
          </button>
          <button type="button" className={s.primaryBtn} data-consent-action="all" onClick={onAll}>
            {TEXTS.prefsAll}
          </button>
          <button
            type="button"
            className={s.primaryBtn}
            data-consent-action="essential"
            onClick={onEssential}
          >
            {TEXTS.prefsEssential}
          </button>
        </div>
      </div>
    </>
  )
}
