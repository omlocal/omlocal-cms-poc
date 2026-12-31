import json,sys
from playwright.sync_api import sync_playwright
P=["/","/branchen/","/branchen/apotheken/","/features/local-pages/","/features/local-ads/","/features/reputation-management/","/services/","/services/individuelle-anpassung/","/pricing/","/pricing-rechner/","/kontakt/","/use-cases/","/ueber-uns/"]
SH={"/","/branchen/apotheken/","/features/local-ads/","/pricing/","/kontakt/","/services/"}
B={"orig":"https://omlocal.de","poc":"http://localhost:3515"}
SHOT=sys.argv[1]
JS="""()=>{const b=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top+scrollY),Math.round(r.width),Math.round(r.height)]};
const f=document.querySelector('footer');const calc=[...document.querySelectorAll('[class*=PriceCalculator] [class*=card], .elementor-price-table, [class*=PriceTableCard], [class*=priceCard]')].find(e=>e.getBoundingClientRect().height>50);
return {h:document.documentElement.scrollHeight,h1:b(document.querySelector('h1')),h2:b(document.querySelector('main h2, h2')),footer:f?Math.round(f.getBoundingClientRect().height):null,card:b(calc),
fonts:[...document.fonts].filter(x=>x.status=='loaded').map(x=>x.family).filter((v,i,a)=>a.indexOf(v)==i)}}"""
out={}
with sync_playwright() as p:
  br=p.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe")
  for w,hh in ((1440,900),(390,844)):
    c=br.new_context(viewport={"width":w,"height":hh}); pg=c.new_page()
    for path in P:
      for side,base in B.items():
        try:
          pg.goto(base+path,wait_until="networkidle",timeout=60000)
        except Exception: pass
        pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)}")
        pg.wait_for_timeout(500)
        out[f"{path}|{w}|{side}"]=pg.evaluate(JS)
        if w==1440 and path in SH:
          n=(path.strip('/').replace('/','_') or 'home')
          pg.screenshot(path=f"{SHOT}/{n}-1440-{side}.png",full_page=True)
    c.close()
  br.close()
json.dump(out,open(sys.argv[2],"w"),indent=1)
