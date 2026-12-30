import sys,json
from playwright.sync_api import sync_playwright
J=r"""()=>{const o={};const h=document.querySelector('h1');if(h){const r=h.getBoundingClientRect();o.h1=[Math.round(r.x),Math.round(r.y+scrollY),Math.round(r.width),Math.round(r.height),getComputedStyle(h).textAlign]}
const lis=[...document.querySelectorAll('main li, .elementor-widget-text-editor li, article li')].filter(l=>!l.closest('header,footer,nav')&&l.getBoundingClientRect().height>0);
o.li=lis.slice(0,3).map(l=>{const cs=getComputedStyle(l);const ul=l.parentElement;const m=getComputedStyle(l,'::marker');return [l.innerText.slice(0,30),cs.textAlign,getComputedStyle(ul).textAlign,cs.color,m.color,cs.listStyleType,Math.round(l.getBoundingClientRect().x)]});
o.img=[...document.querySelectorAll('img')].filter(i=>/Software/.test(i.alt)).slice(0,2).map(i=>{const cs=getComputedStyle(i);return [i.alt,cs.borderRadius,cs.boxShadow,Math.round(i.getBoundingClientRect().width)]});return o}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for base in sys.argv[1].split(','):
   for w in (1440,390):
    pg=b.new_page(viewport={'width':w,'height':900})
    for s in sys.argv[2].split(','):
      pg.goto(base+'/branchen/'+s+'/',wait_until='networkidle');pg.wait_for_timeout(800)
      print(base[-12:],w,s,json.dumps(pg.evaluate(J),ensure_ascii=False))
    pg.close()
