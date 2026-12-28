import json,sys
from playwright.sync_api import sync_playwright
EXE=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe"
JS=r"""()=>{const H=document.documentElement.scrollHeight;const m=document.querySelector('main')||document.body;
const bl=document.querySelector("main [class*=blocks]")||m;const kids=[...bl.children];
const f=(s)=>{const r=s.getBoundingClientRect();return {y:Math.round(r.top+scrollY),h:Math.round(r.height),bg:getComputedStyle(s).backgroundColor,c:(s.className||'').toString().slice(0,40),t:(s.innerText||'').trim().replace(/\s+/g,' ').slice(0,50)}};
const ft=document.querySelector('footer');return {H,secs:kids.map(f),footer:ft?f(ft):null}}"""
base=sys.argv[1]; paths=sys.argv[2:]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=EXE);res={}
  for w,h in [(1440,900),(390,844)]:
    c=b.new_context(viewport={"width":w,"height":h})
    for path in paths:
      pg=c.new_page();pg.goto(base+path,wait_until="networkidle",timeout=120000)
      for y in range(0,20000,600): pg.evaluate(f"scrollTo(0,{y})");pg.wait_for_timeout(40)
      pg.evaluate("scrollTo(0,0)");pg.wait_for_timeout(600)
      res[f"{path}@{w}"]=pg.evaluate(JS)
      if len(sys.argv)>3 or True: pg.screenshot(path=f"poc_{path.strip('/').replace('/','_')}_{w}.png",full_page=True)
      pg.close()
    c.close()
  print(json.dumps(res,ensure_ascii=False))
