"""Kontrolle: Gesamthoehe + Top-Level-Bloecke fuer Hub /branchen/ und /features/local-ads/."""
import json, sys
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
BASE = sys.argv[1]; OUT = sys.argv[2]
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    for path in ["/branchen/", "/features/local-ads/"]:
        for w, h in [(1440, 900), (390, 844)]:
            ctx = br.new_context(viewport={"width": w, "height": h}); pg = ctx.new_page()
            pg.goto(BASE + path, wait_until="load", timeout=60000); pg.wait_for_timeout(800)
            H = pg.evaluate("document.documentElement.scrollHeight")
            for y in range(0, H, 800): pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(40)
            pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(300)
            res[f"{path}@{w}"] = pg.evaluate("""() => ({sh: document.documentElement.scrollHeight,
              blocks: [...document.querySelectorAll('main .blocks > [data-block]')].map(e => { const b=e.getBoundingClientRect(); return [e.dataset.block, Math.round(b.y+scrollY), Math.round(b.height)]; })})""")
            ctx.close()
    br.close()
json.dump(res, open(OUT, "w"), indent=1)
for k, v in res.items(): print(k, v["sh"], v["blocks"])
