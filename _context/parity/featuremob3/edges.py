"""Alle Elemente, deren Ober- oder Unterkante in [y0,y1] liegt (POC/orig). python edges.py slug y0 y1 side [W]"""
import sys
from playwright.sync_api import sync_playwright
CH = "C:/Program Files/Google/Chrome/Application/chrome.exe"
s, y0, y1, side = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
W = int(sys.argv[5]) if len(sys.argv) > 5 else 390
base = {"orig": "https://omlocal.de", "poc": "http://localhost:3512"}[side]
JS = r"""([y0,y1])=>{const sy=scrollY;const o=[];document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.height<2)return;
const t=r.top+sy,b=r.bottom+sy;if(!((t>=y0&&t<=y1)||(b>=y0&&b<=y1)))return;const cs=getComputedStyle(e);
o.push(`${e.tagName} ${Math.round(t)}-${Math.round(b)} w${Math.round(r.width)} p${cs.padding} m${cs.margin} ${(e.className||'').toString().slice(0,50)} ${e.getAttribute('data-block')||''}`)});return o.join('\n')}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH)
    pg = b.new_page(viewport={"width": W, "height": 844})
    pg.goto(f"{base}/features/{s}/", wait_until="networkidle", timeout=90000)
    pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}scrollTo(0,0)}")
    pg.wait_for_timeout(500)
    print(pg.evaluate(JS, [y0, y1]))
