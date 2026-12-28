import { filterEmbedHtml } from '@/lib/embedPolicy'
import { EmbedFrame } from './EmbedFrame'
import s from './Embed.module.css'
import type { EmbedBlockT } from './types'

/**
 * embed (Elementor `html.default`, 4 Widgets auf 2 Seiten):
 *  - pricing-rechner: JS-Preisrechner (Slider + Inline-Script) -> `html`
 *  - terminbuchen:    Filial-Auswahl (Inline-JS + <select>) -> `html`
 *                     Microsoft-Bookings-iframe (Borlabs-Consent) -> `iframeSrc`
 *
 * SICHERHEIT (Policy in src/lib/embedPolicy.ts, dokumentiert im Parity-Bericht):
 *  1. `html` kommt ausschliesslich aus dem eigenen Original (kein Freitext-Weg fuer
 *     Dritte im POC). Trotzdem wird jedes <script> geprueft:
 *     - <script src="..."> nur bei eigener Domain (omlocal.de) oder exakt der
 *       expliziten Freigabe `scriptSrc` des Blocks. Sonst entfernt + Hinweis.
 *     - Inline-<script> nur ohne fremde URL/Host bzw. ohne fetch/XHR/import.
 *  2. `iframeSrc` (Drittanbieter) wird NIE automatisch geladen: EmbedFrame ist eine
 *     Client-Komponente mit Klick-zum-Laden (kein Consent-Bypass, kein Request vor
 *     dem Klick).
 *  3. Entfernte Skripte werden nicht still verschluckt: der Block rendert einen
 *     Hinweis (data-blocked="true").
 */
export function Embed({ block }: { block: EmbedBlockT }) {
  const raw = (block.html ?? '').trim()
  const iframeSrc = (block.iframeSrc ?? '').trim()
  if (!raw && !iframeSrc) return null

  const { html, blocked } = raw ? filterEmbedHtml(raw, { scriptSrc: block.scriptSrc }) : { html: '', blocked: [] }
  const provider = (block.provider ?? '').trim()

  return (
    <div
      className={s.section}
      data-block="embed"
      data-blocked={blocked.length ? 'true' : undefined}
      data-has-iframe={iframeSrc ? 'true' : undefined}
    >
      {html ? <div className={s.html} dangerouslySetInnerHTML={{ __html: html }} /> : null}
      {blocked.length ? (
        <p className={s.notice}>
          Nicht eingebunden (Sicherheitsrichtlinie, fremde Skript-Quelle): {blocked.join(', ')}
        </p>
      ) : null}
      {iframeSrc ? (
        <EmbedFrame src={iframeSrc} provider={provider || null} height={block.iframeHeight ?? null} />
      ) : null}
    </div>
  )
}
