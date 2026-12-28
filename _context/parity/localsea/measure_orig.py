import json,sys
from playwright.sync_api import sync_playwright
EXE=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe"
JS=r"""()=>{const out=[];const H=document.documentElement.scrollHeight;
const secs=[...document.querySelectorAll('[data-elementor-type="wp-page"] > .elementor-element, [data-elementor-type="wp-page"] > div > .elementor-element, .elementor-section.elementor-top-section, .e-con.e-parent')];
const seen=new Set();for(const s of secs){if(seen.has(s))continue;seen.add(s);const r=s.getBoundingClientRect();if(r.height<2)continue;
const t=(s.innerText||'').trim().replace(/\s+/g,' ').slice(0,60);out.push({y:Math.round(r.top+scrollY),h:Math.round(r.height),bg:getComputedStyle(s).backgroundColor,t});}
return {H,secs:out}}"""
url=sys.argv[1]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=EXE)
  res={}
  for w,h in [(1440,900),(390,844)]:
    c=b.new_context(viewport={"width":w,"height":h});pg=c.new_page();pg.goto(url,wait_until="networkidle",timeout=90000)
    for y in range(0,20000,600): pg.evaluate(f"scrollTo(0,{y})");pg.wait_for_timeout(60)
    pg.evaluate("scrollTo(0,0)");pg.wait_for_timeout(800)
    res[w]=pg.evaluate(JS);c.close()
  print(json.dumps(res,ensure_ascii=False,indent=0))
