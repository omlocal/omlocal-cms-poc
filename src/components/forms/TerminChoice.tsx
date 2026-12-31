'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * /terminbuchen/: Auswahl "Anzahl Filialen" wie im Original (Elementor-Widget 67344cf,
 * inline-Script `filialenAuswahl()`):
 *
 *   <select id="ctfilialen">
 *     "Bitte auswaehlen" | "Gleich oder mehr als 20 Standorte" (mehr) | "Weniger als 20 Standorte" (weniger)
 *
 *   mehr   -> Microsoft-Bookings-Kalender (Original-iframe)
 *   weniger-> Warteliste: Brevo-Formular "OMlocal! Termin Warteliste"
 *             (consent-gated, BrevoWartelisteForm) mit H2 + Absatz davor.
 *
 * Der Bookings-Kalender ist ein Drittanbieter-Frame (outlook.office365.com). Wie im
 * Original (Borlabs Content Blocker) gilt:
 *  - ohne Freigabe steht ein Platzhalter mit Thumbnail, "Mehr Informationen" (Provider-Info),
 *    "Inhalt entsperren" und "Erforderlichen Service akzeptieren und Inhalte entsperren".
 *    Es geht KEIN Request an Microsoft.
 *  - "Inhalt entsperren" merkt die Freigabe fuer die Browser-Sitzung
 *    (sessionStorage), "Erforderlichen Service akzeptieren ..." fuer 60 Tage (Cookie) -
 *    danach laedt der Kalender bei "mehr" sofort, ohne Extra-Klick (Original: Borlabs
 *    merkt die Entscheidung ebenfalls).
 *  - Die Select-Auswahl selbst liegt in sessionStorage und wird nach Reload
 *    wiederhergestellt (Original: Seite merkt sich die Auswahl nicht, der Zustand geht
 *    beim Reload verloren; gewuenscht ist hier Persistenz).
 *  - Eine aria-live-Region kuendigt den eingeblendeten Bereich an (Screenreader).
 */

const BOOKINGS_URL =
  'https://outlook.office365.com/owa/calendar/OMlocalDemoTerminbuchenKopie@omfire.de/bookings/'

/** sessionStorage: Select-Auswahl ("mehr" | "weniger"). */
const CHOICE_KEY = 'omlocal.termin.choice'
/** sessionStorage: "Inhalt entsperren" (gilt fuer die Sitzung). */
const UNBLOCK_KEY = 'omlocal.termin.bookingsUnblock'
/** Cookie: "Erforderlichen Service akzeptieren" (60 Tage, wie Borlabs). */
const CONSENT_COOKIE = 'omlocal-termin-bookings'
const CONSENT_DAYS = 60

export type FilialChoice = '' | 'mehr' | 'weniger'

const OPTIONEN: { value: Exclude<FilialChoice, ''>; label: string }[] = [
  { value: 'mehr', label: 'Gleich oder mehr als 20 Standorte' },
  { value: 'weniger', label: 'Weniger als 20 Standorte' },
]

const ANSAGE: Record<FilialChoice, string> = {
  '': '',
  mehr: 'Kalender für 20 oder mehr Standorte wird eingeblendet: Microsoft Bookings.',
  weniger:
    'Warteliste für weniger als 20 Standorte wird eingeblendet: Formular zum Eintragen in die Warteliste.',
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'))
  return m ? decodeURIComponent(m[1]) : null
}

