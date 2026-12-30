"""Final verification: heights, calculator boxes POC vs Original, price function, screenshots."""
import json
from playwright.sync_api import sync_playwright
O='https://omlocal.de'; P='http://localhost:3511'
OUT='C:/Users/ChristophEhrke/cms-pricing3/_context/'
JS=r"""()=>{const r=document.getElementById('locationRange');const g=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y+scrollY),Math.round(b.width),Math.round(b.height)]};
const findText=(t,sel)=>[...document.querySelectorAll(sel||'h2,h3,span,div,p')].find(e=>e.childElementCount==0&&e.textContent.trim()==t);
const p1=document.getElementById('listingPrice');const card=(el)=>{let e=el;while(e&&!(e.getBoundingClientRect().width>=360&&e.getBoundingClientRect().height>450))e=e.parentElement;return e};
const cards=[card(p1),card(document.getElementById('listingStorefinderPrice'))];
const lis=c=>[...c.querySelectorAll('li')].filter(l=>l.getBoundingClientRect().width<800).map(l=>Math.round(l.getBoundingClientRect().height));
const h2=[...document.querySelectorAll('h2')].map(h=>[h.textContent.trim().slice(0,25),g(h)[1]]);
return {H:document.documentElement.scrollHeight,
 iconTitle:g(findText('Anzahl Standorte auswählen','span')),count:g(document.getElementById('locationCount').parentElement),
 countFs:getComputedStyle(document.getElementById('locationCount')).fontSize,range:g(r),
 card1:g(cards[0]),card2:g(cards[1]),head1:g(cards[0].querySelector('h3').parentElement),h3fs:getComputedStyle(cards[0].querySelector('h3')).fontSize,
 price1:g(p1),priceFs:getComputedStyle(p1).fontSize,priceColor:getComputedStyle(p1).color,
 lis1:lis(cards[0]),lis2:lis(cards[1]),h2}}"""
def setv(pg,v):
  pg.evaluate("(v)=>{const r=document.getElementById('locationRange');const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(r,String(v));r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))}",v)
  pg.wait_for_timeout(200)
  return pg.evaluate("[locationCount.textContent,listingPrice.textContent,listingStorefinderPrice.textContent]")
res={}
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for w in (1440,390):
    for name,base in (('orig',O),('poc',P)):
      pg=b.new_page(viewport={'width':w,'height':900});pg.goto(base+'/pricing-rechner/',wait_until='networkidle');pg.wait_for_timeout(1200)
      pg.evaluate("window.scrollTo(0,document.body.scrollHeight)");pg.wait_for_timeout(800);pg.evaluate("window.scrollTo(0,0)");pg.wait_for_timeout(300)
      d=pg.evaluate(JS)
      if w==1440:
        d['prices']={v:setv(pg,v) for v in (10,100,150,1000,2200,5000)}; setv(pg,10)
      top=d['range'][1]-120
      pg.screenshot(path=OUT+f'p3-{name}-{w}.png',clip={'x':0,'y':top,'width':w,'height':1400 if w==1440 else 1500},full_page=True)
      res[f'{name}-{w}']=d
      pg2=b.new_page(viewport={'width':w,'height':900});pg2.goto(base+'/pricing/',wait_until='networkidle');pg2.wait_for_timeout(800)
      pg2.evaluate("window.scrollTo(0,document.body.scrollHeight)");pg2.wait_for_timeout(800)
      res[f'{name}-{w}']['pricingH']=pg2.evaluate("document.documentElement.scrollHeight")
  b.close()
json.dump(res,open(OUT+'pricing3-verify.json','w'),indent=1,ensure_ascii=False)
for w in (1440,390):
  o,q=res[f'orig-{w}'],res[f'poc-{w}']
  print('==',w)
  for k in o:
    if k=='h2':
      for a,c in zip(o[k],q[k]):print('  h2',a,'|',c)
    else: print(' ',k,o[k],'|',q.get(k),'OK' if o[k]==q.get(k) else '')
