import json
from playwright.sync_api import sync_playwright
EXE=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
URL="file:///C:/Users/ChristophEhrke/omlocal-cms-poc-testimonial/_context/parity/orig_mirror_css/home.html"
JS=r"""()=>{const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.left),Math.round(r.width)]};
const s=document.querySelector('[data-id="a8c7ee0"] .e-con-inner');const o=[...s.children].map(c=>{const cs=getComputedStyle(c);return [c.dataset.id,c.className.slice(0,60),R(c),cs.padding,cs.margin]});
const h=s.querySelector('h1,h2,h3,h4,.elementor-heading-title')||s.firstElementChild;const hc=getComputedStyle(h);o.push(['H',R(h),hc.fontSize,hc.lineHeight,hc.fontWeight,hc.color,hc.textAlign]);
o.push(['gap',getComputedStyle(s).gap]);
const q=document.querySelector('.premium-testimonial-upper-quote');o.push(['UQ',q.outerHTML.slice(0,300),getComputedStyle(q).color,getComputedStyle(q).fill,getComputedStyle(q).opacity, getComputedStyle(q).position]);
const c=document.querySelector('.premium-testimonial-container');const cc=getComputedStyle(c);o.push(['C',cc.padding,cc.margin,cc.backgroundColor,cc.borderRadius,cc.boxShadow]);
const cw=document.querySelector('.premium-testimonial-content-wrapper');const w=getComputedStyle(cw);o.push(['CW',w.padding,w.margin,w.backgroundColor,w.display,w.justifyContent,w.textAlign]);
const t=document.querySelector('.premium-testimonial-text-wrapper');o.push(['T',getComputedStyle(t).textAlign]);
o.push(['IMG',getComputedStyle(document.querySelector('.premium-testimonial-img-wrapper')).borderRadius,getComputedStyle(document.querySelector('.premium-testimonial-img-wrapper')).border]);
return o}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=EXE);pg=b.new_page(viewport={"width":1440,"height":900});pg.goto(URL,wait_until="load");pg.wait_for_timeout(1500)
  for x in pg.evaluate(JS):print(json.dumps(x,ensure_ascii=False))
  pg.screenshot(path=r"C:/Users/ChristophEhrke/omlocal-cms-poc-testimonial/_context/parity/shots-testimonial/orig-mirror-1440.png",clip={"x":0,"y":8188,"width":1440,"height":1095},full_page=True)
  b.close()
