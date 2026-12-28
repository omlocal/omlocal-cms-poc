import json,sys
from playwright.sync_api import sync_playwright
EXE=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe"
JS=r"""(needle)=>{const all=[...document.querySelectorAll('h2')].filter(h=>h.textContent.includes(needle));let h=all[0];let s=h;
while(s.parentElement&&s.getBoundingClientRect().height<300)s=s.parentElement;
// climb until bg not transparent
while(s.parentElement&&getComputedStyle(s).backgroundColor=='rgba(0, 0, 0, 0)')s=s.parentElement;
const top=s.getBoundingClientRect().top;const out=[];
s.querySelectorAll('h2,h3,h4,p,li,img,svg,a,i').forEach(e=>{const r=e.getBoundingClientRect();if(r.height<1)return;const cs=getComputedStyle(e);
out.push([e.tagName,Math.round(r.top-top),Math.round(r.height),Math.round(r.left),Math.round(r.width),cs.fontSize,cs.lineHeight,cs.marginTop+'/'+cs.marginBottom,(e.textContent||'').trim().slice(0,30)])});
const cs=getComputedStyle(s);return {h:Math.round(s.getBoundingClientRect().height),pad:cs.padding,els:out}}"""
url,needle=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=EXE)
  for w,h in [(390,844),(1440,900)]:
    c=b.new_context(viewport={"width":w,"height":h});pg=c.new_page();pg.goto(url,wait_until="networkidle",timeout=120000)
    for y in range(0,9000,600): pg.evaluate(f"scrollTo(0,{y})");pg.wait_for_timeout(40)
    r=pg.evaluate(JS,needle);print(w,r['h'],r['pad'])
    for e in r['els']: print('  ',e)
    c.close()
