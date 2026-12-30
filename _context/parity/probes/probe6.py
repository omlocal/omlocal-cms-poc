import sys,json
from playwright.sync_api import sync_playwright
J=r"""(pats)=>pats.map(p=>{const els=[...document.querySelectorAll('p,h1,h2,h3,span,div,img')].filter(e=>(e.tagName=='IMG'?e.alt:e.innerText||'').includes(p));const e=els.length?els[els.length-1]:null;if(!e)return p+' => NONE';
// smallest
let s=els.reduce((a,b)=>(a.innerText||'').length<= (b.innerText||'').length?a:b);const r=s.getBoundingClientRect(),c=getComputedStyle(s);return p+' => '+s.tagName+' '+s.className.toString().slice(0,40)+' '+Math.round(r.x)+','+Math.round(r.y+scrollY)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' vis='+c.visibility+' disp='+c.display+' op='+c.opacity+' parent='+s.parentElement.tagName+':'+(s.parentElement.innerText||'').slice(0,60).replace(/\n/g,'/')})"""
pats=["Maximiere die Reichweite","Apothekenketten","Mit OMlocal! kannst Du","Lass Dich von den Vorteilen","Local Marketing für Apotheken","Nutze die Chance"]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for base in sys.argv[1].split(','):
    pg=b.new_page(viewport={'width':1440,'height':900})
    pg.goto(base+'/branchen/apotheken/',wait_until='networkidle');pg.wait_for_timeout(800)
    print('==',base);print("\n".join(pg.evaluate(J,pats)))
