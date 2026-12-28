import json, sys
from playwright.sync_api import sync_playwright
PAGES = sys.argv[1].split(",")
JS = """()=>[...document.querySelectorAll('[data-elementor-type="wp-page"] > .e-parent')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height),getComputedStyle(e).backgroundColor,!!e.querySelector('.e-fas-exclamation'),!!e.querySelector('.elementor-widget-icon-box'),((e.querySelector('h1,h2')||{}).textContent||'').trim().slice(0,40)]})"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe")
    c = b.new_context(viewport={"width": 1440, "height": 900})
    res = {}
    for path in PAGES:
        pg = c.new_page(); pg.goto("https://omlocal.de" + path, wait_until="domcontentloaded", timeout=60000); pg.wait_for_timeout(1500)
        res[path] = pg.evaluate(JS); pg.close()
        for row in res[path]:
            if row[3]: print(path, row)
    b.close()
json.dump(res, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
