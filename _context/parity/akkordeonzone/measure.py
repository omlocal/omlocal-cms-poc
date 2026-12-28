import json, sys, os
from playwright.sync_api import sync_playwright
BASE = "http://127.0.0.1:3587"
PAGES = sys.argv[1].split(",")
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
JS = """()=>{const out=[];document.querySelectorAll('main > *, main section, main [data-block]').forEach(s=>{const r=s.getBoundingClientRect();out.push({tag:s.tagName,blk:s.getAttribute('data-block'),cls:(s.className+'').slice(0,60),y:Math.round(r.top+scrollY),h:Math.round(r.height),bg:getComputedStyle(s).backgroundColor,pad:getComputedStyle(s).padding,t:((s.querySelector('h2,h3,button')||{}).textContent||'').trim().slice(0,40)})});return {H:document.documentElement.scrollHeight,out}}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe")
    res = {}
    for vp in [1440, 390]:
        c = b.new_context(viewport={"width": vp, "height": 900})
        for path in PAGES:
            pg = c.new_page(); pg.goto(BASE + path, wait_until="networkidle"); pg.wait_for_timeout(400)
            res[f"{path}@{vp}"] = pg.evaluate(JS)
            tag = path.strip('/').replace('/', '__')
            pg.screenshot(path=f"{OUT}/{tag}-{vp}.png", full_page=True); pg.close()
    b.close()
json.dump(res, open(OUT + "/measure.json", "w"), indent=1, ensure_ascii=False)
for k, v in res.items():
    print(k, v["H"])
