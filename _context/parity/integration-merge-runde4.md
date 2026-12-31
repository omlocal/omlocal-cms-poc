# Integration-Merge Runde 4 (fix/integration)

Basis 2c00c79 -> 5 Merge-Commits + dieser Bericht. Kein Push, kein Deploy.

## Merges, Konflikte, Loesung
| # | Branch | Commit | Merge-Commit | Konflikte | Loesung |
|---|---|---|---|---|---|
| 1 | fix/logoband20 31f19df | 7158c8a | keine | LogoStrip.module.css @min-width 1025: `.band` Padding 50px 10px, gap 20px, `.list` repeat(6,220px) gap 20px (Desktop-Band 300 = live). |
| 2 | fix/localads1440 ce82f75 | c7ae293 | keine (Auto-Merge) | LogoStrip: der local-ads-scoped Block (`main[data-page-slug='features/local-ads'] .band {gap:20px;padding-bottom:50px}`) bleibt zusaetzlich stehen, Werte identisch zum globalen logoband20-Ziel (300 = live). SplitSection: localads1440-Block (@min-width 768, nur `features/local-ads`) steht hinter dem featuremob3-Block (@max-width 767, `features/*` ausser local-pages) - verschiedene Breiten, keine Ueberschneidung; beide Absichten erhalten. Hero/globalcss: eigene Regeln, kein Overlap. |
| 3 | fix/homerest 4f57db8 | 6ed19c6 | keine (Auto-Merge in globals.css) | globals.css: homerest (`cards _top_` margin-bottom 12, `cards li h2` 27.6) + localads1440-RichText-Regel (@min-width 768) stehen beide; CardCarousel/Testimonials additions unberuehrt. |
| 4 | fix/footer665 634dae3 | 6682374 | keine | Nur Doku (`_context/parity/footer665/README.md`, scan.json). Die 2 PNG (live_footer_home/services) per `git rm --cached` nicht in den Index genommen (nur im Branch-Objekt). |
| 5 | fix/kontakt4 7448f6a | d9859bb | keine | formular.css: Hero-RichText padding-bottom 106, `.fbv-placeholder` 903 / mobil 1243. 8 PNG unter `_context/parity/kontakt4/` per `git rm --cached` nicht in den Index genommen; .md/.py/.json/txt uebernommen. |

Pruefung nach jedem Merge (Klammersbilanz `{`/`}`, Kommentare entfernt; 0 Konfliktmarker):
LogoStrip 33/33, SplitSection 158/158, Hero 91/91, globals.css 215/215 (nach Merge 2) bzw. 216/216 (nach Merge 3), CardCarousel 39/39, Testimonials 22/22, formular.css 110/110. Konfliktmarker in `src/` = 0.
Nicht committet: `import-all-report.json`, `redirect-import-report.json` (waren schon vorher tracked und blieben im Working Tree geaendert/unstaged), keine `.env`, kein `src/payload-types.ts`.

## Build / Seed
- `npx tsc --noEmit` EXIT 0.
- `rm -rf .next; npx next build --webpack` EXIT 0.
- `npm run seed:all` EXIT 0, 44/44 `OK  <slug>` (pagesWithHero 44); `npm run seed:globals` "seed-globals fertig"; `npm run seed:redirects` REDIRECT_IMPORT_OK (totalInCollection 5).
- Server: `npx next start -p 3521 -H 127.0.0.1` (Port war frei, PID 80800).

## Messung: Seitenhoehe, Footer, Logo-Band (live omlocal.de vs POC localhost:3521)
Skript `_context/parity/integration-runde4/meas.py` (CLICK=0: KEIN Klick auf Cookie-Buttons, nur Dialog-Overlays per CSS aus; 9 Seiten x 1440/390; Rohwerte `integration-runde4/meas.json`, Tabelle `integration-runde4/meas.md`).

