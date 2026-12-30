import sys,json
from playwright.sync_api import sync_playwright
J=r"""()=>{const h=[...document.querySelectorAll('h2')].find(e=>/Vorteile von/.test(e.innerText));if(!h)return 'noh2';
const hr=h.getBoundingClientRect();
const lis=[...document.querySelectorAll('li')].filter(l=>!l.closest('header,footer,nav')&&l.getBoundingClientRect().top>hr.top&&l.getBoundingClientRect().top<hr.top+900);
return {h2:[Math.round(hr.x),Math.round(hr.width),getComputedStyle(h).textAlign],li:lis.slice(0,2).map(l=>{const cs=getComputedStyle(l),ul=l.parentElement,uc=getComputedStyle(ul),r=l.getBoundingClientRect();const ic=l.querySelector('svg,i,span');
return {t:l.innerText.slice(0,25),x:Math.round(r.x),w:Math.round(r.width),ta:cs.textAlign,ulta:uc.textAlign,col:cs.color,marker:getComputedStyle(l,'::marker').color,lst:cs.listStyleType,ulcls:ul.className.slice(0,60),icon:ic?[ic.tagName,getComputedStyle(ic).color,getComputedStyle(ic).fill,ic.className&&ic.className.baseVal!==undefined?ic.className.baseVal:ic.className]:null,ulx:Math.round(ul.getBoundingClientRect().x),ulw:Math.round(ul.getBoundingClientRect().width),jc:uc.justifyContent+'/'+uc.alignItems+'/'+uc.display,html:l.outerHTML.slice(0,300)}})}}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for base in sys.argv[1].split(','):
   for w in (1440,390):
    pg=b.new_page(viewport={'width':w,'height':900})
    for s in sys.argv[2].split(','):
      pg.goto(base+'/branchen/'+s+'/',wait_until='networkidle');pg.wait_for_timeout(800)
      print(base[-12:],w,s,json.dumps(pg.evaluate(J),ensure_ascii=False,indent=0))
    pg.close()