function writeCookie(name: string, value: string, days: number) {
  const exp = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString()
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${exp}; path=/; SameSite=Lax`
}

export function TerminChoice({ children, intro }: { children: ReactNode; intro?: ReactNode }) {
  const [choice, setChoice] = useState<FilialChoice>('')
  // Freigabe des Microsoft-Bookings-Frames (Cookie = dauerhaft, sessionStorage = Sitzung).
  const [consent, setConsent] = useState(false)
  const [showProvider, setShowProvider] = useState(false)
  const [liveMsg, setLiveMsg] = useState('')

  // Fokusfuehrung beim Aufdecken (fix/a11y, A11y D6): der Select-Wechsel blendet
  // Inhalt ein; ohne Fokus auf den eingeblendeten Bereich bemerkt eine
  // Screenreader-/Tastaturnutzung das nicht. Die Ansage uebernimmt die Live-Region.
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!choice) return
    // Erst nach dem naechsten Paint ist hidden entfernt und das Ziel fokussierbar.
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        const root = contentRef.current
        if (!root) return
        const selector =
          choice === 'mehr'
            ? '[data-bookings]:not([hidden]) .fbook-btn'
            : '.ftermin-form:not([hidden]) .fbv-placeholder button, .ftermin-form:not([hidden]) iframe, .ftermin-form:not([hidden]) h2'
        const target =
          root.querySelector<HTMLElement>(selector) ??
          root.querySelector<HTMLElement>('.ftermin-form:not([hidden]), [data-bookings]:not([hidden])')
        if (!target) return
        if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
        target.focus()
      })
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [choice])

  // Persistenz erst nach dem Mount lesen -> Server- und Client-Markup sind initial gleich.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(CHOICE_KEY)
      if (saved === 'mehr' || saved === 'weniger') {
        setChoice(saved)
        setLiveMsg(ANSAGE[saved])
      }
    } catch {
      /* Storage nicht verfuegbar (Privacy-Mode) -> Auswahl bleibt leer */
    }
    try {
      if (readCookie(CONSENT_COOKIE) === '1' || sessionStorage.getItem(UNBLOCK_KEY) === '1') {
        setConsent(true)
      }
    } catch {
      /* ignorieren */
    }
  }, [])

  const choose = useCallback((next: FilialChoice) => {
    setChoice(next)
    try {
      if (next) sessionStorage.setItem(CHOICE_KEY, next)
      else sessionStorage.removeItem(CHOICE_KEY)
    } catch {
      /* ignorieren */
    }
    setLiveMsg(ANSAGE[next])
  }, [])

  /** "Inhalt entsperren": Freigabe fuer die laufende Sitzung. */
  const unblockSession = useCallback(() => {
    try {
      sessionStorage.setItem(UNBLOCK_KEY, '1')
    } catch {
      /* ignorieren */
    }
    setConsent(true)
    setLiveMsg('Microsoft Bookings wird geladen.')
  }, [])

  /** "Erforderlichen Service akzeptieren und Inhalte entsperren": dauerhaft (60 Tage). */
  const acceptService = useCallback(() => {
    writeCookie(CONSENT_COOKIE, '1', CONSENT_DAYS)
    setConsent(true)
    setLiveMsg('Microsoft Bookings wird geladen. Einwilligung gespeichert.')
  }, [])

  return (
    // Auswahlzeile und #ctinhalt sind Geschwister (Original: Container f1602ac = nur die
    // Select-Karte, 1420 breit; der rote Inhaltsbereich ist ein eigener Container).
    <>
    <div className="ftermin" data-termin-choice data-consent={consent ? 'granted' : 'blocked'}>
      <div className="fp fcard">
        <div className="ff-choice">
          <label htmlFor="ctfilialen">
            <strong>Anzahl Filialen:</strong>
          </label>
          <select
            id="ctfilialen"
            name="filialen_auswahl"
            value={choice}
            onChange={(e) => choose(e.target.value as FilialChoice)}
            aria-controls="ctinhalt"
          >
            <option value="">Bitte auswählen</option>
            {OPTIONEN.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live-Region: kuendigt den eingeblendeten Bereich an, ohne Fokus zu klauen. */}
      <div className="ff-sr" role="status" aria-live="polite" data-live-region>
        {liveMsg}
      </div>
    </div>

      <div id="ctinhalt" ref={contentRef} data-choice={choice || 'none'}>
        <div className="fbook" data-bookings data-state={consent ? 'loaded' : 'blocked'} hidden={choice !== 'mehr'}>
          {consent ? (
            <iframe
              className="fbook-frame"
              src={BOOKINGS_URL}
              title="Microsoft Bookings – Demo-Termin bei OMlocal!"
              width="100%"
              height={2150}
              scrolling="yes"
              style={{ border: 0 }}
              loading="lazy"
            />
          ) : (
            <div className="fbook-blocker">
              <div className="fbook-thumb" aria-hidden="true">
                {/* Kalender-Vorschau wie im Borlabs-Platzhalter (lokales Asset, kein Dritt-Request) */}
                <img src="/images/termin/bookings-thumb.svg" alt="" width={320} height={180} />
              </div>
              <div className="fbook-main">
                <div className="fbook-content">
                  <p className="fbook-note">
                    Sie sehen gerade einen Platzhalterinhalt von <strong>Microsoft Bookings</strong>. Um
                    auf den eigentlichen Inhalt zuzugreifen, klicken Sie auf die Schaltfläche unten.
                    Bitte beachten Sie, dass dabei Daten an Drittanbieter weitergegeben werden.
                  </p>
                  <button
                    type="button"
                    className="fbook-toggle"
                    aria-expanded={showProvider}
                    aria-controls="fbook-provider"
                    onClick={() => setShowProvider((v) => !v)}
                  >
                    Mehr Informationen
                  </button>
                  <div id="fbook-provider" className="fbook-provider" hidden={!showProvider}>
                    <p>
                      <strong>Anbieter:</strong> Microsoft Corporation, One Microsoft Way, Redmond, WA
                      98052, USA
                    </p>
                    <p>
                      <strong>Zweck:</strong> Bereitstellung des Terminbuchungs-Kalenders (
                      <code>outlook.office365.com</code>). Beim Laden werden Daten (u. a. IP-Adresse,
                      Browserdaten) an Microsoft übertragen und Cookies gesetzt.
                    </p>
                    <p>
                      <a href="/datenschutz/" target="_blank" rel="noopener">
                        Datenschutzerklärung
                      </a>
                    </p>
                  </div>
                </div>
                <div className="fbook-buttons">
                  <button type="button" className="fbook-btn" onClick={unblockSession}>
                    Inhalt entsperren
                  </button>
                  <button type="button" className="fbook-btn fbook-btn--accept" onClick={acceptService}>
                    Erforderlichen Service akzeptieren und Inhalte entsperren
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="ftermin-form" hidden={choice !== 'weniger'}>
          {intro}
          <div className="fp">{children}</div>
        </div>
      </div>
    </>
  )
}
