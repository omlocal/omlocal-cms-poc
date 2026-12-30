import sys,json
from playwright.sync_api import sync_playwright
url=sys.argv[1]
JS=r"""()=>{const r=document.getElementById('locationRange');let sec=r;for(let i=0;i<14;i++){sec=sec.parentElement; if(sec.querySelector('#listingStorefinderPrice'))break;}
const out=[];const top=window.scrollY;
for(const el of sec.querySelectorAll('*')){const b=el.getBoundingClientRect();if(b.width==0)continue;const cs=getComputedStyle(el);
const t=[...el.childNodes].filter(n=>n.nodeType==3).map(n=>n.textContent.trim()).join(' ').slice(0,40);
if(!t && !['INPUT','SELECT','A','UL','BUTTON','SECTION'].includes(el.tagName) && cs.backgroundColor=='rgba(0, 0, 0, 0)'&&cs.borderTopWidth=='0px')continue;
out.push([el.tagName,(el.id||'')+'.'+(el.className+'').slice(0,30),Math.round(b.x),Math.round(b.y+top),Math.round(b.width),Math.round(b.height),cs.fontSize,cs.fontWeight,cs.color,cs.backgroundColor,cs.borderRadius,cs.padding,t])}
const sb=sec.getBoundingClientRect();return {sec:[sec.tagName,(sec.className+'').slice(0,40),Math.round(sb.y+top),Math.round(sb.height)],H:document.documentElement.scrollHeight,items:out}}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe')
  for w in (1440,390):
    pg=b.new_page(viewport={'width':w,'height':900});pg.goto(url,wait_until='networkidle');pg.wait_for_timeout(1500)
    pg.evaluate("window.scrollTo(0,document.body.scrollHeight)");pg.wait_for_timeout(800);pg.evaluate("window.scrollTo(0,0)");pg.wait_for_timeout(300)
    d=pg.evaluate(JS);print('W',w,'H',d['H'],'sec',d['sec'])
    for i in d['items']:print(' ',i)
    if len(sys.argv)>2:
      pg.evaluate("()=>{const r=document.getElementById('locationRange');const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(r,'1000');r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))}")
      pg.wait_for_timeout(300)
      print('  @1000:',pg.evaluate("[locationCount.textContent,listingPrice.textContent,listingStorefinderPrice.textContent]"))
  b.close()
