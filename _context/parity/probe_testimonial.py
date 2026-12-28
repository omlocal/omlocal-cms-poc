import json,sys
from playwright.sync_api import sync_playwright
EXE=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
URL="file:///C:/Users/ChristophEhrke/omlocal-cms-poc-testimonial/_context/parity/orig_mirror_css/home.html"
JS=r"""()=>{const w=document.querySelector('.elementor-widget-premium-addon-testimonials');const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.left),Math.round(r.width)]};
const out={doc:document.documentElement.scrollHeight,anc:[]};let e=w;while(e&&e!==document.body){out.anc.push([e.tagName,(e.className||'').toString().slice(0,50),e.dataset.id,R(e),getComputedStyle(e).padding,getComputedStyle(e).backgroundColor]);e=e.parentElement}
const sec=w.closest('.e-con.e-parent');out.sibs=[...sec.parentElement.children].map(c=>[c.dataset.id,R(c),c.innerText.slice(0,40)]);
out.items=[...w.querySelectorAll('.premium-testimonial-container')].map(c=>{const o={c:R(c)};for(const k of ['img-wrapper','upper-quote','heading','text-wrapper','content-wrapper','lower-quote','author-info','person-name','job']){const x=c.querySelector('.premium-testimonial-'+k);if(x){const cs=getComputedStyle(x);o[k]=[R(x),cs.fontSize,cs.lineHeight,cs.fontWeight,cs.color,cs.margin,cs.padding,x.innerText.slice(0,30)]}}const img=c.querySelector('img');if(img)o.img=[R(img),getComputedStyle(img).borderRadius];return o});return out}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=EXE)
  for vw in (1440,):
    pg=b.new_page(viewport={"width":vw,"height":900});pg.goto(URL,wait_until="load");pg.wait_for_timeout(1500)
    print(vw,json.dumps(pg.evaluate(JS),ensure_ascii=False,indent=0))
  b.close()