| Seite | W | Hoehe live | Hoehe POC | Δ | Footer live/POC | Logo-Band live y/h | Logo-Band POC y/h |
|---|---|---|---|---|---|---|---|
| / | 1440 | 9863 | 9863 | +0 | 710/710 | 828/300 | 828/300 |
| /pricing/ | 1440 | 4599 | 4599 | +0 | 710/710 | 1097/300 | 1097/300 |
| /pricing-rechner/ | 1440 | 5694 | 5695 | +1 | 710/710 | 1097/300 | 1097/300 |
| /branchen/apotheken/ | 1440 | 8926 | 8926 | +0 | 710/710 | 905/300 | 907/300 |
| /services/individuelle-anpassung/ | 1440 | 5721 | 5720 | -1 | 710/710 | 1077/300 | 1077/300 |
| /features/local-ads/ | 1440 | 5246 | 5246 | +0 | 710/710 | 919/300 | 920/300 |
| /kontakt/ | 1440 | 2397 | 2397 | +0 | 710/710 | — | — |
| /services/ | 1440 | 2374 | 2415 | +41 | 665/710 | — | — |
| /use-cases/ | 1440 | 2419 | 2421 | +2 | 710/710 | — | — |
| / | 390 | 14887 | 14887 | +0 | 1441/1441 | 862/572 | 861/573 |
| /pricing/ | 390 | 7298 | 7298 | +0 | 1441/1441 | 996/572 | 996/573 |
| /pricing-rechner/ | 390 | 8922 | 8921 | -1 | 1441/1441 | 1056/572 | 1056/573 |
| /branchen/apotheken/ | 390 | 13173 | 13170 | -3 | 1441/1441 | 891/572 | 891/573 |
| /services/individuelle-anpassung/ | 390 | 9982 | 9992 | +10 | 1441/1441 | 1056/572 | 1056/573 |
| /features/local-ads/ | 390 | 8677 | 8677 | +0 | 1441/1441 | 899/572 | 899/573 |
| /kontakt/ | 390 | 3898 | 3898 | +0 | 1441/1441 | — | — |
| /services/ | 390 | 3696 | 3741 | +45 | 1396/1441 | — | — |
| /use-cases/ | 390 | 4213 | 4213 | +0 | 1441/1441 | — | — |

Ergebnis:
- **Logo-Band Desktop: 300 px auf allen Band-Seiten, live wie POC** (Padding 50/10, gap 20, Raster 6x220). y-Position +/-0..2 px. Mobil unveraendert: 572 (live) / 573 (POC), POC-Band x=10/w=370 vs live x=0/w=390 (1 px Hoehe, 10 px Seitenrand - bestehende Mobil-Abweichung, nicht Teil dieser Runde).
- **Seitenhoehen 1440: 7 von 9 Seiten Δ0/±1** (logoband20 +20, localads1440 -61, homerest, kontakt4 aufgegangen). Offen: `/services/` +41 (Footer-Variante, s.u.) und `/use-cases/` +2.
- **390:** 7 von 9 Δ0/±1; offen `/services/` +45 (Footer 1396 vs 1441) und `/services/individuelle-anpassung/` +10.
- **Footer:** 710/710 @1440 und 1441/1441 @390 auf allen Seiten ausser `/services/` (live 665/1396 - seitenspezifische Footer-Variante des Originals, bereits in R3 offen).

### Messartefakt Kontakt-Formular (wichtig fuer domgap)
- Live `/kontakt/` **Erstbesuch** (Cookie-Dialog offen, ausgeblendet): 2397 / 3898 - genau POC (2397 / 3898). kontakt4-Zielwert bestaetigt.
- Live **nach "Alle akzeptieren"**: der reCAPTCHA-Consent-Blocker (`.brlbs-cmpnt-cb-elementor-recaptcha`, 180 px / 255 px) verschwindet -> 2218 / 3644. POC hat keinen solchen Consent-Blocker, bleibt 2397 / 3898.
- domgap klickt auf live "Alle akzeptieren" (noetig: ohne Klick setzt Borlabs `overflow:hidden`, domgap findet dann 0 Elemente) und misst deshalb live 2173 / 3599 gegen POC 2397 / 3898 -> der Kontakt-Score steigt in R4 scheinbar (11.9->25.2, 11.8->34.0). Das ist der Zustandsunterschied, kein Layoutfehler.
- Konsistent gemessen (ohne Klick, Dialog nur per CSS aus): Kontakt Δ0 in beiden Breiten.

