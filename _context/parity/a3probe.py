"""A3 mobile probe: python a3probe.py <base> <out.json>"""
import json, sys
from playwright.sync_api import sync_playwright
BASE, OUT = sys.argv[1], sys.argv[2]
PATHS = ["/", "/use-cases/", "/branchen/", "/branchen/apotheken/", "/features/local-ads/", "/pricing/"]
JS = r"""() => {
const vis = el => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el); return r.width>1&&r.height>1&&cs.display!=='none'&&cs.visibility!=='hidden'; };
const R = {};
// logo: first visible img in header area (top 120px)
const imgs=[...document.querySelectorAll('header img, img')].filter(i=>vis(i)&&i.getBoundingClientRect().top<120);
if(imgs[0]){const r=imgs[0].getBoundingClientRect(); R.logo={w:Math.round(r.width),h:Math.round(r.height),x:Math.round(r.left)};}
// burger: element with text Menu/Menü near top
const cands=[...document.querySelectorAll('button,a,span,div')].filter(e=>vis(e)&&e.getBoundingClientRect().top<120&&/^\s*(Menu|Menü|MENU)\s*$/i.test(e.innerText||''));
const b=cands.sort((a,c)=>a.getBoundingClientRect().width-c.getBoundingClientRect().width)[0];
if(b){R.menuLabel=b.innerText.trim(); const cs=getComputedStyle(b); R.menuFont=cs.fontSize+'/'+cs.fontWeight;
  const btn=b.closest('button,a,.elementor-menu-toggle,[role=button]')||b.parentElement;
  const svg=(btn.querySelector('svg')||btn.parentElement.querySelector('svg'));
  if(svg){const r=svg.getBoundingClientRect(); const p=svg.querySelector('path,line,rect'); R.burgerSvg={w:Math.round(r.width),h:Math.round(r.height),strokeW:p&&getComputedStyle(p).strokeWidth, fill:p&&getComputedStyle(p).fill}; R.burgerSvgHtml=svg.outerHTML.slice(0,300);}
  const ic=btn.querySelector('i,[class*=urgerIcon]'); if(ic){const r=ic.getBoundingClientRect(); const cs2=getComputedStyle(ic); R.burgerIcon={cls:ic.className,w:Math.round(r.width),h:Math.round(r.height),fs:cs2.fontSize,before:getComputedStyle(ic,'::before').content,bh:getComputedStyle(ic,'::before').height};}
}
// H2s
R.h2=[...document.querySelectorAll('h2')].filter(vis).map(h=>{const cs=getComputedStyle(h);return {t:h.innerText.trim().slice(0,50),fs:cs.fontSize,fw:cs.fontWeight,ta:cs.textAlign,y:Math.round(h.getBoundingClientRect().top+scrollY)}});
// lists
R.lists=[...document.querySelectorAll('ul')].filter(u=>vis(u)&&!u.closest('header,nav,footer')&&u.querySelector('li')).map(u=>{const li=u.querySelector('li');const cs=getComputedStyle(li);const r=li.getBoundingClientRect();
  const ic=li.querySelector('svg,i,[class*=icon]'); let ic_c=null; if(ic){const p=ic.tagName==='svg'?ic.querySelector('path')||ic:ic; ic_c=getComputedStyle(p).fill+'|'+getComputedStyle(p).color;}
  return {t:li.innerText.trim().slice(0,40),ta:cs.textAlign,ulTa:getComputedStyle(u).textAlign,jc:cs.justifyContent,x:Math.round(r.left),w:Math.round(r.width),marker:getComputedStyle(li,'::marker').color+'|'+cs.listStyleType,before:getComputedStyle(li,'::before').content!=='none'?getComputedStyle(li,'::before').backgroundColor+'|'+getComputedStyle(li,'::before').color:null,icon:ic_c,y:Math.round(r.top+scrollY)}});
// hero CTA: first visible link/button with bg in first 900px below header
const ctas=[...document.querySelectorAll('a,button')].filter(a=>{if(!vis(a))return false;const r=a.getBoundingClientRect();const cs=getComputedStyle(a);return r.top+scrollY>100&&r.top+scrollY<1400&&cs.backgroundColor!=='rgba(0, 0, 0, 0)'&&(a.innerText||'').trim().length>2&&!a.closest('header,nav')});
R.ctas=ctas.slice(0,3).map(a=>{const r=a.getBoundingClientRect();return {t:a.innerText.trim().slice(0,40),x:Math.round(r.left),w:Math.round(r.width),h:Math.round(r.height),y:Math.round(r.top+scrollY)}});
return R;}"""
res = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe")
    pg = br.new_page(viewport={"width": 390, "height": 844})
    for path in PATHS:
        pg.goto(BASE + path, wait_until="networkidle", timeout=60000)
        pg.wait_for_timeout(1500)
        pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(800); pg.evaluate("window.scrollTo(0,0)"); pg.wait_for_timeout(500)
        res[path] = pg.evaluate(JS)
    br.close()
open(OUT, "w", encoding="utf-8").write(json.dumps(res, ensure_ascii=False, indent=1))
print("ok")
