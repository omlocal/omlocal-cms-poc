import sys,json
from playwright.sync_api import sync_playwright
J=r"""()=>[...document.querySelectorAll('li')].filter(l=>!l.closest('header,footer,nav,[class*=elementor-nav],[class*=swiper],[class*=logo i],[class*=Logo]')&&l.getBoundingClientRect().height>0&&l.innerText.trim()).slice(0,6).map(l=>{const cs=getComputedStyle(l),r=l.getBoundingClientRect();const ic=l.querySelector('svg,i');return [l.innerText.trim().slice(0,25),Math.round(r.x),Math.round(r.width),cs.textAlign,cs.listStyleType,getComputedStyle(l,'::marker').color,ic?getComputedStyle(ic).fill+'/'+getComputedStyle(ic).color:'-',getComputedStyle(l.parentElement).justifyContent,l.className.toString().slice(0,40)].join(' | ')})"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for base in sys.argv[1].split(','):
   for w in [int(x) for x in sys.argv[3].split(',')]:
    pg=b.new_page(viewport={'width':w,'height':900})
    for s in sys.argv[2].split(','):
     pg.goto(base+'/branchen/'+s+'/',wait_until='networkidle');pg.wait_for_timeout(800)
     print('==',base,w,s);print("\n".join(pg.evaluate(J)))