### Weitere Messartefakte, die in dieser Runde gefunden und korrigiert wurden
1. **Klick-Schleife traf den POC-Footerbutton**: `button:has-text('Akzeptieren')` matcht im POC "Nur essenzielle Cookies akzeptieren" (`Footer_cookie`, `data-consent-open`) und entfernt die Footer-Zeile (-65 px). In `meas.py`/`domgap_local.py` (Kopie) wird nur noch geklickt, wenn der Button in einem echten Consent-Dialog liegt.
2. **`[data-consent-open]` / `[class*=brlbs]` in der Hide-Liste treffen die echte Footer-Cookie-Zeile** (live 45 px, POC 65 px) -> Footer 665 vs 645 und systematisch -20 px Seitenhoehe. In `meas.py` werden nur Dialog-Overlays ausgeblendet (`#BorlabsCookieBox,#BorlabsCookieWidget,#usercentrics-root,.cmplz-cookiebanner,#CybotCookiebotDialog`) -> Footer 710/710, 1441/1441.
3. **POC hat einen eigenen Consent-Dialog** (`CookieBanner_overlay__*`, clientseitig injiziert, kein Borlabs-Markup). Die neue Hide-Liste (nur Borlabs/Usercentrics-Klassen) blendet ihn NICHT aus -> er wuerde als ZUSATZ-Elemente zaehlen. In `domgap_local.py` Hide-Liste um `[class*=CookieBanner]` ergaenzt.
4. **Full-Page-Screenshots via `full_page=True`** verschieben vh-/sticky-Sektionen und lassen `next/image`-Bilder leer (im POC 0 broken images laut DOM, aber weisse Flaechen im Shot). `shots.py` setzt stattdessen den Viewport auf die Seitenhoehe -> Bilder geladen, Layout identisch; Pixel-Diff orig vs POC danach 0-2 mittlere Differenz pro 400-px-Band (Kontakt/Formular und Services/Footer ausgenommen).

## domgap Runde 3 -> Runde 4 (Score kleiner = besser)
Kopie `_context/parity/integration-runde4/domgap_local.py` = aktuelles `omlocal-operativ/_context/domgap/domgap.py` (korrigierte Dialog-Ausblendung) + `DG_POC`/`DG_ROOT`-Env, zusaetzlich: Klick nur in echten Dialogen, `[class*=CookieBanner]` in der Hide-Liste. Lauf: `DG_POC=http://localhost:3521`, 9 Seiten x 1440/390 = 18 Messungen. Roh-JSON (orig/poc) nicht eingecheckt; `domgap-summary.json` + `domgap-report.md` liegen hier.

| Seite-Breite | Score R3 | Score R4 | Δ | F/Z/G/S R4 |
|---|---|---|---|---|
| branchen_apotheken-1440 | 11.8 | 9.2 | -2.6 | 0/5/11/17 |
| branchen_apotheken-390 | 6.7 | 6.7 | +0.0 | 0/6/1/14 |
| features_local-ads-1440 | 13.2 | 7.6 | -5.6 | 0/3/11/17 |
| features_local-ads-390 | 8.3 | 8.3 | +0.0 | 0/3/4/14 |
| home-1440 | 43.2 | 29.4 | -13.8 | 0/29/21/14 |
| home-390 | 32.1 | 23.8 | -8.3 | 0/26/10/9 |
| kontakt-1440 | 11.9 | 25.2 | +13.3 | 1/5/63/5 |
| kontakt-390 | 11.8 | 34.0 | +22.2 | 1/6/59/2 |
| pricing-1440 | 13.3 | 10.5 | -2.8 | 0/5/9/11 |
| pricing-390 | 9.1 | 9.2 | +0.1 | 0/6/1/8 |
| pricing-rechner-1440 | 10.1 | 7.5 | -2.6 | 0/3/11/11 |
| pricing-rechner-390 | 6.4 | 6.4 | +0.0 | 0/4/1/8 |
| services-1440 | 12.7 | 12.7 | +0.0 | 0/10/1/5 |
| services-390 | 2.8 | 2.8 | +0.0 | 0/1/3/5 |
| services_individuelle-anpassung-1440 | 13.7 | 11.0 | -2.7 | 0/3/22/16 |
| services_individuelle-anpassung-390 | 10.5 | 10.5 | +0.0 | 0/4/77/13 |
| use-cases-1440 | 3.8 | 3.8 | +0.0 | 0/0/8/9 |
| use-cases-390 | 3.5 | 3.5 | +0.0 | 0/1/1/6 |

