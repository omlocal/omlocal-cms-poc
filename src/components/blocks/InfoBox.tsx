import s from './InfoBox.module.css'
import { LinkOrA } from './LinkOrA'
import { RichTextBlock } from './RichText'
import { CalendarCheckIcon } from '@/components/layout/navIcons'
import { iconFontClass } from './iconFont'
import { looksLikeSvg, sanitizeSvg } from './svg'
import type { InfoBoxT } from './types'
import { normalizeHref } from './url'

/**
 * Info-Box (P1-5, Backlog P-17): der dunkel-/hellgraue Textblock mit rotem Label,
 * Ueberschrift, Absatz und optionalem "Mit OMlocal! kannst Du..."-Hinweis + Pfeil-Anker.
 *
 * Varianten:
 *  - card: Label + Titel + Absatz (+ Hinweis + Pfeil) in grauer Karte (Original: 1030 px breit,
 *    zentriert, #F6F6F6, 1 px #BFBFBF, Radius 15, Padding ~32/28).
 *  - band: Solo-Icon-Box ("Was ist Monitoring & Reporting ...?") + Absatz als hellgraues Band.
 */
export function InfoBox({ box }: { box: InfoBoxT }) {
  const title = box.title?.trim()
  if (!title) return null
  const titleId = box.id ? `infobox-${box.id}` : undefined

  const iconSvg = box.icon
    ? sanitizeSvg(box.icon.iconSvg) ?? (looksLikeSvg(box.icon.icon) ? sanitizeSvg(box.icon.icon) : null)
    : null
  const iconFont = !iconSvg && box.icon ? iconFontClass(box.icon.icon) : null
  const arrowSvg = box.arrow
    ? sanitizeSvg(box.arrow.iconSvg) ?? (looksLikeSvg(box.arrow.icon) ? sanitizeSvg(box.arrow.icon) : null)
    : null
  const arrowFont = !arrowSvg && box.arrow ? iconFontClass(box.arrow.icon) : null
  const rawHref = box.arrow?.url?.trim() ?? ''
  const arrowHref = rawHref ? (rawHref.startsWith('#') ? rawHref : normalizeHref(rawHref)) : null

  if (box.variant === 'band') {
    // Original: "Was ist …?"-Sektion ist dunkel (#292929, weisser Text, rotes Icon-Quadrat);
    // belegte Ausnahmen: /features/local-pages/ weiss mit dunklem Quadrat,
    // /pricing/ "Warum OMlocal!?" und /services/implementierung/ "Schneller Erfolg" hellgrau
    // (#F6F6F6) mit schwarzem Kreis-Icon;
    // /ueber-uns/ "Unsere Vision" weiss mit rotem Quadrat und dunklem Text (+ CTA).
    const light = /^Was sind Local Pages/i.test(title)
    // fix/pricing2 (live omlocal.de /pricing-rechner/): "Berechne jetzt Deinen OMlocal!-Preis"
    // steht weiss, "Individuelle Entwicklungen und Modifikationen" hellgrau (#F6F6F6) - beide mit
    // rotem Icon-Quadrat und dunklem Text (= Vision-Stil), nicht dunkel.
    const grey = /^Individuelle Entwicklungen und Modifikationen/i.test(title)
    const vision = grey || /^Unsere Vision/i.test(title) || /^Berechne jetzt Deinen OMlocal/i.test(title)
    // fix/akkordeonzone: im Original sind ALLE Baender mit Ausrufezeichen-Icon (fa-exclamation,
    // viewBox 0 0 192 512) hellgrau mit schwarzem Kreis - live omlocal.de: features/*
    // "Warum ist ... so wichtig?", services/local-seo "Ganzheitliche Loesung", /pricing/,
    // /services/implementierung/ (local-sea: weiss, s. CSS). Datenregel statt Titelliste.
    const exclamation = /viewBox="0 0 192 512"|exclamation/i.test(`${iconSvg ?? ''} ${box.icon?.icon ?? ''}`)
    const muted = exclamation || /^Warum OMlocal!\?*$/i.test(title) || /^Schneller Erfolg/i.test(title)
    const pricing = !!box.checks?.length
    const ctaHref = box.cta?.url ? normalizeHref(box.cta.url) : ''
    return (
      <section
        className={
          light
            ? `${s.band} ${s.bandLight}`
            : vision
              ? `${s.band} ${s.bandVision}${grey ? ` ${s.bandGrey}` : ''}`
              : muted
                ? `${s.band} ${s.bandMuted}`
                : pricing
                  ? `${s.band} ${s.bandPricing}`
                  : s.band
        }
        data-block="infoBox"
        data-variant="band"
        data-tone={light || vision || muted ? 'light' : 'dark'}
        aria-labelledby={titleId}
      >
        <div className={s.bandInner}>
          <div className={s.bandHead}>
            {iconSvg ? (
              <span
                className={s.badge}
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: iconSvg }}
              />
            ) : iconFont ? (
              <span className={s.badge} aria-hidden="true">
                <i className={iconFont} />
              </span>
            ) : null}
            <h2 id={titleId} className={s.bandTitle}>
              {title}
            </h2>
          </div>
          {box.body ? <RichTextBlock block={box.body} bare /> : null}
          {box.cta && ctaHref ? (
            <div className={s.bandCta}>
              <LinkOrA href={ctaHref} className={s.bandCtaBtn}>
                {/^Jetzt Demo-Termin buchen$/i.test(box.cta.label ?? '') ? (
                  <CalendarCheckIcon className={s.bandCtaIcon} />
                ) : null}
                {box.cta.label}
              </LinkOrA>
            </div>
          ) : null}
          {pricing ? (
            <div className={s.bandChecks}>
              <ul className={s.checkList}>
                {box.checks!.map((c, i) => {
                  const cSvg = sanitizeSvg(c.iconSvg) ?? (looksLikeSvg(c.icon) ? sanitizeSvg(c.icon) : null)
                  const cFont = !cSvg ? iconFontClass(c.icon) : null
                  return (
                    <li key={i} className={s.checkItem}>
                      <span className={s.checkIcon} aria-hidden="true">
                        {cSvg ? (
                          <span dangerouslySetInnerHTML={{ __html: cSvg }} />
                        ) : (
                          <i className={cFont ?? ''} />
                        )}
                      </span>
                      <h3 className={s.checkTitle}>{c.title}</h3>
                    </li>
                  )
                })}
              </ul>
              {box.footnote ? (
                <div className={s.footnote}>
                  <RichTextBlock block={box.footnote} bare />
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>
    )
  }

  return (
    <section className={s.cardSection} data-block="infoBox" data-variant="card">
      <div className={s.card}>
        {box.label?.trim() ? (
          <div className={s.labelWrap}>
            <div className={s.label}>{box.label.trim()}</div>
          </div>
        ) : null}
        <h2 id={titleId} className={s.title}>
          {title}
        </h2>
        {box.body ? (
          <div className={s.body}>
            <RichTextBlock block={box.body} bare />
          </div>
        ) : null}
        {box.hint ? (
          <div className={s.hintWrap}>
            <p className={s.hint}>{box.hint}</p>
            {arrowHref ? (
              <a className={s.arrowLink} href={arrowHref} aria-label="Weiterlesen">
                {arrowSvg ? (
                  <span
                    className={s.arrowIcon}
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: arrowSvg }}
                  />
                ) : (
                  <span className={s.arrowIcon} aria-hidden="true">
                    <i className={arrowFont ?? ''} />
                  </span>
                )}
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
