"""Hero-Elemente /branchen/ mobil: Mirror (ohne Arg) oder POC-URL."""
import json, os, sys
from playwright.sync_api import sync_playwright
EXE = r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
URL = sys.argv[1] if len(sys.argv) > 1 else "file:///" + os.path.join(os.path.dirname(os.path.abspath(__file__)), "orig_mirror", "branchen.html").replace("\\", "/")
W = int(sys.argv[2]) if len(sys.argv) > 2 else 390
JS = r"""() => {
 const h1=document.querySelector('h1'); const out=[];
 let e=h1; for(let i=0;i<7&&e;i++){e=e.parentElement;}
 const root=e;
 for(const n of root.querySelectorAll('*')){const r=n.getBoundingClientRect(); if(r.height<8||r.top+scrollY>800) continue;
   const cs=getComputedStyle(n); if(!['DIV','SECTION','H1','A','IMG','P','SPAN','FIGURE','HEADER'].includes(n.tagName)) continue;
   out.push([n.tagName,(n.className||'').toString().slice(0,45),Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.left),Math.round(r.width),cs.padding,cs.margin,cs.gap,(n.innerText||'').trim().slice(0,20).replace(/\n/g,' ')]);}
 return out;}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE)
    pg = b.new_page(viewport={'width': W, 'height': 844})
    pg.goto(URL, wait_until='load'); pg.wait_for_timeout(2500)
    for r in pg.evaluate(JS): print(json.dumps(r, ensure_ascii=False))
    b.close()
