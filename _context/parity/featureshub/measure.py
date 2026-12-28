"""Hoehen + Sektionen der POC-Seiten (1440/390). Usage: python measure.py [port] [out.json]"""
import json, sys
from playwright.sync_api import sync_playwright

PORT = sys.argv[1] if len(sys.argv) > 1 else '3341'
OUT = sys.argv[2] if len(sys.argv) > 2 else None
PAGES = ['/features/', '/features/local-pages/', '/use-cases/', '/branchen/apotheken/', '/branchen/']
JS = """() => {
 const m=document.querySelector('main');
 const secs=[...m.children].map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,cls:(e.className||'').toString().slice(0,60),y:Math.round(r.top+scrollY),h:Math.round(r.height)}});
 const cards=[...document.querySelectorAll('main a, main article, main li')].filter(e=>e.getBoundingClientRect().height>150).slice(0,12).map(e=>{const r=e.getBoundingClientRect();return [e.tagName,(e.className||'').toString().slice(0,40),Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.width)]});
 return {H:document.documentElement.scrollHeight, secs, cards, foot:Math.round(document.querySelector('footer')?.getBoundingClientRect().height||0)};
}"""
res = {}
with sync_playwright() as p:
    import os, glob
    exe = glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\ms-playwright\chromium-1255\chrome-win*\chrome.exe'))
    b = p.chromium.launch(executable_path=exe[0] if exe else None)
    for w, h in [(1440, 900), (390, 844)]:
        pg = b.new_page(viewport={'width': w, 'height': h})
        for u in PAGES:
            pg.goto(f'http://127.0.0.1:{PORT}{u}', wait_until='networkidle')
            pg.wait_for_timeout(400)
            res[f'{u}@{w}'] = pg.evaluate(JS)
            print(u, w, res[f'{u}@{w}']['H'])
        pg.close()
    b.close()
if OUT:
    json.dump(res, open(OUT, 'w'), indent=1)
