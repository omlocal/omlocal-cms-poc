
import json
from playwright.sync_api import sync_playwright
EXE=r"C:/Users/ChristophEhrke/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe"
OUT="C:/Users/ChristophEhrke/omlocal-cms-poc-footer/_context/parity/footer/"
import os; os.makedirs(OUT,exist_ok=True)
R=[]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=EXE)
  for path in ["/","/branchen/apotheken/","/services/local-sea/","/ueber-uns/","/datenschutz/"]:
    for w,h in [(1440,900),(390,844)]:
      c=b.new_context(viewport={"width":w,"height":h});pg=c.new_page()
      pg.goto("http://127.0.0.1:3477"+path,wait_until="load");pg.wait_for_timeout(600)
      if pg.evaluate("!!document.querySelector('[data-consent-action=\"all\"]')"):
        pg.evaluate("document.querySelector('[data-consent-action=\"all\"]').click()");pg.wait_for_timeout(300)
      d=pg.evaluate("(()=>{const f=document.querySelector('footer');const r=f.getBoundingClientRect();return {y:r.top+scrollY,h:r.height,H:document.documentElement.scrollHeight,ov:document.documentElement.scrollWidth-document.documentElement.clientWidth}})()")
      d.update(path=path,w=w);R.append(d)
      n=(path.strip('/').replace('/','-') or 'home')+f"-{w}.png"
      pg.screenshot(path=OUT+n,full_page=True)
      pg.screenshot(path=OUT+"footer-"+n,clip={"x":0,"y":d["y"],"width":w,"height":d["h"]},full_page=True)
      c.close()
print(json.dumps(R))
