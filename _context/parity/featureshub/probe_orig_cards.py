"""Mobile/Desktop-Kartenmasse im Original-Mirror /features/ (Loop-Items)."""
import json, os
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
URL = "file:///" + os.path.join(os.path.dirname(os.path.abspath(__file__)), "orig_mirror", "features.html").replace("\\", "/")
JS = r"""() => {
 const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.left),Math.round(r.width)]};
 const items=[...document.querySelectorAll('.e-loop-item')];
 const out={H:document.documentElement.scrollHeight, items:items.map(R)};
 const it=items[0]; if(it){ out.inner=[...it.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().height>0).slice(0,40).map(e=>{const cs=getComputedStyle(e);return [e.tagName,(e.className||'').toString().slice(0,50),...R(e),cs.paddingTop,cs.paddingBottom,cs.fontSize,cs.lineHeight,cs.marginBottom,cs.borderTopWidth,cs.borderRadius,(e.innerText||'').slice(0,30).replace(/\n/g,' ')]}); }
 const g=items[0]?.parentElement; if(g){const cs=getComputedStyle(g); out.grid=[...R(g),cs.gap,cs.rowGap,cs.display]; out.sec=R(g.closest('.e-con, section')||g);}
 return out;}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE)
    for w in (390, 1440):
        pg = b.new_page(viewport={'width': w, 'height': 844})
        pg.goto(URL, wait_until='load'); pg.wait_for_timeout(2500)
        print(w, json.dumps(pg.evaluate(JS), ensure_ascii=False, indent=0))
    b.close()
