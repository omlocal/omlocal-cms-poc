# Footer 665/1396 vs 710/1441 – Ursache (Live omlocal.de, 2026-12-31)

**Ergebnis:** Defekt im Original, kein Messartefakt, keine Footer-Variante, kein seiten-spezifisches CSS.

## Befund
- Footer-DOM ist auf allen Seiten identisch (gleiche 3 Container, gleiche Links). Die Differenz von 45 px steckt nur im Bottom-Container `.elementor-element-1f641e7`: 212→167 px (1440) bzw. 239→194 px (390).
- Grund: Das Widget `.elementor-element-acdf2a6.ctbtnborlabs` enthaelt den Borlabs-Shortcode-Span
  `<span class="borlabs-cookie-open-dialog-preferences" data-borlabs-cookie-type="button">`. Auf den betroffenen Seiten wird dieser Span **nicht von Borlabs gemountet** (kein `data-v-app`, kein `<button>`), also leer, 0 px hoch. Der Button "Cookie Einstellungen" (45 px) fehlt.
- Warum: Genau diese Seiten liefern 6 Script-URLs per `http://` aus (gecachte HTML-Variante mit falschem Schema). Chrome blockiert sie als Mixed Content:
  - borlabs-cookie.min.js, borlabs-cookie-legacy-backward-compatibility.min.js
  - elementor webpack.runtime, elementor-pro webpack-pro.runtime, premium-nav-menu, wp-emoji-release
- Korrelation 9/9: jede Seite mit Mixed Content hat 665/1396 und keinen Button; jede andere Seite hat 0 Mixed Content, 710/1441 und einen Button (`scan.json`). Reproduzierbar (2 Laeufe je Seite).
- Kein Consent-Banner-Artefakt: Der Footer-Screenshot (`live_footer_services.png` vs `live_footer_home.png`) zeigt keine Ueberdeckung. Der Button fehlt einfach.

## Betroffene Live-Seiten (41 Sitemap-URLs geprueft)
/services/, /features/reputation-management/, /use-cases/customer-service/, /use-cases/filial-marketing/,
/use-cases/news-angebotskommunikation/, /branchen/autowerkstaetten/, /branchen/lebensmitteleinzelhandel/,
/branchen/fitnessstudios/, /branchen/hotels/

## Entscheidung POC
Nicht nachgebaut. Der POC rendert den Cookie-Button immer (`ConsentOpenButton` in `Footer.tsx`), also 710/1441 auf allen Seiten.
Wer den Defekt nachbaut, nimmt Nutzern auf 9 Seiten den Weg, ihre Einwilligung zu widerrufen (DSGVO Art. 7 Abs. 3). Ausserdem haengt der Defekt am Cache des Originals, nicht am Seiteninhalt. Er ist also kein Design-Merkmal.
In Paritaetsvergleichen diese 9 Seiten beim Footer mit -45 px als bekannte Original-Abweichung fuehren.
