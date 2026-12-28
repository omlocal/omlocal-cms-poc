import json, sys
from playwright.sync_api import sync_playwright
PAGES = sys.argv[1].split(",")
BASE = "http://127.0.0.1:3587"
JS = """()=>{const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.left),Math.round(r.width)]};
const o={H:document.documentElement.scrollHeight};
const acc=document.querySelector('[data-block="accordion"]');
if(acc){const band=acc.closest('section');const cs=getComputedStyle(band);o.accBand=[R(band),cs.backgroundColor,cs.padding];o.acc=R(acc);
o.accItems=[...acc.querySelectorAll('button, summary')].map(R);const img=band.querySelector('img');o.accImg=img?R(img):null;
o.accHead=R(band.querySelector('h2'));}
const b=[...document.querySelectorAll('[data-variant="band"]')].map(e=>[R(e),getComputedStyle(e).backgroundColor,(e.querySelector('h2')||{}).textContent?.slice(0,30)]);o.bands=b;
const cta=document.querySelector('[data-block="ctaBanner"]');if(cta){o.ctaBand=[R(cta),getComputedStyle(cta).backgroundColor];o.ctaCard=R(cta.firstElementChild);const t=cta.querySelector('h2');o.ctaTitle=[R(t),t&&getComputedStyle(t).fontSize];o.ctaImg=R(cta.querySelector('img'));o.ctaBtn=R(cta.querySelector('a'));}
return o}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe")
    res = {}
    for vp in [1440, 390]:
        c = b.new_context(viewport={"width": vp, "height": 900})
        for path in PAGES:
            pg = c.new_page(); pg.goto(BASE + path, wait_until="networkidle"); pg.wait_for_timeout(400)
            res[f"{path}@{vp}"] = pg.evaluate(JS); pg.close()
    b.close()
json.dump(res, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
for k, v in res.items(): print(k, json.dumps(v, ensure_ascii=False))
