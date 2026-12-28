# Validierung fix/integration @ 7af4849

Datum: 2026-12-28. Server: `next start -p 3418`. Browser: Chrome headless (Playwright), Viewports 1440x900 + 390x900, networkidle + Durchscrollen.

## Build & Seeds

| Check | Ergebnis |
|---|---|
| git status vorher | sauber |
| rm -rf .next/cache | ok |
| npx tsc --noEmit | PASS (Exit 0) |
| npm run build | PASS (Exit 0; nach Fix erneut Exit 0) |
| seed:all | PASS 44/44, 0 failed, 0 Fehler |
| seed:globals | PASS |
| seed:redirects | PASS (REDIRECT_IMPORT_OK) |

## Smoke 17 Seiten x 2 Viewports

Kriterien: HTTP 200, genau 1 h1, scrollWidth==clientWidth, 0 kaputte Bilder, 0 Konsolenfehler.

| Seite | 1440 | 390 |
|---|---|---|
| / | PASS | PASS |
| /branchen/ | PASS | PASS |
| /branchen/apotheken/ | PASS | PASS |
| /branchen/steuerberater/ | PASS | PASS |
| /branchen/spa-und-beauty-services/ | PASS | PASS |
| /features/local-ads/ | PASS | PASS |
| /features/reputation-management/ | PASS | PASS |
| /services/ | PASS | PASS |
| /services/implementierung/ | PASS | PASS |
| /use-cases/ | PASS | PASS |
| /use-cases/brand-management/ | PASS | PASS |
| /pricing/ | PASS | PASS |
| /ueber-uns/ | PASS | PASS |
| /terminbuchen/ | PASS | PASS |
| /kontakt/ | PASS | PASS |
| /datenschutz/ | PASS | FAIL auf 7af4849 (Overflow +314 px), PASS nach Fix |
| /pricing-rechner/ | PASS | PASS |

**Fix:** /datenschutz/ @390 lief durch lange, unumbrechbare URLs (bfdi.bund.de, account.microsoft.com, tools.google.com) 314 px ueber. `RichText.module.css`: `.rt a { overflow-wrap: anywhere; }` → Overflow 0.

## Detailchecks

| Check | Ergebnis |
|---|---|
| Startseite 1440: Sektionsbaender | PASS — `rgb(246,246,246)` (#f6f6f6) 2x, kein #666666 |
| Startseite 1440: Intro-Zeile | PASS — „Verbessere Deine lokale SEO, steigere den Kundenfluss …“ |
| Startseite 1440: H2-Farben | PASS — #292929 / #E50812 / #3F444B |
| Startseite 1440: Bullets | PASS — 51 `li` in main |
| Spa-Branche: Intro-Karte `[data-block=infoBox][data-variant=card]` | PASS (1440+390) — Label „Spa- und Beauty-Ketten“ 20 px #E50812, Pfeil-Link `#weiterlesen` mit SVG 50 px rot |

## Hoehen (scrollHeight, px) POC vs. Original

| Seite | Orig 1440 | POC 1440 | Δ | Orig 390 | POC 390 | Δ |
|---|---|---|---|---|---|---|
| / | 9863 | 9532 | −331 (−3,4 %) | 14886 | 14794 | −92 |
| /branchen/ | 3907 | 3892 | −15 | 8205 | 8502 | +297 (+3,6 %) |
| apotheken | 8926 | 8912 | −14 | 13173 | 13132 | −41 |
| local-ads | 5245 | 5249 | +4 | 8676 | 8562 | −114 |
| reputation | 5213 | 5241 | +28 | 8561 | 8526 | −35 |
| services | 2374 | 2398 | +24 | 3696 | 3718 | +22 |
| implementierung | 5487 | 5496 | +9 | 9556 | 9498 | −58 |
| use-cases | 2419 | 2404 | −15 | 4213 | 4190 | −23 |
| brand-management | 4866 | 4902 | +36 | 8729 | 8663 | −66 |
| pricing | 4599 | 4605 | +6 | – | 7223 | – |
| ueber-uns | 4778 | 4761 | −17 | 7844 | 7783 | −61 |
| terminbuchen | 1631? | 1381 | −250 (Orig-Wert unsicher) | – | 2259 | – |

Alle Seiten ausser / (1440, −3,4 %), /branchen/ (390, +3,6 %) und terminbuchen liegen innerhalb von ±1,5 %.

## Fazit

7af4849 ist gruen bis auf einen Fehler (/datenschutz/ @390 Overflow). Der Fix ist im Worktree committet. Offen/zu beobachten: Startseite Desktop −331 px, /branchen/ mobil +297 px, terminbuchen (Original-Referenz unsicher).
