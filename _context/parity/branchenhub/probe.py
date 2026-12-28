"""Karten-/Heromasse /branchen/: Original-Mirror (ohne Arg) oder POC-URL (Arg)."""
import json, os, sys
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
URL = sys.argv[1] if len(sys.argv) > 1 else "file:///" + os.path.join(os.path.dirname(os.path.abspath(__file__)), "orig_mirror", "branchen.html").replace("\\", "/")
WIDTHS = [int(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else [390, 1440]
JS = r"""() => {
 const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.left),Math.round(r.width)]};
 let items=[...document.querySelectorAll('.e-loop-item')];
 if(!items.length) items=[...document.querySelectorAll('[class*="CardGrid_card__"]')];
 const out={H:document.documentElement.scrollHeight};
 out.items=items.map(e=>{const t=e.querySelector('h2,h3,h4,figcaption,[class*=caption],p'),p=e.querySelector('p'),i=e.querySelector('img');
   return [...R(e),t?R(t)[1]:0,p?R(p)[1]:0,i?R(i)[1]:0,(t?t.innerText:'').slice(0,28)]});
 out.heads=[...document.querySelectorAll('h1,h2')].slice(0,4).map(e=>{const cs=getComputedStyle(e);return [e.tagName,...R(e),cs.fontSize,cs.lineHeight,(e.innerText||'').slice(0,40)]});
 out.ps=[...document.querySelectorAll('p')].filter(e=>e.getBoundingClientRect().height>0).slice(0,3).map(e=>{const cs=getComputedStyle(e);return [...R(e),cs.fontSize,cs.lineHeight,(e.innerText||'').slice(0,40)]});
 const f=document.querySelector('footer'); if(f) out.footer=R(f);
 return out;}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE)
    for w in WIDTHS:
        pg = b.new_page(viewport={'width': w, 'height': 844})
        pg.goto(URL, wait_until='load'); pg.wait_for_timeout(2500)
        pg.evaluate("window.scrollTo(0,document.body.scrollHeight)"); pg.wait_for_timeout(1200); pg.evaluate("window.scrollTo(0,0)")
        print(w, json.dumps(pg.evaluate(JS), ensure_ascii=False))
    b.close()
