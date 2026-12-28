"""Verifikation Fix-Lane CTA-BILD / LOGO-LEISTE.

Misst auf dem POC (next start) 5 Seiten x 2 Viewports:
- CTA-Banner: Karte, Bildspalte (img vorhanden? Groesse? Seite?), Hoehe des Banners
- Logo-Leiste: Bandhoehe, Spalten, Anzahl/Reihenfolge der Logos (src), Logogroessen
- Seitenhoehe gesamt

Aufruf:  python verify-ctabild.py http://127.0.0.1:3212
Schreibt  _context/parity/ctabild-mess.json  und shot_*.png
"""
import json
import sys
from playwright.sync_api import sync_playwright

EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3212"
OUT = "_context/parity"
PAGES = ["/", "/branchen/", "/branchen/apotheken/", "/features/local-ads/", "/services/local-seo/"]
VIEW = [(1440, 900), (390, 844)]

JS = r"""() => {
  const rect = e => { const b = e.getBoundingClientRect(); return {y: Math.round(b.y + scrollY), h: Math.round(b.height), w: Math.round(b.width), x: Math.round(b.x)}; };
  const out = {sh: document.documentElement.scrollHeight};
  const cta = document.querySelector('[data-block="ctaBanner"]');
  if (cta) {
    const card = cta.querySelector('[data-image-side]');
    const img = cta.querySelector('img');
    const media = img ? img.parentElement : cta.querySelector('[aria-hidden="true"]');
    out.cta = {
      ...rect(cta),
      card: card ? {...rect(card), cols: getComputedStyle(card).gridTemplateColumns} : null,
      side: card ? card.getAttribute('data-image-side') : null,
      img: img ? {...rect(img), src: img.getAttribute('src'), fit: getComputedStyle(img).objectFit,
                   loaded: img.complete && img.naturalWidth > 0, natural: [img.naturalWidth, img.naturalHeight]} : null,
      media: media ? rect(media) : null,
      title: (cta.innerText||'').replace(/\s+/g,' ').slice(0,60),
    };
  }
  const ctaAll = [...document.querySelectorAll('[data-block="ctaBanner"]')];
  out.ctaCount = ctaAll.length;
  out.ctaSides = ctaAll.map(c => { const d = c.querySelector('div[data-image-side]'); const i = c.querySelector('img'); return {side: d?.getAttribute('data-image-side'), img: i ? i.getAttribute('src') : null, ...rect(c)}; });
  const ls = document.querySelector('[data-block="logoStrip"]');
  if (ls) {
    const ul = ls.querySelector('ul');
    const lis = ul ? [...ul.children] : [];
    out.logo = {
      ...rect(ls),
      bg: getComputedStyle(ls).backgroundColor,
      pad: getComputedStyle(ls).padding,
      heading: (ls.querySelector('h1,h2,h3,h4')?.innerText || '').replace(/\s+/g,' ').slice(0,70),
      cols: ul ? getComputedStyle(ul).gridTemplateColumns : null,
      rows: ul ? getComputedStyle(ul).rowGap : null,
      logos: [...ls.querySelectorAll('img')].map(i => ({...rect(i), file: (i.getAttribute('src')||'').split('/').pop()})),
    };
  }
  return out;
}"""

res = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    for path in PAGES:
        for (w, h) in VIEW:
            ctx = br.new_context(viewport={"width": w, "height": h})
            pg = ctx.new_page()
            pg.goto(BASE + path, wait_until="load", timeout=90000)
            pg.wait_for_timeout(600)
            H = pg.evaluate("document.documentElement.scrollHeight")
            for y in range(0, H, 800):
                pg.evaluate(f"window.scrollTo(0,{y})")
                pg.wait_for_timeout(50)
            pg.evaluate("window.scrollTo(0,0)")
            pg.wait_for_timeout(500)
            res[f"{path}@{w}"] = pg.evaluate(JS)
            name = path.strip('/').replace('/', '_') or 'home'
            pg.screenshot(path=f"{OUT}/fix-ctabild-{name}-{w}.png", full_page=True)
            ctx.close()
    br.close()

json.dump(res, open(f"{OUT}/ctabild-mess.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

for k, v in res.items():
    c = v.get("cta") or {}
    l = v.get("logo") or {}
    print(f"{k:38s} sh={v['sh']:6d}  ctaH={c.get('h')} card={c.get('card',{}) and c['card']['cols']} side={c.get('side')} "
          f"img={'JA '+str(c.get('img',{}).get('w'))+'x'+str(c.get('img',{}).get('h')) if c.get('img') else 'NEIN'} "
          f"loaded={c.get('img',{}).get('loaded') if c.get('img') else None} "
          f"logoBand={l.get('h')} cols={l.get('cols')} logos={[x.get('file') for x in l.get('logos',[])]}")