Mittel ueber die 18 gemeinsamen Seiten: R3 12.5 -> R4 12.3. Summen R4: FEHLT 2, ZUSATZ 120, GEOMETRIE 314, STIL 184.
Einordnung: Verbesserungen bei home (-13.8/-8.3, homerest), local-ads 1440 (-5.6), apotheken 1440 (-2.6), pricing/rechner 1440 (-2.6..-2.8), individuelle-anpassung 1440 (-2.7). Die Kontakt-Verschlechterung ist das oben beschriebene Consent-Zustands-Artefakt (gleiche Elementzahl 73/77, Score-Unterschied fast nur GEOMETRIE 63/59 aus dem um 180/255 px verschobenen Formularbereich). R3-Werte stammen aus einem anderen Hide-Set (`[class*=cookie i],[class*=consent i]`), insofern ist der Vergleich R3->R4 nur indikativ; die Messwerte in diesem Bericht (meas.md) sind mit dem korrigierten Skript erhoben.

## Sichtvergleich 6 Paare 1440 (vision_analyze, orig links / POC rechts)
Shots `shots.py` (Viewport = Seitenhoehe, beide Consent-Dialoge aus), Pixel-Diff pro 400-px-Band als Gegenprobe.
- **/**: identisch (Navigation, Hero, Logo-Band, 4 Feature-Karten, Karussell "Alle Branchen" mit Pfeilen, 3 Testimonials, Footer). Pixel-Diff pro 400-px-Band: 0 in 15 von 25 Baendern, sonst 1-2 (Antialiasing), ein Band (y~6200, Karussell/Referenzen) 11.
- **/branchen/apotheken/**: identisch; Pixel-Diff 0-5.
- **/features/local-ads/**: identisch (Hero, Band, "Was sind Local Ads?", Accordion-Zustand offen, Vorteile); Pixel-Diff 0-2.
- **/pricing/**: identisch (Hero, Trust-Band, Preissektion, Baum-Illustration); Pixel-Diff 0-5.
- **/kontakt/**: Hero/Teamblock identisch; Formularbereich erwartungsgemaess anders (live natives Elementor-Formular mit Privacy-Checkbox, reCAPTCHA-Hinweiskasten und "Senden"; POC Brevo-Hinweis + Button "Kontaktformular laden" + Datenschutzsatz). Footer-Feature-Liste: live einzelne rote Icons, POC rote Chevrons (offener Punkt aus R3).
- **/services/**: Kartenraster identisch; POC +41 px durch die seitenspezifische Footer-Variante des Originals (live 665, POC 710); im POC-Shot zusaetzlich die Kopf-Navigation sichtbar (Sticky-Header des Captures, live im Shot weiter unten).
Hinweis: fruehere Vision-Befunde "POC-Bilder fehlen" waren ein Full-Page-Capture-Artefakt (s.o.) - im Viewport-Shot und per DOM (0 broken images, naturalWidth > 0) sind alle Bilder vorhanden.

## Offene Punkte (R4)
1. `/services/`: live Footer 665/1396 vs POC 710/1441 (+41/+45) - seitenspezifische Footer-Variante, unveraendert.
2. `/kontakt/`: POC zeigt immer den Erstbesuch-Zustand (2397/3898); live nach Consent 2218/3644 (-179/-254). Entscheidung noetig, ob der POC den reCAPTCHA-Consent-Blocker nachbilden soll.
3. `/services/individuelle-anpassung/` 390 +10, `/use-cases/` 1440 +2.
4. Logo-Band 390: POC x=10/w=370 (10 px Gutter) vs live x=0/w=390, Hoehe 573 vs 572.
5. Startseite domgap 29.4 (1440) / 23.8 (390): groesster Posten bleiben ZUSATZ-Elemente (29/26, u. a. Intro-Text als zusaetzliche H2) und H3-Breiten der Feature-Karten (live 1345 px voll, POC textbreit).
6. Footer-Feature-Icons: live individuelle rote Icons, POC Chevrons (auf /kontakt/ sichtbar).

## Dateien
- `_context/parity/integration-merge-runde4.md` (dieser Bericht)
- `_context/parity/integration-runde4/meas.py`, `meas.json`, `meas.md`, `shots.py`, `domgap_local.py`, `domgap-summary.json`, `domgap-report.md`
- Screenshots/Roh-JSON des domgap-Laufs liegen nur im Scratch (`.../scratch/r4shots3`, `.../scratch/r4gap/{orig,poc}`), nicht im Repo.
