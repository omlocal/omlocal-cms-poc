import json, sys
from playwright.sync_api import sync_playwright
JS = """()=>{const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.left),Math.round(r.width)]};
const acc=document.querySelector('.elementor-widget-accordion');const o={};
o.items=[...acc.querySelectorAll('.elementor-accordion-item')].map(e=>{const cs=getComputedStyle(e);return [R(e),cs.border,cs.marginBottom]});
const t=acc.querySelector('.elementor-tab-title');const tc=getComputedStyle(t);o.title=[R(t),tc.padding,tc.border,tc.fontSize,tc.lineHeight,tc.fontWeight,tc.backgroundColor];
const c=acc.querySelector('.elementor-tab-content');const cc=getComputedStyle(c);o.content=[R(c),cc.padding,cc.border,cc.fontSize,cc.lineHeight];
const col=acc.closest('.e-con:not(.e-parent)');o.col=col?R(col):null;
const band=acc.closest('.e-parent');o.band=[R(band),getComputedStyle(band).padding];
o.kids=[...band.querySelectorAll('.elementor-widget')].map(e=>[e.dataset.widget_type,R(e)]);
o.cons=[...band.querySelectorAll('.e-con')].map(e=>[R(e),getComputedStyle(e).padding,getComputedStyle(e).flexDirection, getComputedStyle(e).gap]);
return o}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe")
    res = {}
    for vp in [1440, 390]:
        c = b.new_context(viewport={"width": vp, "height": 900})
        for path in sys.argv[1].split(","):
            pg = c.new_page(); pg.goto("https://omlocal.de" + path, wait_until="networkidle", timeout=60000); pg.wait_for_timeout(800)
            res[f"{path}@{vp}"] = pg.evaluate(JS); pg.close()
    b.close()
json.dump(res, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
for k, v in res.items(): print(k, json.dumps(v, ensure_ascii=False))
