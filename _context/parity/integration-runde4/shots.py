"""Sichtvergleich-Shots 1440: orig live vs POC, echte Consent-Dialoge beider Seiten ausgeblendet."""
import sys, os
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).parent
OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
P = ["/", "/branchen/apotheken/", "/features/local-ads/", "/pricing/", "/kontakt/", "/services/"]
B = {"orig": "https://omlocal.de", "poc": os.environ.get("POC_BASE", "http://localhost:3521")}
HIDE = ("#BorlabsCookieBox,#BorlabsCookieWidget,#usercentrics-root,.cmplz-cookiebanner,"
        "#CybotCookiebotDialog,[class*=CookieBanner]{display:none!important}")
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe")
    c = br.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    pg = c.new_page()
    for path in P:
        for side, base in B.items():
            pg.goto(base + path, wait_until="domcontentloaded", timeout=60000)
            try: pg.wait_for_load_state("networkidle", timeout=15000)
            except Exception: pass
            pg.add_style_tag(content=HIDE)
            pg.evaluate("""async () => { const h=()=>document.documentElement.scrollHeight;
              for(let y=0;y<h();y+=600){ scrollTo(0,y); await new Promise(r=>setTimeout(r,80)); }
              scrollTo(0,h()); await new Promise(r=>setTimeout(r,500));
              document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');
              await new Promise(r=>setTimeout(r,800)); scrollTo(0,0); await new Promise(r=>setTimeout(r,400)); }""")
            pg.wait_for_timeout(400)
            pg.add_style_tag(content=HIDE)
            broken = pg.evaluate("""() => [...document.querySelectorAll('main img')].filter(i => !i.complete || i.naturalWidth === 0).map(i => (i.currentSrc || i.src || '').split('/').pop().slice(0, 40))""")
            n = path.strip('/').replace('/', '_') or 'home'
            # Voll-seiten-Capture ueber einen hohen Viewport statt full_page=True:
            # full_page verschiebt vh-/sticky-Sektionen und laesst Bilder leer.
            pg.add_style_tag(content=HIDE)
            H = pg.evaluate("document.documentElement.scrollHeight")
            pg.set_viewport_size({"width": 1440, "height": H})
            pg.wait_for_timeout(900)
            pg.screenshot(path=str(OUT / f"{n}-1440-{side}.png"))
            pg.set_viewport_size({"width": 1440, "height": 900})
            print(side, path, "broken_imgs=", len(broken), broken[:5], flush=True)
    c.close(); br.close()
