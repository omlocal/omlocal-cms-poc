import sys,json
from playwright.sync_api import sync_playwright
J=r"""()=>{const h=[...document.querySelectorAll('h2')].find(e=>/Vorteile von/.test(e.innerText));const hr=h.getBoundingClientRect();
const out=[];document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.top>hr.bottom-2&&r.top<hr.bottom+260&&r.height>0&&!e.closest('footer')){const cs=getComputedStyle(e);out.push([e.tagName,(e.className.baseVal??e.className).toString().slice(0,50),Math.round(r.x),Math.round(r.y-hr.bottom),Math.round(r.width),Math.round(r.height),cs.textAlign,cs.color,cs.fill,cs.justifyContent,(e.children.length?'':e.textContent.trim().slice(0,30))].join(' | '))}});return out.slice(0,40)}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for base in sys.argv[1].split(','):
   for w in [int(x) for x in sys.argv[3].split(',')]:
    pg=b.new_page(viewport={'width':w,'height':900})
    pg.goto(base+'/branchen/'+sys.argv[2]+'/',wait_until='networkidle');pg.wait_for_timeout(800)
    print('==',base,w);print("\n".join(pg.evaluate(J)))
