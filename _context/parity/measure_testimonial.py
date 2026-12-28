"""POC-Messung Testimonial-Sektion Startseite (1440 + 390). Aufruf: python measure_testimonial.py [port] [shotdir]"""
import json,sys
from playwright.sync_api import sync_playwright
EXE=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
PORT=sys.argv[1] if len(sys.argv)>1 else "3471"; SHOT=sys.argv[2] if len(sys.argv)>2 else None
JS=r"""()=>{const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.top+scrollY),Math.round(r.height),Math.round(r.left),Math.round(r.width)]};
const t=document.querySelector("main[data-page-type='start'] [data-block='testimonial']");const h=t.previousElementSibling;
const o={doc:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,prevHeading:[h.dataset.block,R(h),h.innerText.slice(0,30),getComputedStyle(h).margin],sec:R(t),secMargin:getComputedStyle(t).margin,next:t.nextElementSibling?[t.nextElementSibling.tagName,t.nextElementSibling.dataset.block,R(t.nextElementSibling)]:null,
band:[R(h)[0], R(t)[0]+R(t)[1]+parseFloat(getComputedStyle(t).marginBottom)]};
o.items=[...t.querySelectorAll('li')].map(li=>{const f=li.querySelector('figure');const g=s=>{const x=f.querySelector(s);if(!x)return null;const cs=getComputedStyle(x);return [R(x),cs.fontSize,cs.lineHeight,cs.fontWeight,cs.color,cs.margin]};return {li:R(li),av:g('figure > div:first-child'),img:g('img'),q:g('blockquote'),h:g('blockquote p:first-child'),p:g('blockquote p + p'),name:g('figcaption span:first-child'),role:g('figcaption span + span')}});return o}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=EXE)
  for vw in (1440,390):
    pg=b.new_page(viewport={"width":vw,"height":900});pg.goto(f"http://localhost:{PORT}/",wait_until="networkidle");pg.wait_for_timeout(800)
    r=pg.evaluate(JS);print(vw,json.dumps(r,ensure_ascii=False))
    if SHOT:
      y=r['band'][0]-40;pg.screenshot(path=f"{SHOT}/poc-testimonial-{vw}.png",full_page=True,clip={"x":0,"y":y,"width":vw,"height":r['band'][1]-y+40})
  b.close()
