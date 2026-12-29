# Fix: CTA-Karte Radius/Schatten + Reste (Branch fix/ctaradius, Basis d7841b2)

## Original (live omlocal.de, Playwright, Chrome, 1440 + 390)
CTA-Karte = `.elementor-widget-container` um `.elementor-cta`: `border-radius: 20px`,
`box-shadow: rgba(0,0,0,.5) 0 0 10px 0` (auf /branchen/steuerberater, /branchen/hotels, /pricing identisch).

## Änderungen
- `CtaBanner.module.css` `.card`: Radius 16 → **20 px**, Schatten `0 0 10px -5px` → **`0 0 10px 0`** rgba(0,0,0,.5). Global (alle CTA-Banner).
- `LogoStrip.module.css`: die local-sea-Regel `.section { margin: 0 }` gilt jetzt auch für `services/local-seo` (Logo-Band volle Breite, keine +20-px-Lücke).

## Messung nachher (POC vs. live, scrollHeight)
| Seite | 1440 POC / live | 390 POC / live | CTA-Karte POC |
|---|---|---|---|
| /branchen/steuerberater/ | 8989 / 9006 (−17) | 13669 / 13631 (+38) | 20px, 0 0 10px 0, h 648 / 918 (= live) |
| /services/local-seo/ | **4922 / 4920 (+2)** (vorher 4942) | **9054 / 9053 (+1)** (vorher 9074) | 20px, h 600 / 738 |
| /services/local-sea/ | 4822 / 4840 | 8562 / 8584 | 20px |
| /branchen/apotheken/ | 8909 / 8926 | 13147 / 13173 | 20px |
| /branchen/hotels/ | 8840 / 8812 (+28) | 13488 / 13469 | 20px, h 600 / 828 (= live) |
| /pricing/ | 4645 / 4599 | 7263 / 7298 | 20px |
CTA-Höhen sind auf allen Seiten POC = live. Verbleibende −17…−23 auf mehreren Seiten = globaler Footer (bekannt, nicht Teil dieses Auftrags).

## Punkt 2 – /branchen/hotels/ Desktop +28 (nur gemessen)
Sektionsvergleich: Footer-Start **8147 = 8147** (POC = live), die CTA-Karte ist live heute 600 px (Foto lädt) = POC.
Die +28 kommen **ausschließlich aus dem Footer-Block** (POC 693 vs. live 665 auf dieser Seite). Mit dem
CTA-Foto bzw. dem früheren kaputten Referenzbild hat die Abweichung nichts zu tun → nichts nachgebaut.

## Punkt 3 – /branchen/steuerberater/ mobil +38 (Ursache geklärt, bewusst NICHT angeglichen)
H2-Vergleich: bis „Warum lokales…“ Δ 0/1; die H2 „Warum lokales Online-Marketing für **Steuerberatungsunternehmen** …“
ist 192 statt 160 hoch (+32), „Vorteile von OMlocal! für Steuerberatungsunternehmen“ 96 statt 64 (+32) → Inhalt +60/61, Footer −23 ⇒ +38.
Ursache: Das Wort ist bei 32 px **432 px** breit, die Spalte 370 px. Live läuft es über (`scrollWidth 432`, Dokument 473 px breit,
`body overflow-x: hidden`) und wird am rechten Rand **abgeschnitten**. Der POC bricht es absichtlich um (`Heading.module.css`
`overflow-wrap: break-word`, dokumentierte Entscheidung) → je eine Zeile mehr. Wenn man auf die Live-Höhe angleicht, kopiert man
einen Darstellungsfehler (abgeschnittener Text). Daher unverändert. Andere Möglichkeit, falls gewünscht: H2 auf dieser Seite mobil ≈27 px groß (das Wort passt dann, Zeilenzahl = live), weicht aber typografisch vom Original ab.

## Verifikation
- `tsc --noEmit` 0; `seed:all` 44/44 (0 failed) + `seed:globals`; `next build --webpack` EXIT 0 (frisches `.next`); `next start -p 3011`.
- Playwright 1440 + 390 auf allen 6 Seiten: berechneter Stil der CTA-Karte `20px` / `rgba(0,0,0,.5) 0 0 10px 0`.
- Vision-Check: /pricing 1440 CTA mit runden Ecken + weichem Schatten, keine Überlappung; local-seo 390: Logo-Band geht ohne Lücke in das dunkle Band über.
- Kein Push/Deploy.
