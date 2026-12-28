import json, sys
from playwright.sync_api import sync_playwright
PAGES = sys.argv[1].split(",")
JS = """()=>{const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.left),Math.round(r.width)]};
const o={H:document.documentElement.scrollHeight};
const cta=document.querySelector('.elementor-widget-call-to-action');
if(cta){const band=cta.closest('.e-parent');o.ctaBand=[R(band),getComputedStyle(band).backgroundColor];o.ctaCard=R(cta.querySelector('.elementor-cta'));o.ctaContent=R(cta.querySelector('.elementor-cta__content'));o.ctaBg=R(cta.querySelector('.elementor-cta__bg-wrapper'));const t=cta.querySelector('.elementor-cta__title');o.ctaTitle=[R(t),getComputedStyle(t).fontSize];o.ctaBtn=R(cta.querySelector('.elementor-cta__button'));}
const acc=document.querySelector('.elementor-widget-accordion');
if(acc){const band=acc.closest('.e-parent');o.accBand=[R(band),getComputedStyle(band).backgroundColor,getComputedStyle(band).padding];o.acc=R(acc);o.accItems=[...acc.querySelectorAll('.elementor-tab-title, summary')].map(R);
const img=band.querySelector('img');o.accImg=img?[R(img),img.currentSrc.slice(-60)]:null;}
o.parents=[...document.querySelectorAll('main .e-parent, [data-elementor-type="wp-page"] > .e-parent, .elementor > .e-parent')].map(e=>[R(e),getComputedStyle(e).backgroundColor,(e.querySelector('h1,h2')||{}).textContent?.trim().slice(0,35)]);
return o}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe")
    res = {}
    for vp in [1440, 390]:
        c = b.new_context(viewport={"width": vp, "height": 900}, user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36")
        for path in PAGES:
            pg = c.new_page(); pg.goto("https://omlocal.de" + path, wait_until="networkidle", timeout=60000)
            pg.mouse.wheel(0, 20000); pg.wait_for_timeout(1500)
            res[f"{path}@{vp}"] = pg.evaluate(JS); pg.close()
    b.close()
json.dump(res, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
print(json.dumps(res, ensure_ascii=False)[:6000])
