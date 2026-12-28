"""Element-Dump (H1-H3, P-Anfaenge, IMG, Sektionen) POC /features/local-pages/ 390."""
import sys
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3341/features/local-pages/"
W = int(sys.argv[2]) if len(sys.argv) > 2 else 390
JS = r"""() => [...document.querySelectorAll('main section, main [data-block], h1,h2,h3,main p,main img, footer, details, summary')].map(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);
 return `${String(Math.round(r.top+scrollY)).padStart(5)} h=${String(Math.round(r.height)).padStart(4)} ${e.tagName} ${(e.dataset.block||'')} ${(e.className||'').toString().slice(0,38)} bg=${cs.backgroundColor} pad=${cs.paddingTop}/${cs.paddingBottom} | ${(e.innerText||e.alt||'').slice(0,40).replace(/\n/g,' ')}`}).join('\n')"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE)
    pg = b.new_page(viewport={'width': W, 'height': 844})
    pg.goto(URL, wait_until='networkidle'); pg.wait_for_timeout(500)
    print(pg.evaluate('document.documentElement.scrollHeight'))
    print(pg.evaluate(JS))
    pg.screenshot(path=f'poc_local-pages_{W}.png', full_page=True)
    b.close()
