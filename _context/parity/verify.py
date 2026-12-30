import json
from playwright.sync_api import sync_playwright
J=r"""()=>{const o={};const b=e=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y+scrollY),Math.round(r.width),Math.round(r.height)]};
o.h1=b(document.querySelector('h1'));const h=[...document.querySelectorAll('h2')].find(e=>/Vorteile von/.test(e.innerText));o.h2v=h?b(h).slice(0,1).concat(b(h)[2]):null;
const t=[...document.querySelectorAll('h3')].find(e=>{let y=e.getBoundingClientRect().top;return h&&y>h.getBoundingClientRect().top});
o.item=t?[getComputedStyle(t).textAlign,b(t)[0]]:null;
const ic=[...document.querySelectorAll('svg')].find(s=>h&&s.getBoundingClientRect().top>h.getBoundingClientRect().bottom&&s.getBoundingClientRect().width==50);
o.icon=ic?[Math.round(ic.getBoundingClientRect().x),getComputedStyle(ic).fill]:null;
const i=[...document.querySelectorAll('img')].find(i=>/Software Local Listings/.test(i.alt));if(i){let s='none';for(let e=i,n=0;e&&n<3;e=e.parentElement,n++){const f=getComputedStyle(e).filter;if(f!=='none'){s=f;break}}o.img=[getComputedStyle(i).borderRadius,s]}return o}"""
pages="apotheken zahnaerzte fachhandel hotels gastronomie fitnessstudios steuerberater spa-und-beauty-services autowerkstaetten".split()
bad=0
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for w in (1440,390):
    pg=b.new_page(viewport={'width':w,'height':900})
    for s in pages:
      r={}
      for k,base in (('o','https://omlocal.de'),('p','http://localhost:3509')):
        try:
          pg.goto(base+'/branchen/'+s+'/',wait_until='networkidle',timeout=60000);pg.wait_for_timeout(600);r[k]=pg.evaluate(J)
        except Exception as e: r[k]=str(e)[:80]
      d={k:(r['o'].get(k),r['p'].get(k)) for k in r['o'] if isinstance(r['o'],dict) and isinstance(r['p'],dict)}
      diff={k:v for k,v in d.items() if (k=='h1' and v[0] and v[1] and max(abs(a-b) for a,b in zip(v[0],v[1]))>4) or (k!='h1' and v[0]!=v[1])}
      bad+=bool(diff); print(w,s,'OK' if not diff else diff)
print('pages with diffs',bad)
