from playwright.sync_api import sync_playwright
JS=r"""()=>{const o=[];const t=document.querySelector('.elementor-price-table');
const q=(sel)=>t.querySelector(sel);
const f=(el,ps)=>{const c=getComputedStyle(el,ps);return {content:c.content,display:c.display,w:c.width,h:c.height,m:c.margin,p:c.padding,bt:c.borderTop,bb:c.borderBottom,bg:c.backgroundColor,lh:c.lineHeight,fs:c.fontSize,ff:c.fontFamily,ta:c.textAlign,color:c.color,va:c.verticalAlign,ls:c.letterSpacing}};
for(const s of ['.elementor-price-table__header','.elementor-price-table__heading','.elementor-price-table__subheading','.elementor-price-table__price','.elementor-price-table__integer-part','.elementor-price-table__currency','.elementor-price-table__period','.elementor-price-table__features-list','.elementor-price-table__feature-inner'])o.push([s,f(q(s))]);
const lis=t.querySelectorAll('li');o.push(['li1',f(lis[0]),f(lis[0],'::before')]);o.push(['li2',f(lis[1]),f(lis[1],'::before')]);
const i=lis[1].querySelector('i,svg');o.push(['icon',i&&i.outerHTML.slice(0,200),i&&f(i),i&&JSON.stringify(i.getBoundingClientRect())]);
o.push(['inner2',lis[1].innerHTML.slice(0,400)]);
o.push(['range',f(document.getElementById('locationRange')),document.getElementById('locationRange').outerHTML]);
const r=document.getElementById('locationRange');o.push(['wrap',r.parentElement.outerHTML.slice(0,600)]);
o.push(['icon50',document.querySelectorAll('.elementor-icon.elementor-animation-')[0]?.outerHTML?.slice(0,300)]);
return o}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for w in (1440,390):
    pg=b.new_page(viewport={'width':w,'height':900});pg.goto('https://omlocal.de/pricing-rechner/',wait_until='networkidle')
    for x in pg.evaluate(JS):print(w,x)
  pg.screenshot(path='C:/Users/ChristophEhrke/cms-pricing3/_context/o390.png',full_page=True)
  pg=b.new_page(viewport={'width':1440,'height':900});pg.goto('https://omlocal.de/pricing-rechner/',wait_until='networkidle');pg.wait_for_timeout(1000);pg.screenshot(path='C:/Users/ChristophEhrke/cms-pricing3/_context/o1440.png',full_page=True)
  b.close()
