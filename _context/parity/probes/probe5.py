import sys,json
from playwright.sync_api import sync_playwright
J=r"""()=>{const i=[...document.querySelectorAll('img')].find(i=>/Local Listings/.test(i.alt));const a=[];for(let e=i,n=0;e&&n<5;e=e.parentElement,n++){const c=getComputedStyle(e),r=e.getBoundingClientRect();a.push([e.tagName,e.className.toString().slice(0,50),c.borderRadius,c.boxShadow,c.overflow,Math.round(r.width)+'x'+Math.round(r.height),c.filter].join(' | '))}
const h=[...document.querySelectorAll('h2')].find(e=>/Vorteile von/.test(e.innerText));for(let e=h,n=0;e&&n<4;e=e.parentElement,n++){const r=e.getBoundingClientRect();a.push('H2anc '+e.tagName+' '+e.className.toString().slice(0,60)+' '+Math.round(r.x)+' '+Math.round(r.width)+' main:'+JSON.stringify(document.querySelector('main')?.dataset))}return a}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for base in sys.argv[1].split(','):
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.goto(base+'/branchen/apotheken/',wait_until='networkidle');pg.wait_for_timeout(800)
    print('==',base);print("\n".join(pg.evaluate(J)))
