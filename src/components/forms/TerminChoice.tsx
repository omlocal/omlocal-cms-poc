'use client'

import { useState, type ReactNode } from 'react'
import { imgproxyUrl } from '@/lib/images'

/**
 * /terminbuchen/: Auswahl "Anzahl Filialen" wie im Original (Elementor-Widget 67344cf,
 * inline-Script `filialenAuswahl()`):
 *
 *   <select id="ctfilialen">
 *     "Bitte auswaehlen" | "Gleich oder mehr als 20 Standorte" (mehr) | "Weniger als 20 Standorte" (weniger)
 *
 *   mehr   -> Microsoft-Bookings-Kalender (Original-iframe)
 *   weniger-> Warteliste: seit der Umstellung das Brevo-Kontaktformular
 *             (consent-gated, BrevoKontaktForm) statt des React-LeadForm.
 *
 * Der Bookings-Kalender ist ein Drittanbieter-Frame (outlook.office365.com). Er wird
 * NICHT automatisch geladen: wie im Original (Borlabs Content Blocker) steht dort ein
 * Platzhalter mit "Inhalt entsperren"; erst dieser Klick setzt das iframe in den DOM.
 * Damit ist die Seite ohne Einwilligung datenschutzkonform (kein Request an Microsoft).
 */
const BOOKINGS_URL =
  'https://outlook.office365.com/owa/calendar/OMlocalDemoTerminbuchenKopie@omfire.de/bookings/'

/** Thumbnail des Borlabs-Content-Blockers aus dem Original (bct-calendly-main.png). */
const CALENDLY_THUMB = 'https://omlocal.de/wp-content/uploads/borlabs-cookie/1/bct-calendly-main.png'

export type FilialChoice = '' | 'mehr' | 'weniger'

const OPTIONEN: { value: Exclude<FilialChoice, ''>; label: string }[] = [
  { value: 'mehr', label: 'Gleich oder mehr als 20 Standorte' },
  { value: 'weniger', label: 'Weniger als 20 Standorte' },
]

export function TerminChoice({ children, intro }: { children: ReactNode; intro?: ReactNode }) {
  const [choice, setChoice] = useState<FilialChoice>('')
  const [bookingsLoaded, setBookingsLoaded] = useState(false)

  return (
    <div className="ftermin" data-termin-choice>
      <div className="fp fcard">
        <div className="ff-choice">
          <label htmlFor="ctfilialen">
            <strong>Anzahl Filialen:</strong>
          </label>
          <select
            id="ctfilialen"
            name="filialen_auswahl"
            value={choice}
            onChange={(e) => setChoice(e.target.value as FilialChoice)}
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

      <div id="ctinhalt" data-choice={choice || 'none'}>
        <div className="fbook" data-bookings hidden={choice !== 'mehr'}>
          {bookingsLoaded ? (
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
              {/* Borlabs-Platzhalter-Thumbnail des Original-Embeds (bct-calendly-main.png) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="fbook-thumb"
                src={imgproxyUrl(CALENDLY_THUMB, 480)}
                width={1081}
                height={1081}
                alt=""
                loading="eager"
                decoding="async"
                data-img-retry=""
                data-img-fallback={CALENDLY_THUMB}
              />
              <p className="fbook-note">
                Sie sehen gerade einen Platzhalterinhalt von <strong>Microsoft Bookings</strong>. Um
                auf den eigentlichen Inhalt zuzugreifen, klicken Sie auf die Schaltfläche unten.
                Bitte beachten Sie, dass dabei Daten an Drittanbieter weitergegeben werden.
              </p>
              <button
                type="button"
                className="ff-submit fbook-btn"
                onClick={() => setBookingsLoaded(true)}
              >
                Inhalt entsperren
              </button>
              <p className="fbook-hint">
                Dabei werden Daten an Microsoft (outlook.office365.com) übertragen.{' '}
                <a href="/datenschutz/" target="_blank" rel="noopener">
                  Datenschutzerklärung
                </a>
              </p>
            </div>
          )}
        </div>

        <div className="ftermin-form" hidden={choice !== 'weniger'}>
          {intro}
          <div className="fp">{children}</div>
        </div>
      </div>
    </div>
  )
}
